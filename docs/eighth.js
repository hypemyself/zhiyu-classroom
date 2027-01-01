'use strict';
window.ZEighth=(()=>{
 // Columns are the first printed pages of the lesson, exercise set and solution set.
 const pages=[
 [[1,18,26,33,37,44,50,54,59,64],[15,25,32,36,43,50,53,58,63,67],[3,12,16,20,23,27,30,32,36,40]],
 [[71,82,94,98,107],[81,92,97,106,117],[51,57,65,70,78]],
 [[122,129,134,140,149,159,164,173],[129,133,140,147,157,163,172,177],[91,96,99,104,115,123,128,132]],
 [[180,189,204,208,213],[187,202,207,213,216],[144,149,157,161,167]],
 [[219,232,240,249,256],[230,238,248,255,263],[183,189,196,205,207]],
 [[267,269,282],[null,279,286],[null,222,235]],
 [[289,294,301,307,313,321,330,339,346,348],[293,300,306,312,321,329,338,346,348,351],[248,251,258,266,275,283,289,294,304,308]],
 [[1,14,23,29,36,44],[13,22,29,35,43,49],[3,8,12,15,21,25]],
 [[52,63,69,76,83,89,100,108,118,123],[62,68,75,81,88,99,107,117,123,127],[37,41,45,50,57,65,72,76,83,86]],
 [[130,136,154,161,171],[135,150,160,170,176],[97,101,123,136,147]],
 [[180,186,196,209,213,223,230],[185,195,208,213,222,229,238],[164,169,175,187,193,197,201]],
 [[241,248,262,270,278,286,294,307],[247,260,269,277,286,294,306,312],[218,223,227,230,236,244,248,256]]
 ];
 const lower7=[[[1,14,23,30,37,45],[13,23,29,36,44,51]],[[54,65,72,78,86,92,103,111,122,127],[64,71,77,84,91,102,111,121,127,132]],[[135,140,160,168,179],[139,156,166,177,184]],[[188,194,204,218,223,232,240],[193,203,216,222,231,239,248]],[[251,259,272,282,290,299,307,321],[258,271,281,289,298,307,320,327]]];
 const review=[68,119,177,216,263,287,352,50,127,177,238,313],solutions=[42,84,134,172,210,239,316,28,87,151,207,261];
 const name='高等数学 · 第八版精讲',refs=new Map(),p=t=>para(t,true);
 const page=(n,offset)=>n?'第 '+n+' 页 · PDF '+(n+offset)+' 页':'无单独编号';
 function init(...sheets){
  const content=Object.assign({},...sheets.slice(0,4)),picks=Object.assign({},...sheets.slice(4,8)),texts=Object.assign({},...sheets.slice(8));
  if(!byId.has('tongji7')||!byId.has('tjlower')||Object.keys(content).length!==82||Object.keys(picks).length!==81||Object.keys(texts).length!==82){missing.push('tj8');return}
  const titles=['函数与极限','导数与微分','微分中值定理与导数的应用','不定积分','定积分','定积分的应用','微分方程','向量代数与空间解析几何','多元函数微分法及其应用','重积分','曲线积分与曲面积分','无穷级数'];
  const chapters=pages.map((pg,index)=>{
   const n=index+1,i=index;
   return {num:n,title:titles[i],id:'ch'+n,volume:n<8?'上册':'下册',sections:pg[0].map((_,k)=>{
    const ref=n+'.'+(k+1),d=content[ref],pick=picks[ref],base=ZPractice.groups.get(d.rel)[0].s;
    if(n>=8)[base.page,base.practice]=lower7[n-8].map(a=>a[k]);
    const [start,ex,guide]=pg.map(a=>a[k]);
    const t=texts[ref],s={...d,...t,text:t.units.map(u=>u[1]+' '+u[2]).join('\n'),explain:t.explain.join('\n'),worked:t.explain,goal:d.why,tip:d.pitfall,id:'s'+(k+1),base,ref,pick,page:start,practice:ex,guide,depth:[d.why,d.deep,d.q,d.answer,pick?.type,...(pick?.steps||[])].join(' ')};
    refs.set(ref,s);return s
   })}
  });
  addBook({id:'tj8',edition:'第 8 版 · 上下册',author:'同济大学数学系',title:name,chapters,desc:'按教材逐节精讲与选题解析'},S('math'))
 }
 const resume=b=>lessons.get(data.seen[b.id]?.key)||b.main.find(l=>!data.done[l.key])||b.main[0];
 function banner(full=false){
  const b=byId.get('tj8');if(!b)return '';
  const l=resume(b),tag=full?'h1':'h2';
  return `<section class="panel e8-hero"><div><small>同济高等数学　/　第八版 · 上下册</small><${tag}>逐节精讲与习题解析</${tag}>
  <p>12 章 · 82 节精讲 · ${ZPractice.all.filter(q=>q.s.link.b===b).length} 道课后与章末练习</p>
  <div class="row mini"><a class="btn primary" href="${href(l)}">${icon('book-open')}${data.seen.tj8?'继续学习':'开始学习'}　${l.sec.ref}</a>
  ${full?'<a class="btn" href="#/practice/edition/8">第八版题库</a>':'<a class="btn" href="#/book/tj8">精讲目录</a>'}</div>${full?progress(b):''}</div>
  <svg class="e8-art" aria-hidden="true" viewBox="0 0 330 180" fill="none"><g stroke="currentColor"><g opacity=".16">${Array.from({length:15},(_,i)=>`<path d="M${20+i*21} 12v156"/>`).join('')}${Array.from({length:8},(_,i)=>`<path d="M10 ${15+i*21}h310"/>`).join('')}</g><path opacity=".6" d="M10 141H322M62 170V5M56 12l6-7 6 7M315 135l7 6-7 6"/>
  ${Array.from({length:9},(_,i)=>`<rect x="${83+i*21}" y="${112-47*Math.sin(i*.42)}" width="21" height="${29+47*Math.sin(i*.42)}" fill="currentColor" fill-opacity=".13" stroke-opacity=".48"/>`).join('')}
  <path stroke-width="3.5" stroke-linecap="round" d="M15 163 C91 166 93 65 161 65 S257 171 312 19"/><path d="M69 82L259 82" stroke-dasharray="5 5"/><circle cx="161" cy="65" r="5" fill="currentColor"/><circle cx="83" cy="141" r="3" fill="currentColor"/><circle cx="272" cy="141" r="3" fill="currentColor"/></g><text x="200" y="49" font-size="21" fill="currentColor" font-family="Georgia" font-style="italic">∫ f(x) dx</text></svg></section>`
 }
 const volumes=[['up','上册','函数与极限、导数与微分、积分及应用、微分方程。'],['down','下册','向量与空间几何、多元微积分、曲线与曲面积分、无穷级数。']];
 function volume(i){
  const b=byId.get('tj8'),[id,title,desc]=volumes[i],chapters=b.chapters.filter(c=>c.volume===title),main=chapters.flatMap(c=>c.sections.map(s=>s.link));
  const last=lessons.get(data.study.prefs[i?'lowerResume':'upperResume']),continued=main.includes(last);
  return {id,title,desc,book:{...b,chapters,main},l:continued?last:main.find(l=>!data.done[l.key])||main[0],continued}
 }
 function volumeCard(i){
  const {id,title,desc,book:b,l,continued}=volume(i);
  return `<article class="panel book e8-volume ${id}"><div class="row"><div class="e8-cover">${icon(i?'box':'chart-spline',37)}<small>${title}</small></div><div><small>同济大学数学系 · 第八版</small><h3><a href="#/book/tj8/${id}">高等数学 · ${title}</a></h3><small>第${i?'八至十二':'一至七'}章　·　${b.main.length} 节</small></div></div>
  <p>${desc}</p>${progress(b)}<div class="row"><a class="btn primary" href="${href(l)}">${icon('book-open')}${continued?'继续学习':'开始学习'}　${l.sec.ref}</a><a class="btn" href="#/book/tj8/${id}">${title}目录</a></div></article>`
 }
 function shelf(){
  return `<div class="bar"><h2>同济高等数学 · 第八版</h2><a class="external" href="#/practice/edition/8">第八版题库</a></div><div class="e8-vols">${volumeCard(0)}${volumeCard(1)}</div>
  <div class="bar"><h2>其他教材与工具</h2></div><div class="panel e8-other">${[['book/tongji7','同济第七版 · 上册'],['book/tjlower','同济第七版 · 下册'],['book/princeton','普林斯顿微积分读本'],['book/tongji/overview','第八版原概览与进度'],['lab','交互图解'],['guide/math','公式速查']].map(([route,title])=>`<a href="#/${route}">${icon('book-marked',17)}${title}</a>`).join('')}</div>`
 }
 function card(){
  const b=byId.get('tj8'),l=resume(b);
  return `<article class="panel book" ${subjectStyle(b.s)}><div class="row">${ZStudy.cover(b)}<div><small>同济大学数学系 · 第八版</small><h3><a href="#/book/tj8">高等数学 · 上下册</a></h3></div></div><p>按第八版逐节学习概念、推导和例题，并对照课后习题。</p>
  <div class="row"><a class="external" href="#/book/tj8/up">上册 · 46 节</a><a class="external" href="#/book/tj8/down">下册 · 36 节</a></div><div class="space"></div>${progress(b)}<div class="row"><a class="btn primary" href="${href(l)}">${data.seen.tj8?'继续学习':'开始学习'}</a><a class="btn" href="#/book/tj8">课程目录</a></div></article>`
 }

 function book(b,view){
  const i=volumes.findIndex(v=>v[0]===view),vol=i<0?null:volume(i);
  const current=vol?.book||b;
  const tabs='<div class="tabs">'+[['','全册'],['/up','上册'],['/down','下册']].map(([v,t])=>'<a class="'+(v===(vol?'/'+vol.id:'')?'on':'')+'" href="#/book/tj8'+v+'">'+t+'</a>').join('')+'</div>';
  screen(crumbs('<a href="#/books/math">高等数学</a>','第八版精讲')+tabs+(vol?volumeCard(i):banner(true))+
  `<form class="panel e8-locate"><strong>${icon('book-marked')} 按页查课</strong><select aria-label="册别"><option>上册</option><option>下册</option></select>
  <select aria-label="页码类型"><option>教材书页</option><option>教材 PDF 页</option><option>全解书页</option><option>全解 PDF 页</option></select>
  <input aria-label="页码" placeholder="输入页码" type="number" required min="1"><button class="btn" type="submit">查找</button><output aria-live="polite"></output></form>
  <div class="bar"><h2>精讲目录</h2><button class="btn" data-act="expand">全部展开</button></div><section class="catalog panel tj-main e8-list">${catalog(current,null)}</section>
  <p class="hint">每节提供分步例题和原创变式。按同济《高等数学》第八版及《习题全解指导》上下册的节号选讲，页码指各节起始页。参考第七版的同一主题可直接切换，阅读进度分别保存。</p>${ZPractice.links()}`,b.title);
  const f=$('.e8-locate');if(vol)f.elements[0].selectedIndex=i;
  f.onsubmit=e=>{
   e.preventDefault();const [vol,kind,inp]=f.elements,v=vol.selectedIndex,k=kind.selectedIndex,guide=k>1,offset=k%2?[17,7,10,8][v+(guide?2:0)]:0;
   const page=+inp.value-offset,prop=guide?'guide':'page',out=f.querySelector('output');
   const hits=b.all.filter(l=>l.ch.volume===vol.value&&l.sec[prop]&&l.sec[prop]<=page);
   if(!hits.length||page>(guide?[385,274]:[355,314])[v]){out.textContent='未匹配到正文，请核对册别和页码。';return}
   const l=hits.at(-1),i=l.ch.num-1;
   const selected=guide?ZPractice.all.filter(q=>q.guidePage===page&&q.s.link.ch.volume===vol.value):[];
   if(selected.length){
    out.innerHTML=selected.map(q=>`<a class="external" href="#/practice/v8-${q.s.ref}/${q.i+1}">${q.review||'习题 '+q.s.ref.replace('.','-')} ${esc(q.no)} · ${esc(q.type)}</a>`).join('　')+`　<a href="${href(selected[0].s.link)}" class="external">回看 ${selected[0].s.ref} 讲义</a>`;
    return
   }
   if(page>=(guide?solutions:review)[i]){out.innerHTML=`第 ${i+1} 章总习题附近　<a class="external" href="#/practice/edition/8/${i+1}">本章巩固题</a>`;return}
   const unit=l.sec.units.findLastIndex(u=>u[0]<=page);
   const target=guide||l.sec.pick&&page>=l.sec.practice?'book':unit>0?'u'+unit:'';
   explicitKey=l.key;location.hash=href(l)+(target?'/'+target:'')
  }
 }
 function compare(l){
  const s=refs.get(l.sec.ref);if(!s)return '';
  return `<div class="tj-pages-info">${l.ch.num>=8?page(l.sec.page,7)+'　':''}<a class="external" href="${href(s.link)}">第八版同节精讲与选题</a></div>`
 }
 const parts=l=>[['why','概念与条件'],['proof','公式推导'],['sample','分步例题'],...(l.sec.pick?[['book','教材习题选讲']]:[]),['try','独立练习']];
 const buttons=l=>parts(l).map(([k,t])=>`<button data-e8="${k}">${t}</button>`).join('');
 const steps=ls=>`<ol class="tj-steps">${ls.map((v,i)=>`<li><span>${i+1}</span><div>${p(v)}</div></li>`).join('')}</ol>`;
 function outline(l){return `<div class="outline tj-outline"><strong>本节导览</strong>${buttons(l)}<div class="outline-end"><a href="#/practice/v8-${l.sec.ref}">课后巩固</a><a href="#/history/notes">我的笔记</a><a href="#/guide/math">公式速查</a></div></div>`}
 function reader(l){
  const {ch,sec:s}=l,n=ch.num,i=n-1,up=n<8,o=up?17:7,g=up?10:8,d=s.pick;
  const plot=up?(n<4?ZPlot7A:ZPlot7B).render(s.ref):'';
  return `<div class="tj-reader e8-reader"><a class="tj-lead" href="#/book/tj8/${up?"up":"down"}">同济第八版 · ${titleCh(ch)}</a><h1>${s.ref}　${esc(s.title)}</h1>
  <details class="e8-pages"><summary>教材${ch.volume} · ${page(s.page,o)}　页码对照</summary>
  ${[['教材正文',page(s.page,o)],['课后习题',page(s.practice,o)],['习题全解',page(s.guide,g)],['总习题',page(review[i],o)],['总题全解',page(solutions[i],g)],['七版正文',page(s.base.page,up?15:7)],['七版习题',page(s.base.practice,up?15:7)]].map(([a,b])=>`<div><b>${a}</b>${b}</div>`).join('')}<small>列出各节的起始页，选题可能在后续页。PDF 页从文件首页开始计数。</small></details>
  <div class="v2-goal"><strong>带着问题读</strong>${p(s.why)}</div><div class="tj-nav">${buttons(l)}</div>
  <section class="lesson tjlesson" id="s${l.i}"><h2 id="e8-why">概念与条件</h2>
  ${s.units.length>2?`<details class="e8-map"><summary>本节知识点 · ${s.units.length} 项</summary>${s.units.map(([start,heading],j)=>`<button data-e8="u${j}"><span>${p(heading).slice(3,-4)}</span><small>第 ${start} 页</small></button>`).join('')}</details>`:''}
  ${s.units.map(([start,heading,body],j)=>`<div id="e8-u${j}" class="e8-unit"><h3>${p(heading).slice(3,-4)} <small>教材第 ${start} 页</small></h3>${p(body)}</div>`).join('')}
  <details class="tj-solution"><summary>串起本节思路</summary>${p(s.deep)}</details>
  <h2 id="e8-proof">公式推导</h2><div class="formula">${math(s.formula,true)}</div>${steps(s.derive)}
  ${up?`<div id="tj-plot"><h2>交互图解</h2>${plot}</div>`:`<a class="p-more" href="#/space/${n}">${icon('box')}本章图解 · ${ZSpace.name(n)}</a>`}
  <h2 id="e8-sample">分步例题</h2><div class="example">${p(s.example)}</div>${steps(s.worked)}
  <div class="tip">${icon('lightbulb',21)}<div><strong>易错辨析</strong>${p(s.pitfall)}</div></div>
  ${d?`<h2 id="e8-book">教材习题选讲</h2><div class="e8-pick"><small>习题 ${s.ref.replace('.','-')}　${esc(d.no)}</small><h3>${esc(d.type)}</h3>${p(d.q)}
  <p class="e8-ref">习题从教材第 ${s.practice} 页开始，全解从第 ${s.guide} 页开始。</p>
  <details class="tj-solution"><summary>先看提示</summary>${p(d.hint)}</details><details class="tj-solution"><summary>查看选题思路、推导与结论</summary>${steps(d.steps)}<strong>答案</strong>${p(d.answer)}<strong>易错点</strong>${p(d.trap)}</details></div>`:'<p>本节没有单独编号的教材习题，可先用下面的变式练习元素法。</p>'}
  <h2 id="e8-try">独立练习</h2><div class="exercise e8-drill"><strong>原创变式</strong>${p(s.q)}
  <details><summary>只看提示</summary>${p(s.hint)}</details><details><summary>查看推导与答案</summary>${steps(s.steps)}<div class="v2-goal"><strong>答案</strong>${p(s.answer)}</div></details>
  <details><summary>怎样验算</summary>${p(s.verify)}</details><details><summary>换一个条件</summary>${p(s.transfer)}</details></div>
  <a class="external" href="${href(s.base.link)}">对照第七版 · ${s.ref} ${esc(s.base.title)}</a>
  ${lessonFoot(l)}
  <div class="pb-follow">${(ZPractice.groups.get('v8-'+s.ref)||[]).filter(q=>q.added).map(q=>`<a href="#/practice/v8-${s.ref}/${q.i+1}"><small>${q.review||'加练一题'}</small>${esc(q.type)} ${icon('arrow-right',16)}</a>`).join('')}</div></div>`
 }
 function spy(){
  let id='why';for(const el of $$('.e8-reader h2[id]'))if(el.getBoundingClientRect().top<215)id=el.id.slice(3);
  $$('[data-e8]').forEach(a=>a.classList.toggle('here',a.dataset.e8===id))
 }
 function mount(l){
  if(l.ch.num<8)(l.ch.num<4?ZPlot7A:ZPlot7B).mount(app);
  $$('[data-e8]').forEach(a=>a.onclick=()=>{$('#e8-'+a.dataset.e8).scrollIntoView({block:'start'});spy()});spy()
 }
 function position(l){
  const k=l.ch.num<8?'upper':'lower',prefs=data.study.prefs;
  if(prefs[k+'Resume']===l.key&&Number.isSafeInteger(prefs[k+'Offset']))return {key:l.key,width:prefs[k+'Width'],y:prefs[k+'Offset']};
  return data.seen.tj8
 }
 return {init,position,banner,shelf,card,book,reader,outline,mount,spy,compare,refs}
})();