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

let spotCatalog;
let catalogRequest;

const spotExchangeInfoHosts=['https://data-api.binance.vision','https://api.binance.com','https://api-gcp.binance.com'];
const isActiveSpotPair=row=>row.status==='TRADING'&&row.isSpotTradingAllowed===true;

async function requestSpotSymbols(symbol){
    for(const host of spotExchangeInfoHosts){
        const url=new URL('/api/v3/exchangeInfo',host);
        if(symbol)url.searchParams.set('symbol',symbol);
        else url.searchParams.set('permissions','SPOT');
        try{
            const response=await fetch(url,{signal:AbortSignal.timeout(3500)});
            if(!response.ok&&response.status!==400)throw new Error('HTTP '+response.status);
            const data=await response.json();
            if(symbol&&response.status===400&&[-1121,-1100].includes(data.code))return [];
            if(!response.ok||!Array.isArray(data.symbols))throw new Error('Invalid exchangeInfo response');
            return data.symbols.filter(isActiveSpotPair);
        }catch(err){
            console.warn('Binance Spot exchangeInfo',url.hostname,err.cause?.code??err.message);
        }
    }
    throw new AccessError('SPOT_LOOKUP_UNAVAILABLE',503);
}

async function getSpotCatalog(){
    if(spotCatalog?.expiresAt>Date.now())return spotCatalog.symbols;
    catalogRequest??=requestSpotSymbols().then(symbols=>{
        spotCatalog={symbols,expiresAt:Date.now()+300000};
        return symbols;
    }).finally(()=>{catalogRequest=undefined;});
    return catalogRequest;
}

export async function findSpotPairs(query){
    if(typeof query!=='string'||query.length>40)throw new AccessError('INVALID_CEX_SYMBOL',400);
    const term=query.trim().toUpperCase().replace(/[/_-]/g,'');
    if(!/^[\p{L}\p{N}]{1,32}$/u.test(term))throw new AccessError('INVALID_CEX_SYMBOL',400);
    try{
        const exact=(await requestSpotSymbols(term)).find(row=>row.symbol===term);
        if(exact)return {exact:term,baseAsset:exact.baseAsset,quoteAsset:exact.quoteAsset,pairs:[]};
        const symbols=await getSpotCatalog();
        const pairs=symbols.filter(row=>row.baseAsset===term||row.symbol.startsWith(term))
            .sort((a,b)=>Number(b.baseAsset===term)-Number(a.baseAsset===term)||
                Number(b.quoteAsset==='USDT')-Number(a.quoteAsset==='USDT')||a.symbol.localeCompare(b.symbol))
            .slice(0,12).map(({symbol,baseAsset,quoteAsset})=>({symbol,baseAsset,quoteAsset}));
        return {exact:null,pairs};
    }catch{throw new AccessError('SPOT_LOOKUP_UNAVAILABLE',503);}
}
