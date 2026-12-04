import { createHash, createPublicKey, randomBytes, verify } from 'node:crypto';
import { Interface, getAddress, id } from 'ethers';
import { ACTIVATION, AccessError } from './access.mjs';

const contract=new Interface([
    'function activate(uint256 tokenId)',
    'function hasAccess(address wallet,uint256 tokenId) view returns (bool)',
    'event Activated(address indexed wallet,uint256 indexed tokenId)',
]);
const hashPattern=/^0x[0-9a-f]{64}$/i;
const ttl=5*60_000;
const sessionTtl=15*60_000;

function keyBytes(value,length) {
    if(typeof value!=='string'||!/^[A-Za-z0-9_-]+$/.test(value))throw new AccessError('INVALID_BROWSER_KEY',400);
    const bytes=Buffer.from(value,'base64url');
    if(bytes.length!==length||bytes.toString('base64url')!==value)throw new AccessError('INVALID_BROWSER_KEY',400);
    return bytes;
}

function details(input,audience,allowRelink,relinkWallet) {
    const relink=input.mode==='relink';
    if(relink&&!allowRelink)throw new AccessError('RELINK_DISABLED',403);
    let wallet;
    try {wallet=getAddress(input.wallet);}catch{throw new AccessError('INVALID_WALLET',400);}
    if(typeof input.handle!=='string'||!/^[a-z0-9_-]{1,64}$/.test(input.handle))throw new AccessError('INVALID_HANDLE',400);
    if(relink&&relinkWallet&&wallet.toLowerCase()!==relinkWallet.toLowerCase())throw new AccessError('RELINK_PILOT_ONLY',403);
    const tokenId=BigInt(id(input.handle)).toString();
    const point=keyBytes(input.publicKey,65);
    if(point[0]!==4) throw new AccessError('INVALID_BROWSER_KEY',400);
    let key;
    try{key=createPublicKey({key:{kty:'EC',crv:'P-256',x:point.subarray(1,33).toString('base64url'),
        y:point.subarray(33).toString('base64url')},format:'jwk'});}
    catch{throw new AccessError('INVALID_BROWSER_KEY',400);}
    const commitment=createHash('sha256').update(JSON.stringify([
        relink?'decision-check-relink-v1':'decision-check-link-v1',audience,56,ACTIVATION.toLowerCase(),wallet.toLowerCase(),tokenId,input.publicKey
    ])).digest('hex');
    const call=relink?contract.encodeFunctionData('hasAccess',[wallet,tokenId]):contract.encodeFunctionData('activate',[tokenId]);
    return {wallet,tokenId,key,relink,inputData:call+commitment};
}

export function matchesActivation(tx, receipt, proof, hash) {
    if(!tx||!receipt||tx.hash?.toLowerCase()!==hash||receipt.transactionHash?.toLowerCase()!==hash||
        tx.blockHash?.toLowerCase()!==receipt.blockHash?.toLowerCase()||!hashPattern.test(receipt.blockHash??'')||
        tx.from?.toLowerCase()!==proof.wallet.toLowerCase()||receipt.from?.toLowerCase()!==proof.wallet.toLowerCase()||
        tx.to?.toLowerCase()!==ACTIVATION.toLowerCase()||receipt.to?.toLowerCase()!==ACTIVATION.toLowerCase()||
        tx.value!=='0x0'||tx.input?.toLowerCase()!==proof.inputData.toLowerCase()||receipt.status!=='0x1')return false;
    if(proof.relink)return true; // Live entitlement is enforced before issuing a session.
    return (receipt.logs||[]).some(log=>{
        if(log.removed||log.address?.toLowerCase()!==ACTIVATION.toLowerCase())return false;
        try {
            const event=contract.parseLog(log);
            return event?.name==='Activated'&&event.args.wallet.toLowerCase()===proof.wallet.toLowerCase()&&
                event.args.tokenId===BigInt(proof.tokenId);
        } catch { return false; }
    });
}

