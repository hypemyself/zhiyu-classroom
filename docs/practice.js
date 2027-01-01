'use strict';
window.ZPractice=(()=>{
 const titles=['向量代数与空间解析几何','多元函数微分法及其应用','重积分','曲线积分与曲面积分','无穷级数'];
 const levels=['基础','进阶','综合'], causes=['概念不清','方法选错','计算失误','漏掉条件','还没思路'];
 const byKey=new Map(), groups=new Map(),chapters=new Map(), all=[];
 const saved=()=>data.study.drills||{},rec=k=>saved()[k]||{},listWrong=()=>all.filter(x=>rec(x.key).wrong);
 const stat=x=>{const v=rec(x.key);return v.wrong?'待订正':v.wins?'已掌握':v.draft?'草稿':'未练'};
 const owned=q=>stat(q)==='已掌握',label=q=>q.kind||levels[q.level];
 function init(low,...banks){
  if(!Array.isArray(low)&&low&&Object.keys(low).length){
   const book={id:'tjlower',title:'高等数学 · 第七版下册精讲',edition:'第 7 版 · 下册',author:'同济大学数学系',desc:'从向量与空间几何到级数。',chapters:titles.map((title,i)=>({title,num:i+8,id:'ch'+String(i+8).padStart(2,'0'),sections:[]}))};
   for(let [ref,s] of Object.entries(low).sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}))){
    let [n,k]=ref.split('.').map(Number);book.chapters[n-8].sections.push({...s,ref,id:'lesson'+k});
   }
   addBook(book,S('math'))
  }
  const bank=Object.assign({},...banks);
  for(const b of [byId.get('tongji7'),byId.get('tjlower')])if(b)for(const c of b.chapters){
   chapters.set(c.num,c);
   for(const s of c.sections){
    const qs=(bank[s.ref]||[]).map((q,i,a)=>({...q,key:s.ref+'-'+(i+1),s,i,level:i===a.length-1?2:i<Math.floor(a.length/2)?0:1}));
    groups.set(s.ref,qs);for(const q of qs){all.push(q);byKey.set(q.key,q)}
   }
  }
 }
 function valid(d){
  const count=n=>Number.isSafeInteger(n)&&n>=0&&n<1e8;
  return d===undefined||!!d&&typeof d==='object'&&!Array.isArray(d)&&Object.entries(d).every(([k,x])=>byKey.has(k)&&x&&typeof x==='object'&&!Array.isArray(x)&&
   (x.draft===undefined||typeof x.draft==='string'&&x.draft.length<=1800)&&
   (x.reason===undefined||causes.includes(x.reason))&&(x.wrong===undefined||typeof x.wrong==='boolean')&&
   (x.wins===undefined||count(x.wins))&&(x.tries===undefined||count(x.tries))&&
   (x.date===undefined||typeof x.date==='string'&&/^\d{4}-\d\d-\d\d$/.test(x.date)))
 }
 const editable=k=>((data.study.drills??={})[k]??={});
 const path=qs=>'#/practice/set/'+qs.map(x=>x.key).join(',');
 function sample(qs,n){let copy=qs.slice();for(let i=copy.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy.slice(0,n)}
 const resume=qs=>qs.find(q=>rec(q.key).draft&&!rec(q.key).tries)||qs.find(q=>!rec(q.key).tries)||qs.find(q=>!owned(q))||qs[0];
 function entry(l){
  const s=l.sec,qs=groups.get(codeOf(s));
  if(l.b.id==='tongji'&&chapters.has(+l.ch.num))return `<a class="p-more" href="#/practice/edition/8/${l.ch.num}">${icon('notebook-pen')}第 ${l.ch.num} 章巩固练习 ${icon('arrow-right',17)}</a>`;
  if(!qs?.length)return '';
  const i=resume(qs).i;
  return `<div class="p-more"><div><strong>课后巩固 · ${qs.length} 题</strong><small>已掌握 ${qs.filter(owned).length} / ${qs.length}　·　提示、答案与分步解析</small></div><a class="btn primary" href="#/practice/${codeOf(s)}/${i+1}">${icon('pen-line',16)}${qs.some(x=>rec(x.key).tries)?'继续练习':'开始练习'}</a></div>`
 }
 function links(){return `<div class="p-fast"><a href="#/book/tj8">${icon("book-open")}第八版精讲</a><a href="#/book/tongji7">${icon('book-open')}第七版上册</a><a href="#/book/tjlower">${icon('book-open')}第七版下册</a><a href="#/practice">${icon('notebook-pen')}高数巩固题库</a><a href="#/space">${icon('box')}空间图解</a></div>`}
 function lower(b){
  let l=lessons.get(data.seen[b.id]?.key)||b.all.find(x=>!data.done[x.key])||b.all[0];
  screen(`${crumbs('<a href="#/books/math">高等数学</a>','第七版下册精讲')}<section class="panel p-hero"><div><small>同济大学数学系 · 第七版下册</small><h1>高等数学同步精讲</h1><p>5 章 · ${b.all.length} 节　从空间坐标到傅里叶级数</p><div class="row mini"><a class="btn primary" href="${href(l)}">${icon('book-open')}${data.seen[b.id]?'继续学习':'开始学习'}　${l.sec.ref}</a><a class="btn" href="#/space">三维图解</a></div></div>${surface()}</section>
  ${links()}<div class="bar"><h2>下册目录</h2><button class="btn" data-act="expand">全部展开</button></div><section class="catalog panel tj-main">${progress(b)}${catalog(b,null)}</section>
  <p class="hint">按<a class="external" target="_blank" rel="noreferrer" href="https://xuanshu.hep.com.cn/front/book/findBookDetails?bookId=59cf6e8dba9eb884cf822dc2">高等教育出版社下册目录</a>组织的原创讲义和练习，可按节号对照阅读。上下册与第八版分别记录进度。</p>`,b.title)
 }
 function lowerReader(l){
  let {sec:s,ch}=l,p=t=>para(t,true);
  return `<div class="tj-reader"><a class="tj-lead" href="#/book/tjlower">同济高数 · 第七版下册　/　${titleCh(ch)}</a>
  <h1>${s.ref}　${esc(s.title)}</h1>${ZEighth.compare(l)}<div class="v2-goal"><strong>学完这一节</strong>${p(s.goal)}</div>
  <section class="lesson tjlesson" id="s${l.i}"><h2>概念讲解</h2>${p(s.text)}<h2>公式与推导</h2><div class="formula">${math(s.formula,true)}</div>
  <ol class="tj-steps">${s.derive.map((v,i)=>`<li><span>${i+1}</span><div>${p(v)}</div></li>`).join('')}</ol>
  <a class="p-more" href="#/space/${ch.num}">${icon('box')}本章交互图解 · ${ZSpace.name(ch.num)} ${icon('arrow-right')}</a>
  <h2>分步例题</h2><div class="example">${p(s.example)}</div>${p(s.explain)}
  <div class="tip">${icon('lightbulb',20)}<div>${p(s.tip)}</div></div>
  ${lessonFoot(l)}<a class="external" href="#/practice/ch/${ch.num}">全章巩固练习</a></div>`
 }
 function surface(){
  let lines='';
  for(let dir of [0,1])for(let j=-12;j<=12;j++){
   let pts=[];for(let i=-36;i<=36;i++){
    const x=(dir?j:i/3)/12,y=(dir?i/3:j)/12,r=x*x+y*y,z=Math.exp(-3*r)*(1-4*r);
    pts.push((183+(x-y)*85).toFixed(1)+','+(122+(x+y)*34-z*97).toFixed(1))
   }
   lines+=`<polyline points="${pts.join(' ')}" stroke="${j===0?'#ea9938':'currentColor'}" opacity="${j===0?1:0.62}" stroke-width="${j===0?2:1}"/>`
  }
  return `<svg class="p-surface" aria-hidden="true" viewBox="0 0 366 205" fill="none">${lines}</svg>`
 }
 const codeOf=s=>(s.link.b.id==='tj8'?'v8-':'')+s.ref;
 const editionOf=s=>s.link.b.id==='tj8'?8:7;
 const chapterURL=s=>'#/practice/edition/'+editionOf(s)+'/'+s.link.ch.num;
 function eighth(b,extra={}){
  if(!b)return;
  for(const {sec:s} of b.all){
   const questions=[...(s.pick?[{...s.pick,kind:'教材选题',level:0}]:[]),
    {q:s.q,hint:s.hint,steps:s.steps,answer:s.answer,trap:s.pitfall,verify:s.verify,transfer:s.transfer,kind:'原创变式',level:1},
    ...(extra[s.ref]||[]).map(q=>({...q,added:true,kind:q.review?'章末总习题':q.no?'教材选题':'原创变式',level:q.review?2:q.no?0:1}))];
   const code=codeOf(s),qs=questions.map((q,i)=>({...q,key:code+'-'+(i+1),i,s}));
   groups.set(code,qs);
   for(const q of qs){byKey.set(q.key,q);all.push(q)}
  }
 }
 function source(q){
  if(!q.no)return '';
  const s=q.s,c=s.link.ch;
  const ref=q.review||'习题 '+s.ref.replace('.','-');
  const note=q.guidePage?`《习题全解指导》${c.volume}第 ${q.guidePage} 页 · PDF 第 ${q.guidePage+(+c.num<8?10:8)} 页`:`教材${c.volume}习题从第 ${s.practice} 页开始，全解从第 ${s.guide} 页开始。`;
  return `<div class="pb-caption">${ref}　${esc(q.no)} · 题意改写<br>${note}</div>`
 }
 function landing(n=0,edition=0,onlyNew=false){
  const current=byKey.get(data.study.prefs.lastDrill),bad=listWrong();
  const b=byId.get('tj8'),list8=b?.chapters||[],list7=[...chapters.values()];
  const bank=ed=>all.filter(q=>editionOf(q.s)===ed);
  const group=(ed,list,desc)=>`<details class="panel pb-ed" name="edition" data-edition="${ed}" ${ed===edition?'open':''}>
   <summary><span class="pb-cover">${icon('book-open',26)}</span><span><strong>同济高等数学 · 第${ed===8?'八':'七'}版</strong><small>${desc}</small></span><span class="pb-size">${bank(ed).length} 题</span>${icon('chevron-down',20)}</summary>
   <div class="pb-inner">
   ${ed===8?`<div class="pb-toolbar">
    <div class="pb-scope" role="group" aria-label="册别"><button data-vol="" aria-pressed="true">全册</button><button data-vol="上册" aria-pressed="false">上册</button><button data-vol="下册" aria-pressed="false">下册</button></div>
    <label class="pb-added"><input type="checkbox" ${onlyNew?'checked':''}>只看新增 ${bank(8).filter(q=>q.added).length} 题</label>
    <output class="pb-count" aria-live="polite"></output>
   </div>`:''}
   <div class="p-filters">
    <label>章节<select data-pf="ch"><option value="0">全部章节</option>${list.map(c=>`<option value="${c.num}" ${ed===edition&&+c.num===+n?'selected':''}>${titleCh({...c,volume:''})}</option>`).join('')}</select></label>
    <label>${ed===8?'题型':'难度'}<select data-pf="level"><option value="-1">全部${ed===8?'题型':'难度'}</option>${(ed===8?['教材选题','原创变式','章末总习题']:levels).map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select></label>
    <label>进度<select data-pf="state"><option value="">所有题目</option><option>未练</option><option>草稿</option><option>待订正</option><option>已掌握</option></select></label>
    <label>搜索<input data-pf="text" type="search" placeholder="${ed===8?'节名、考点、题号':'节名、题目关键词'}"></label>
    <button class="btn primary pb-mix">随机练习</button></div><div class="pb-results"></div></div></details>`;
  screen(`<div class="practice">${crumbs('<a href="#/books/math">高等数学</a>','高数题库')}
  <section class="panel p-hero"><div><small>同济高等数学　/　上下册</small><h1>高数巩固题库</h1>
   <p>已掌握 ${all.filter(owned).length} 题 · 待订正 ${bad.length} 题</p>
   <div class="row mini">${current?`<a class="btn primary" href="#/practice/${codeOf(current.s)}/${current.i+1}">${icon('pen-line',17)}继续练习 · 第${editionOf(current.s)===8?'八':'七'}版 ${current.s.ref}</a>`:'<a class="btn primary" href="#/books/math">回到高数课程</a>'}
   <a class="btn" href="#/practice/wrong">${icon('rotate-ccw',16)}错题回练 ${bad.length}</a></div></div>${surface()}</section>
   <div class="bar"><h2>选择教材版本</h2><small>点击展开章节</small></div>
   ${b?group(8,list8,['教材选题','原创变式','总习题'].map((title,i)=>title+' '+bank(8).filter(q=>q.level===i).length+' 题').join(' · ')):''}${group(7,list7,'上册 230 题 · 下册 108 题')}${''}</div>`,'高数巩固题库');
  for(const box of $$('.pb-ed')){
   const ed=+box.dataset.edition,ls=ed===8?list8:list7,items=bank(ed),find=k=>box.querySelector('[data-pf='+k+']');
   const fresh=box.querySelector('.pb-added input'),tabs=[...box.querySelectorAll('[data-vol]')];
   let volume='';
   tabs.forEach(el=>el.onclick=()=>{
    volume=el.dataset.vol;
    for(const button of tabs)button.setAttribute('aria-pressed',String(el===button));
    for(const opt of find('ch').options)opt.hidden=!!(volume&&+opt.value&&volume!==(+opt.value<8?'上册':'下册'));
    if(find('ch').selectedOptions[0].hidden)find('ch').value='0';
    draw()
   });
   function draw(){
    const num=+find('ch').value,lv=+find('level').value,status=find('state').value,normalize=t=>t.toLowerCase().replace(/\s+/g,'').replace(/（/g,'(').replace(/）/g,')'),k=normalize(find('text').value);
    const chosen=items.filter(q=>(!volume||q.s.link.ch.volume===volume)&&(!fresh?.checked||q.added)&&(!num||+q.s.link.ch.num===num)&&(lv<0||lv===q.level)&&(!status||stat(q)===status)&&(!k||normalize([q.s.ref,q.s.title,q.q,q.type,q.no,q.review,q.guidePage?'全解'+q.guidePage:''].join(' ')).includes(k)));
    if(fresh)box.querySelector('.pb-count').textContent='共 '+chosen.length+' 题';
    const mix=box.querySelector('.pb-mix');mix.disabled=!chosen.length;mix.textContent=chosen.length?'随机练 '+Math.min(5,chosen.length)+' 题':'没有匹配项';mix.onclick=()=>location.hash=path(sample(chosen,5));
    let last='';
    const body=ls.map(c=>{
     const qs=chosen.filter(q=>q.s.link.ch===c);if(!qs.length)return '';
     const reviews=qs.filter(q=>q.review),newSet=[...qs.filter(q=>q.added&&!q.review),...reviews];
     const vol=c.num<8?'上册':'下册',head=last===vol?'':'<h3 class="pb-vol">'+vol+'</h3>';last=vol;
     return head+`<details class="pb-ch" name="chapter${ed}" ${num||chosen.length===qs.length?'open':''}><summary><span>${titleCh({...c,volume:''})}</span><small>${qs.length} 题</small>${icon('chevron-down',16)}</summary>
     <div class="pb-chlinks">${newSet.length>1?`<a class="pb-sequence" href="${path(newSet)}">顺练新增 ${newSet.length} 题</a>`:''}${fresh?.checked?'':`<a href="${path(sample(qs,10))}">本章抽练 ${Math.min(qs.length,10)} 题</a>`}<a href="${href(c.sections[0].link)}">本章讲义</a></div>
     ${c.sections.map(s=>{
      const a=qs.filter(q=>q.s===s&&!q.review);if(!a.length)return '';
      const start=resume(a),url='#/practice/'+codeOf(s)+'/';
      return `<div class="pb-section"><div><a href="${url+(start.i+1)}"><b>${s.ref}</b>　${esc(s.title)}</a>
       <small>${ed===8&&s.practice?'习题起始页 '+s.practice+'　·　':''}已掌握 ${a.filter(owned).length} / ${a.length}</small></div>
       <div>${ed===8?a.map(q=>`<a class="btn${q.added?' pb-extra':''}" href="${url+(q.i+1)}" title="${esc(q.type||q.kind)} · ${stat(q)}">${q.added?'加练 · ':''}${q.no?esc(q.no):q.added?esc(q.type):q.kind}</a>`).join(''):`<a class="btn" href="${a.length===groups.get(s.ref).length?url+(start.i+1):path(a)}">${a.every(owned)?'复习':'练习'}</a>`}</div></div>`
     }).join('')}
     ${reviews.length?`<div class="pb-reviews"><strong>${reviews[0].review}</strong>${reviews.map(q=>`<a href="#/practice/${codeOf(q.s)}/${q.i+1}"><span>${esc(q.no)}　${esc(q.type)}</span><small>${stat(q)} ${icon('arrow-right',15)}</small></a>`).join('')}</div>`:''}</details>`
    }).join('');
    box.querySelector('.pb-results').innerHTML=body||'<p class="hint">暂无匹配题目，请调整筛选条件。</p>';icons(box)
   }
   box.querySelectorAll('select,input').forEach(el=>el.oninput=draw);
   if(box.open)draw();box.ontoggle=()=>{if(box.open&&!box.querySelector('.pb-results').childElementCount)draw()}
  }
 }

 function mistakes(){
  const bad=listWrong();if(!bad.length)return '';
  const counts=causes.map(t=>[t,bad.filter(q=>rec(q.key).reason===t).length]).filter(x=>x[1]);
  return `<div class="bar"><h2>高数巩固 · ${bad.length} 题待订正</h2><a href="#/practice/wrong">开始回练</a></div>
  <p>${counts.map(([t,n])=>t+' '+n).join('　')}　分两天独立做对后，移出待订正。</p>
  ${bad.slice(0,6).map(q=>`<a class="visit panel" href="#/practice/${codeOf(q.s)}/${q.i+1}">${icon('notebook-pen')}<div><strong>第${editionOf(q.s)===8?"八":"七"}版 · ${q.s.ref}　${esc(q.s.title)} · 第 ${q.i+1} 题</strong><br><small>${rec(q.key).reason}　已订正 ${rec(q.key).wins} / 2 次</small></div></a>`).join('')}`
 }
 const prose=s=>para(s,true);
 function solution(q){return `<div class="p-answer"><h3>参考答案</h3>${prose(q.answer)}</div><h3>分步解析</h3>${prose(q.hint)}
   <ol class="tj-steps">${q.steps.map((step,i)=>`<li><span>${i+1}</span><div>${prose(step)}</div></li>`).join('')}</ol>
   <div class="tip">${icon('lightbulb')}<div><strong>注意</strong>${prose(q.trap)}</div></div>${q.verify?'<h3>验算</h3>'+prose(q.verify)+'<h3>换个条件</h3>'+prose(q.transfer):''}`}
 function print(qs,withKey){
  let box=document.createElement('section');box.id='p-print';
  box.innerHTML=`<h1>知屿课堂 · 高数巩固练习</h1><p>姓名 ____________　　日期 ____________</p>${qs.map((q,i)=>`<article><strong>${i+1}.　${q.s.ref} · ${label(q)}</strong>${source(q)}${prose(q.q)}<div style="height:32mm"></div></article>`).join('')}
   ${withKey?`<h1 style="break-before:page">参考答案与解析</h1>${qs.map((q,i)=>`<article><strong>第 ${i+1} 题 · ${q.s.ref}</strong>${source(q)}${solution(q)}</article>`).join('')}`:''}`;
  document.body.append(box);window.print();box.remove()
 }
 function show(arg,r){
  if(!arg)return landing();if(arg==='ch')return landing(r[0],7);if(arg==='edition')return landing(r[1]==='new'?0:r[1],+r[0]===7?7:8,r[1]==='new');
  if(arg==='wrong'){
   const bad=listWrong();
   if(!bad.length)return screen(`${crumbs('<a href="#/practice">高数题库</a>','错题回练')}<div class="panel desk"><h2>暂时没有待订正的题</h2><p>对照解析时，选择「需要再练」就会把题目收在这里。</p><a href="#/practice" class="btn primary">选择练习</a></div>`,'错题回练');
   return location.replace(path(bad.slice(0,10))+'/1')
  }
  const mixed=arg==='set';
  const ids=mixed?[...new Set((r[0]||'').split(','))].slice(0,12):[];
  let qs=mixed?ids.map(x=>byKey.get(x)).filter(Boolean):groups.get(arg);
  if(!qs?.length)return landing();
  const i=Math.max(0,Math.min(qs.length-1,parseInt(r[mixed?1:0],10)-1||0)),q=qs[i],s=q.s,key=q.key;
  const url=mixed?path(qs):'#/practice/'+codeOf(s),go=n=>url+'/'+(n+1),v=rec(key);
  const chips=()=>qs.map((x,j)=>`<a class="p-chip" data-state="${stat(x)}" href="${go(j)}" ${j===i?'aria-current="step"':''} aria-label="第 ${j+1} 题，${stat(x)}">${j+1}</a>`).join('');
  data.study.prefs.lastDrill=key;persist();
  screen(`<div class="practice">
   ${crumbs('<a href="#/practice">高数题库</a>',`<a href="${chapterURL(s)}">第${editionOf(s)===8?"八":"七"}版 · 第 ${s.link.ch.num} 章</a>`,mixed?(qs.every(x=>x.added)?'新增题组':'组合练习'):s.ref+' 课后巩固')}
   <div class="p-grid"><section class="panel p-sheet">
    <div class="p-head"><span class="p-level l${q.level}">${label(q)}</span><span>第 ${i+1} / ${qs.length} 题</span><small id="p-stat">${stat(q)}</small></div>
    <h2>${s.ref}　${esc(q.added?q.type:s.title)}</h2>${source(q)}<div class="p-question">${prose(q.q)}</div>
    <details id="p-hint"><summary>${icon('lightbulb',16)} 思路提示</summary>${prose(q.hint)}</details>
    <label class="p-label" for="p-draft">我的解题过程 <small id="p-saved">${v.draft?'草稿已保存在本机':'也可以先在纸上作答'}</small></label>
    <textarea id="p-draft" rows="3" maxlength="1800" placeholder="写下思路或答案，展开解析后自行核对…">${esc(v.draft)}</textarea>
    <button class="btn primary" id="p-reveal" aria-controls="p-sol" aria-expanded="false">${icon('book-open')}查看答案与解析</button>
    <div id="p-sol" hidden>${solution(q)}
     <div class="p-eval"><h3>对照解析，自评本次作答</h3><p>不同方法也可以得到相同结果。借助提示才做出的题，建议再练一次。</p>
      <div class="row mini"><button class="btn primary" id="p-ok">${icon('check',17)}独立做对</button><button class="btn" id="p-no">${icon('rotate-ccw',17)}需要再练</button></div>
      <div id="p-cause" hidden><p>这次卡在哪里？</p>${causes.map((t,j)=>`<button class="btn" data-reason="${j}">${t}</button>`).join('')}</div>
     </div>
    </div><p id="p-fb" role="status"></p>
    <div class="p-foot">${i?`<a class="btn" href="${go(i-1)}">上一题</a>`:'<span></span>'}${i<qs.length-1?`<a href="${go(i+1)}" class="btn">下一题 ${icon('arrow-right',16)}</a>`:'<button class="btn" id="p-finish">查看小结</button>'}</div>
   </section>
   <aside class="panel p-dir"><h3>${mixed?'本组练习':'本节练习'}</h3><div class="p-numbers">${chips()}</div><small>绿色表示已掌握，橙色表示待订正。</small>
    <a href="${href((s.base||s).link)}">${icon('book-open')}第七版对应课节</a>
    ${ZEighth.refs.has(s.ref)?`<a href="${href(ZEighth.refs.get(s.ref).link)}">${icon("book-open")}第八版对应课节</a>`:""}
    <a href="#/guide/math">${icon('square-function')}公式速查</a>
    <a href="#/history/wrong">${icon('history')}我的错题本</a>
    <button id="p-paper">${icon('printer')}打印习题单 / PDF</button>
   </aside></div></div>`,'课后巩固 · '+s.title);
  const draft=$('#p-draft'),sol=$('#p-sol');
  draft.oninput=()=>{editable(key).draft=draft.value;$('#p-saved').textContent=persist()?'草稿已保存在本机':'未保存，请先复制'};
  $('#p-reveal').onclick=e=>{
   sol.hidden=!sol.hidden;e.currentTarget.setAttribute('aria-expanded',String(!sol.hidden));
   e.currentTarget.innerHTML=icon('book-open')+(sol.hidden?'查看答案与解析':'收起答案与解析');icons(e.currentTarget);
   if(!sol.hidden)sol.scrollIntoView({block:'start'})
  };
  $('#p-paper').onclick=()=>{pop('<h2>打印本组 '+qs.length+' 道题</h2><p>在打印窗口可选择另存为 PDF。练习单不含个人草稿。</p><div class="row mini"><button class="btn primary" id="pq">仅题目</button><button class="btn" id="pa">附答案与解析</button></div>');
   for(let k of ['pq','pa'])$('#'+k).onclick=()=>{modal.close();print(qs,k==='pa')}};
  function assess(reason){
   const u=editable(key),today=ZStudy.day(),same=u.date===today;u.tries=(u.tries||0)+1;
   if(reason){u.reason=reason;u.wrong=true;u.wins=0}
   else if(u.wrong){if(!same)u.wins++;if(u.wins>=2)u.wrong=false}
   else u.wins=1;
   u.date=today;
   $('#p-stat').textContent=stat(q);$('.p-numbers').innerHTML=chips();
   const next=qs[i+1]||resume(qs);data.study.prefs.lastDrill=next.key;
   const msg=reason?'已加入错题本。隔天独立做对两次后移出。':u.wrong?`订正进度 ${u.wins} / 2。每天至多记录一次，请改天再独立试一遍。`:'已记为掌握。';
   $('#p-fb').textContent=persist()?msg:'记录尚未保存。';$('.p-eval').hidden=true;$('#p-fb').scrollIntoView({block:'nearest'})
  }
  $('#p-no').onclick=()=>{$('#p-cause').hidden=false;$('#p-cause').scrollIntoView({block:'nearest'})};
  $$('[data-reason]').forEach(el=>el.onclick=()=>assess(causes[+el.dataset.reason]));
  $('#p-ok').onclick=()=>assess('');
  if($('#p-finish'))$('#p-finish').onclick=()=>{
   const rest=qs.filter(x=>!owned(x)),todo=qs.filter(x=>!rec(x.key).tries);
   pop(`<h2>本组练习小结</h2><p>共 ${qs.length} 题，已掌握 ${qs.length-rest.length} 题，待订正 ${rest.length-todo.length} 题，未自评 ${todo.length} 题。</p>
   <div class="p-numbers">${chips()}</div><div class="row mini">${rest.length?`<a class="btn primary" href="${go(qs.indexOf(rest[0]))}">回看未掌握题</a>`:''}
   <a href="${chapterURL(s)}" class="btn">同章练习</a><a href="#/practice" class="btn">回到题库</a></div>`)
  }
 }
 return {init,eighth,codeOf,valid,entry,links,lower,lowerReader,show,mistakes,all,groups,listWrong,owned,rec,source}
})();
