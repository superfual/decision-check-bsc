import test from 'node:test';
import assert from 'node:assert/strict';
import {findSpotPairs} from '../../service/token-search.mjs';

const bnb={symbol:'BNBUSDT',baseAsset:'BNB',quoteAsset:'USDT',status:'TRADING',isSpotTradingAllowed:true};

test('a complete pair works without the catalog',async t=>{
    const calls=t.mock.method(globalThis,'fetch',async url=>{
        assert.equal(new URL(url).searchParams.get('symbol'),'BNBUSDT');
        return Response.json({symbols:[bnb]});
    });
    assert.deepEqual(await findSpotPairs('bnb/usdt'),{exact:'BNBUSDT',baseAsset:'BNB',quoteAsset:'USDT',pairs:[]});
    assert.equal(calls.mock.callCount(),1);
});

test('a ticker without an exact match loads pair suggestions',async t=>{
    const calls=t.mock.method(globalThis,'fetch',async url=>{
        if(new URL(url).searchParams.get('symbol')==='BNB')return Response.json({code:-1121},{status:400});
        return Response.json({symbols:[bnb]});
    });
    assert.deepEqual(await findSpotPairs('BNB'),{exact:null,pairs:[{symbol:'BNBUSDT',baseAsset:'BNB',quoteAsset:'USDT'}]});
    assert.equal(calls.mock.callCount(),2);
});

test('a Binance outage is reported without requesting the catalog',async t=>{
    const calls=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:503}));
    await assert.rejects(findSpotPairs('ETHUSDT'),/SPOT_LOOKUP_UNAVAILABLE/);
    assert.equal(calls.mock.callCount(),3);
});

test('an unavailable host falls back without requesting the catalog',async t=>{
    const calls=t.mock.method(globalThis,'fetch',async url=>{
        assert.equal(url.searchParams.get('symbol'),'SOLUSDT');
        if(url.hostname==='data-api.binance.vision')return new Response(null,{status:503});
        assert.equal(url.hostname,'api.binance.com');
        return Response.json({symbols:[{...bnb,symbol:'SOLUSDT',baseAsset:'SOL'}]});
    });
    assert.equal((await findSpotPairs('SOLUSDT')).exact,'SOLUSDT');
    assert.equal(calls.mock.callCount(),2);
});

test('concurrent requests share one lookup and its cached result',async t=>{
    const calls=t.mock.method(globalThis,'fetch',async()=>Response.json({symbols:[{...bnb,symbol:'ADAUSDT',baseAsset:'ADA'}]}));
    const results=await Promise.all([findSpotPairs('ADAUSDT'),findSpotPairs('ADA/USDT')]);
    assert.deepEqual(results[0],results[1]);
    assert.equal((await findSpotPairs('ADAUSDT')).exact,'ADAUSDT');
    assert.equal(calls.mock.callCount(),1);
});

test('a rate limit pauses fresh lookups without trying another host',async t=>{
    const calls=t.mock.method(globalThis,'fetch',async()=>new Response(null,{status:418,headers:{'Retry-After':'120'}}));
    await assert.rejects(findSpotPairs('CAKEUSDT'),/SPOT_RATE_LIMITED/);
    await assert.rejects(findSpotPairs('BTCUSDT'),/SPOT_RATE_LIMITED/);
    assert.equal(calls.mock.callCount(),1);
});
