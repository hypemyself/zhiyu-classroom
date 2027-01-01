'use strict';
window.ZCampus=(()=>{
 const date=()=>ZStudy.day(),stats=()=>data.study.days[date()]||{},prefs=()=>data.study.prefs;
 const target=()=>Math.max(1,Math.min(720,Number(prefs().dailyTime)||120));
 const countWords=()=>{const t=Number(prefs().target);return Number.isInteger(t)&&t>0&&t<=200&&(t!==20||prefs().grouped)?t:50};
 function daily(){
  let t=stats(),mins=Math.floor((t.seconds||0)/60),tasks=data.study.tasks.filter(x=>x.date===date()),wrong=ZPractice.listWrong().length;
  return [[`${mins} / ${target()} 分钟`,'今日学习','clock','history',mins/target()],
   [`${t.newWords||0} / ${countWords()} 词`,'今日新词','languages','words',(t.newWords||0)/countWords()],
   [tasks.length?`${tasks.filter(t=>t.done).length} / ${tasks.length} 项`:'安排任务','今日计划','calendar-check','history',tasks.filter(t=>t.done).length/(tasks.length||1)],
   [wrong?`${wrong} 题待订正`:`已掌握 ${ZPractice.all.filter(ZPractice.owned).length} 题`,'高数巩固','notebook-pen',wrong?'practice/wrong':'practice',ZPractice.all.filter(ZPractice.owned).length/(ZPractice.all.length||1)]]
 }
 function actions(){
  return `<div class="c-actions"><button data-campus="plan">${icon('sliders-horizontal',16)}目标设置</button><button data-campus="focus">${icon('timer',16)}专注计时</button></div>`
 }
 function home(){
  let gap=prefs().testDate?Math.round((Date.parse(prefs().testDate)-Date.parse(date()))/86400000):-1;
  return `<div class="bar c-today"><h2>${icon('sunrise',21)}今天${gap>=0?`<small>距目标日 ${gap} 天</small>`:''}</h2>${actions()}</div><section class="panel c-day">${daily().map(([v,k,ic,to,w])=>`<a href="#/${to}"><small>${icon(ic,16)} ${k}</small><strong>${v}</strong><div class="track"><div style="width:${Math.min(1,w)*100}%"></div></div></a>`).join('')}</section>`
 }
 function report(){
  const chapterBad=new Map();
  for(let q of ZPractice.listWrong())chapterBad.set(q.s,(chapterBad.get(q.s)||0)+1);
  const weak=[...chapterBad.entries()].sort((a,b)=>b[1]-a[1]).slice(0,4);
  const items=[...byId.values()].filter(b=>data.seen[b.id]||b.main.some(x=>data.done[x.key]));
  const badges=[['book-open','启程',Object.keys(data.done).length>=1,'完成首节课'],['calendar-days','一周一课',Object.keys(data.study.days).filter(d=>data.study.days[d].lessons>0).length>=7,'有 7 天完成课程'],['languages','百词积累',Object.values(data.study.vocab).filter(x=>x.last).length>=100,'学习 100 个不同单词'],['sigma','解题能手',ZPractice.all.filter(ZPractice.owned).length>=20,'掌握 20 道巩固题']];
  return `<section class="panel c-report"><div class="bar"><h2>今日进度</h2>${actions()}</div>
   <p>有效学习 ${Math.floor((stats().seconds||0)/60)} / ${target()} 分钟　·　新词 ${stats().newWords||0} / ${countWords()}　·　今天自评 ${ZPractice.all.filter(q=>ZPractice.rec(q.key).date===date()).length} 道高数题</p>
   <div class="c-awards">${badges.map(([ic,k,ok,t])=>`<div class="${ok?'won':''}">${icon(ic)}<span>${k}<small>${ok?'已获得':t}</small></span></div>`).join('')}</div>
   ${items.length?`<details><summary>各课程进度 · ${items.length} 门</summary>${items.map(b=>`<a href="#/book/${b.id}">${esc(b.title)}${progress(b)}</a>`).join('')}</details>`:''}
   ${weak.length?`<h3>建议回顾</h3><div class="row mini">${weak.map(([s,n])=>`<a class="btn" href="#/practice/${ZPractice.codeOf(s)}/${ZPractice.groups.get(ZPractice.codeOf(s)).find(x=>ZPractice.rec(x.key).wrong).i+1}">${s.ref} ${esc(s.title)} · ${n} 道待订正</a>`).join('')}</div>`:''}</section>`
 }
 function plan(){
  pop(`<h2>每日学习目标</h2><form class="zform" id="c-plan"><div class="row mini">${[[60,'轻松 · 1 小时'],[120,'日常 · 2 小时'],[240,'强化 · 4 小时']].map(([v,t])=>`<button class="btn" data-duration="${v}" type="button">${t}</button>`).join('')}</div><label>每天学习多少分钟<input type="number" required min="1" max="720" name="minutes" value="${target()}"></label><label>考试或目标日期（与背词计划共用）<input type="date" name="deadline" value="${esc(prefs().testDate||'')}"></label><button class="btn primary">保存设置</button></form>`);
  $$('[data-duration]').forEach(b=>b.onclick=()=>$('#c-plan input').value=b.dataset.duration);
  $('#c-plan').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);Object.assign(prefs(),{dailyTime:+f.get('minutes'),testDate:f.get('deadline')});if(persist())toast('目标已更新');route()}
 }
 let clock=null,sessionKey=KEY+'.timer';
 function saveTimer(){try{if(clock)sessionStorage.setItem(sessionKey,JSON.stringify(clock));else sessionStorage.removeItem(sessionKey)}catch{}}
 function tick(){
  const chip=$('#focus-chip');if(!chip)return;
  chip.hidden=!clock;if(!clock)return;
  let left=clock.end?Math.max(0,Math.ceil((clock.end-Date.now())/1000)):clock.left;
  if(!left&&clock.end){clock.end=0;clock.left=0;saveTimer();toast(clock.rest?'休息结束，准备继续学习':'专注完成，休息一下吧')}
  let time=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
  chip.textContent=(clock.rest?'休息':'专注')+(left?clock.end?'中　':'暂停　':'结束　')+time;
  if($('#focus-status')){$('#focus-status').textContent=chip.textContent;$('#focus-toggle').textContent=left?clock.end?'暂停':'继续':clock.rest?'新一轮专注':'休息 5 分钟'}
 }
 function focus(){
  pop(`<h2>专注计时</h2><p>在当前标签页切换课程时继续计时。学习时长按实际活动统计。</p>
   ${clock?'<h2 id="focus-status"></h2><div class="row mini"><button class="btn primary" id="focus-toggle"></button><button class="btn" id="focus-end">结束本轮</button></div>':'<form id="focus-start" class="zform"><label>专注时长（分钟）<input type="number" min="1" max="120" required value="25"></label><button class="btn primary">开始专注</button></form>'}`);
  tick();
  function run(t,rest=false){clock={end:Date.now()+t*60000,rest,left:t*60};saveTimer();tick();modal.close()}
  if(!clock){$('#focus-start').onsubmit=e=>{e.preventDefault();run(+$('#focus-start input').value)};return}
  $('#focus-end').onclick=()=>{clock=null;saveTimer();tick();modal.close()};
  $('#focus-toggle').onclick=()=>{
   if(clock.end){clock.left=Math.max(0,Math.ceil((clock.end-Date.now())/1000));clock.end=0}
   else if(clock.left)clock.end=Date.now()+clock.left*1000;
   else return clock.rest?run(25):run(5,true);
   saveTimer();tick()
  }
 }
 function note(text){
  const inline=s=>s.split(/(\$[^$\n]+\$|\x60[^\x60]+\x60|\*\*[^*]+\*\*)/g).map((x,i)=>i%2?x[0]==='$'?math(x.slice(1,-1)):x[0]==='*'?'<strong>'+esc(x.slice(2,-2))+'</strong>':'<code>'+esc(x.slice(1,-1))+'</code>':esc(x)).join('');
  return text.split('\n').map(line=>{
   let t=line.match(/^#{1,3}\s+(.+)$/);if(t)return '<h3>'+inline(t[1])+'</h3>';
   if(line.startsWith('> '))return '<blockquote>'+inline(line.slice(2))+'</blockquote>';
   return '<div>'+inline(line.replace(/^[-*]\s/,'• '))+'</div>'
  }).join('')
 }
 function init(){
  app.insertAdjacentHTML('afterend','<button hidden id="focus-chip" data-campus="focus"></button>');
  try{let c=JSON.parse(sessionStorage.getItem(sessionKey));if(c&&Number.isFinite(c.end)&&Number.isFinite(c.left)&&c.left>=0&&c.left<=7200)clock=c}catch{}
  tick();setInterval(tick,1000);
  document.addEventListener('click',e=>{
   const a=e.target.closest('[data-campus]')?.dataset.campus;
   if(a==='focus')focus();if(a==='plan')plan();
   if(a==='width'&&sectionView){prefs().narrow=!prefs().narrow;$('.paper').classList.toggle('narrow',!!prefs().narrow);persist()}
  });
  function mark(){const a=$('nav a.active');if(a&&innerWidth<760)a.parentNode.scrollLeft=a.offsetLeft-innerWidth/2+a.offsetWidth/2}
  addEventListener('hashchange',()=>requestAnimationFrame(mark));requestAnimationFrame(mark)
 }
 function leave(){document.body.classList.remove('note-print')}
 return {init,leave,home,report,note}
})();