export function createBrowserAccess({audience,rpc,hasAccess,allowRelink=false,relinkWallet,clock=Date.now}) {
    const pending=new Map(), sessions=new Map();
    function prune(records){for(const [key,value] of records)if(value.until<=clock())records.delete(key);}
    async function enforce(wallet,tokenId) {
        let active;
        try {active=await hasAccess(wallet,tokenId);}
        catch{throw new AccessError('REGISTRY_UNAVAILABLE',503);}
        if(active!==true)throw new AccessError('AGENT_ID_ACTIVATION_REQUIRED',403);
    }
    return {
        async activation(input){
            const proof=details(input,audience,allowRelink,relinkWallet);
            if(proof.relink)await enforce(proof.wallet,proof.tokenId);
            return {chainId:56,to:ACTIVATION,value:'0',inputData:proof.inputData,tokenId:proof.tokenId};
        },
        async discover(input){
            const proof=details(input,audience,allowRelink,relinkWallet);
            if(proof.relink)throw new AccessError('DISCOVERY_UNAVAILABLE',400);
            try {
                const head=BigInt(await rpc('eth_blockNumber',[]));
                const from=head>1200n?head-1200n:0n;
                const topics=contract.encodeFilterTopics('Activated',[proof.wallet,proof.tokenId]);
                const logs=await rpc('eth_getLogs',[{address:ACTIVATION,topics,fromBlock:'0x'+from.toString(16),toBlock:'0x'+head.toString(16)}]);
                for(const log of logs.slice(-10).reverse()){
                    const hash=log.transactionHash;
                    if(log.removed||!hashPattern.test(hash??''))continue;
                    const tx=await rpc('eth_getTransactionByHash',[hash]);
                    if(tx?.input?.toLowerCase()===proof.inputData.toLowerCase()&&tx.from?.toLowerCase()===proof.wallet.toLowerCase())
                        return {txHash:hash};
                }
                return {txHash:null};
            } catch {throw new AccessError('DISCOVERY_UNAVAILABLE',503);}
        },
        challenge(input){
            prune(pending);
            if(pending.size>=1000)throw new AccessError('TOO_MANY_CHALLENGES',429);
            if(typeof input.txHash!=='string'||!hashPattern.test(input.txHash))throw new AccessError('INVALID_TX_HASH',400);
            const proof=details(input,audience,allowRelink,relinkWallet), txHash=input.txHash.toLowerCase();
            const nonce=randomBytes(32).toString('base64url'),until=clock()+ttl;
            const message=JSON.stringify(['decision-check-session-v1',audience,nonce,proof.wallet,txHash,until]);
            pending.set(nonce,{proof,txHash,message,until});
            return {nonce,message};
        },
        async authenticate({nonce,signature}){
            const entry=pending.get(nonce);
            if(!entry||entry.until<=clock())throw new AccessError('CHALLENGE_EXPIRED_OR_USED');
            const bytes=keyBytes(signature,64);
            if(!verify('sha256',Buffer.from(entry.message),{key:entry.proof.key,dsaEncoding:'ieee-p1363'},bytes))
                throw new AccessError('INVALID_BROWSER_PROOF');
            pending.delete(nonce);
            const {proof,txHash}=entry;
            let tx,receipt,block;
            try {
                [tx,receipt]=await Promise.all([rpc('eth_getTransactionByHash',[txHash]),rpc('eth_getTransactionReceipt',[txHash])]);
                if(receipt?.blockNumber)block=await rpc('eth_getBlockByNumber',[receipt.blockNumber,false]);
            } catch {throw new AccessError('REGISTRY_UNAVAILABLE',503);}
            if(!matchesActivation(tx,receipt,proof,txHash)||!block?.hash||block.hash.toLowerCase()!==receipt.blockHash.toLowerCase())
                throw new AccessError('ACTIVATION_LINK_NOT_CONFIRMED',403);
            await enforce(proof.wallet,proof.tokenId);
            prune(sessions);
            if(sessions.size>=1000)throw new AccessError('TOO_MANY_SESSIONS',429);
            const token=randomBytes(32).toString('base64url'), expiresAt=clock()+sessionTtl;
            sessions.set(token,{wallet:proof.wallet,tokenId:proof.tokenId,until:expiresAt});
            return {token,expiresAt};
        },
        async agentIdentity(token){
            const slot=sessions.get(token);
            if(!slot||slot.until<=clock())throw new AccessError('SESSION_EXPIRED');
            await enforce(slot.wallet,slot.tokenId);
            if(slot.until<=clock())throw new AccessError('SESSION_EXPIRED');
            return {wallet:slot.wallet,tokenId:slot.tokenId};
        },
        async owner(token){return (await this.agentIdentity(token)).wallet;},
        verifyAgentIdentity({wallet,tokenId}){return enforce(wallet,tokenId);}
    };
}
