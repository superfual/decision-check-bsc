import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {Interface} from 'ethers';
import {ACTIVATION, AccessError} from './access.mjs';
import {createBrowserAccess} from './browser-access.mjs';
import {deferSpotRequests,findSpotPairs,requireSpotAvailability,searchBscTokens} from './token-search.mjs';
import {createActivationCount} from './activation-count.mjs';
import {createReceipts} from './receipts.mjs';
import {createAgentTools} from './agent-tools.mjs';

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

const staticFiles={
    '/demo-report-result.png':['../demo/report-result.png','image/png'],
    '/demo-report-handoff.png':['../demo/report-handoff.png','image/png'],
    '/':['../web/index.html','text/html'],
    '/logo.png':['../web/logo.png','image/png'],
    '/app.mjs':['../web/app.mjs','text/javascript'],
    '/demo-inj-selection.png':['../demo/inj-selection.png','image/png'],
    '/demo-inj-evidence.png':['../demo/inj-evidence.png','image/png'],
    '/demo-inj-cross-check.png':['../demo/inj-cross-check.png','image/png'],
    '/demo-inj-gaps.png':['../demo/inj-gaps.png','image/png'],
    '/demo':['../demo/index.html','text/html'],
};

export function createApi({access,receipts,analyze,audience,activationCount}) {
    let runningReviews=0;
    const spotReviews=new Map();
    async function review(input){
        const spot=input.market==='CEX';
        if(spot&&spotReviews.has(input.symbol))return spotReviews.get(input.symbol);
        if(spot){
            input={market:input.market,symbol:input.symbol};
            try{requireSpotAvailability();}
            catch{input={...input,_spotArchive:true};}
        }
        if(runningReviews>=4)throw new AccessError('REVIEW_BUSY',503);
        runningReviews++;
        const request=Promise.resolve().then(()=>analyze(input));
        if(spot)spotReviews.set(input.symbol,request);
        try{return await request;}
        finally{
            if(spot)spotReviews.delete(input.symbol);
            runningReviews--;
        }
    }
    const agent=createAgentTools({access,review,findSpotPairs,searchBscTokens});
    return createServer(async(req,res)=>{
        const path=req.url?.split('?')[0];
        function reply(status,data){
            res.writeHead(status,{'content-type':'application/json; charset=utf-8','cache-control':'no-store'});
            res.end(JSON.stringify(data));
        }
        let status=200;
        try{
            if(req.method==='GET'&&path==='/activation-count'&&activationCount)return reply(200,activationCount());
            if(req.method==='GET' && Object.hasOwn(staticFiles,path)) {
                const [file,type]=staticFiles[path];
                const raw=await readFile(new URL(file,import.meta.url));
                const scripts=path==='/demo'?"'self' 'unsafe-inline'":"'self'";
                res.writeHead(200,{'content-type':type==='image/png'?type:type+'; charset=utf-8',
                    'content-security-policy':"default-src 'none'; script-src "+scripts+"; style-src 'unsafe-inline'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
                    'x-content-type-options':'nosniff','referrer-policy':'no-referrer'});
                return res.end(raw);
            }
            if(req.method==='POST' && path==='/auth/activation' && access.activation) {
                return reply(200,await access.activation(await readBody(req)));
            }
            if(req.method==='POST' && path==='/auth/discover' && access.discover){
                return reply(200,await access.discover(await readBody(req)));
            }
            if(req.method==='POST' && path==='/auth/challenge'){
                const input=await readBody(req);
                const {wallet,handle}=input;
                return reply(200,access.activation?access.challenge(input):access.challenge(wallet,handle));
            }
            if(req.method==='POST' && path==='/auth/session'){
                const {nonce,signature}=await readBody(req);
                return reply(200,await (access.activation?access.authenticate({nonce,signature}):access.authenticate(nonce,signature)));
            }
            const token=req.headers.authorization?.match(/^Bearer ([A-Za-z0-9_-]+)$/)?.[1];
            if(req.method==='POST' && path==='/agent/access')return reply(200,await agent.issue(token));
            if(req.method==='POST' && path==='/agent/revoke')return reply(200,await agent.revoke(token));
            if(path==='/mcp'){
                if(req.headers.origin&&req.headers.origin!==audience)return reply(403,{error:'INVALID_ORIGIN'});
                if(req.method!=='POST'){
                    res.setHeader('Allow','POST');
                    return reply(405,{error:'METHOD_NOT_ALLOWED'});
                }
                const result=await agent.rpc(token,await readBody(req));
                if(result===null){res.writeHead(202);return res.end();}
                return reply(200,result);
            }
            if(req.method==='POST' && path==='/spot/lookup'){
                await access.owner(token);
                const {query}=await readBody(req);
                return reply(200,await findSpotPairs(query));
            }
            if(req.method==='POST' && path==='/tokens/search'){
                await access.owner(token);
                const {query}=await readBody(req);
                return reply(200,await searchBscTokens(query));
            }
            if(req.method==='POST' && path==='/analysis'){
                const wallet=await access.owner(token);
                const input=await readBody(req);
                if(input.market==='CEX'){
                    if(typeof input.symbol!=='string'||!(/^[\p{L}\p{N}]{3,32}$/u).test(input.symbol))throw new AccessError('INVALID_CEX_SYMBOL',400);
                }else if((input.market!=='DEX'&&input.market!==undefined)||typeof input.token!=='string'||!ADDRESS.test(input.token)||
                         (input.pool!==undefined&&(typeof input.pool!=='string'||!ADDRESS.test(input.pool)))) {
                    throw new AccessError('INVALID_MARKET_OR_TOKEN',400);
                }
                if(access.activation&&(!input.market||input.portfolio!==undefined||input.alternativeAmounts!==undefined))
                    throw new AccessError('SELECT_CEX_OR_DEX',400);
                if(input.save!==undefined && typeof input.save!=='boolean')throw new AccessError('INVALID_SAVE_FLAG',400);
                if(input.save===true&&!receipts)throw new AccessError('RECEIPTS_DISABLED',403);
                const report=await review(input);
                if(input.save===true){
                    await access.owner(token);
                    return reply(201,await receipts.save(wallet,report));
                }
                return reply(200,report);
            }
            if(req.method==='GET' && path?.startsWith('/receipts/')){
                const wallet=await access.owner(token);
                if(!receipts)throw new AccessError('RECEIPTS_DISABLED',403);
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
                    if(input.market==='CEX'&&result.error==='SPOT_RATE_LIMITED'){
                        deferSpotRequests(result.retry_after);
                        return resolve(runMarketReview({...input,_spotArchive:true}));
                    }
                    if(input.market==='CEX'&&!input._spotArchive&&/^SOURCE_(?:HTTP_(?:403|451|5[0-9]{2})|UNAVAILABLE_OR_INVALID)$/.test(result.error)){
                        return resolve(runMarketReview({...input,_spotArchive:true}));
                    }
                    if(input._spotArchive===true&&String(result.error).startsWith('SPOT_ARCHIVE_')){
                        return reject(new AccessError('SPOT_ARCHIVE_UNAVAILABLE',503));
                    }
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
    const audience=process.env.DECISION_CHECK_AUDIENCE||process.env.RENDER_EXTERNAL_URL;
    const receiptDirectory=process.env.DECISION_CHECK_RECEIPT_DIR;
    if(!audience)throw new Error('Set DECISION_CHECK_AUDIENCE to the application origin');
    const endpoint=process.env.DECISION_CHECK_BSC_RPC||'https://bsc-dataseed.bnbchain.org';
    const logsEndpoint=process.env.DECISION_CHECK_BSC_LOG_RPC||'https://bsc-rpc.publicnode.com';
    async function rpc(method,params){
        const response=await fetch(method==='eth_getLogs'?logsEndpoint:endpoint,{method:'POST',headers:{'content-type':'application/json'},
            body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:AbortSignal.timeout(10000)});
        if(!response.ok)throw new Error('RPC unavailable');
        const json=await response.json();
        if(json.error||!Object.hasOwn(json,'result'))throw new Error('RPC returned no result');
        return json.result;
    }
    if(await rpc('eth_chainId',[])!=='0x38')throw new Error('RPC is not BSC mainnet');
    const access=createBrowserAccess({audience,rpc,allowRelink:true,relinkWallet:'0x095ed8ede3da52a3645832F47e5af26c739D98c8',hasAccess:async(wallet,tokenId)=>{
        const data=iface.encodeFunctionData('hasAccess',[wallet,tokenId]);
        const code=await rpc('eth_call',[{to:ACTIVATION,data},'latest']);
        return iface.decodeFunctionResult('hasAccess',code)[0];
    }});
    createApi({access,audience,receipts:receiptDirectory?createReceipts(receiptDirectory):null,analyze:runMarketReview,activationCount:createActivationCount(rpc)})
        .listen(Number(process.env.PORT||8080),process.env.DECISION_CHECK_BIND||'127.0.0.1',()=>console.log('Decision Check web service listening'));
}
