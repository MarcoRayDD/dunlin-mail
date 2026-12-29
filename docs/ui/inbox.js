'use strict';
// Offline demo. Only interface and notification preferences are persisted.
const $ = id => document.getElementById(id);
const paths = {
  circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Z',
  bell:'M6 9a6 6 0 0 1 12 0c0 5 2.5 6 2.5 8h-17C3.5 15 6 14 6 9ZM10 20q2 3 4 0',
  dashboard:'M3 3h7v9H3zM14 3h7v5h-7zM3 16h7v5H3zM14 12h7v9h-7z',
  appearance:'M12 21a9 9 0 1 1 0-18c5 0 9 3.5 9 8 0 3-2 4-4 4h-2a1.7 1.7 0 0 0-1.4 2.6Q16 21 12 21ZM7 11h.3M10 7.5h.3M15 7.5h.3M17.5 11h.3',
  sendUp:'M12 20V4m-7 7 7-7 7 7',
  tasks:'M9 6h12M9 12h12M9 18h12M2 5l1.4 1.5L6 3.8M2 11l1.4 1.5L6 9.8M2 17l1.4 1.5L6 15.8',
  complete:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-13 0 3 3 5-6',
  selectAll:'M4 4h16v16H4zM8 12l3 3 5-6',
  review:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7.5V13m0 3v.5',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 14h1m4 0h1m-6 3h1',
  forward:'M4 12h16m-6-6 6 6-6 6',
  layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
  activity:'M3 12h4l3-8 4 16 3-8h4',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  sweep:'M3 6h12M3 11h8m-8 5h6m4 0 3 3 5-6',
  add:'M5 12h14M12 5v14',

  panel:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM9 4v16',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  filter:'M3 7h9m4 0h5M3 17h5m4 0h9M16 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-4 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  moon:'M20.5 14.3A9 9 0 0 1 9.7 3.5a9 9 0 1 0 10.8 10.8Z',
  sun:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  settings:'M10 2h4l.7 2.5 2.2 1.3 2.5-.5 2 3.4-1.8 1.9v2.8l1.8 1.9-2 3.4-2.5-.5-2.2 1.3L14 22h-4l-.7-2.5-2.2-1.3-2.5.5-2-3.4 1.8-1.9v-2.8L2.6 8.7l2-3.4 2.5.5 2.2-1.3L10 2ZM15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0Z',
  inbox:'M3 13 6.1 5.5Q6.5 4 8 4h8q1.5 0 1.9 1.5L21 13v5q0 2-2 2H5q-2 0-2-2v-5Zm0 0h5l1.6 3h4.8l1.6-3h5',
  mail:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM3 7l9 6 9-6',
  reply:'M9.5 5 3 11.5 9.5 18v-4c6.8 0 9.2.5 12 5-1.1-7-4.3-10-12-10Z',
  star:'M12 2.7l2.9 6 6.7.9-4.8 4.7 1.1 6.6-5.9-3.2-5.9 3.2 1.1-6.6-4.8-4.7 6.7-.9Z',
  later:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3.5 2',
  draft:'M13 5H5Q3 5 3 7v12q0 2 2 2h12q2 0 2-2v-8M10 11.5l8.2-8.2a1.8 1.8 0 0 1 2.5 2.5L12.5 14 9 15Z',
  archive:'M3 4h18v4H3zM4.5 8v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8M10 12h4',
  tag:'M3 5v6l10 10 8-8L11 3H5Q3 3 3 5ZM9 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  up:'m6 15 6-6 6 6', down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6', back:'m15 6-6 6 6 6',
  sort:'M3 6h12M3 11h8m-8 5h5m10-6v10m-3-3 3 3 3-3',
  clip:'m20 11-8.5 8.5a5.6 5.6 0 0 1-8-8l9-9a3.8 3.8 0 0 1 5.4 5.4L9 16.8a2 2 0 0 1-2.8-2.8l8.1-8',
  close:'M6 6l12 12M6 18 18 6', check:'m4 13 5 5L20 6',
  lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2Zm1.5 0V7a4.5 4.5 0 0 1 9 0v3M12 14v3',
  file:'M6 2h8l5 5v13q0 2-2 2H6q-2 0-2-2V4q0-2 2-2ZM14 2v6h5M8 13h7m-7 4h5',
  undo:'M9 6 4 11l5 5M4 11h10a6 6 0 0 1 6 6v2',
  pause:'M8 5v14M16 5v14', play:'M6 4v16l14-8Z',
  team:'m5 12 5-5m-5 5 5 5m9-5-5-5m5 5-5 5',
  plane:'m2 14 8-4 1-7c0-1 2-1 2 0l1 7 8 4v2l-8-2-1 5 3 2v1l-4-1-4 1v-1l3-2-1-5-8 2Z'
};
function icon(name) {
  const content = name === 'spark' ? '<path fill="currentColor" stroke="none" d="M10 2Q11 11 20 12Q11 13 10 22Q9 13 0 12Q9 11 10 2ZM19 0Q19.6 4.4 24 5Q19.6 5.6 19 10Q18.4 5.6 14 5Q18.4 4.4 19 0Z"/>' : name === 'more' ? '<g stroke="none" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></g>' : `<path d="${paths[name]}"/>`;
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${content}</svg>`;
}
const esc = str => String(str).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn = (action, label, glyph, cls='icon', value='') => `<button type="button" class="${cls}" data-do="${action}" data-value="${esc(value)}" title="${esc(label)}" aria-label="${esc(label)}">${glyph ? icon(glyph) : ''}${cls.split(' ').includes('icon')?'':esc(label)}</button>`;
const accounts = [
  ['腾讯企业邮','lin@shore.example.com','#386df3','企'],['QQ 邮箱','lin@qq.example.com','#13a8de','Q'],
  ['163 邮箱','lin@163.example.com','#e24451','易'],['126 邮箱','lin@126.example.com','#10a57d','邮']
];
const palette = {工作:'#4677ff', 财务:'#f4a337', 订阅:'#976df1', 出行:'#15b995'};
const folders = {inbox:['收件箱','inbox'], reply:['待回复','reply'], star:['星标邮件','star'], later:['稍后处理','later'], draft:['草稿箱','draft'], archive:['本地归档','archive']};
const letters = [
  {name:'陈知夏',email:'zhixia@tideline.example.com',time:'10:42',account:0,tag:'工作',unread:true,
   title:'冬季候鸟观测计划 · 行程确认',teaser:'本周六的观测路线和集合时间已经确定，期待你的加入。',image:true,
   body:['林川，你好！','这周六我们去东滩看候鸟吧。最近一批滨鹬已经抵达，早晨退潮时，能在浅滩上看到它们成群起飞。','我们计划早上 6:30 在湿地公园南门集合，沿芦苇栈道步行到观鸟台，预计 10:00 前返回。记得带上望远镜和防风外套。','麻烦你在周四前回复是否参加，我好提前安排车辆。'],
   summary:'周六 06:30 在东滩湿地公园南门集合，预计 10:00 返回。请在周四前确认是否参加。',signature:'陈知夏　/　潮汐自然观察社',
   file:'东滩观鸟路线图.pdf',size:'2.4 MB',suggestion:'知夏，你好！\n\n谢谢你发来行程。我会在周四前确认是否参加，到时再和你联系。\n\n林川'},
  {name:'Figma',review:true,email:'updates@figma.example.com',account:0,time:'10:16',tag:'工作',unread:true,logo:'figma',title:'「海岸线」设计文件有 3 条新评论',teaser:'王青在「阅读器 · 新版布局」中提到了你',body:['王青在「阅读器 · 新版布局」中提到了你。','三栏布局在小屏上的阅读效果很好，建议再试一下隐藏侧栏后的间距。另两条评论与深色主题的分隔线有关。'],summary:'有 3 条新评论，主要涉及侧栏间距和深色模式。'},
  {name:'陆远',email:'yuan@studio.example.com',time:'09:48',account:0,tag:'工作',star:true,title:'品牌手册终稿，请查收',teaser:'这版更新了图标和字体，附上交付清单。',file:'品牌资产交付清单.pdf',size:'804 KB',body:['林川，早上好！','这版更新了图标和字体，附上交付清单。深色背景上的字标也已经调整过，辛苦看看小尺寸效果。','合同里列出的三个交付项都已包含，请在本周五之前给我反馈。'],summary:'品牌手册与交付清单已更新，周五前需反馈小尺寸图标效果。'},
  {name:'GitHub',email:'dev@github.example.com',account:1,time:'09:21',tag:'订阅',logo:'code',unread:true,title:'[shoreline] Release v2.4.0',teaser:'A new version is available. See what changed…',body:['A new version of shoreline is available.','This release improves offline support, adds keyboard navigation, and fixes a rendering issue in dark mode.'],summary:'新版本改进了离线支持、键盘导航以及深色模式的显示。'},
  {name:'许小满',review:true,email:'man@print.example.com',account:0,time:'08:56',tag:'财务',title:'十二月印刷费用对账单',teaser:'附件中是本月印刷项目的费用明细，请核对。',file:'12月对账单.xlsx',size:'86 KB',body:['林川，你好！','附件中是本月印刷项目的费用明细，包含样张打样和折页装订。实际印刷数已按合同附件的最新数量结算。','如有疑问，请随时联系我。'],summary:'本月对账单包含打样和装订两项费用，按合同最新数量结算。'},
  {name:'岛屿来信',email:'letter@isle.example.com',time:'08:12',account:2,tag:'订阅',logo:'isle',title:'岛屿来信 028｜冬天的海岸',teaser:'从港口沿着海堤走，风里有一点盐的味道。',body:['从港口沿着海堤走，风里有一点盐的味道。','这期来信里，我们记录了三段沿海步道、一间旧书店和一座修复中的小灯塔。'],summary:'本期手记推荐三段沿海步道和港口旧书店。'},
  {name:'唐安',email:'tang@shore.example.com',account:0,time:'18:20',day:'昨天',tag:'工作',unread:true,title:'一月项目排期更新',teaser:'下个月的工作计划我整理在一起了。',body:['下个月的工作计划我整理在一起了。','第一个星期完成调研，第二个星期集中处理视觉和内容。周三下午的评审照常进行。'],summary:'下月前两周分别安排调研和视觉设计。'},
  {name:'云际旅行',email:'trip@air.example.com',account:3,time:'16:34',day:'昨天',tag:'出行',logo:'plane',star:true,title:'上海 → 厦门 · 出行提醒',teaser:'请确认您的航班时间和出发航站楼。',body:['请确认您的航班时间和出发航站楼。','航班预计 1 月 8 日 10:20 起飞，请提前两小时抵达机场。'],summary:'1 月 8 日 10:20 起飞，建议 08:20 前到达机场。'},
  {name:'读写周刊',email:'weekly@read.example.com',account:2,time:'14:30',day:'昨天',tag:'订阅',logo:'weekly',title:'第 52 期 · 一年里的十二本书',teaser:'编辑部选择了今年最想重读的十二本书。',body:['编辑部选择了今年最想重读的十二本书。','这次从一本关于湿地的自然笔记开始，邀请你和我们一起观察身边的四季。'],summary:'编辑部年度书单已发布，主题是自然和旅行。'},
  {name:'宋知行',email:'xing@atelier.example.com',account:1,time:'11:22',day:'昨天',tag:'工作',title:'新的拍摄方案',teaser:'请查看新的勘景安排。',body:['请查看新的勘景安排。','摄影棚的合同已经归档，现场拍摄时间先定在一月中旬。'],draft:'知行，你好！\n\n谢谢你发来的拍摄安排，我看完后再回复。',summary:'现场拍摄暂定一月中旬。'},
  {name:'潮汐日报',email:'news@tide.example.com',account:2,time:'08:02',tag:'订阅',logo:'isle',view:'archive',title:'本周滩涂观察记录',teaser:'本周记录到 42 种鸟类。',body:['本周共记录到 42 种鸟类，其中包括滨鹬、白鹭和黑尾塍鹬。'],summary:'本周记录到 42 种鸟类。'},
  {name:'行旅手记',email:'journey@notes.example.com',account:3,time:'07:36',tag:'出行',logo:'plane',title:'出行前的行李清单',teaser:'打包时，别忘记这些物品。',body:['打包时，别忘记望远镜、充电器和防风外套。'],summary:'出门前检查观测设备和衣物。'}
].map((m,id)=>({id,view:'inbox',day:'今天',star:false,review:false,dismissed:false,tracking:true,reminder:null,draft:'',...m}));
let current=0, folder='inbox', account=-1, tab=0, reverse=false, query='', selectedTag='', timer, nextID=letters.length;
const automation=[true,false,true,true];
const timeline=[];
let operationSeq=0, eventSeq=0;
const nextEventId=()=>`event-${++eventSeq}`;
const snoozeTimes={'今天 16:00':'2026-12-28T16:00','明早 09:00':'2026-12-29T09:00','下周一 09:00':'2027-01-04T09:00'};
const newReminder=at=>at?{at,eventId:nextEventId()}:null;
const shortTime=at=>at.slice(5).replace('-','/').replace('T',' ');
const search=$('search'), sheet=$('sheet');
const photo=(i)=>{
  const [bg,shirt,hair,skin]=[['#f8d8c6','#227873','#362c38','#ffdfc7'],['#c8def1','#5462a8','#293249','#ffdbb4'],['#ffe3b6','#cf714e','#523c35','#ffddb5'],['#d4e5ff','#365186','#232d3b','#e9b18e']][i%4];
  return `<span class="avatar" style="--bg:${bg};overflow:visible"><svg viewBox="0 0 40 40" style="width:100%;height:100%;border-radius:50%;stroke:none" aria-hidden="true"><path fill="${hair}" d="${i%2?'M10 20C5 10 12 4 19 5Q25 2 29 7Q34 6 30 20Z':'M7 29Q8 26 8 19C7 2 27 0 31 14Q32 26 35 30L22 35Z'}"/><path fill="${shirt}" d="M3 43Q5 28 19 28Q35 28 37 43Z"/><path fill="${skin}" d="M16 24V30Q21 34 24 30V24Z"/><rect fill="${skin}" x="11" y="8" width="18" height="20" rx="9"/><path fill="${hair}" d="${i%2?'M10 17Q6 8 15 7Q27 1 30 11V18L26 12Q19 16 13 13L10 17Z':'M10 23Q6 12 16 7Q30 3 31 21Q26 18 21 11Q19 16 12 18L10 23Z'}"/><g fill="${hair}"><circle cx="16.5" cy="19" r="1"/><circle cx="24" cy="19" r="1"/></g><path d="M18 23q2 1.8 4 0" stroke="#ad604c" stroke-width="1.2"/>${i%2?'<path stroke="#424860" stroke-width="1" d="M13 17h6v3q-3 3-6 0ZM21 17h6v3q-3 3-6 0ZM19 18h2"/>':''}</svg></span>`;
};
function avatar(m) {
  if (!m.logo) return photo(({0:0,2:1,4:2,6:3,9:1})[m.id]||0);
  const [bg,art]=({
    figma:['#22242b','<svg viewBox="0 0 20 28" style="stroke:none;height:67%;width:66%"><path fill="#fb542c" d="M10 1H6a4.3 4.3 0 1 0 0 8.6h4Z"/><path fill="#ff8e86" d="M10 1h4a4.3 4.3 0 1 1 0 8.6h-4Z"/><path fill="#a461fb" d="M10 9.6H6a4.3 4.3 0 1 0 0 8.6h4Z"/><circle fill="#24baff" cx="14.3" cy="13.9" r="4.3"/><path fill="#20d699" d="M10 18.2H6a4.3 4.3 0 1 0 4 4.3Z"/></svg>'],
    code:['#222936',icon('team')],isle:['#13867f','岛'],plane:['#4979ed',icon('plane')],weekly:['#845bb9','读']
  })[m.logo];
  return `<span class="avatar" style="--bg:${bg};--fg:white">${art}</span>`;
}
const byId=id=>letters.find(m=>m.id===id);
const message=()=>byId(current);
const inAccount=m=>account<0||m.account===account;
const inFolder=(m,f)=>['inbox','archive','later'].includes(f)?m.view===f:f==='reply'?needsReply(m):!!m[f];
const totalFor=f=>letters.filter(m=>inAccount(m)&&inFolder(m,f)&&(f!=='inbox'||m.unread)).length;
const currentActions=()=>timeline.filter(a=>!a.undone&&a.kind==='L2'&&inAccount(a));
const accountBadge=a=>`<span class="acct" style="--c:${a[2]}">${a[3]}</span>`;
const termList=()=>query.match(/(?:[^\s"]+|"[^"]*")+/g)||[];
function matches(m,term) {
  const token=term.replaceAll('"','').toLowerCase();
  const colon=token.indexOf(':');
  const fields={body:m.body.join(' '),subject:m.title,from:m.name+' '+m.email,to:accounts[m.account][1],filename:m.file||'',label:m.tag};
  if(colon<0) return Object.values(fields).some(v=>v.toLowerCase().includes(token));
  const field=token.slice(0,colon),value=token.slice(colon+1);
  if(field==='has') return value==='attachment'&&!!m.file;
  if(field==='is') return value==='unread'?m.unread:value==='starred'&&m.star;
  if(field==='in') return m.view===value||folders[m.view][0]===value;
  if(['after','before'].includes(field)) {
    const date=m.day==='今天'?'2026-12-28':'2026-12-27';
    return field==='after'?date>=value:date<value;
  }
  return Object.hasOwn(fields,field)&&fields[field].toLowerCase().includes(value);
}
function results() {
  const terms=termList();
  const items=letters.filter(m=>inAccount(m)&&(query?terms.every(t=>matches(m,t)):selectedTag?m.tag===selectedTag:inFolder(m,folder))&&(!tab||[true,m.unread,!!m.file,inFolder(m,'reply')][tab]));
  return reverse?items.reverse():items;
}
function highlight(text) {
  const word=termList().map(t=>t.replaceAll('"','').replace(/^[a-z]+:/i,'')).find(t=>t&&text.toLowerCase().includes(t.toLowerCase()));
  if(!word) return esc(text);
  const idx=text.toLowerCase().indexOf(word.toLowerCase());
  return esc(text.slice(0,idx))+'<mark>'+esc(text.slice(idx,idx+word.length))+'</mark>'+esc(text.slice(idx+word.length));
}
function nav() {
  const row=(key,label,picture,value,active,n='')=>`<button class="nav-item ${active?'current':''}" data-do="${key}" data-value="${value}" aria-pressed="${active}">${picture}${label}<span class="badge">${n||''}</span></button>`;
  $('navigation').innerHTML=(preferences.dashboard?row('board','智能看板',icon('dashboard'),'',onBoard):'')+
    Object.entries(folders).map(([f,[label,g]])=>row('folder',label,icon(g),f,!onBoard&&!selectedTag&&!query&&folder===f,totalFor(f))).join('')+
    '<div class="group-label">邮箱账户</div>'+ accounts.map((a,i)=>row('account-set',a[0],accountBadge(a),i,account===i,letters.filter(m=>m.account===i&&m.view==='inbox'&&m.unread).length)).join('')+
    '<div class="group-label">标签</div>'+ Object.entries(palette).map(([t,c])=>row('label',t,`<i class="pin" style="--c:${c}"></i>`,t,selectedTag===t&&!query)).join('');
  const enabled=account<0?automation.some(Boolean):automation[account];
  $('state-dot').style.background=enabled?'var(--green)':'var(--muted)';
  $('auto-count').innerHTML=(enabled?'今日已整理 '+currentActions().length+' 封':'自动整理已暂停')+icon('right');
}
function render(reset=false){
  notificationCenter.updateBell();
  $('dashboard').hidden=!onBoard;
  $('browse').hidden=$('reader').hidden=onBoard;
  document.body.classList.toggle('board-mode',onBoard);
  document.title=`Dunlin Mail · ${onBoard?'智能看板':query?'搜索结果':selectedTag||folders[folder][0]}（交互原型）`;
  $('sync').innerHTML='<i></i>'+(account<0?'已同步':accounts[account][0]+' · 已同步');
  if(onBoard){ nav();renderBoard(reset);return; }
  const rows=results();
  if(!rows.some(m=>m.id===current)) current=rows[0]?.id??-1;
  nav();
  $('folder').textContent=query?'搜索结果':selectedTag||folders[folder][0];
  $('total').textContent=rows.length;
  $('tabs').innerHTML=['全部','未读','有附件','待回复'].map((l,i)=>`<button class="${tab===i?'active':''}" aria-pressed="${tab===i}" data-do="tab" data-value="${i}">${l}</button>`).join('');
  $('letters').innerHTML=rows.map((m,i)=>{
    const day=i&&m.day!==rows[i-1].day?`<div class="day">${m.day}</div>`:'';
    const excerpt=query?m.body.find(line=>highlight(line).includes('<mark>'))||m.teaser:folder==='draft'?m.draft:m.teaser;
    return day+`<button class="row ${m.id===current?'active':''} ${m.unread?'unread':''}" data-do="open" data-value="${m.id}" aria-pressed="${m.id===current}">${avatar(m)}<span class="line-content"><span class="sender"><strong>${highlight(m.name)}</strong><span class="spacer"></span>${m.file?icon('clip'):''}${m.star?`<span class="starred">${icon('star')}</span>`:''}<time>${m.time}</time></span><span class="subject">${highlight(m.title)}</span><span class="preview">${highlight(excerpt)}</span></span></button>`;
  }).join('')||`<div class="empty">${icon('search')}<b>没有匹配的邮件</b>${btn('home','返回收件箱','','secondary')}</div>`;
  if(reset) $('letters').scrollTop=0;
  reader(rows);
}
function reader(rows) {
  const m=message(),i=rows.indexOf(m);
  if(!m){document.body.classList.remove('reading'); $('reader').innerHTML=`<div class="empty"><img src="../../assets/branding/dunlin-mail-mark.svg" alt="">选择一封邮件阅读</div>`;return;}
  const activeDraft=folder==='draft'&&!query&&m.draft;
  const ctl=(action,txt,g)=>btn(action,txt,g);
  const next=(direction,disabled)=>`<button class="icon" data-do="${direction}" ${disabled?'disabled':''} aria-label="${direction==='up'?'上一封':'下一封'}">${icon(direction)}</button>`;
  $('reader').innerHTML=`<div class="toolbar">
    ${btn('back','返回列表','back','icon back')}${ctl('archive',m.view==='archive'?'移回收件箱':'本地归档',m.view==='archive'?'inbox':'archive')}${ctl('snooze',m.view==='later'?'恢复到收件箱':'稍后处理','later')}${ctl('tags','修改标签','tag')}
    <div class="sep"></div>${ctl('unread',m.unread?'标为已读':'标为未读','mail')}${ctl('details','邮件详情','more')}
    <div class="spacer"></div><span class="position">${i+1} / ${rows.length}</span>${next('up',!i)}${next('down',i===rows.length-1)}
  </div>
  <div class="scroll"><article>
    <div class="message-top"><h2>${highlight(m.title)}</h2><div class="spacer"></div>${btn('star',m.star?'取消星标':'添加星标','star','icon '+(m.star?'starred':''))}</div>
    <div class="tags"><button class="tag" data-do="tags">${esc(m.tag)}</button>${inFolder(m,'reply')?`<button class="tag warm" data-do="resolve">${icon('reply')}待回复</button>`:''}${m.view!=='inbox'?`<span class="tag green">${m.view==='later'?m.reminder?shortTime(m.reminder.at):'稍后处理':'本地归档'}</span>`:''}</div>
    <div class="from">${avatar(m)}<div class="truncate"><strong>${esc(m.name)}</strong><small class="address">${m.email}</small><div class="recipient">发给我 · ${accounts[m.account][0]}</div></div><div class="spacer"></div><time>${m.day} ${m.time}</time></div>
    ${activeDraft?`<div class="summary"><b>本地草稿</b><p style="white-space:pre-wrap">${esc(m.draft)}</p></div>`:`<div class="summary"><button data-do="summary" aria-expanded="true">${icon('spark')}Dunlin 摘要<span class="spacer"></span>${icon('up')}</button><p>${esc(m.summary)}</p></div>`}
    ${linkedTasks(m)}
    ${m.image?'<img class="banner" src="tidelands.webp" alt="晨光下飞过东滩湿地的候鸟">':''}
    <div class="body">${m.body.map(t=>`<p>${highlight(t)}</p>`).join('')}</div>
    ${m.signature?`<div class="signature">${esc(m.signature)}</div>`:''}
    ${m.file?`<button class="attachment" data-do="details">${icon('file')}<span class="truncate">${highlight(m.file)}</span><small>${m.size}</small></button>`:''}
  </article></div>
  <div class="foot">${btn('draft',m.draft?'编辑草稿':'起草回复','reply','primary')}${btn('suggest','AI 起草','spark','secondary')}<small>${icon('lock')}本地演示</small></div>`;
}
function announce(text,undo='') {
  const notice=$('notice'); clearTimeout(timer);notice.hidden=false;
  notice.innerHTML=esc(text)+(undo?btn('undo','撤销','undo','text',undo):'');
  timer=setTimeout(()=>notice.hidden=true,4500);
}
// Operations are addressed by immutable IDs, never by the current timeline position.
function record(aid,title,fields={}) {
  const entry={operationId:`op-${++operationSeq}`,batchId:null,account:aid,title,
    time:new Date().toLocaleTimeString('zh-CN',{hour12:false}),kind:'本地',...fields};
  timeline.unshift(entry);
  return entry;
}
function change(target,patch,title,options={}) {
  if(!target||!inAccount(target))return;
  if(patch.view&&patch.view!=='later')patch={...patch,reminder:null};
  const before={},after={};
  for(const [key,value] of Object.entries(patch)){
    if(target[key]===value)continue;
    before[key]=target[key];after[key]=value;
  }
  if(!Object.keys(after).length)return;
  Object.assign(target,after);
  const entry=record(target.account,title,{mailId:target.mailId??target.id,taskId:target.taskId,
    before,after,...options});
  if(!entry.batchId&&entry.kind!=='L2'&&!options.quiet){render();announce(title,entry.operationId);}
  return entry;
}
function canUndo(entry){
  if(!entry?.after||entry.undone||entry.locked||!inAccount(entry))return false;
  const target=entry.taskId?taskById(entry.taskId):byId(entry.mailId);
  if(!target)return false;
  if(entry.before.reminder&&hasFired(entry.before.reminder)&&entry.before.status==='snoozed')return false;
  const keys=Object.keys(entry.after);
  if(keys.some(key=>target[key]!==entry.after[key]))return false;
  if(entry.after.reminder&&hasFired(entry.after.reminder))return false;
  if(entry.after.active&&timeline.some(a=>a.relatedTask===entry.taskId&&!a.undone&&a.after))return false;
  // A subsequent edit can have returned to the same value. Protect it as well.
  return !timeline.slice(0,timeline.indexOf(entry)).some(other=>!other.undone&&other.after&&
    other.taskId===entry.taskId&&other.mailId===entry.mailId&&
    (entry.after.active||keys.some(k=>Object.hasOwn(other.after,k))));
}
function undo(operationId){
  const entry=timeline.find(a=>a.operationId===operationId);
  if(!canUndo(entry))return false;
  const target=entry.taskId?taskById(entry.taskId):byId(entry.mailId);
  Object.assign(target,entry.before);entry.undone=true;
  record(entry.account,'撤销 · '+entry.title,{kind:'撤销',mailId:entry.mailId,taskId:entry.taskId,
    undoOf:operationId,batchId:entry.batchId,relatedTask:entry.relatedTask});
  return true;
}
change(byId(11),{view:'later',reminder:newReminder(snoozeTimes['明早 09:00'])},'移至稍后处理',{kind:'L2',reason:'非紧急出行提醒'});
change(byId(10),{view:'archive'},'移入本地归档',{kind:'L2',reason:'命中订阅周报模板'});
function dialog(title,html,g='spark',drawer=false) {
  sheet.className=drawer?'drawer':'';
  sheet.innerHTML=`<div class="sheetbar">${icon(g)}<h2 id="sheet-name">${title}</h2>${btn('close','关闭','close')}</div><div class="inner">${html}</div>`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
}
function toggleArchive(m,relatedTask){
  const archived=m.view==='archive';
  change(m,{view:archived?'inbox':'archive'},archived?'已移回收件箱':'已移入本地归档',{relatedTask});
}
function compose(ai=false,taskId=''){
  const m=message();
  if(!m)return;
  const existing=m.draft;
  const suggested=replyText(m);
  dialog(ai?'AI 起草回复':'本地回复草稿',`<p>收件人　${esc(m.name)} &lt;${m.email}&gt;</p><h3>Re: ${esc(m.title)}</h3><textarea aria-label="回复正文" id="editor" placeholder="写下你的回复…">${esc(ai?suggested:existing)}</textarea><p>${ai?'预设回复示例，未调用模型。':''}仅在此页面暂存，刷新会重置，不会发送邮件。</p><div class="actions">${btn('close','取消','','plain')}${btn('save','保存草稿','draft','primary')}</div>`,'draft');
  $('editor').dataset.taskId=taskId;
  $('editor').focus();
}
function activity(aid=account<0?(onBoard?0:message()?.account??0):account,filter='all'){
  if(!accounts[aid]||!inAccount({account:aid}))return;
  sheet.dataset.aid=aid;sheet.dataset.filter=filter;
  const items=timeline.filter(a=>a.account===aid&&(filter==='all'||a.kind===filter));
  const auto=items.filter(a=>a.kind==='L2'&&canUndo(a));
  const tabs=[['all','全部活动'],['L2','L2 自动整理']].map(([key,name])=>
    `<button data-do="activity-filter" data-value="${key}" aria-pressed="${filter===key}">${name}</button>`).join('');
  dialog('活动记录',`${account<0?`<label>邮箱账号<select id="activity-account">${accounts.map((a,i)=>`<option value="${i}" ${aid===i?'selected':''}>${a[0]}</option>`).join('')}</select></label>`:''}
    <div class="status">${icon('spark')}<span><b>L2 · ${automation[aid]?'运行中':'已暂停'}</b><br><small>${accounts[aid][0]}</small></span>${btn('pause',automation[aid]?'暂停':'恢复',automation[aid]?'pause':'play','secondary',aid)}</div>
    <p>仅在 Dunlin 内整理，不改变网页邮箱。所有操作与通知均为本地模拟。</p>
    ${btn('simulate','模拟收到订阅周报','mail','primary',aid)}
    <div class="lane-tabs">${tabs}</div>
    <div>${items.map(a=>{
      const m=byId(a.mailId),task=a.taskId&&taskById(a.taskId);
      const detail=[task?.title||m?.name,a.reason,a.batchId&&'批次 '+a.batchId].filter(Boolean).join(' · ');
      const link=task?btn('task-detail','查看任务','','text',task.taskId):m?btn('read','查看原信','','text',m.id):'';
      const state=a.undone?'<small>已撤销</small>':a.after&&!a.locked?canUndo(a)?btn('undo','撤销','','text',a.operationId):'<small>已更改</small>':'';
      return `<div class="row-action log-item" data-operation="${a.operationId}"><span><small>${a.time}　${a.kind}</small><b>${esc(a.title)}</b>${detail?`<small>${esc(detail)}</small>`:''}${link}</span>${state}</div>`;
    }).join('')||'<p>今天还没有相关记录。</p>'}</div>
    ${auto.length?btn('undo-all',`仅撤销 L2 自动整理（${auto.length}）`,'undo','secondary'):''}${account<0&&automation.some(Boolean)?btn('pause-all','暂停所有账号的自动整理','pause','plain'):''}`,'activity',true);
}
function resetList(){tab=0;query=search.value='';document.body.classList.remove('opened','reading');render(true);}
function goHome(){account=-1;current=letters[0].id;switchView(preferences.dashboard);}
function selectMessage(id){current=id;render();document.body.classList.add('reading');document.querySelector('.row.active')?.scrollIntoView({block:'nearest'});}
function orderChange(delta){const items=results(),m=items[items.indexOf(message())+delta];if(m)selectMessage(m.id);}
function pickAccount(){
  dialog('邮箱账户',`<div>${[['全部账号','查看统一收件箱','#2754f4','全'],...accounts].map((a,i)=>`<button class="row-action" data-do="account-set" data-value="${i-1}">${accountBadge(a)}<span>${a[0]}<small>${a[1]}</small></span>${icon(i-1===account?'check':'right')}</button>`).join('')}</div>${btn('settings','偏好设置','settings','secondary')}<p>林川 · 本地演示账户</p>`,'inbox');
}
function showAssistant(){
  if(onBoard){focusCommand();return;}
  const m=message();
  dialog('Dunlin 助手',`<p>选择一个示例任务，体验助手如何使用当前邮件。</p>${m?`<div class="detail"><strong>${esc(m.title)}</strong>${esc(m.summary)}</div>${btn('suggest','起草一封回复','draft','secondary')}`:''}${btn('contracts','查找正文中提到合同的邮件','search','secondary')}${btn('automation','查看今日自动整理','spark','secondary')}<p>本地交互演示 · 使用预设结果，不会请求模型。</p>`,'spark',true);
}
function filters(){
  dialog('搜索条件',`<label>关键词<input type="text" id="query-input" value="${esc(query)}" placeholder="例如 合同、观鸟、body:滨鹬"></label><label>发件人<input type="text" id="from-input" placeholder="姓名或邮箱地址"></label><label class="option">仅查有附件的邮件<input type="checkbox" id="with-file"></label><p>搜索范围为${account<0?'全部账号':accounts[account][0]}，包含本地归档和稍后处理的邮件。支持 body:、from:、subject:、filename: 与双引号短语。</p><div class="actions">${btn('clear','重置','','plain')}${btn('run-search','查看结果','search','primary')}</div>`,'filter');
}
function searchFor(value){query=value.trim();search.value=value;tab=0;document.body.classList.remove('opened','reading');render(true);}
function act(action,value) {
  if(value!=null && ['archive','snooze','star','unread','toggle-reply','tags','details','draft','suggest','finish','restore','read','quick'].includes(action) && value!==''){
    const target=byId(Number(value));
    if(!target||!inAccount(target))return;
    current=target.id;
  }
  const m=message();
  if(sheet.open&&!['pause','simulate','undo','undo-all'].includes(action)) sheet.close();
  if(onBoard&&action==='assistant')document.body.classList.remove('opened');
  switch(action) {
    case 'close':break;
    case 'home':switchView(false);break;
    case 'board':switchView(true);break;
    case 'menu':document.body.classList.toggle(innerWidth>1100?'collapsed':'opened');break;
    case 'settings':options();break;
    case 'notifications':notificationCenter.open();break;
    case 'theme':themeDialog();break;
    case 'account':pickAccount();break;
    case 'account-set':account=Number(value)===account?-1:Number(value);switchView(onBoard);break;
    case 'folder':switchView(false,value);break;
    case 'label':selectedTag=selectedTag===value?'':value;folder='inbox';lane='all';resetList();break;
    case 'tab':tab=Number(value);render(true);break;
    case 'sort':reverse=!reverse;render(true);announce(reverse?'较早的邮件在前':'最新邮件在前');break;
    case 'open':selectMessage(Number(value));if(folder==='draft'&&!query)compose();break;
    case 'back':document.body.classList.remove('reading');break;
    case 'up':orderChange(-1);break;
    case 'down':orderChange(1);break;
    case 'star':change(m,{star:!m.star},m.star?'已取消星标':'已添加星标');break;
    case 'unread':change(m,{unread:!m.unread},m.unread?'本地标为已读':'本地标为未读');break;
    case 'resolve':toggleReply(m);break;
    case 'archive':toggleArchive(m);break;
    case 'snooze':
      if(m.view==='later') change(m,{view:'inbox'},'已恢复');
      else dialog('稍后处理',`<p>将邮件移至“稍后处理”。可在原信中模拟到期。</p>${Object.keys(snoozeTimes).map(x=>btn('remind',x,'later','secondary',x)).join('')}`,'later');break;
    case 'remind':change(m,{view:'later',reminder:newReminder(snoozeTimes[value])},'稍后处理 · '+value);break;
    case 'tags':dialog('修改本地标签',`<div>${Object.keys(palette).map(t=>`<button class="row-action" data-do="tag-set" data-value="${t}"><i class="pin" style="--c:${palette[t]}"></i><span>${t}</span>${icon(m.tag===t?'check':'right')}</button>`).join('')}</div>`,'tag');break;
    case 'tag-set':change(m,{tag:value},'已更新标签');break;
    case 'details':dialog('邮件详情',`<h3>${esc(m.title)}</h3><p>发件人　${m.email}<br>收件人　${accounts[m.account][1]}<br>收到于　${m.day} ${m.time}<br>本地位置　${folders[m.view][0]}</p>${m.file?`<div class="detail">${esc(m.file)} · ${m.size}<br><small>示例附件，仅展示文件信息</small></div>`:''}${m.dismissed?btn('reopen','重新关注邮件','undo','secondary',m.id):btn('toggle-reply',needsReply(m)?'移出待回复':'加入待回复','reply','secondary')}`,'mail');break;
    case 'toggle-reply':toggleReply(m);break;
    case 'summary':{
      const el=document.querySelector('.summary p'),button=el.previousElementSibling;
      el.hidden=!el.hidden;button.setAttribute('aria-expanded',String(!el.hidden));button.lastElementChild.outerHTML=icon(el.hidden?'down':'up');break;
    }
    case 'draft':compose();break;
    case 'suggest':compose(true);break;
    case 'save':{
      const draft=$('editor').value.trim();
      if(!change(m,{draft},draft?'已保存至本地演示草稿箱':'已清空这份草稿',{kind:'草稿',relatedTask:$('editor').dataset.taskId}))announce('草稿未更改');
      break;
    }
    case 'activity-filter':activity(Number(sheet.dataset.aid),value);break;
    case 'automation':activity(undefined,'L2');break;
    case 'timeline':activity(value?Number(value):undefined);break;
    case 'pause-all':
      if(account!==-1)return;
      automation.forEach((on,i)=>{if(on)record(i,'暂停 L2 自动整理');});
      automation.fill(false);render();announce('所有账号已暂停自动整理');break;
    case 'pause':{
      const aid=Number(value);automation[aid]=!automation[aid];
      record(aid,(automation[aid]?'恢复':'暂停')+' L2 自动整理');
      render();activity(aid,sheet.dataset.filter);break;
    }
    case 'simulate':{
      const a=Number(value),ok=automation[a];
      const demo={...byId(10),account:a,draft:'',star:false,review:false,dismissed:false,tracking:true,reminder:null,tag:'订阅',id:nextID++,time:'刚刚',title:`潮汐日报 · 订阅周报 ${letters.filter(x=>x.time==='刚刚').length+1}`,view:'inbox',unread:true};
      letters.unshift(demo);
      const delivery=notificationCenter.deliver(a,'mail',nextEventId());
      if(ok) change(demo,{view:'archive'},'自动归档周报',{kind:'L2',reason:'命中订阅模板'});
      render();activity(a,sheet.dataset.filter);
      const summary=ok?'新周报已自动归档。':'已暂停整理，新周报保留在收件箱。';
      sheet.querySelector('.inner p').textContent=summary+`模拟通知去向为${delivery.recipient}。`;break;
    }
    case 'undo':{
      if(undo(value)){render();if(sheet.open)activity(Number(sheet.dataset.aid),sheet.dataset.filter);else announce('已撤销操作');}
      else {sheet.close();announce('内容已发生更改，保留当前状态');}break;
    }
    case 'undo-all':{
      const count=timeline.filter(a=>a.kind==='L2'&&a.account===Number(sheet.dataset.aid)).filter(a=>undo(a.operationId)).length;
      sheet.close();render();announce(`已撤销 ${count} 项整理，保留手动更改`);break;
    }
    case 'assistant':showAssistant();break;
    case 'contracts':searchFor('body:合同');break;
    case 'filters':filters();break;
    case 'clear':searchFor('');break;
    case 'run-search':{
      const from=$('from-input').value.trim();searchFor([$('query-input').value.trim(),from?`from:"${from}"`:'',$('with-file').checked?'has:attachment':''].filter(Boolean).join(' '));break;
    }
    case 'index':dialog('本地索引',`<p>演示邮件已全部索引，可按主题、正文、发件人和附件名搜索。</p><div>${accounts.map((a,i)=>`<div class="row-action">${accountBadge(a)}<span>${a[0]}</span>${letters.filter(m=>m.account===i).length} 封 ${icon('check')}</div>`).join('')}</div>${btn('account','切换账户','inbox','secondary')}`,'search');break;
    default:boardAction(action,value);break;
  }
}
for(const el of document.querySelectorAll('[data-icon]')){
  el.innerHTML=icon(el.dataset.icon);if(el.ariaLabel)el.title=el.ariaLabel;
}
$('contours').innerHTML=Array.from({length:16},(_,i)=>`<path d="M-5 ${85+i*1.7}C85 ${60+i*2} 105 ${112+i} 156 ${63+i*1.3}S200 ${30+i*3} 244 ${12+i*4}"/>`).join('');
document.querySelector('.profile').innerHTML=photo(3);
$('home').onclick=goHome;
document.addEventListener('click',e=>{
  const item=e.target.closest('[data-do]');
  if(item) act(item.dataset.do,item.dataset.value);
  else if(e.target===sheet){ const b=sheet.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close(); }
});
search.addEventListener('input',()=>searchFor(search.value));
sheet.addEventListener('input',e=>{
  if(e.target.id==='activity-account')activity(Number(e.target.value),sheet.dataset.filter);
  if(e.target.id==='density')setPreference('dense',e.target.checked);
  if(e.target.id==='dashboard-switch')setPreference('dashboard',e.target.checked);
});
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(sheet.open){if(e.key==='Enter'&&['query-input','from-input'].includes(e.target.id))act('run-search');return;}
  if(e.target.id==='command'){if(e.key==='Escape')e.target.blur();return;}
  if(e.key==='Escape'){if(query)searchFor('');document.body.classList.remove('opened','reading');search.blur();return;}
  if(e.target===search){if(e.key==='Enter'){search.blur();if(onBoard){const hit=boardRows()[0];if(hit)openLetter(hit.id);}else if(message())selectMessage(current);}return;}
  if(e.key==='/'||(e.ctrlKey&&e.key==='k')){e.preventDefault();search.focus();}
  if(e.ctrlKey&&e.key==='j'){e.preventDefault();showAssistant();}
  if(!onBoard&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();orderChange(e.key==='ArrowUp'?-1:1);}
});
