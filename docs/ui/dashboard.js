'use strict';

const themes = {
  light: {name:'蓝白', paper:'#fff', side:'#eaf1ff', ink:'#2754f4'},
  white: {name:'纯白', paper:'#fff', side:'#f4f4f4', ink:'#181818'},
  dark:  {name:'深蓝', paper:'#161d2b', side:'#25385a', ink:'#8eb0ff', dark:true},
  black: {name:'纯黑', paper:'#000', side:'#222', ink:'#f5f5f5', dark:true}
};
const prefKey='dunlin.preview.appearance.v1';
function loadPreferences(){
  let saved;
  try { saved=JSON.parse(localStorage.getItem(prefKey)); } catch { /* file URLs may disable storage */ }
  return {
    dashboard:saved?.dashboard!==false, dense:saved?.dense===true,
    theme:Object.hasOwn(themes,saved?.theme)?saved.theme:'light'
  };
}
const preferences=loadPreferences();
let onBoard=preferences.dashboard, lane='tasks', commandText='', plan=null;
const board=$('dashboard');
const selected=new Set();
const batches=[];
const labelForAccount=()=>account<0?'全部账号':accounts[account][0];

function applyTheme(){
  const theme=themes[preferences.theme];
  document.documentElement.dataset.theme=preferences.theme;
  document.body.classList.toggle('dense',preferences.dense);
  document.querySelector('.logo').src=`../../assets/branding/dunlin-mail-logo${theme.dark?'-light':''}.svg`;
  document.querySelector('[data-do=theme]').title=`选择主题 · ${theme.name}`;
}
function setPreference(key,value){
  preferences[key]=value;
  try {localStorage.setItem(prefKey,JSON.stringify(preferences));}
  catch {announce('浏览器未开放本地存储，偏好仅在本次预览中生效');}
  applyTheme();
  if(key==='dashboard') switchView(value);
}
function themeOptions(){
  return [false,true].map(isDark=>`<section class="theme-group">
    <h3>${icon(isDark?'moon':'sun')}${isDark?'深色':'浅色'}</h3>
    <div class="theme-choices">${Object.entries(themes).filter(([,t])=>!!t.dark===isDark).map(([id,t])=>`
      <button data-do="apply-theme" data-value="${id}" class="swatch" aria-pressed="${id===preferences.theme}" aria-label="${t.name}">
        <span class="mini" aria-hidden="true" style="--paper:${t.paper};--zone:${t.side};--tone:${t.ink}"><i></i><b>Aa</b><em></em></span>
        <span>${t.name}${icon('check')}</span>
      </button>`).join('')}
    </div>
  </section>`).join('');
}
function themeDialog(){ dialog('选择主题',themeOptions(),'appearance'); }
function options(){
  dialog('偏好设置',`<label class="option"><span>启用智能看板并设为首页<small>关闭后直接进入三栏收件箱，不影响 L2 授权。</small></span><input type="checkbox" id="dashboard-switch" ${preferences.dashboard?'checked':''}></label>
    <label class="option">紧凑邮件列表<input type="checkbox" id="density" ${preferences.dense?'checked':''}></label>
    ${themeOptions()}
    ${btn('notifications','通知设置','bell','secondary')}
    ${btn('automation','自动整理与活动记录','spark','secondary')}${btn('index','邮箱与索引状态','inbox','secondary')}
    <p>主题、首页、列表密度和通知偏好保存在本机。示例邮件、预设 AI 结果与草稿仅保留到刷新，不连接真实邮箱或模型。</p>`,'settings');
}
function switchView(dashboard, nextFolder='inbox'){
  onBoard=dashboard&&preferences.dashboard;
  taskFilter='active';lane='tasks';folder=nextFolder;selectedTag='';commandText='';plan=null;selected.clear();
  $('notice').hidden=true;
  resetList();
}
const pending=m=>!m.dismissed&&m.view==='inbox'&&(m.review||needsReply(m));
const needsAttention=m=>pending(m)||(m.view==='inbox'&&m.unread&&!m.dismissed);
const queues={
  today:['今日新信',m=>m.day==='今天'],focus:['需我处理',needsAttention],reply:['待回复',needsReply],
  attention:['未读待看',m=>needsAttention(m)&&!pending(m)],
  review:['待复核',m=>pending(m)&&m.review&&!needsReply(m)],all:['全部邮件',()=>true],
  later:['稍后处理',m=>m.view==='later'],draft:['草稿',m=>!!m.draft],
  archive:['本地归档',m=>m.view==='archive'],unread:['未读邮件',m=>m.unread],
  attachment:['有附件',m=>!!m.file],star:['星标邮件',m=>m.star]
};
const queueRows=key=>letters.filter(m=>inAccount(m)&&queues[key][1](m));
function boardRows(){
  if(query||selectedTag) return results();
  if(lane==='tasks')return [];
  const rows=queueRows(lane);
  if(lane==='focus') rows.sort((a,b)=>Number(needsReply(b))-Number(needsReply(a))||Number(b.review)-Number(a.review));
  return rows;
}
function showLane(key){
  if(key==='tasks')taskFilter='active';
  lane=key;selectedTag='';query=search.value='';tab=0;selected.clear();
  document.body.classList.remove('opened');render();
  board.querySelector('.queue-title')?.scrollIntoView({block:'nearest'});
}
function brief(){
  const active=visibleTasks().filter(t=>t.status!=='completed').length;
  const today=queueRows('today').length;
  const other=queueRows('focus').filter(m=>!pending(m)).length;
  const replies=queueRows('reply').length,review=queueRows('review').length;
  const link=(key,n,label)=>`<button class="brief-link" data-do="queue" data-value="${key}">${n} 封${label}</button>`;
  const needs=[replies&&link('reply',replies,'待回复'),review&&link('review',review,'待复核'),other&&link('attention',other,'未读待看')].filter(Boolean).join('，');
  const shortcuts=[['总结未读','book'],['起草待回复邮件','draft'],['归档订阅邮件','archive']];
  return `<section class="brief" aria-label="每日简报">
    <div class="sky-art" aria-hidden="true"></div>
    <div class="brief-copy">
      <div class="dateline">${icon('calendar')}12 月 28 日　星期一<span>·</span> 每日简报<span class="brief-time">10:45 更新</span></div>
      <h1>上午好，林川</h1>
      <p><button class="brief-link" data-do="queue" data-value="tasks">${active} 项任务待办</button>。今天收到${link('today',today,'邮件')}。${needs?`${needs}。`:'没有待处理的邮件。'}</p>
    </div>
    <form id="intent" class="command-box">
      ${icon('spark')}<input aria-label="给 Dunlin 的指令" id="command" placeholder="告诉 Dunlin 你想怎么处理邮件…" autocomplete="off" value="${esc(commandText)}" maxlength="240">
      <button type="submit" class="go" aria-label="提交指令" title="提交指令">${icon('sendUp')}</button>
    </form>
    <div class="quick-prompts">${shortcuts.map(([text,g])=>btn('prompt',text,g,'hint',text)).join('')}</div>
  </section>`;
}
function rowCard(m){
  const excerpt=query?m.body.find(line=>highlight(line).includes('<mark>')):null;
  const line=lane==='draft'&&!query?m.draft:excerpt||m.summary;
  const primary=m.draft?['draft','编辑草稿','draft']:m.view!=='inbox'?['restore','移回收件箱','undo']:pending(m)&&needsReply(m)?['suggest','AI 起草','spark']:pending(m)&&m.review?['read','核对原信','book']:['read','查看原信','book'];
  const marker=m.view!=='inbox'?folders[m.view][0]:m.dismissed?'已处理邮件':needsReply(m)?'待回复':m.review?'待复核':m.unread?'未读':m.tag;
  const name=m.title;
  return `<div class="task-line ${selected.has(m.id)?'picked':''}" data-mail="${m.id}">
    <label class="select-mail" title="选择这封邮件"><input type="checkbox" aria-label="选择 ${esc(name)}" value="${m.id}" ${selected.has(m.id)?'checked':''}>${avatar(m)}</label>
    <button class="task-copy" data-do="read" data-value="${m.id}" title="${esc(name)}">
      <span class="byline">${highlight(m.name)}${account<0?`<span class="source-account">${accounts[m.account][0]}</span>`:''}<i>·</i>${m.day==='昨天'?'昨天 ':''}${m.time}${m.file?icon('clip'):''}${m.star?`<span class="starred">${icon('star')}</span>`:''}
        <span class="flag ${pending(m)&&needsReply(m)?'reply-flag':pending(m)?'review-flag':''}">${esc(marker)}</span>
      </span>
      <strong>${highlight(m.title)}</strong><span class="excerpt">${highlight(line)}</span>
    </button>
    <div class="task-tools">${btn(primary[0],primary[1],primary[2],'task-primary',m.id)}
      ${needsAttention(m)?btn('finish','不再关注此邮件','complete','icon',m.id):m.view==='inbox'?btn('archive','本地归档','archive','icon',m.id):''}
      ${btn('quick','更多操作','more','icon',m.id)}
    </div>
  </div>`;
}
function queueView(){
  const taskMode=lane==='tasks'&&!query&&!selectedTag;
  const rows=boardRows();
  const custom=query||selectedTag||!['focus','reply','review','all'].includes(lane);
  const toolbar=`<div class="work-switch"><button data-do="queue" data-value="tasks" aria-pressed="${taskMode}">${icon('tasks')}我的任务</button><button data-do="queue" data-value="focus" aria-pressed="${!taskMode}">${icon('mail')}邮件队列</button><span class="spacer"></span>${btn('pick-source','新建任务','add','secondary')}</div>`;
  if(taskMode)return taskView(toolbar);
  const title=query?'搜索结果':selectedTag||queues[lane][0];
  for(const id of selected) if(!rows.some(m=>m.id===id))selected.delete(id);
  const tabs=['focus','reply','review','all'].map(k=>`<button data-do="queue" data-value="${k}" aria-pressed="${k===lane}">${queues[k][0]}<span>${queueRows(k).length}</span></button>`).join('');
  return `<section class="work-queue" aria-label="处理邮件">${toolbar}
    <div class="queue-title">${custom?`<div class="queue-label">${btn('queue','返回邮件队列','back','icon','focus')}<b>${esc(title)}</b><small>${rows.length} 封</small></div>`:`<div class="lane-tabs">${tabs}</div>`}
      ${rows.length?btn('select-page',rows.every(m=>selected.has(m.id))?'取消全选':'全选当前邮件','selectAll','icon'):''}</div>
    <div id="multi" aria-live="polite"></div>
    ${rows.map(rowCard).join('')||`<div class="empty">${icon(query?'search':'complete')}<b>${query?'没有匹配的邮件':'这里的邮件都处理好了'}</b>${btn('queue','查看全部邮件','mail','secondary','all')}</div>`}
  </section>`;
}
function renderSelection(){
  const el=$('multi');el.hidden=!selected.size;
  el.innerHTML=selected.size?`<strong>已选 ${selected.size} 封</strong>${btn('batch','AI 起草','spark','text','draft')}${btn('batch','归档','archive','text','archive')}${btn('batch','稍后','later','text','later')}${btn('clear-selection','清除选择','close')}`:'';
  const all=board.querySelector('[data-do=select-page]');
  if(all) all.title=all.ariaLabel=selected.size===boardRows().length?'取消全选':'全选当前邮件';
}
const mayArchive=m=>m.view==='inbox'&&!pending(m)&&!m.star&&!m.draft&&!forMail(m).some(t=>t.status!=='completed');
const subscriptions=()=>letters.filter(m=>inAccount(m)&&m.tag==='订阅'&&mayArchive(m));
function sidePanels(){
  const subs=subscriptions();
  const latest=batches.find(b=>b.scope===account&&!b.closed&&b.entries.some(a=>!a.undone));
  const suggestion=subs.length?`<div class="rec-head"><span class="stack">${subs.slice(0,3).map(avatar).join('')}</span><small>${subs.length} 封</small></div>
    <h3>将订阅邮件一起归档</h3><p>${subs.slice(0,2).map(m=>esc(m.name)).join('、')}${subs.length>2?'等':''}发来的更新均无需回复，可移入本地归档。</p>
    ${btn('prompt','预览整理方案','forward','proposal','归档订阅邮件')}`:
    `<h3>订阅邮件已整理</h3><p>当前没有可直接归档的订阅邮件。</p>${btn('queue','查看本地归档','archive','proposal','archive')}`;
  const mini=(k,g)=>{
    const rows=queueRows(k);
    return `<section class="mini-queue"><button class="panel-title" data-do="queue" data-value="${k}">${icon(g)}${queues[k][0]}<small>${rows.length}</small><span class="spacer"></span>${icon('right')}</button>
      ${rows.slice(0,2).map(m=>`<button class="small-mail" data-do="${k==='draft'?'draft':'read'}" data-value="${m.id}"><strong>${esc(m.title)}</strong><small>${esc(m.name)} · ${k==='draft'?'继续编辑':m.reminder?shortTime(m.reminder.at):'稍后提醒'}</small></button>`).join('')||'<p>暂无邮件</p>'}</section>`;
  };
  return `<div class="board-side">
    ${taskSuggestion()}
    <section class="recommendation"><h2 class="panel-title">${icon('spark')}Dunlin 建议</h2>${suggestion}</section>
    ${latest?`<div class="last-batch"><span>${esc(latest.title)} · ${latest.entries.filter(a=>!a.undone).length} 封</span>${btn('revert-batch','撤销本批','undo','text',latest.batchId)}</div>`:''}
    ${mini('later','later')}${mini('draft','draft')}
    <button class="panel-title log-link" data-do="timeline">${icon('activity')}活动记录<span class="spacer"></span>${icon('right')}</button>
  </div>`;
}
function renderBoard(reset){
  const scroll=reset?0:board.scrollTop;
  if(reset)selected.clear();
  board.innerHTML=`<div class="board-body">
    <div class="board-bar"><div class="board-name">${icon('dashboard')}智能看板</div>${btn('account',labelForAccount(),'down','scope')}
      <span class="spacer"></span><small class="demo">本地演示</small>${btn('timeline','活动记录','activity','icon')}${btn('settings','看板设置','filter','icon')}</div>
    ${brief()}
    <div class="board-grid">${queueView()}${sidePanels()}</div>
  </div>`;
  renderSelection();board.scrollTop=scroll;
}
function focusCommand(){
  document.body.classList.remove('opened');
  $('command').focus();$('command').scrollIntoView({block:'nearest'});
}
function replyText(m){
  const suggestions={
    2:'陆远，你好！\n\n品牌手册和清单已收到。我会重点看小尺寸和深色背景下的字标，周五前给你反馈。\n\n林川',
    4:'小满，你好！\n\n打样和装订明细已收到，我会对照合同核实数量，再和你确认。\n\n林川'
  };
  return m.suggestion||suggestions[m.id]||`${m.name}，你好！\n\n已收到你发来的「${m.title}」，谢谢。我会仔细看过，再和你确认下一步。\n\n林川`;
}
function openLetter(id){
  const m=byId(id);if(!m||!inAccount(m))return;
  current=id;
  dialog('查看原信',`<h2>${highlight(m.title)}</h2>
    <div class="from">${avatar(m)}<div class="truncate"><strong>${esc(m.name)}</strong><small class="address">${esc(m.email)}</small><div class="recipient">${accounts[m.account][0]} · ${m.day} ${m.time}</div></div></div>
    <div class="detail"><strong>${m.review&&pending(m)?'待复核 · 请核对原信':'邮件摘要'}</strong>${esc(m.summary)}</div>
    ${m.review&&pending(m)&&!needsReply(m)?`<div class="review-decision"><span>这封邮件需要回复吗？</span>${btn('toggle-reply','加入待回复','reply','secondary',id)}${btn('finish','无需跟进','check','plain',id)}</div>`:''}
    ${linkedTasks(m)}
    ${m.image?'<img class="banner" src="tidelands.webp" alt="东滩湿地">':''}
    <div class="body">${m.body.map(t=>`<p>${highlight(t)}</p>`).join('')}${m.signature?`<p>${esc(m.signature)}</p>`:''}</div>
    ${m.file?`<div class="file-meta">${icon('file')}${highlight(m.file)} · ${m.size}</div>`:''}
    <div class="actions">${btn('quick','更多操作','more','icon',id)}${needsAttention(m)?btn('finish','不再关注此邮件','check','icon',id):''}${btn('draft',m.draft?'编辑草稿':'手动回复','reply','secondary',id)}${btn('suggest','AI 起草','spark','primary',id)}</div>`,'mail',true);
  sheet.classList.add('mail-drawer');
}
function moreActions(m){
  dialog('处理这封邮件',`<h3>${esc(m.title)}</h3><small>${esc(m.name)} · ${accounts[m.account][0]}</small><div class="action-grid">
    ${btn('read','查看原信','book','secondary',m.id)}${btn('draft',m.draft?'编辑草稿':'手动起草','draft','secondary',m.id)}
    ${btn('suggest','AI 起草','spark','secondary',m.id)}${m.dismissed?btn('reopen','重新关注邮件','undo','secondary',m.id):btn('toggle-reply',needsReply(m)?'移出待回复':'加入待回复','reply','secondary',m.id)}
    ${btn('archive',m.view==='archive'?'移回收件箱':'本地归档','archive','secondary',m.id)}${btn('snooze',m.view==='later'?'提前恢复':'稍后处理','later','secondary',m.id)}
    ${btn('star',m.star?'取消星标':'添加星标','star','secondary',m.id)}${btn('unread',m.unread?'标为已读':'标为未读','mail','secondary',m.id)}
    ${btn('tags','修改标签','tag','secondary',m.id)}${btn('details','邮件详情','mail','secondary',m.id)}
  </div>`,'tasks');
}

