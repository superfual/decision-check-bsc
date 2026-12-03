const $=id=>document.getElementById(id);
let bearer;
const db=await new Promise((resolve,reject)=>{
    const open=indexedDB.open('decision-check-bsc',1);
    open.onupgradeneeded=()=>open.result.createObjectStore('state');
    open.onsuccess=()=>resolve(open.result);
    open.onerror=()=>reject(open.error);
});
function dbGet(){
    return new Promise((resolve,reject)=>{
        const q=db.transaction('state').objectStore('state').get('link');
        q.onsuccess=()=>resolve(q.result); q.onerror=()=>reject(q.error);
    });
}
function dbSet(value){
    return new Promise((resolve,reject)=>{
        const tx=db.transaction('state','readwrite');tx.objectStore('state').put(value,'link');
        tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    });
}
const encode=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
let linked=await dbGet();
if(linked){$('wallet').value=linked.wallet;$('handle').value=linked.handle+'.ai';$('tx').value=linked.txHash??'';}
async function post(path,payload,token){
    const response=await fetch(path,{method:'POST',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},body:JSON.stringify(payload)});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'SERVICE_ERROR');
    return data;
}
function form(id,statusId,run){
    $(id).addEventListener('submit',async event=>{
        event.preventDefault();const button=event.submitter, status=$(statusId);button.disabled=true;status.className='';status.textContent='Đang kiểm tra…';
        try{status.textContent=await run();}
        catch(error){status.className='err';status.textContent=error.message;}
        finally{button.disabled=false;}
    });
}
form('link','status',async()=>{
    const wallet=$('wallet').value.trim(),handle=$('handle').value.trim().toLowerCase().replace(/\.ai$/,'');
    let next=linked;
    if(next&&(next.wallet.toLowerCase()!==wallet.toLowerCase()||next.handle!==handle)){
        throw new Error('Trình duyệt này đã lưu khóa cho một Agent ID. Dùng hồ sơ trình duyệt khác cho ví khác.');
    }
    if(!next){
        const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
        next={wallet,handle,privateKey:pair.privateKey,publicKey:encode(await crypto.subtle.exportKey('raw',pair.publicKey))};
    }
    const plan=await post('/auth/activation',{wallet,handle,publicKey:next.publicKey});
    await dbSet(next);linked=next;$('tx').value=linked.txHash??'';
    $('call').value='Preview this exact BSC contract call with the official Binance Agentic Wallet skill. Keep the appended browser commitment. Ask me to confirm before execution. After confirmation return the transaction hash.\n'+JSON.stringify({from:wallet,...plan},null,2);
    $('instructions').hidden=false;
    return 'Gửi yêu cầu cho Agent, kiểm tra bản xem trước và xác nhận qua ví.';
});
$('copy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText($('call').value);$('status').textContent='Đã sao chép yêu cầu.';}
    catch{$('call').select();$('status').textContent='Sao chép nội dung đang được chọn.';}
});
form('join','status',async()=>{
    if(!linked)throw new Error('Tạo yêu cầu kích hoạt trong trình duyệt này trước.');
    const {privateKey,wallet,handle,publicKey}=linked;
    const txHash=$('tx').value.trim();
    const challenge=await post('/auth/challenge',{wallet,handle,publicKey,txHash});
    const signature=encode(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},privateKey,new TextEncoder().encode(challenge.message)));
    const session=await post('/auth/session',{nonce:challenge.nonce,signature});
    await dbSet({...linked,txHash});linked={...linked,txHash};bearer=session.token;$('marketPane').hidden=false;
    return 'Đã xác minh ví giữ Agent ID và quyền của trình duyệt này.';
});
$('market').addEventListener('change',()=>{
    const cex=$('market').value==='CEX';$('tokenLabel').hidden=cex;$('symbolLabel').hidden=!cex;
});
form('analyze','marketStatus',async()=>{
    $('results').hidden=true;
    const market=$('market').value;
    const report=await post('/analysis',market==='CEX'?{market,symbol:$('symbol').value.trim().toUpperCase()}:
        {market,token:$('token').value.trim()},bearer);
    const scope=report.snapshot;
    $('meta').textContent=(scope.venue??market)+' · '+(scope.scope??scope.symbol)+' · '+new Date(scope.cutoff_ms).toISOString();
    function findings(brain){
        if(brain.status!=='ANALYZED')return JSON.stringify({status:brain.status,errors:brain.errors},null,2);
        return JSON.stringify({analysisTimeframe:brain.analysis_timeframe,contextTimeframe:brain.context_timeframe,
            directions:brain.directions,evidence:brain.evidence},null,2);
    }
    $('wyckoff').textContent=findings(report.wyckoff);$('smc').textContent=findings(report.smc);$('results').hidden=false;
    return report.dex_confirmation?.status==='UNKNOWN'?'Đã phân tích. Retest hoặc bằng chứng thanh khoản DEX còn thiếu.':'Đã phân tích nến đã đóng.';
});
