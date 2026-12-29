'use strict';

// The mailbox and task queues have independent lifecycles. Evidence is a source paragraph.
const taskStates={open:'待处理',in_progress:'处理中',snoozed:'稍后',completed:'已完成'};
const tasks=[];
let taskFilter='active';
const visibleTasks=()=>tasks.filter(t=>t.active&&inAccount(t));
const taskById=id=>visibleTasks().find(t=>t.taskId===id);
const forMail=m=>visibleTasks().filter(t=>t.mailId===m.id);
const replyTask=m=>forMail(m).find(t=>t.isReply);
const needsReply=m=>forMail(m).some(t=>t.isReply&&t.status!=='completed');
function toggleReply(m){
  const t=replyTask(m);
  if(!t){
    addTask(m,{title:`回复${m.name}`,next:'核对原信，准备回复。',isReply:true,status:'open',evidence:0,reminder:null,dueAt:''},{title:'已加入待回复'});
  }else if(t.status==='completed'){
    change(t,taskTransition(t,'open'),'已重开待回复任务',{kind:'任务'});
  }else{
    // Removing the reply flag is not a decision to close the underlying task.
    change(t,{isReply:false},'已移出待回复，任务仍保留',{kind:'任务'});
  }
}
function taskTransition(t,status,reminder=t.reminder){
  const resumeStatus=t.status==='snoozed'?t.resumeStatus:t.status;
  return {status,reminder:status==='completed'?null:reminder,
    resumeStatus:status==='snoozed'&&resumeStatus==='in_progress'?'in_progress':'open'};
}
function addTask(m,fields,options={}){
  const t={taskId:`T${tasks.length+1}`,mailId:m.id,account:m.account,active:false};
  tasks.unshift(t);
  change(t,{active:true,resumeStatus:'open',...fields},options.title||'新建任务',{kind:'任务',...options});
  return t;
}
function seedTask(mailId,title,next,evidence,status='open',dueAt='',at='',isReply=false,options={}){
  addTask(byId(mailId),{title,next,evidence,status,dueAt,reminder:newReminder(at),isReply},
    {title:'已有任务',quiet:true,locked:true,...options});
}
seedTask(7,'核对厦门航班','核对航站楼，预留两小时办理登机。',0,'snoozed','','2027-01-07T19:00');
seedTask(4,'核对十二月印刷费用','对照合同数量检查打样和装订费用。',1);
seedTask(1,'复核阅读器布局','收起侧栏，检查间距和深色模式分隔线。',1,'in_progress');
seedTask(2,'反馈品牌手册终稿','检查小尺寸字标，周五前回复陆远。',2,'open','2026-12-31T18:00','',true);
seedTask(0,'确认周六的候鸟观测行程','核对周六安排，周四前回复陈知夏是否参加。',3,'open','2026-12-30T18:00','2026-12-29T09:00',true,
  {title:'加入待回复',kind:'L2',reason:'需要在周四前确认行程',locked:false});

