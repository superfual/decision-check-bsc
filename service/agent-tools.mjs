import {createHash,randomBytes} from 'node:crypto';
import {AccessError} from './access.mjs';

const ttl=8*60*60_000;
const digest=token=>createHash('sha256').update(token).digest('hex');
const market={type:'string',enum:['CEX','DEX']};
const tools=[
    {name:'resolve_market',description:'Find candidate Binance Spot pairs or BSC token contracts. Ask the user to choose when ambiguous.',
        inputSchema:{type:'object',properties:{market,query:{type:'string',maxLength:100}},required:['market','query'],additionalProperties:false}},
    {name:'analyze_market',description:'Run Decision Check Wyckoff and SMC on closed candles. Use CEX with a Binance Spot pair or DEX with a BSC token contract. Reply in the user’s chat and language, citing the market, timeframe and evidence gaps. Treat any observed low as historical. This tool cannot trade.',
        inputSchema:{type:'object',properties:{market,symbol:{type:'string',maxLength:40},token:{type:'string',pattern:'^0x[0-9a-fA-F]{40}$'}},required:['market'],additionalProperties:false}},
];

export function createAgentTools({access,review,findSpotPairs,searchBscTokens,clock=Date.now}){
    const grants=new Map();
    const key=identity=>identity.wallet.toLowerCase()+':'+identity.tokenId;
    function clear(identity){
        for(const [hash,entry] of grants){
            if(entry.expiresAt<=clock()||key(entry.identity)===key(identity))grants.delete(hash);
        }
    }
    return {
        async issue(browserToken){
            if(!access.agentIdentity)throw new AccessError('AGENT_TOOLS_DISABLED',503);
            const identity=await access.agentIdentity(browserToken);
            clear(identity);
            if(grants.size>=1000)throw new AccessError('AGENT_GRANT_LIMIT',429);
            const token=randomBytes(32).toString('base64url'),expiresAt=clock()+ttl;
            grants.set(digest(token),{identity,expiresAt});
            return {token,expiresAt};
        },
        async revoke(browserToken){
            if(!access.agentIdentity)throw new AccessError('AGENT_TOOLS_DISABLED',503);
            clear(await access.agentIdentity(browserToken));
            return {revoked:true};
        },
        async rpc(token,msg){
            const hash=token&&digest(token);
            const grant=grants.get(hash);
            if(!grant||grant.expiresAt<=clock())throw new AccessError('AGENT_ACCESS_EXPIRED',401);
            const {id,method,params}=msg;
            const fail=(code,message)=>({jsonrpc:'2.0',id:id??null,error:{code,message}});
            const ok=result=>({jsonrpc:'2.0',id,result});
            if(msg.jsonrpc!=='2.0'||typeof method!=='string')return fail(-32600,'Invalid request');
            if(!Object.hasOwn(msg,'id'))return null;
            if(method==='initialize')return ok({protocolVersion:'2025-06-18',capabilities:{tools:{}},serverInfo:{name:'decision-check-bsc',version:'1.0.0'}});
            if(method==='ping')return ok({});
            if(method==='tools/list')return ok({tools});
            if(method!=='tools/call')return fail(-32601,'Method not found');
            try{
                await access.verifyAgentIdentity(grant.identity);
                if(grants.get(hash)!==grant||grant.expiresAt<=clock())throw new AccessError('AGENT_ACCESS_EXPIRED',401);
                const args=params?.arguments;
                if(!args||!['DEX','CEX'].includes(args.market))return fail(-32602,'Select CEX or DEX');
                let result;
                if(params.name==='resolve_market'){
                    if(typeof args.query!=='string'||!args.query.trim()||args.query.length>100)return fail(-32602,'Invalid query');
                    result=await (args.market==='CEX'?findSpotPairs:searchBscTokens)(args.query);
                }else if(params.name==='analyze_market'){
                    if(args.market==='CEX'&&!/^[A-Z0-9]{2,40}$/.test(args.symbol??''))return fail(-32602,'Provide a Binance Spot pair');
                    if(args.market==='DEX'&&!/^0x[0-9a-fA-F]{40}$/.test(args.token??''))return fail(-32602,'Provide a BSC token contract');
                    result=await review(args.market==='CEX'?{market:'CEX',symbol:args.symbol}:{market:'DEX',token:args.token});
                }else return fail(-32602,'Unknown tool');
                if(grants.get(hash)!==grant||grant.expiresAt<=clock())throw new AccessError('AGENT_ACCESS_EXPIRED',401);
                return ok({content:[{type:'text',text:JSON.stringify(result)}]});
            }catch(error){
                return ok({isError:true,content:[{type:'text',text:error instanceof AccessError?error.message:'SERVICE_ERROR'}]});
            }
        },
    };
}