// The demo uses a closed set of intents. A command can only propose changes.
const planTypes={
  archive:{title:'本地归档',field:'view',to:'archive',note:'仅更改 Dunlin 视图。星标、待办、草稿和已归档邮件会保留原状。'},
  later:{title:'稍后处理',field:'view',to:'later',note:'将所选邮件移到“稍后处理”。可在原信中模拟到期。'},
  draft:{title:'保存回复草稿',field:'draft',note:'逐封核对并编辑回复。已保存的草稿不会被覆盖，确认后只写入本地演示草稿箱。'}
};
function previewPlan(type,rows,when='明早 09:00'){
  const kind=planTypes[type];
  const candidates=rows.filter(m=>inAccount(m)&&(type==='draft'?!m.draft:type==='archive'?mayArchive(m):m.view==='inbox'));
  plan={type,when,scope:account,ids:candidates.map(m=>m.id)};
  const entries=candidates.map(m=>`<section class="proposal-row"><label><input type="checkbox" data-plan-id="${m.id}" checked><span>${esc(m.title)}<small>${esc(m.name)} · ${accounts[m.account][0]} · ${type==='draft'?'本地草稿':type==='later'?when:'收件箱 → 本地归档'}</small></span></label>
    <details><summary>核对原信</summary><p>${m.body.map(esc).join('<br>')}</p></details>
    ${type==='draft'?`<textarea aria-label="给${esc(m.name)}的回复" id="reply-${m.id}">${esc(replyText(m))}</textarea>`:''}</section>`).join('');
  dialog('预览方案 · '+kind.title,`<div class="status">${icon('layers')}<b>${labelForAccount()} · 可处理 ${candidates.length} 封</b></div><p>${kind.note}</p>
    ${entries||'<p>当前范围内没有符合条件的邮件。你可以逐封打开原信处理。</p>'}
    ${rows.length>candidates.length?`<small>已跳过 ${rows.length-candidates.length} 封不符合条件的邮件。</small>`:''}
    <div class="actions">${btn('close','取消','','secondary')}${entries?btn('apply-plan',`确认处理 ${candidates.length} 封`,'check','primary'):''}</div>`,'spark',true);
  sheet.classList.add('plan-drawer');
}
function applyPlan(){
  if(!plan||plan.scope!==account)return;
  const {type,when,ids}=plan,kind=planTypes[type];plan=null;
  const batch={batchId:`B${batches.length+1}`,title:kind.title,scope:account,entries:[]};
  for(const input of sheet.querySelectorAll('[data-plan-id]:checked')){
    const id=Number(input.dataset.planId),m=byId(id);
    if(!ids.includes(id)||!m||!inAccount(m))continue;
    const value=type==='draft'?$(`reply-${id}`).value.trim():kind.to;
    if(!value)continue;
    const patch=type==='later'?{view:value,reminder:newReminder(snoozeTimes[when])}:{[kind.field]:value};
    const entry=change(m,patch,kind.title,{batchId:batch.batchId,kind:type==='draft'?'草稿':'本地'});
    if(entry)batch.entries.push(entry);
  }
  if(!batch.entries.length){announce('未更改邮件');return;}
  batches.unshift(batch);selected.clear();render();announce(`${kind.title} · 已处理 ${batch.entries.length} 封`);
}
function revertBatch(id){
  const batch=batches.find(b=>b.batchId===id&&b.scope===account);if(!batch)return;
  const rows=batch.entries.filter(a=>!a.undone);
  const count=rows.filter(a=>undo(a.operationId)).length;
  batch.closed=true;
  render();announce(`已撤销 ${count} 项${count<rows.length?'，保留后续更改':''}`);
}
function digest(rows,title){
  dialog(title,`<p>${labelForAccount()} · ${rows.length} 封。选择任意一项查看原信。</p><div>${rows.map(m=>`<button class="row-action digest-link" data-do="read" data-value="${m.id}">${avatar(m)}<span><b>${esc(m.title)}</b><small>${esc(m.name)} · ${esc(m.summary)}</small></span>${icon('right')}</button>`).join('')||'<p>当前没有匹配的示例邮件。</p>'}</div>`,'spark',true);
}
function commandHelp(){
  dialog('向 Dunlin 提出任务',`<p>本地原型支持以下示例指令。整理操作会先展示邮件清单，确认后才会生效。</p>${['总结未读','查看待复核','查找合同','给陈知夏起草回复','归档今天的订阅邮件','明早提醒我处理待回复邮件'].map(t=>btn('prompt',t,'forward','secondary',t)).join('')}`);
}
function runCommand(text){
  const q=text.trim().replace(/[。！？?！]+$/,'').replace(/^(请|麻烦)?(帮我|替我|给我|请)/,'');commandText='';$('command').value='';
  if(!q||/发送|转发|删除|清空|不要|取消|别|禁止|不想/.test(q))return commandHelp();
  if(/^(查看|打开)?(我的任务|任务|需要我处理|待办|优先处理|有什么要做)$/.test(q))return showLane('tasks');
  if(/^(搜索|查找|找到|找一下|找出|找|搜)/.test(q)){
    const word=q.replace(/^(搜索|查找|找到|找一下|找出|找|搜)\s*/,'').replace(/的邮件$/,'');
    if(!word)return commandHelp();
    return searchFor(word);
  }
  const scoped=letters.filter(inAccount);
  const who=letters.find(m=>q.toLowerCase().includes(m.name.toLowerCase()));
  const criteria=[];
  if(who)criteria.push(m=>m.name===who.name);
  if(/选中|已选|勾选|这些/.test(q))criteria.push(m=>selected.has(m.id));
  if(/今日|今天/.test(q))criteria.push(m=>m.day==='今天');
  if(/昨日|昨天/.test(q))criteria.push(m=>m.day==='昨天');
  if(/订阅/.test(q))criteria.push(m=>m.tag==='订阅'&&m.view==='inbox');
  if(/周报/.test(q))criteria.push(m=>matches(m,'周报'));
  if(/未读/.test(q))criteria.push(queues.unread[1]);
  if(/复核/.test(q))criteria.push(queues.review[1]);
  if(/待回复|需要回复|需要我回复/.test(q))criteria.push(queues.reply[1]);
  if(/有附件|带附件/.test(q))criteria.push(queues.attachment[1]);
  const mailbox=['企业邮','QQ','163','126'].findIndex(name=>q.toUpperCase().includes(name));
  if(mailbox>=0)criteria.push(m=>m.account===mailbox);
  const rows=criteria.length?scoped.filter(m=>criteria.every(test=>test(m))):null;
  if(/归档|收好/.test(q))return rows?previewPlan('archive',rows):commandHelp();
  if(/起草|草拟|拟一封|写回复|回复给/.test(q))return rows?previewPlan('draft',rows):commandHelp();
  if(/^(查看|打开)?稍后(处理)?(的邮件)?$/.test(q))return showLane('later');
  if(/提醒|稍后/.test(q))return rows&&/明早|明天早上/.test(q)?previewPlan('later',rows):commandHelp();
  if(/总结|摘要|简报|概括/.test(q))return digest(rows||scoped.filter(m=>m.day==='今天'),q.includes('未读')?'未读摘要':'邮件简报');
  if(criteria.length>1)return digest(rows,'匹配的邮件');
  if(/待回复|待复核|稍后处理|全部邮件|草稿箱|有附件|未读/.test(q))return showLane(q.includes('待回复')?'reply':q.includes('复核')?'review':q.includes('稍后')?'later':q.includes('草稿')?'draft':q.includes('附件')?'attachment':q.includes('未读')?'unread':'all');
  if(rows)return digest(rows,'相关邮件');
  if(scoped.some(m=>matches(m,q)))return searchFor(q);
  commandHelp();
}
function boardAction(action,value){
  switch(action){
    case 'apply-theme': setPreference('theme',value);announce(`已切换到${themes[value].name}主题`);break;
    case 'queue':showLane(value);break;
    case 'read':openLetter(Number(value));break;
    case 'quick':moreActions(byId(Number(value)));break;
    case 'finish':{
      const m=byId(Number(value));
      change(m,{dismissed:true},'邮件已移出关注，关联任务保持不变');break;
    }
    case 'reopen':change(byId(Number(value)),{dismissed:false},'已重新关注邮件');break;
    case 'restore':change(byId(Number(value)),{view:'inbox'},'已移回收件箱');break;
    case 'prompt':runCommand(value);break;
    case 'select-page':{
      const rows=boardRows();if(selected.size===rows.length)selected.clear();else rows.forEach(m=>selected.add(m.id));render();break;
    }
    case 'clear-selection':selected.clear();render();break;
    case 'batch':previewPlan(value,boardRows().filter(m=>selected.has(m.id)));break;
    case 'apply-plan':applyPlan();break;
    case 'revert-batch':revertBatch(value);break;
    default:taskAction(action,value);
  }
}
board.addEventListener('submit',event=>{event.preventDefault();runCommand($('command').value);});
board.addEventListener('input',event=>{
  const target=event.target;
  if(target.id==='command')commandText=target.value;
  if(target.type!=='checkbox')return;
  const id=Number(target.value);
  if(target.checked)selected.add(id);else selected.delete(id);
  target.closest('.task-line').classList.toggle('picked',target.checked);renderSelection();
});
sheet.addEventListener('change',event=>{
  if(!event.target.hasAttribute('data-plan-id'))return;
  const count=sheet.querySelectorAll('[data-plan-id]:checked').length;
  const confirm=sheet.querySelector('[data-do=apply-plan]');confirm.disabled=!count;
  const draft=$(`reply-${event.target.dataset.planId}`);if(draft)draft.disabled=!event.target.checked;
  confirm.ariaLabel=confirm.title=`确认处理 ${count} 封`;
  confirm.innerHTML=icon('check')+confirm.title;
});
applyTheme();
render();
