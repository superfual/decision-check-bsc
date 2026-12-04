import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {AccessError} from '../../service/access.mjs';
import {createApi} from '../../service/server.mjs';

test('agent tool discovery and analysis stay scoped to a verified Agent ID',async t=>{
    let active=true;
    const report={wyckoff:{status:'ANALYZED'},smc:{status:'ANALYZED'}};
    const access={
        async agentIdentity(token){
            assert.equal(token,'browser');
            return {wallet:'0xabc',tokenId:'7'};
        },
        async verifyAgentIdentity(){
            if(!active)throw new AccessError('AGENT_ID_ACTIVATION_REQUIRED',403);
        },
        async owner(token){
            if(token!=='browser')throw new AccessError('SESSION_EXPIRED');
        },
    };
    const api=createApi({access,audience:'https://example.com',analyze:async input=>{
        assert.deepEqual(input,{market:'CEX',symbol:'BNBUSDT'});
        return report;
    }});
    t.after(()=>new Promise(resolve=>api.close(resolve)));
    api.listen(0,'127.0.0.1');
    await once(api,'listening');
    const origin='http://127.0.0.1:'+api.address().port;
    const post=(path,token,payload,headers={})=>fetch(origin+path,{method:'POST',
        headers:{authorization:'Bearer '+token,'content-type':'application/json',...headers},
        body:JSON.stringify(payload)});
    const rpc=(token,method,params,headers)=>post('/mcp',token,{jsonrpc:'2.0',id:1,method,params},headers);
    assert.equal((await rpc('browser','tools/list')).status,401);
    const {token}=await (await post('/agent/access','browser',{})).json();
    assert.equal((await rpc(token,'tools/list',{}, {origin:'https://bad.example'})).status,403);
    assert.equal((await (await rpc(token,'initialize')).json()).result.protocolVersion,'2025-06-18');
    assert.deepEqual((await (await rpc(token,'tools/list')).json()).result.tools.map(tool=>tool.name),['resolve_market','analyze_market']);
    const params={name:'analyze_market',arguments:{market:'CEX',symbol:'BNBUSDT'}};
    const response=await (await rpc(token,'tools/call',params)).json();
    assert.deepEqual(JSON.parse(response.result.content[0].text),report);
    assert.equal((await post('/analysis',token,{market:'CEX',symbol:'BNBUSDT'})).status,401);
    assert.ok((await (await rpc(token,'tools/call',{...params,name:'execute_trade'})).json()).error);
    active=false;
    assert.equal((await (await rpc(token,'tools/call',params)).json()).result.content[0].text,'AGENT_ID_ACTIVATION_REQUIRED');
    await post('/agent/revoke','browser',{});
    assert.equal((await rpc(token,'tools/call',params)).status,401);
});