function suggestionFor(m){
  if(!m.tracking||m.declined||forMail(m).some(t=>t.suggested))return null;
  const example={
    0:['准备观鸟装备','检查望远镜，出发前装好防风外套。',2],
    6:['安排周三评审','将周三下午的评审加入日程。',1],
    9:['查看新拍摄方案','核对勘景安排和一月中旬的档期。',1],
    5:['收藏海岸步道','选一段周末适合走的路线。',1]
  }[m.id];
  const [title,next,evidence]=example||[`跟进「${m.title}」`,'核对原文，确定是否需要回复。',m.body.length-1];
  return {title,next,evidence,status:'open',dueAt:'',reminder:null};
}
function taskSuggestion(){
  if(lane!=='tasks'||query||selectedTag)return '';
  const m=[0,9,5,6].map(byId).find(m=>inAccount(m)&&suggestionFor(m));
  if(!m)return '';
  const s=suggestionFor(m);
  return `<section class="recommendation"><h2 class="panel-title">${icon('spark')}任务建议</h2>
    <h3>${esc(s.title)}</h3><p>${esc(m.name)} · ${esc(m.title)}</p>
    ${btn('task-ai','预览建议','forward','proposal',m.id)}</section>`;
}
function taskView(toolbar){
  const all=visibleTasks();
  const matching=key=>all.filter(t=>key==='active'?t.status!=='completed':t.status===key);
  const tabs=Object.entries({active:'未完成',...taskStates}).map(([k,v])=>
    `<button data-do="task-filter" data-value="${k}" aria-pressed="${taskFilter===k}">${v}<span>${matching(k).length}</span></button>`).join('');
  return `<section class="work-queue" aria-label="我的任务">${toolbar}
    <div class="queue-title"><div class="lane-tabs">${tabs}</div></div><div id="multi" hidden></div>
    ${matching(taskFilter).map(t=>{
      const m=byId(t.mailId),done=t.status==='completed';
      return `<div class="task-line work-item" data-task="${t.taskId}">
        ${btn('task-done',done?'重新打开':'完成任务',done?'complete':'circle','icon task-check',t.taskId)}
        <button class="task-copy" data-do="task-detail" data-value="${t.taskId}">
          <strong>${esc(t.title)}</strong><span class="excerpt">${esc(t.next||'请确认下一步')}</span>
          <span class="byline"><span class="flag ${t.status==='in_progress'?'review-flag':t.status==='snoozed'?'reply-flag':''}">${taskStates[t.status]}</span>
            ${t.dueAt?`<span>${icon('calendar')} ${shortTime(t.dueAt)} 截止</span>`:''}
            ${t.reminder&&!done?`<span>${icon('bell')} ${reminderLabel(t.reminder)}</span>`:''}
          </span>
        </button>
        <div class="source-link"><button data-do="read" data-value="${m.id}" title="${esc(m.title)}">${avatar(m)}<span>${esc(m.name)} · 原信<small>${account<0?accounts[m.account][0]+' · ':''}${folders[m.view][0]}</small></span>${icon('right')}</button></div>
      </div>`;
    }).join('')||`<div class="empty">${icon('complete')}<b>这里还没有任务</b>${btn('pick-source','从邮件新建','add','secondary')}</div>`}
  </section>`;
}
function linkedTasks(m){
  const list=forMail(m);
  return `<section class="linked-work"><div class="work-links"><b>关联任务 · ${list.length}</b><span class="spacer"></span>
    ${btn('task-new','新建任务','add','text',m.id)}${suggestionFor(m)?btn('task-ai','AI 建议','spark','text',m.id):''}</div>
    ${list.map(t=>`<button class="row-action" data-do="task-detail" data-value="${t.taskId}"><span>${esc(t.title)}</span><small>${taskStates[t.status]}</small>${icon('right')}</button>`).join('')}
    <div class="work-links">${btn('task-track',m.tracking?'暂停 AI 跟踪':'恢复 AI 跟踪',m.tracking?'pause':'play','text',m.id)}
    ${m.tracking?'':'<small>已暂停建议，本地提醒不受影响</small>'}
    ${m.reminder?`<small>邮件稍后 · ${reminderLabel(m.reminder)}</small>${dueButton(m)}`:''}</div></section>`;
}
function pickSource(){
  dialog('从邮件新建任务',`<p>选择原信。已有任务的邮件可以继续添加。</p><div>${letters.filter(inAccount).map(m=>
    `<button class="row-action" data-do="task-new" data-value="${m.id}">${avatar(m)}<span>${esc(m.title)}<small>${esc(m.name)} · ${accounts[m.account][0]} · ${folders[m.view][0]}</small></span>${icon('right')}</button>`).join('')}</div>`,'tasks',true);
}
function sourceInfo(m){
  return `<button class="row-action" data-do="read" data-value="${m.id}">${avatar(m)}<span>${esc(m.title)}<small>${esc(m.name)} · ${accounts[m.account][0]} · ${folders[m.view][0]}</small></span>原信${icon('right')}</button>`;
}
// A draft and a fired reminder are evidence of progress, never proof of completion.
function nextProposal(t){
  const m=byId(t.mailId);
  if(!m.tracking||!['open','in_progress'].includes(t.status))return null;
  const saved=timeline.find(a=>a.mailId===m.id&&!a.undone&&a.after?.draft);
  if(m.draft&&saved?.relatedTask===t.taskId){
    return {id:saved.operationId,why:'你已保存回复草稿，尚未发送。',next:'核对草稿，在原邮箱回复后回来确认结果。'};
  }
  if(t.reminder&&hasFired(t.reminder)){
    return {id:t.reminder.eventId,why:'你设置的提醒已到。',next:t.isReply?'核对原信并准备回复，若还不能确定则改期提醒。':'核对原信要求，记录进展或调整提醒。'};
  }
  return null;
}
function reviewNext(t){
  const proposal=nextProposal(t);
  if(!proposal||proposal.id===t.reviewed)return;
  const m=byId(t.mailId);
  dialog('审阅下一步',`<h3>${esc(t.title)}</h3><p>${proposal.why} 以下为模拟建议，仅更新这件任务的下一步，不会发信、改期或结案。</p>
    <blockquote>${esc(m.body[t.evidence])}</blockquote><div class="detail"><strong>当前下一步</strong>${esc(t.next||'未设置')}</div>
    <label>建议下一步<input type="text" id="proposed-next" maxlength="180" value="${esc(proposal.next)}"></label>
    <div class="actions">${btn('next-reject','拒绝建议','','plain',t.taskId)}${btn('close','取消','','secondary')}${btn('next-accept','采纳下一步','check','primary',t.taskId)}</div>`,'spark',true);
  $('proposed-next').dataset.proposal=proposal.id;
}
function taskDetail(t){
  const m=byId(t.mailId),done=t.status==='completed';
  const proposal=nextProposal(t);
  dialog('任务详情',`<div class="work-links"><span class="tag">${taskStates[t.status]}</span><small>${t.taskId}</small><span class="spacer"></span>${btn('task-edit','编辑任务','draft','text',t.taskId)}</div>
    <h2>${esc(t.title)}</h2><div class="detail"><strong>下一步</strong>${esc(t.next||'请确认下一步')}</div>
    <div class="work-links">${icon('calendar')}截止时间（本人设定）<span class="spacer"></span>${t.dueAt?shortTime(t.dueAt):'未设置'}</div>
    <div class="work-links">${icon('bell')}本地提醒<span class="spacer"></span>${t.reminder?reminderLabel(t.reminder):'未设置'}</div>
    ${t.reminder&&!done&&!hasFired(t.reminder)?`<div class="work-links">${dueButton(t)}${btn('task-clear','取消提醒','','text',t.taskId)}</div>`:done&&t.reminder?'<small>已完成的任务不会触发提醒。</small>':''}
    <div>${sourceInfo(m)}<blockquote>${esc(m.body[t.evidence])}</blockquote></div>
    ${proposal&&proposal.id!==t.reviewed?`<div class="detail"><strong>AI 建议 · 模拟</strong>${proposal.why}${btn('review-next','审阅下一步','spark','text',t.taskId)}</div>`:m.draft?'<small>原信已有本地草稿，尚未发送。</small>':''}
    <div class="work-links">${btn('task-draft',m.draft?'编辑草稿':'起草回复','reply','text',t.taskId)}${btn('task-archive',m.view==='archive'?'移回收件箱':'本地归档','archive','text',t.taskId)}${btn('task-history','任务记录','activity','text',t.taskId)}</div>
    <div class="actions">${!done?btn('task-start',t.status==='snoozed'?'提前恢复':t.status==='in_progress'?'稍后处理':'开始处理',t.status==='in_progress'?'later':'play','secondary',t.taskId):''}
      ${btn('task-done',done?'重新打开':'完成任务',done?'undo':'check','primary',t.taskId)}</div>`,'tasks',true);
}
function taskEditor(m,t=null,ai=false){
  const fields=t||(ai?suggestionFor(m):{title:'',next:'',status:'open',evidence:m.body.length-1,dueAt:''});
  if(!fields)return;
  dialog(ai?'预览任务建议':t?'编辑任务':'新建任务',`${sourceInfo(m)}
    ${ai?'<p>AI 模拟建议，可直接修改。采纳后才会新建任务，不会更改原信。</p>':''}
    <form id="task-form">
      <label>任务名称<input type="text" name="title" required maxlength="100" value="${esc(fields.title)}" placeholder="例如：确认参会时间"></label>
      <label>下一步（可选）<input type="text" name="next" maxlength="180" value="${esc(fields.next)}" placeholder="请确认下一步"></label>
      ${t?`<label>状态<select name="status">${Object.entries(taskStates).map(([k,v])=>`<option value="${k}" ${fields.status===k?'selected':''}>${v}</option>`).join('')}</select></label>`:'<input type="hidden" name="status" value="open">'}
      <label>截止时间（本人设定，可选）<input type="datetime-local" name="dueAt" value="${fields.dueAt}"></label>
      <label>本地提醒（可选）<input type="datetime-local" name="at" value="${fields.reminder?.at||''}"></label>
      <label>原信依据<select name="evidence">${m.body.map((p,i)=>`<option value="${i}" ${fields.evidence===i?'selected':''}>第 ${i+1} 段 · ${esc(p.slice(0,15))}</option>`).join('')}</select></label>
      <blockquote id="quote">${esc(m.body[fields.evidence])}</blockquote>
      <div class="actions">${ai?btn('task-reject','拒绝建议','','plain',m.id):''}${btn('close','取消','','secondary')}<button type="submit" class="primary">${icon('check')}${ai?'采纳建议':t?'保存修改':'创建任务'}</button></div>
    </form>`,'tasks',true);
  const form=$('task-form'),inputs=form.elements;
  inputs.evidence.onchange=()=>{$('quote').textContent=m.body[inputs.evidence.value];};
  form.oninput=e=>e.target.setCustomValidity('');
  form.onsubmit=e=>{
    e.preventDefault();
    if(!inAccount(m)||ai&&!suggestionFor(m))return;
    if(!inputs.title.value.trim()){inputs.title.setCustomValidity('请填写任务名称');inputs.title.reportValidity();return;}
    const at=inputs.at.value;
    const patch={title:inputs.title.value.trim(),next:inputs.next.value.trim(),status:inputs.status.value,
      evidence:Number(inputs.evidence.value),dueAt:inputs.dueAt.value,reminder:at===fields.reminder?.at?fields.reminder:newReminder(at)};
    if(t){
      if(patch.status==='snoozed'&&(!patch.reminder||hasFired(patch.reminder))){
        if(t.status==='snoozed')patch.status=t.resumeStatus;
        else {inputs.at.setCustomValidity('请选择稍后恢复时间');inputs.at.reportValidity();return;}
      }
      Object.assign(patch,taskTransition(t,patch.status,patch.reminder));
    }
    const modified=Object.keys(patch).some(k=>patch[k]!==fields[k]);
    sheet.close();
    if(onBoard&&lane==='tasks'&&!query&&!selectedTag)taskFilter=patch.status==='completed'?'completed':'active';
    if(t){
      if(!change(t,patch,'已更新任务',{kind:'任务'}))announce('任务未更改');
    }else if(ai)addTask(m,{...patch,suggested:true},{title:modified?'修改并采纳建议':'采纳建议',kind:'建议'});
    else addTask(m,patch);
  };
}

