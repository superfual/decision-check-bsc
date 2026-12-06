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
const spotPairCache=new Map();
const spotPairRequests=new Map();
let spotRetryAt=0;

export function deferSpotRequests(retryAfter){
    const seconds=Number(retryAfter);
    const delay=seconds>0&&Number.isFinite(seconds)?seconds*1000:60_000;
    spotRetryAt=Math.max(spotRetryAt,Date.now()+delay);
}

export function requireSpotAvailability(){
    if(Date.now()<spotRetryAt)throw new AccessError('SPOT_RATE_LIMITED',503);
}

const isActiveSpotPair=row=>row.status==='TRADING'&&row.isSpotTradingAllowed===true;

async function requestSpotSymbols(symbol){
    requireSpotAvailability();
    for(const host of spotExchangeInfoHosts){
        const url=new URL('/api/v3/exchangeInfo',host);
        if(symbol)url.searchParams.set('symbol',symbol);
        else url.searchParams.set('permissions','SPOT');
        try{
            const response=await fetch(url,{signal:AbortSignal.timeout(3500)});
            if(response.status===418||response.status===429){
                deferSpotRequests(response.headers.get('retry-after'));
                requireSpotAvailability();
            }
            if(!response.ok&&response.status!==400)throw new Error('HTTP '+response.status);
            const data=await response.json();
            if(symbol&&response.status===400&&[-1121,-1100].includes(data.code))return [];
            if(!response.ok||!Array.isArray(data.symbols))throw new Error('Invalid exchangeInfo response');
            return data.symbols.filter(isActiveSpotPair);
        }catch(err){
            if(err instanceof AccessError)throw err;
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

async function findExactSpotPair(symbol){
    const cached=spotPairCache.get(symbol);
    if(cached?.expiresAt>Date.now())return cached.pair;
    if(!spotPairRequests.has(symbol)){
        const request=requestSpotSymbols(symbol).then(symbols=>{
            const pair=symbols.find(row=>row.symbol===symbol);
            if(spotPairCache.size>=512)spotPairCache.delete(spotPairCache.keys().next().value);
            spotPairCache.set(symbol,{pair,expiresAt:Date.now()+(pair?300_000:30_000)});
            return pair;
        }).finally(()=>spotPairRequests.delete(symbol));
        spotPairRequests.set(symbol,request);
    }
    return spotPairRequests.get(symbol);
}

export async function findSpotPairs(query){
    if(typeof query!=='string'||query.length>40)throw new AccessError('INVALID_CEX_SYMBOL',400);
    const term=query.trim().toUpperCase().replace(/[/_-]/g,'');
    if(!/^[\p{L}\p{N}]{1,32}$/u.test(term))throw new AccessError('INVALID_CEX_SYMBOL',400);
    try{
        const exact=await findExactSpotPair(term);
        if(exact)return {exact:term,baseAsset:exact.baseAsset,quoteAsset:exact.quoteAsset,pairs:[]};
        const symbols=await getSpotCatalog();
        const pairs=symbols.filter(row=>row.baseAsset===term||row.symbol.startsWith(term))
            .sort((a,b)=>Number(b.baseAsset===term)-Number(a.baseAsset===term)||
                Number(b.quoteAsset==='USDT')-Number(a.quoteAsset==='USDT')||a.symbol.localeCompare(b.symbol))
            .slice(0,12).map(({symbol,baseAsset,quoteAsset})=>({symbol,baseAsset,quoteAsset}));
        return {exact:null,pairs};
    }catch(err){
        if(err instanceof AccessError)throw err;
        throw new AccessError('SPOT_LOOKUP_UNAVAILABLE',503);
    }
}
