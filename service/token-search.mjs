import {AccessError} from './access.mjs';

const address=/^0x[0-9a-f]{40}$/i;
const known=candidate=>candidate.poolLiquidityUsd??-1;

export function rankBscTokens(query,pairs) {
    const term=query.toLowerCase();
    const tokens=new Map();
    for(const pair of pairs){
        if(pair?.chainId!=='bsc'||!address.test(pair.pairAddress??''))continue;
        for(const [token,other] of [[pair.baseToken,pair.quoteToken],[pair.quoteToken,pair.baseToken]]){
            if(!address.test(token?.address??'')||typeof token.name!=='string'||typeof token.symbol!=='string')continue;
            const name=token.name.toLowerCase(),symbol=token.symbol.toLowerCase();
            const rank=token.address.toLowerCase()===term||symbol===term||name===term?0:
                symbol.startsWith(term)||name.startsWith(term)?1:
                symbol.includes(term)||name.includes(term)?2:-1;
            if(rank<0)continue;
            const liquidity=pair.liquidity?.usd;
            const marketCap=pair.baseToken?.address===token.address?pair.marketCap:null;
            const candidate={address:token.address,name:token.name,symbol:token.symbol,rank,
                pool:token.symbol+'/'+(other?.symbol??'?'),dex:pair.dexId??null,
                poolLiquidityUsd:Number.isFinite(liquidity)&&liquidity>=0?liquidity:null,
                marketCapUsd:Number.isFinite(marketCap)&&marketCap>=0?marketCap:null};
            const key=token.address.toLowerCase();
            if(!tokens.has(key)||known(candidate)>known(tokens.get(key)))tokens.set(key,candidate);
        }
    }
    return [...tokens.values()].sort((a,b)=>a.rank-b.rank||known(b)-known(a)||a.address.localeCompare(b.address))
        .slice(0,12).map(({rank,...token})=>token);
}

export async function searchBscTokens(query){
    if(typeof query!=='string'||query.trim().length<1||query.length>80)throw new AccessError('INVALID_TOKEN_QUERY',400);
    const term=query.trim();
    const url=new URL('https://api.dexscreener.com/latest/dex/search');
    url.searchParams.set('q',term);
    try{
        const response=await fetch(url,{signal:AbortSignal.timeout(6000)});
        if(!response.ok)throw new Error();
        const {pairs}=await response.json();
        if(!Array.isArray(pairs))throw new Error();
        return {source:'DEX Screener',tokens:rankBscTokens(term,pairs)};
    }catch{throw new AccessError('TOKEN_SEARCH_UNAVAILABLE',503);}
}
