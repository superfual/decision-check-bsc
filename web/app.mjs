const $=id=>document.getElementById(id);
const messages = {
  "relinkNotice": ["Thử liên kết trình duyệt với superfual.ai đã kích hoạt. Hiện chỉ xem trước yêu cầu.", "Pilot for linking a browser to the already activated superfual.ai. Preview only at this stage.", "已激活的 superfual.ai 浏览器绑定试点。此阶段只预览请求。"],
  "RELINK_PILOT_ONLY": ["Luồng thử này chỉ dành cho ví superfual.ai.", "This pilot is limited to the superfual.ai wallet.", "此试点仅适用于 superfual.ai 钱包。"],
  "pilotPrepared": ["Yêu cầu đã sẵn sàng để xem trước trong ví.", "The request is ready for wallet preview.", "请求已就绪，可在钱包中预览。"],
  "contract": [
    "Contract BSC",
    "BSC contract",
    "BSC 合约"
  ],
  "title": [
    "Đọc thị trường trước khi quyết định",
    "Read the market before deciding",
    "决策前先读懂市场"
  ],
  "intro": [
    "So sánh bằng chứng Wyckoff và SMC trên Binance Spot hoặc DEX BSC.",
    "Compare Wyckoff and SMC evidence on Binance Spot or BSC DEXs.",
    "比较币安现货或 BSC 去中心化交易所的 Wyckoff 与 SMC 证据。"
  ],
  "fee": [
    "Miễn phí sử dụng. Kích hoạt một lần có phí mạng BSC.",
    "Free to use. One-time activation incurs a BSC network fee.",
    "免费使用。首次激活需支付 BSC 网络费。"
  ],
  "link": [
    "Liên kết Agent ID",
    "Link Agent ID",
    "绑定 Agent ID"
  ],
  "guide": [
    "Chuẩn bị yêu cầu tại đây. Sau đó dùng AI Agent và Binance Agentic Wallet chính thức để xem trước và xác nhận giao dịch.",
    "Prepare a request here, then use your AI agent and the official Binance Agentic Wallet to preview and confirm it.",
    "在此准备请求，再通过 AI 智能体和币安官方 Agentic Wallet 预览并确认交易。"
  ],
  "wallet": [
    "Địa chỉ Agentic Wallet trên BSC",
    "Agentic Wallet address on BSC",
    "BSC 上的 Agentic Wallet 地址"
  ],
  "prepare": [
    "Tạo yêu cầu kích hoạt",
    "Prepare activation request",
    "生成激活请求"
  ],
  "payload": [
    "Nội dung gửi cho AI Agent",
    "Request for your AI agent",
    "发给 AI 智能体的请求"
  ],
  "copy": [
    "Sao chép yêu cầu",
    "Copy request",
    "复制请求"
  ],
  "tx": [
    "Mã giao dịch kích hoạt đã xác nhận",
    "Confirmed activation transaction hash",
    "已确认的激活交易哈希"
  ],
  "join": [
    "Mở phân tích",
    "Unlock analysis",
    "解锁分析"
  ],
  "brains": [
    "Wyckoff và SMC",
    "Wyckoff and SMC",
    "Wyckoff 与 SMC"
  ],
  "market": [
    "Thị trường",
    "Market",
    "市场"
  ],
  "dex": [
    "DEX trên BSC",
    "BSC DEX",
    "BSC 去中心化交易所"
  ],
  "token": [
    "Địa chỉ token trên BSC",
    "Token address on BSC",
    "BSC 代币地址"
  ],
  "symbol": [
    "Cặp trên Binance Spot",
    "Binance Spot pair",
    "币安现货交易对"
  ],
  "analyze": [
    "Phân tích",
    "Analyze",
    "分析"
  ],
  "demoIntro": [
    "Muốn xem trước trải nghiệm?",
    "Want a preview?",
    "想先体验？"
  ],
  "demo": [
    "Mở bản demo dữ liệu mẫu",
    "Open the sample-data demo",
    "打开示例数据演示"
  ],
  "working": [
    "Đang kiểm tra…",
    "Checking…",
    "正在检查…"
  ],
  "wrongProfile": [
    "Trình duyệt này đã lưu khóa cho một Agent ID. Dùng hồ sơ trình duyệt khác cho ví khác.",
    "This browser profile already holds an Agent ID key. Use a different profile for another wallet.",
    "当前浏览器配置已保存一个 Agent ID 的密钥。其他钱包请使用不同的浏览器配置。"
  ],
  "prepared": [
    "Gửi yêu cầu cho Agent, kiểm tra bản xem trước và xác nhận qua ví.",
    "Send the request to your agent, review the preview, and confirm in the wallet.",
    "将请求发给智能体，检查预览，并在钱包中确认。"
  ],
  "copied": [
    "Đã sao chép yêu cầu.",
    "Request copied.",
    "已复制请求。"
  ],
  "select": [
    "Sao chép nội dung đang được chọn.",
    "Copy the selected text.",
    "请复制选中的文本。"
  ],
  "noKey": [
    "Tạo yêu cầu kích hoạt trong trình duyệt này trước.",
    "Prepare an activation request in this browser first.",
    "请先在此浏览器生成激活请求。"
  ],
  "verified": [
    "Đã xác minh ví giữ Agent ID và quyền của trình duyệt này.",
    "Agent ID ownership and browser access verified.",
    "已验证 Agent ID 所有权和浏览器访问权限。"
  ],
  "uncertain": [
    "Đã phân tích. Retest hoặc bằng chứng thanh khoản DEX còn thiếu.",
    "Analysis complete. DEX retest or liquidity evidence is missing.",
    "分析完成。缺少 DEX 回测确认或流动性证据。"
  ],
  "complete": [
    "Đã phân tích nến đã đóng.",
    "Closed candles analyzed.",
    "已分析收盘 K 线。"
  ],
  "ACTIVATION_LINK_NOT_CONFIRMED": [
    "Giao dịch chưa xác nhận liên kết với khóa trình duyệt. Giao dịch kích hoạt cũ không chứa cam kết khóa.",
    "This transaction does not confirm a link to the browser key. Legacy activations did not include a key commitment.",
    "这笔交易未确认与浏览器密钥的绑定。旧版激活交易未包含密钥承诺。"
  ],
  "SESSION_EXPIRED": [
    "Phiên đã hết hạn. Mở phân tích lại bằng giao dịch đã liên kết.",
    "Session expired. Unlock again with the linked transaction.",
    "会话已过期。请用已绑定的交易重新解锁。"
  ],
  "REVIEW_INPUT_OR_DATA_REJECTED": [
    "Dữ liệu hoặc đầu vào không đủ để phân tích.",
    "Market data or input was insufficient for analysis.",
    "市场数据或输入不足，无法分析。"
  ],
  "error": [
    "Không hoàn tất được yêu cầu.",
    "Could not complete the request.",
    "无法完成请求。"
  ]
};
const languages=['vi','en','zh-Hans'];
let locale=localStorage.getItem('decision-check-language') ?? 'vi';
if(!languages.includes(locale))locale='vi';
const t=key=>messages[key]?.[languages.indexOf(locale)];
const say=(element,key)=>{element.dataset.message=key;element.textContent=t(key);};
function translate(){
    document.documentElement.lang=locale;
    for(const element of document.querySelectorAll('[data-i18n]'))element.textContent=t(element.dataset.i18n);
    for(const element of document.querySelectorAll('[data-message]'))element.textContent=t(element.dataset.message);
    $('relinkNotice').textContent=t('relinkNotice');
    $('handle').placeholder=locale==='vi'?'ten.ai':'name.ai';
}
$('locale').value=locale;
$('locale').addEventListener('change',()=>{locale=$('locale').value;localStorage.setItem('decision-check-language',locale);translate();});
translate();
const pilotRelink=new URLSearchParams(location.search).get('mode')==='relink';
const enrollmentMode=pilotRelink?{mode:'relink'}:{};
if(pilotRelink){ $('relinkNotice').hidden=false; $('wallet').value='0x095ed8ede3da52a3645832F47e5af26c739D98c8'; $('handle').value='superfual.ai'; }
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
        event.preventDefault();const button=event.submitter, status=$(statusId);button.disabled=true;status.className='';say(status,'working');
        try{say(status,await run());}
        catch(error){status.className='err';say(status,t(error.message)?error.message:'error');}
        finally{button.disabled=false;}
    });
}
form('link','status',async()=>{
    const wallet=$('wallet').value.trim(),handle=$('handle').value.trim().toLowerCase().replace(/\.ai$/,'');
    let next=linked;
    if(next&&(next.wallet.toLowerCase()!==wallet.toLowerCase()||next.handle!==handle)){
        throw new Error('wrongProfile');
    }
    if(!next){
        const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
        next={wallet,handle,privateKey:pair.privateKey,publicKey:encode(await crypto.subtle.exportKey('raw',pair.publicKey))};
    }
    const plan=await post('/auth/activation',{wallet,handle,publicKey:next.publicKey,...enrollmentMode});
    await dbSet(next);linked=next;$('tx').value=linked.txHash??'';
    const agentRequest=pilotRelink?'Preview only. Do not sign or broadcast. Report the simulation and whether the full calldata is shown.':'Preview this exact BSC contract call with the official Binance Agentic Wallet skill. Keep the appended browser commitment. Ask me to confirm before execution. After confirmation return the transaction hash.';
    $('call').value=agentRequest+'\n'+JSON.stringify({from:wallet,...plan},null,2);
    $('instructions').hidden=false;
    return pilotRelink?'pilotPrepared':'prepared';
});
$('copy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText($('call').value);say($('status'),'copied');}
    catch{$('call').select();say($('status'),'select');}
});
form('join','status',async()=>{
    if(!linked)throw new Error('noKey');
    const {privateKey,wallet,handle,publicKey}=linked;
    const txHash=$('tx').value.trim();
    const challenge=await post('/auth/challenge',{wallet,handle,publicKey,txHash,...enrollmentMode});
    const signature=encode(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},privateKey,new TextEncoder().encode(challenge.message)));
    const session=await post('/auth/session',{nonce:challenge.nonce,signature});
    await dbSet({...linked,txHash});linked={...linked,txHash};bearer=session.token;$('marketPane').hidden=false;
    return 'verified';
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
    return report.dex_confirmation?.status==='UNKNOWN'?'uncertain':'complete';
});