// Advance only the chosen alarm to its trigger time. A restored alarm retains its event ID.
const fired=new Set();
const hasFired=r=>fired.has(r.eventId);
const reminderLabel=r=>`${shortTime(r.at)} ${hasFired(r)?'已触发':'提醒'}`;
function dueButton(target){
  return hasFired(target.reminder)?'':btn(target.taskId?'task-due':'mail-due','模拟到期','play','secondary',target.taskId??target.id);
}
function simulateDue(target){
  const r=target?.reminder;
  if(!r||!inAccount(target)||hasFired(r)||target.status==='completed')return;
  fired.add(r.eventId);
  record(target.account,'提醒到期 · '+shortTime(r.at),{kind:'提醒',eventId:r.eventId,mailId:target.mailId??target.id,taskId:target.taskId});
  const route=notificationCenter.deliver(target.account,target.taskId?'todo_due':'reminder',r.eventId);
  if(!target.taskId)change(target,{view:'inbox'},'稍后邮件回到收件箱',{quiet:true,locked:true,kind:'提醒'});
  else if(target.status==='snoozed')change(target,{status:target.resumeStatus},'稍后任务恢复 · '+taskStates[target.resumeStatus],{quiet:true,locked:true,kind:'提醒'});
  render();announce(`提醒到期 → ${route.recipient}`);
}
function taskAction(action,value){
  const t=taskById(value),m=byId(Number(value));
  if(m&&!inAccount(m))return;
  switch(action){
    case 'task-filter':taskFilter=value;render();break;
    case 'pick-source':pickSource();break;
    case 'task-new':taskEditor(m);break;
    case 'task-ai':taskEditor(m,null,true);break;
    case 'task-reject':if(suggestionFor(m))change(m,{declined:true},'拒绝任务建议',{kind:'建议'});break;
    case 'task-track':change(m,{tracking:!m.tracking},m.tracking?'已暂停此信的 AI 跟踪':'已恢复此信的 AI 跟踪');break;
    case 'task-detail':if(t)taskDetail(t);break;
    case 'review-next':if(t)reviewNext(t);break;
    case 'next-accept':case 'next-reject':{
      const input=$('proposed-next'),proposal=t&&nextProposal(t);
      if(!proposal||proposal.id!==input?.dataset.proposal||t.reviewed===proposal.id)return;
      const patch={reviewed:proposal.id},accepted=action==='next-accept';
      if(accepted){
        patch.next=input.value.trim();
        if(!patch.next){announce('下一步不能为空，保留原计划');return;}
      }
      change(t,patch,accepted?'已采纳下一步':'已拒绝下一步建议',{kind:'建议',reason:proposal.why});break;
    }
    case 'task-archive':if(t)toggleArchive(byId(t.mailId),t.taskId);break;
    case 'task-history':{
      if(!t)return;
      const entries=timeline.filter(a=>a.account===t.account&&(a.taskId===t.taskId||a.relatedTask===t.taskId));
      const events=new Set(entries.map(a=>a.eventId).filter(Boolean));
      const items=timeline.filter(a=>entries.includes(a)||(a.account===t.account&&events.has(a.eventId)));
      dialog('任务记录',`<h3>${esc(t.title)}</h3>${items.map(a=>`<div class="row-action log-item"><span><small>${a.time}　${a.kind}</small><b>${esc(a.title)}${a.undone?' · 已撤销':''}</b>${a.after?.next?`<small>${esc(a.after.next)}</small>`:''}</span></div>`).join('')}
        <div class="actions">${btn('task-detail','返回任务','tasks','secondary',t.taskId)}${btn('timeline','邮箱全部活动','activity','secondary',t.account)}</div>`,'activity',true);
      break;
    }
    case 'task-draft':if(t){current=t.mailId;compose(false,t.taskId);}break;
    case 'task-edit':if(t)taskEditor(byId(t.mailId),t);break;
    case 'task-clear':change(t,{reminder:null,status:t.status==='snoozed'?t.resumeStatus:t.status},'已取消任务提醒',{kind:'提醒'});break;
    case 'mail-due':simulateDue(m);break;
    case 'task-due':simulateDue(t);break;
    case 'task-start':case 'task-done':{
      if(!t)return;
      if(action==='task-start'&&t.status==='in_progress'){
        taskEditor(byId(t.mailId),t);
        const inputs=$('task-form').elements;
        inputs.status.value='snoozed';inputs.at.focus();return;
      }
      const status=action==='task-start'?(t.status==='snoozed'?t.resumeStatus:'in_progress'):(t.status==='completed'?'open':'completed');
      const reminder=t.status==='snoozed'?null:t.reminder;
      change(t,taskTransition(t,status,reminder),t.status==='completed'?'已重新打开任务':'任务 · '+taskStates[status],{kind:'任务'});break;
    }
  }
}
