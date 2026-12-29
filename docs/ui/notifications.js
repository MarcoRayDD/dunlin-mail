'use strict';

// Demo clients represent paired MCP hosts. Neither connection nor permission comes from storage.
const notificationCenter = (() => {
  const clients = [
    {id:'desk',name:'工作助手',accounts:[0,1,2,3],state:'online'},
    {id:'travel',name:'出行助手',accounts:[0,3],state:'online'}
  ];
  const states = {online:'已连接',offline:'已断开',incompatible:'不支持通知',denied:'通知权限已撤销',declined:'拒绝接管'};
  const labels = {mail:'新邮件',reminder:'稍后到期',todo_due:'任务提醒'};
  const key = 'dunlin.preview.notifications.v1';
  const last = new Map();
  const decisions = new Map();
  let testId = 0;
  let selectedAccount = 0;
  let testKind = 'mail';
  let stored;
  try {stored=JSON.parse(localStorage.getItem(key));} catch { /* Use session defaults. */ }
  const settings = accounts.map(([,address])=>{
    const saved=stored?.[address];
    return {enabled:saved?.enabled!==false, only:saved?.only===true,
      target:typeof saved?.target==='string'?saved.target:clients[0].id,
      fallback:saved?.fallback===true};
  });
  function save(){
    const options=Object.fromEntries(accounts.map(([,address],i)=>[address,settings[i]]));
    try {localStorage.setItem(key,JSON.stringify(options));return true;}
    catch {return false;}
  }
  function status(client,aid){
    if(!client)return '未配对';
    if(client.state==='offline'||client.state==='incompatible')return states[client.state];
    return client.accounts.includes(aid)?states[client.state]:'此邮箱未授权';
  }
  function resolve(aid){
    const cfg=settings[aid];
    if(!cfg.enabled)return {channel:'silent',title:'通知已关闭',reason:'保留邮件列表和未读角标。'};
    if(!cfg.only)return {channel:'local',title:'Dunlin 本机提醒',reason:'新邮件、邮件稍后到期和任务提醒由本机发出。'};
    const client=clients.find(c=>c.id===cfg.target);
    if(client?.state==='online'&&client.accounts.includes(aid)){
      return {channel:'agent',id:client.id,title:client.name,reason:'仅此 Agent 提醒。Dunlin 不弹窗、不响铃。'};
    }
    const reason=`${client?.name||'原 Agent'}${status(client,aid)==='已断开'?'已断开':' · '+status(client,aid)}。`;
    return cfg.fallback
      ? {channel:'local',title:'已切回本机提醒',reason:reason+'恢复后由指定 Agent 接收新事件。'}
      : {channel:'silent',title:'暂时静默',reason:reason+'保留未读角标，不转给其他 Agent。'};
  }
  function updateBell(){
    const bell=$('notifications');
    const active=settings.filter((_,i)=>inScope(i)&&resolve(i).channel==='agent').length;
    const waiting=settings.filter((cfg,i)=>inScope(i)&&cfg.enabled&&cfg.only&&resolve(i).channel!=='agent').length;
    bell.dataset.status=waiting?'waiting':active?'agent':'local';
    bell.title=`通知设置 · ${active} 个邮箱由 Agent 提醒`+(waiting?`，${waiting} 个待接管`:'');
  }
  function inScope(aid){return account<0||account===aid;}
  // Once claimed, an event is never re-routed on reconnect or preference changes.
  function deliver(aid,kind,eventId){
    const eventKey=`${aid}/${kind}/${eventId}`;
    if(decisions.has(eventKey))return decisions.get(eventKey);
    const route=resolve(aid);
    const recipient=route.channel==='agent'?route.title:route.channel==='local'?'Dunlin 本机':'静默';
    const result={recipient,channel:route.channel,kind:labels[kind]};
    decisions.set(eventKey,result);
    last.set(aid,result);
    record(aid,`${result.kind} → ${recipient}`,{kind:'通知路由',eventId,reason:route.reason});
    return result;
  }
  function switchControl(id,title,description,checked){
    return `<label class="option notify-switch"><span>${title}<small>${description}</small></span><input role="switch" type="checkbox" id="${id}" aria-label="${title}" ${checked?'checked':''}></label>`;
  }
  function receipt(){
    const result=last.get(selectedAccount);
    if(!result)return '尚未模拟通知。';
    const counts=result.channel==='agent'?'Agent 1 · 本机 0':result.channel==='local'?'Agent 0 · 本机 1':'Agent 0 · 本机 0';
    return `<strong>上次模拟 · ${result.kind} → ${result.recipient}</strong><small>${counts}</small>`;
  }
  function open(aid=account<0?0:account){
    selectedAccount=aid;
    dialog('通知设置','<div id="notify-options"></div>','bell',true);
    sheet.classList.add('notifications');
    paint();
  }
  function paint(focusId='',saved=true){
    const aid=selectedAccount,cfg=settings[aid],route=resolve(aid);
    const client=clients.find(c=>c.id===cfg.target);
    const clientRows=clients.map(c=>`<option value="${c.id}" ${c===client?'selected':''} ${!c.accounts.includes(aid)?'disabled':''}>${c.name} · ${status(c,aid)}</option>`).join('');
    const options=$('notify-options');
    options.innerHTML=`<label>邮箱账号<select id="notify-account">${accounts.map(([name],i)=>inScope(i)?`<option value="${i}" ${i===aid?'selected':''}>${name}</option>`:'').join('')}</select></label>
      <section class="delivery-state ${route.channel}" role="status">${icon(route.channel==='agent'?'spark':'bell')}<div><small>当前通知方式</small><h3>${route.title}</h3><p>${route.reason}</p></div></section>
      ${switchControl('alerts-enabled','接收邮件通知','新邮件、邮件稍后到期和任务提醒',cfg.enabled)}
      ${cfg.enabled?switchControl('agent-only','仅由已连接的 Agent 通知','只交给指定的 MCP 客户端，不向其他连接广播。',cfg.only):''}
      ${cfg.enabled&&cfg.only?`<label>接收通知的 Agent<select id="notify-client">${client?'':'<option selected disabled>原 Agent 不可用，请重新选择</option>'}${clientRows}</select></label>
        ${switchControl('notify-fallback','接管失败时改用本机提醒','关闭时保持静默。重连后只处理新事件。',cfg.fallback)}
        <p class="privacy">${icon('lock')}<span>仅提供事件类型和匿名事件标识，不含发件人、主题或正文。通知权限不授予读信权限。</span></p>`:''}
      <section class="test-notification">
        <h3>模拟通知</h3><p>仅演示通知去向，不连接真实 Agent 或发送系统提醒。</p>
        ${cfg.enabled&&cfg.only&&client?`<label>模拟「${client.name}」状态<select id="notify-state">${Object.entries(states).map(([id,name])=>`<option value="${id}" ${id===client.state?'selected':''}>${name}</option>`).join('')}</select></label>`:''}
        <div class="test-actions"><select aria-label="测试事件" id="notify-kind">${Object.entries(labels).map(([id,name])=>`<option value="${id}" ${testKind===id?'selected':''}>${name}</option>`).join('')}</select><button type="button" id="test-route" class="primary">${icon('play')}测试通知</button></div>
        <div id="test-result" aria-live="polite">${receipt()}</div>
      </section>
      ${saved?'':'<p role="alert">浏览器未开放存储，本次设置只在当前页面生效。</p>'}`;
    updateBell();
    if(focusId)$(focusId)?.focus({preventScroll:true});
  }
  sheet.addEventListener('change',event=>{
    if(!event.target.closest('#notify-options'))return;
    const {id,value,checked}=event.target,cfg=settings[selectedAccount];
    switch(id){
      case 'notify-account':selectedAccount=Number(value);break;
      case 'alerts-enabled':cfg.enabled=checked;break;
      case 'agent-only':cfg.only=checked;break;
      case 'notify-client':cfg.target=value;break;
      case 'notify-fallback':cfg.fallback=checked;break;
      case 'notify-state':clients.find(c=>c.id===cfg.target).state=value;break;
      case 'notify-kind':testKind=value;return;
      default:return;
    }
    const preference=['alerts-enabled','agent-only','notify-client','notify-fallback'].includes(id);
    paint(id,!preference||save());
  });
  sheet.addEventListener('click',event=>{
    if(!event.target.closest('#test-route'))return;
    deliver(selectedAccount,testKind,`test-${++testId}`);
    $('test-result').innerHTML=receipt();
  });
  return {open,deliver,updateBell};
})();
