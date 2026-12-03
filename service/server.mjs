import {createServer} from 'node:http';
import {execFile} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Interface} from 'ethers';
import {ACTIVATION, AccessError, createAccess} from './access.mjs';
import {createReceipts} from './receipts.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const iface=new Interface(['function hasAccess(address,uint256) view returns(bool)']);
const MAX_BODY=128*1024;
const ADDRESS=/^0x[0-9a-fA-F]{40}$/;

async function readBody(req) {
    const parts=[]; let size=0;
    for await(const part of req){
        size+=part.length;
        if(size>MAX_BODY)throw new AccessError('REQUEST_TOO_LARGE',413);
        parts.push(part);
    }
    try {
        const data=JSON.parse(Buffer.concat(parts).toString('utf8'));
        if(!data || typeof data!=='object' || Array.isArray(data)) throw new Error();
        return data;
    } catch { throw new AccessError('INVALID_JSON',400); }
}

export function createApi({access,receipts,analyze}) {
    return createServer(async(req,res)=>{
        const path=req.url?.split('?')[0];
        function reply(status,data){
            res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});
            res.end(JSON.stringify(data));
        }
        let status=200;
        try{
            if(req.method==='POST' && path==='/auth/challenge'){
                const {wallet,handle}=await readBody(req);
                return reply(200,access.challenge(wallet,handle));
            }
            if(req.method==='POST' && path==='/auth/session'){
                const {nonce,signature}=await readBody(req);
                return reply(200,await access.authenticate(nonce,signature));
            }
            const token=req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
            if(req.method==='POST' && path==='/analysis'){
                const wallet=await access.owner(token);
                const input=await readBody(req);
                if(typeof input.token!=='string' || !ADDRESS.test(input.token) ||
                        (input.pool!==undefined && (typeof input.pool!=='string' || !ADDRESS.test(input.pool)))) {
                    throw new AccessError('INVALID_BSC_ADDRESS',400);
                }
                if(input.save!==undefined && typeof input.save!=='boolean')throw new AccessError('INVALID_SAVE_FLAG',400);
                const report=await analyze(input);
                if(input.save===true) {
                    await access.owner(token);
                    return reply(201,await receipts.save(wallet,report));
                }
                return reply(200,report);
            }
            if(req.method==='GET' && path?.startsWith('/receipts/')){
                const wallet=await access.owner(token);
                return reply(200,await receipts.get(wallet,path.slice('/receipts/'.length)));
            }
            status=404;
        } catch(err){
            return reply(err instanceof AccessError?err.status:500,{error:err instanceof AccessError?err.message:'SERVICE_ERROR'});
        }
        return reply(status,{error:'NOT_FOUND'});
    });
}

async function runMarketReview(input) {
    return new Promise((resolve,reject)=>{
        const child=execFile(process.env.DECISION_CHECK_PYTHON||'python',
            ['-m','decision_check.service_review'],
            {cwd:root,timeout:35000,maxBuffer:1_000_000,windowsHide:true},
            (error,stdout)=>{
                try {
                    const result=JSON.parse(stdout);
                    if(!error) return resolve(result);
                    if(error.code===2 && result.error) {
                        return reject(new AccessError('REVIEW_INPUT_OR_DATA_REJECTED',422));
                    }
                } catch { /* Malformed output is a service failure. */ }
                reject(new AccessError('MARKET_REVIEW_UNAVAILABLE',503));
            });
        child.stdin.on('error',()=>{}); // Process failure is handled by the callback.
        child.stdin.end(JSON.stringify(input),'utf8');
    });
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
    const audience=process.env.DECISION_CHECK_AUDIENCE;
    const receiptDirectory=process.env.DECISION_CHECK_RECEIPT_DIR;
    if(!audience || !receiptDirectory)throw new Error('Set DECISION_CHECK_AUDIENCE and DECISION_CHECK_RECEIPT_DIR');
    const endpoint=process.env.DECISION_CHECK_BSC_RPC||'https://bsc-dataseed.bnbchain.org';
    async function rpc(method,params){
        const response=await fetch(endpoint,{method:'POST',headers:{'content-type':'application/json'},
            body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(10000)});
        if(!response.ok)throw new Error('RPC unavailable');
        const json=await response.json();
        if(typeof json.result!=='string')throw new Error('RPC returned no result');
        return json.result;
    }
    if(await rpc('eth_chainId',[])!=='0x38')throw new Error('RPC is not BSC mainnet');
    const access=createAccess({audience,hasAccess:async(wallet,tokenId)=>{
        const data=iface.encodeFunctionData('hasAccess',[wallet,tokenId]);
        const code=await rpc('eth_call',[{to:ACTIVATION,data},'latest']);
        return iface.decodeFunctionResult('hasAccess',code)[0];
    }});
    createApi({access,receipts:createReceipts(receiptDirectory),analyze:runMarketReview})
        .listen(Number(process.env.PORT||8080),'127.0.0.1',()=>console.log('Decision Check API listening on loopback'));
}
