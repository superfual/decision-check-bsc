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
    await assert.rejects(findSpotPairs('BNBUSDT'),/SPOT_LOOKUP_UNAVAILABLE/);
    assert.equal(calls.mock.callCount(),3);
});

test('an unavailable host falls back without requesting the catalog',async t=>{
    const calls=t.mock.method(globalThis,'fetch',async url=>{
        assert.equal(url.searchParams.get('symbol'),'BNBUSDT');
        if(url.hostname==='data-api.binance.vision')return new Response(null,{status:503});
        assert.equal(url.hostname,'api.binance.com');
        return Response.json({symbols:[bnb]});
    });
    assert.equal((await findSpotPairs('BNBUSDT')).exact,'BNBUSDT');
    assert.equal(calls.mock.callCount(),2);
});
