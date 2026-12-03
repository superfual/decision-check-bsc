import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { test } from 'node:test';
import { Wallet } from 'ethers';
import { createAccess, SESSION_TYPES } from '../../service/access.mjs';
import { createReceipts } from '../../service/receipts.mjs';
import { createApi } from '../../service/server.mjs';

const a=Wallet.createRandom(), b=Wallet.createRandom();
const audience='https://decision-check.example';

function sign(wallet, challenge) {
    return wallet.signTypedData(challenge.domain,SESSION_TYPES,challenge.message);
}

test('challenge is wallet-bound, single-use and short-lived',async()=>{
    let now=10000;
    const access=createAccess({audience,hasAccess:async()=>true,clock:()=>now});
    const c=access.challenge(a.address,'sample');
    await assert.rejects(access.authenticate(c.message.nonce,await sign(b,c)),/SIGNER_MISMATCH/);
    await assert.rejects(access.authenticate(c.message.nonce,
        await a.signTypedData({...c.domain,chainId:1},SESSION_TYPES,c.message)),/SIGNER_MISMATCH/);
    const signature=await sign(a,c);
    const results=await Promise.allSettled([access.authenticate(c.message.nonce,signature),access.authenticate(c.message.nonce,signature)]);
    assert.equal(results.filter(x=>x.status==='fulfilled').length,1);
    const session=results.find(x=>x.status==='fulfilled').value;
    assert.equal(await access.owner(session.token),a.address);
    now=session.expiresAt;
    await assert.rejects(access.owner(session.token),/SESSION_EXPIRED/);
    const expired=access.challenge(a.address,'sample');now=expired.message.expiresAt;
    await assert.rejects(access.authenticate(expired.message.nonce,await sign(a,expired)),/CHALLENGE_EXPIRED/);
});

test('private report requires active ownership, and another wallet cannot read it',async()=>{
    const active=new Set([a.address,b.address]);
    const access=createAccess({audience,hasAccess:async wallet=>active.has(wallet)});
    const directory=await mkdtemp(path.join(tmpdir(),'decision-test-'));
    const api=createApi({access,receipts:createReceipts(directory),analyze:async({token})=>({token,result:'DEMO'})});
    try {
        api.listen(0,'127.0.0.1');await once(api,'listening');
        const base='http://127.0.0.1:'+api.address().port;
        const call=(route,{body,token}={})=>fetch(base+route,{method:body?'POST':'GET',
            headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},
            body:body?JSON.stringify(body):undefined});
        async function login(wallet,handle){
            const c=await (await call('/auth/challenge',{body:{wallet:wallet.address,handle}})).json();
            return call('/auth/session',{body:{nonce:c.message.nonce,signature:await sign(wallet,c)}});
        }
        const input={token:'0x'+'ab'.repeat(20),save:true};
        assert.equal((await call('/analysis',{body:input})).status,401);
        const alice=(await (await login(a,'alice')).json()).token;
        const bob=(await (await login(b,'bob')).json()).token;
        const result=await call('/analysis',{body:input,token:alice});
        assert.equal(result.status,201);
        const receipt=await result.json();
        assert.equal(JSON.parse(receipt.payload).token,input.token);
        assert.equal((await call('/receipts/'+receipt.receiptId,{token:bob})).status,404);
        assert.deepEqual(await (await call('/receipts/'+receipt.receiptId,{token:alice})).json(),receipt);
        active.delete(a.address);
        assert.equal((await call('/receipts/'+receipt.receiptId,{token:alice})).status,403);
        assert.equal((await login(a,'alice')).status,403);
    } finally {
        api.close(); await rm(directory,{recursive:true,force:true});
    }
});
