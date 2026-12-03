import { randomBytes } from 'node:crypto';
import { getAddress, verifyTypedData, id } from 'ethers';

export const CHAIN_ID = 56;
export const ACTIVATION = '0x0E82d5EF548A5E87D203Fd2c9B186E9AB9672B3D';
export const SESSION_TYPES = { AccessChallenge: [
    {name:'wallet',type:'address'}, {name:'tokenId',type:'uint256'},
    {name:'audience',type:'string'}, {name:'nonce',type:'bytes32'},
    {name:'expiresAt',type:'uint256'},
] };
const CHALLENGE_MS=5*60*1000;
const SESSION_MS=15*60*1000;
const MAX_PENDING=1000;

export class AccessError extends Error {
    constructor(code, status=401) { super(code); this.status=status; }
}

export function createAccess({ audience, hasAccess, clock=Date.now }) {
    if (!audience || typeof hasAccess !== 'function') throw new TypeError('Missing access configuration');
    const challenges=new Map(), sessions=new Map();
    const domain={name:'Decision Check BSC',version:'1',chainId:CHAIN_ID,verifyingContract:ACTIVATION};

    function prune(records) {
        for(const [key,record] of records) if(record.expiresAt<=clock()) records.delete(key);
    }

    async function enforce(wallet, tokenId) {
        let active;
        try { active=await hasAccess(wallet,tokenId); }
        catch { throw new AccessError('REGISTRY_UNAVAILABLE',503); }
        if (active!==true) throw new AccessError('AGENT_ID_ACTIVATION_REQUIRED',403);
    }

    return {
        challenge(wallet, handle) {
            prune(challenges);
            if(challenges.size>=MAX_PENDING) throw new AccessError('TOO_MANY_CHALLENGES',429);
            if(typeof handle!=='string' || !/^[a-z0-9_-]{1,64}$/.test(handle)) {
                throw new AccessError('INVALID_HANDLE',400);
            }
            let owner;
            try { owner=getAddress(wallet); } catch { throw new AccessError('INVALID_WALLET',400); }
            const nonce='0x'+randomBytes(32).toString('hex');
            const expiresAt=clock()+CHALLENGE_MS;
            const message={wallet:owner,tokenId:BigInt(id(handle)).toString(),audience,nonce,expiresAt};
            const typedData={domain:{...domain},primaryType:'AccessChallenge',
                types:{EIP712Domain:[{name:'name',type:'string'},{name:'version',type:'string'},
                    {name:'chainId',type:'uint256'},{name:'verifyingContract',type:'address'}],
                    AccessChallenge:SESSION_TYPES.AccessChallenge},message};
            challenges.set(nonce,{message:{...message},expiresAt});
            return typedData;
        },

        async authenticate(nonce, signature) {
            const pending=challenges.get(nonce);
            if(!pending || pending.expiresAt<=clock()) {
                challenges.delete(nonce); throw new AccessError('CHALLENGE_EXPIRED_OR_USED');
            }
            let signer;
            try { signer=verifyTypedData(domain,SESSION_TYPES,pending.message,signature); }
            catch { throw new AccessError('INVALID_SIGNATURE'); }
            if(signer!==pending.message.wallet) throw new AccessError('SIGNER_MISMATCH');
            challenges.delete(nonce); // Consume before awaiting registry I/O.
            const {wallet,tokenId}=pending.message;
            await enforce(wallet,tokenId);
            prune(sessions);
            if(sessions.size>=MAX_PENDING) throw new AccessError('TOO_MANY_SESSIONS',429);
            const token=randomBytes(32).toString('base64url');
            const expiresAt=clock()+SESSION_MS;
            sessions.set(token,{wallet,tokenId,expiresAt});
            return {token,expiresAt};
        },

        async owner(token) {
            const session=sessions.get(token);
            if(!session || session.expiresAt<=clock()) {
                sessions.delete(token); throw new AccessError('SESSION_EXPIRED');
            }
            const {wallet,tokenId}=session;
            await enforce(wallet,tokenId);
            if(session.expiresAt<=clock()) throw new AccessError('SESSION_EXPIRED');
            return wallet;
        },
    };
}
