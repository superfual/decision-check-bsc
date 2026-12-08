import test from 'node:test';
import assert from 'node:assert/strict';
import {createActivationCount} from '../../service/activation-count.mjs';
import {ACTIVATION} from '../../service/access.mjs';

test('count advances over confirmed activations and deduplicates wallets',async()=>{
    const head=137992941;
    let calls=0;
    const count=createActivationCount(async(method,params)=>{
        if(method==='eth_blockNumber')return '0x'+head.toString(16);
        calls++;
        const [filter]=params;
        assert.equal(parseInt(filter.fromBlock,16),137992896);
        assert.equal(parseInt(filter.toBlock,16),head-20);
        const event=wallet=>({address:ACTIVATION,blockNumber:filter.toBlock,topics:[filter.topics[0],'0x'+'0'.repeat(24)+wallet]});
        const newWallet=event('1'.repeat(40));
        return [newWallet,newWallet,event('095ed8ede3da52a3645832f47e5af26c739d98c8')];
    });
    assert.equal(count().count,31);
    assert.equal(count().count,31);
    await new Promise(resolve=>setImmediate(resolve));
    assert.deepEqual(count(),{count:32,throughBlock:head-20});
    assert.equal(calls,1);
});
