'use strict';
window.ZTJ=(()=>{
 const edition=()=>byId.get('tongji7'),chNo=c=>'第 '+c.num+' 章',pageOf=(s)=>`教材第 ${s.page} 页 · PDF 第 ${s.page+15} 页`;
 const prose=t=>para(t,true),state=()=>data.study.tj??={work:{},results:{}};
 const valid=x=>{if(x===undefined)return true;
 const obj=a=>a&&typeof a==='object'&&!Array.isArray(a);
 return obj(x)&&obj(x.work)&&obj(x.results)&&Object.entries(x.work).every(([k,v])=>/^[1-7]\.\d{1,2}_[012]$/.test(k)&&['again','done'].includes(v))&&Object.entries(x.results).every(([k,v])=>/^[1-7]$/.test(k)&&Array.isArray(v)&&v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0&&n<4))
 };
 const refLink=r=>edition()?.all.find(l=>l.sec.ref===r),quizURL=c=>'#/tjtest/'+c.num;
 const score=c=>{const v=state().results[c.num];return v?edition().quiz[c.num].filter((q,i)=>q.key===v[i]).length:null};
 const goBack=l=>ZEighth.refs.get(l.sec.ref)?.link;
 function art(){return `<svg class="tj-art" aria-hidden="true" viewBox="0 0 365 210">
 <defs><pattern id="seven-grid" patternUnits="userSpaceOnUse" width="20" height="20"><path d="M20 0H0V20" fill="none" stroke="#419984" opacity=".24"/></pattern></defs>
 <rect x="10" y="4" width="345" height="202" fill="url(#seven-grid)"/><path d="M15 157H351 M79 8V194" stroke="#639d8a" stroke-width="1.5"/>
 <path d="M348 154l5 3-5 3m-272-148 3-5 3 5" fill="none" stroke="#639d8a" stroke-width="1.5"/>
 <path d="M79 157Q177 27 275 157Z" fill="#50bda6" opacity=".22"/>
 <path d="M53 196Q177 -12 301 196" fill="none" stroke="#0b856e" stroke-width="3.7" stroke-linecap="round"/>
 <path d="M178 92V157M79 92H178" stroke="#0e8274" stroke-dasharray="4 5"/><path d="M99 92H255" stroke="#df8e36" stroke-width="2.5"/>
 <circle cx="177" cy="92" r="6" fill="#f1a749" stroke="#fff" stroke-width="2"/><g fill="#165d56" font-family="Georgia" font-style="italic" font-size="19"><text x="333" y="177">x</text><text x="58" y="18">y</text><text x="155" y="139">∫ f(x) dx</text><text x="173" y="65">f′(x₀) = 0</text></g></svg>`}
 function labIndex(){
 const b=edition();if(!b)return '';
 const sel=resume(b);return `<div class="panel tj-labindex"><div><h2>同济第七版 · 课内图解</h2><p>从上册 46 节中选一节，直接拖动参数看变化。</p></div>
 <form id="tj-choose"><select aria-label="选择课内图解">${b.chapters.map(c=>`<optgroup label="${titleCh(c)}">${c.sections.map(s=>`<option value="${href(s.link)}/plot" ${sel===s.link?'selected':''}>${s.ref}　${esc(s.title)}</option>`).join('')}</optgroup>`).join('')}</select><button class="btn primary">查看图解</button></form></div>`
 }
 function paired(l){
  if(l.b.id!=='tongji')return '';
  const mapping=[[1,2,3,8],[1,2,4],[1,3,4,8],[1,3],[1,3,4],[2,3],[2,5,9],[1,3,5],[1,4,7,10],[2,3],[1,3,5],[1,3,7]];
  const ref=l.ch.num+'.'+mapping[+l.ch.num-1]?.[l.i],target=ZEighth.refs.get(ref);
  return target?`<a class="tj-pair" href="${href(target.link)}">第八版逐节精讲　${target.ref} · ${esc(target.title)}</a>`:''
 }
 function resume(b){return lessons.get(data.seen[b.id]?.key)||b.main.find(l=>!data.done[l.key])||b.main[0]}
 function banner(){
 const b=edition();if(!b)return '';
 return `<div class="tj-banner panel"><div><small>${icon('book-open',17)}　同济大学数学系 · 第七版上册</small><h2>高等数学同步精讲</h2><p>按课本页码找课，跟着推导看图，再动笔做题。</p><div class="row mini"><a class="btn primary" href="#/book/tongji7">查看 7 章 46 节</a>${data.seen.tongji7?`<a class="btn" href="${href(resume(b))}">继续 ${resume(b).sec.ref}</a>`:''}</div></div>${art()}</div>`
 }
 function catalog(b,l){
 return b.chapters.map(c=>{
 const n=score(c),here=l?.ch===c;
 return `<details class="chapter tj-ch" ${here||!l&&resume(b).ch===c?'open':''}><summary><span>${titleCh(c)}</span><small>${completed(c.sections.map(s=>s.link))}/${c.sections.length}</small></summary>
 ${c.sections.map(s=>`<a class="${s.link===l?'sel':''}" href="${href(s.link)}">${icon(data.done[s.link.key]?'circle-check':'circle',15)}<span>${s.ref}　${esc(s.title)}${s.extension?' · 选学':''}</span><small>${s.page} 页</small></a>`).join('')}
 <a href="${quizURL(c)}" class="tj-testlink">${icon('clipboard-check',16)}章末自测<small>${n===null?'4 题':n+' / 4 正确'}</small></a>
 </details>`}).join('')
 }
 function book(b){
 let l=resume(b),n=Object.keys(state().work).filter(k=>state().work[k]==='done').length;
 screen(`${crumbs('<a href="#/books/math">高等数学</a>','第七版上册精讲')}
 <section class="panel tj-banner"><div><small>${icon('book-open',17)}　同济大学数学系 · 第七版上册</small><h1>高等数学同步精讲</h1>
 <p>7 章 · 46 节互动精讲 · 138 道随堂练习 · 230 道巩固题 · 7 次章末自测</p>
 <div class="row mini"><a class="btn primary" href="${href(l)}">${icon('book-open')}${data.seen[b.id]?'继续学习':'开始学习'}　${l.sec.ref}</a><a class="btn" href="#/book/tongji">切换至第八版</a></div></div>${art()}</section>
 ${ZPractice.links()}<section class="tj-status panel"><div>${progress(b)}<small>练习已掌握 ${n} / 138　·　自测完成 ${Object.keys(state().results).length} / 7</small></div>
 <form class="tj-pages"><select aria-label="页码类型"><option value="0">教材页</option><option value="15">PDF 页</option></select><input aria-label="输入页码" type="number" placeholder="页码" min="1" max="362" required><button class="btn primary">定位课节</button></form></section>
 <div class="bar"><h2>上册目录</h2><button class="btn" data-act="expand">全部展开</button></div>
 <section class="panel catalog tj-main">${catalog(b)}</section>
 <p class="hint">依同济大学数学系《高等数学》第七版上册编排，讲解、例题和自测为本站编写。对照的扫描本首个正文页是 PDF 第 16 页。同页有两节时，定位到后开始的小节。选学内容保留在本版进度中。附录与参考答案可查原书。</p>`,b.title);
 const f=$('.tj-pages'),input=f.querySelector('input'),type=f.querySelector('select');
 type.onchange=()=>{input.min=1+(+type.value);input.max=362+(+type.value);input.value='';input.focus()};
 f.onsubmit=e=>{e.preventDefault();const p=+input.value-(+type.value),target=b.all.filter(x=>x.sec.page<=p).at(-1);if(!target)return;explicitKey=target.key;location.hash=href(target)}
 }
 const parts=[['learn','概念讲解'],['proof','公式推导'],['plot','交互图解'],['sample','分步例题'],['practice','课后练习']];
 function outline(l){
 return `<div class="outline tj-outline"><strong>本节导览</strong>${parts.map(([k,t])=>`<button data-tjgo="${k}">${t}</button>`).join('')}<div class="outline-end"><a href="#/practice/${l.sec.ref}">巩固练习 · 5 题</a><a href="${quizURL(l.ch)}">本章自测</a><a href="#/history/notes">我的笔记</a><a href="#/guide/math">公式速查</a></div></div>`}
 function spy(){
 let active='learn';for(let [k] of parts){if($('#tj-'+k)?.getBoundingClientRect().top<210)active=k}
 $$('.tj-outline button').forEach(a=>a.classList.toggle('here',a.dataset.tjgo===active))
 }
 const nav=(l)=>`<div class="tj-nav">${parts.map(([k,t])=>`<button data-tjgo="${k}">${t}</button>`).join('')}</div>`;
 function reader(l){const {ch,sec:s,b}=l;
 return `<div class="tj-reader"><a href="#/book/tongji7" class="tj-lead">同济高数 · 第七版上册　/　${chNo(ch)}　${esc(ch.title)}</a>
 <h1>${s.ref}　${esc(s.title)}</h1>
 <div class="tj-pages-info">${icon('book-marked',15)} ${pageOf(s)}${s.extension?'　·　选学':''}</div>
 ${ZEighth.compare(l)}<div class="v2-goal"><strong>学完这一节</strong><p>${esc(s.goal)}</p></div>${nav(l)}${section(l)}
 <div class="tj-links row mini"><a class="btn" href="#/book/tongji7">上册目录</a><a class="btn" href="${quizURL(ch)}">第 ${ch.num} 章自测</a>${goBack(l)?`<a class="btn" href="${href(goBack(l))}">第八版相关内容</a>`:''}</div></div>`}
 function section(l){const {sec:s,ch}=l,plot=ch.num<4?window.ZPlot7A:window.ZPlot7B;
 return `<section class="lesson tjlesson" id="s${l.i}">
 <h2 id="tj-learn">概念讲解</h2>${prose(s.text)}
 <h2 id="tj-proof">公式推导</h2><div class="formula">${math(s.formula,true)}</div>
 <ol class="tj-steps">${s.derive.map((v,i)=>`<li><span>${i+1}</span><div>${prose(v)}</div></li>`).join('')}</ol>
 <div id="tj-plot"><h2>交互图解</h2>${plot?.render(s.ref)||''}</div>
 <h2 id="tj-sample">分步例题</h2><div class="example">${prose(s.example)}</div>
 <details class="tj-solution" open><summary>解题过程与检验</summary>${prose(s.explain)}</details>
 <div class="tip">${icon('lightbulb',21)}<div><strong>易错提醒</strong>${prose(s.tip)}</div></div>
 <h2 id="tj-practice">课后练习</h2><a class="external" href="#/practice/${s.ref}">随堂 3 题以外，再练 5 道巩固题 ${icon('arrow-right',15)}</a><br>
 <small>${s.practice?'对照教材习题 '+s.ref.replace('.','-')+'（第 '+s.practice+' 页） · ':''}总习题见教材第 ${ch.review} 页</small>
 ${s.exercises.map((e,i)=>{const key=s.ref+'_'+i; return `<article class="exercise tj-ex"><strong>${['基础巩固','方法应用','综合提高'][i]}</strong>${prose(e.q)}
 <details><summary>思路提示</summary>${prose(e.hint)}</details><details><summary>查看答案与解析</summary>${prose(e.a)}</details>
 <div class="tj-self">${[['again','需要再练'],['done','已经掌握']].map(([id,t])=>`<button data-tjwork="${key}" data-value="${id}" aria-pressed="${state().work[key]===id}">${t}</button>`).join('')}</div>
 </article>`}).join('')}
 ${lessonFoot(l)}`
 }
 function mount(l){
 (l.ch.num<4?window.ZPlot7A:window.ZPlot7B)?.mount(app);
 $$('[data-tjgo]').forEach(el=>el.onclick=()=>{let t=$('#tj-'+el.dataset.tjgo);t.scrollIntoView({block:'start'});spy()});
 $$('[data-tjwork]').forEach(el=>el.onclick=()=>{const k=el.dataset.tjwork,v=el.dataset.value,w=state().work;if(w[k]===v)delete w[k];else w[k]=v;el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',w[k]===b.dataset.value));persist()})
 }
 function mistakes(){
 if(!edition())return '';
 const x=state(),q=edition().chapters.flatMap(c=>(x.results[c.num]||[]).map((answer,i)=>{const q=edition().quiz[c.num][i];return q.key!==answer?{c,q,i}:null}).filter(Boolean)),items=Object.keys(x.work).filter(k=>x.work[k]==='again');
 if(!q.length&&!items.length)return '';
 return `<div class="bar"><h2>高数待复习 · ${q.length+items.length} 题</h2><a href="#/book/tongji7">上册目录</a></div>
 ${items.map(k=>{let [ref,i]=k.split('_'),l=refLink(ref);return l?`<a class="panel visit tj-ref" href="${href(l)}" data-retry="${i}">${icon('pencil')}${ref}　${esc(l.sec.title)} · 练习 ${Number(i)+1}</a>`:''}).join('')}
 ${q.map(({c,q,i})=>`<a class="panel visit" href="${quizURL(c)}">${icon('notebook-pen')}${chNo(c)}自测 · 第 ${i+1} 题　${esc(refLink(q.ref)?.sec.title)}</a>`).join('')}`
 }
 function quiz(id,redo=false){
 const b=edition(),c=b.chapters.find(c=>String(c.num)===id);if(!c)return book(b);
 const qs=b.quiz[id],old=redo?null:state().results[id],letter='ABCD';
 screen(`${crumbs('<a href="#/book/tongji7">第七版上册</a>',chNo(c)+'自测')}<section class="panel intro info tj-quiz"><h1>${titleCh(c)}</h1>
 <p>${old?'上次答对 '+score(c)+' / 4 题 · 错题已归入学习中心':'章末自测 · 4 道单选题，提交后查看解析。'}</p>
 <form id="tj-test">${qs.map((q,i)=>`<article class="q"><h3>第 ${i+1} 题${old?' · '+(old[i]===q.key?'正确':'待订正'):''}</h3>${prose(q.q)}
 ${q.options.map((t,j)=>`<label class="choice ${old?j===q.key?'correct':old[i]===j?'wrong':'':''}"><input type="radio" name="t${i}" value="${j}" required ${old?'disabled':''} ${old?.[i]===j?'checked':''}><span>${letter[j]}.</span><div>${prose(t)}</div></label>`).join('')}
 ${old?`<div class="example"><strong>答案 ${letter[q.key]}</strong>${prose(q.analysis)}<a class="external tj-ref" href="${href(refLink(q.ref))}">回顾 ${q.ref}　${esc(refLink(q.ref).sec.title)}</a></div>`:''}</article>`).join('')}
 <div class="row mini"><button class="btn primary">${old?'重新自测':'提交核对'}</button><a class="btn" href="#/book/tongji7">返回目录</a><a class="btn" href="#/history/wrong">错题本</a></div></form></section>`,'高数章末自测');
 $('#tj-test').onsubmit=e=>{e.preventDefault();if(old)return quiz(id,true);const f=new FormData(e.target);state().results[id]=qs.map((_,i)=>Number(f.get('t'+i)));ZStudy.ledger().tests++;persist();quiz(id)}
 }
 return {book,banner,labIndex,paired,catalog,reader,section,outline,mount,spy,quiz,valid,mistakes}
})();
