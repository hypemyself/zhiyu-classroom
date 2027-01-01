const papers=new Map();
function reviewLink(p){let b=byId.get('cet'+p.level),ch=b?.chapters[['词汇','语法','听力','阅读','写作','翻译'].indexOf(p.type)];return ch?href(ch.sections[0].link):'#/book/'+b.id}
let countdown,activeExam;
function setPapers(ps){for(const p of ps)papers.set(p.id,p)}
function validPaper(a){const p=papers.get(a.paper);return !!p&&typeof a.id==='string'&&/^[a-z0-9-]{3,50}$/.test(a.id)&&Array.isArray(a.answers)&&a.answers.length===p.questions.length&&a.answers.every((v,i)=>v===null||(p.questions[i].options?Number.isInteger(v)&&v>=0&&v<p.questions[i].options.length:typeof v==='string'&&v.length<=12000))&&(a.end===null||Number.isSafeInteger(a.end)&&a.end>=a.start&&a.end<9e15)}
function closeExam(){clearInterval(countdown);activeExam=null;dictation.leave();$$('.sheet audio').forEach(el=>el.pause())}
function audioPlayer(name){return `<audio controls preload="none" src="audio/${esc(name)}.mp3"></audio><small>站内合成朗读 · 可离线播放</small>`}
const level=n=>Number(n)===6?'六级':'四级',paperTitle=p=>[level(p.level),p.date,p.set,p.type,p.name].filter(Boolean).join(' · ');
function paperRow(a){let p=papers.get(a.paper);return p?`<a href="#/exam/sheet/${a.id}" class="panel visit">${icon('file-pen-line',24)}<div><strong>${esc(paperTitle(p))}</strong><br><small>${fmtTime(a.start)}　${a.end?'查看解析':'继续作答'}</small></div></a>`:''}
function examPage(id,r){
 if(id==='dictate')return dictation.show(r[0]);
 if(id==='sheet'){let a=data.papers.find(t=>t.id===r[0]);if(a&&papers.has(a.paper))return examSheet(a)}
 const n=id==='6'?6:4,year=r[0]||'all',type=Array.from(papers.values()).map(p=>p.type).find(t=>encodeURIComponent(t)===r[1])||'all';
 const ps=Array.from(papers.values()).filter(p=>p.level===n),tests=ps.filter(p=>p.date&&(year==='all'||p.date.startsWith(year))&&(type==='all'||p.type===type));
 const paperCard=p=>{
 const a=data.papers.slice().reverse().find(t=>t.paper===p.id);
 return `<article class="panel examCard"><small>${p.date?esc(p.date+' · '+p.set+' · '+p.type+'真题'):'站内原创 · '+p.type}</small><h3>${esc(p.name)}</h3><p>${p.questions.length} 题 · ${p.minutes} 分钟 · ${p.source?'外部原题需联网':'可离线作答'}</p><div class="row">${a?`<a class="btn" href="#/exam/sheet/${a.id}">${a.end?'查看解析':'继续作答'}</a>`:''}${!a||a.end?`<button class="btn primary" data-start="${p.id}">${a?'重新练习':p.type==='模拟'?'开始模拟':'开始练习'}</button>`:''}</div></article>`};
 screen(`${crumbs('大学英语')}<h1>四六级训练</h1><div class="tabs"><a class="${n===4?'on':''}" href="#/exam/4">英语四级</a><a class="${n===6?'on':''}" href="#/exam/6">英语六级</a><a href="#/book/cet${n}">回到${level(n)}系统课</a></div>
 <div class="zd-tools"><a href="#/exam/dictate">${icon('headphones')}逐句听写</a><a href="#/words/cet4">${icon('book-open')}四级核心词</a><a href="#/words/cet6">${icon('graduation-cap')}六级核心词</a><a href="#/history/wrong">${icon('list-checks')}错题本</a></div>
 <div class="bar"><h2>${icon('headphones')}专项与限时模拟</h2></div><div class="grid books">${ps.filter(p=>!p.date).map(paperCard).join('')}</div>
 <div class="bar"><h2>${icon('library')}历年真题专项</h2></div>
 <p>按资料页的套次对照原题，回到本站作答和复习。只列已核实的专项，未列出的题型、套次及完整录音尚未收齐。年份按实际开考时间标注。</p>
 <div class="tabs">${['all','2026','2025','2024','2023','2022'].map(y=>`<a class="${year===y?'on':''}" href="#/exam/${n}/${y}/${type}">${y==='all'?'全部年份':y}</a>`).join('')}</div><div class="tabs">${['all',...new Set(ps.filter(p=>p.date).map(p=>p.type))].map(t=>`<a class="${type===t?'on':''}" href="#/exam/${n}/${year}/${encodeURIComponent(t)}">${t==='all'?'全部专项':t}</a>`).join('')}</div>
 <div class="grid books">${tests.map(paperCard).join('')||'<p>该考期暂无已核实的对应专项。</p>'}</div>`,level(n)+'训练')
}
function startPaper(p){const a={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),paper:p.id,start:Date.now(),end:null,answers:p.questions.map(()=>null)};data.papers.push(a);persist();location.hash='#/exam/sheet/'+a.id}
function submitPaper(){let a=activeExam;if(!a||a.end)return;modal.close();a.end=Date.now();ZStudy.ledger().tests++;persist();closeExam();examSheet(a)}
function examSheet(a){
 activeExam=a;let p=papers.get(a.paper),qs=p.questions,objective=qs.filter(q=>q.options).length,right=qs.filter((q,i)=>q.options&&q.key===a.answers[i]).length;
 const review=a.end!==null,labels='ABCDEFGHIJKLMNOPQRSTUVWXYZ';let ref=-1;
 const jumpList=()=>qs.map((q,i)=>`<button type="button" class="jump ${a.answers[i]===null?'empty':q.options&&review&&a.answers[i]!==q.key?'wrong':'filled'}" data-jump="${i}">${esc(q.num||i+1)}</button>`).join('');
 const reference=(q,i)=>{if(q.audio||q.passage){ref=i;return ''}if(ref<0||!q.options)return '';let src=qs[ref];return `<details class="trans material"><summary>${src.audio?'再次播放本组听力':'对照本组阅读材料'}</summary>${src.audio?audioPlayer(src.audio):''}${src.passage?para(src.passage):''}</details>`}
 screen(`${crumbs(`<a href="#/exam/${p.level}">${level(p.level)}训练</a>`,review?'答卷解析':'作答')}
 <article class="paper panel sheet"><small>${p.date?'历年真题专项 · 外部资料需联网':'原创训练 · 非历年真题'}　${p.minutes} 分钟</small><h1>${esc(paperTitle(p))}</h1>
 ${p.source?`<p>${ext(p.source,'查看外部原题及材料')}　请对照页面中的${p.type}部分，套次以该来源为准。外站可能需要浏览器验证，参考答案以所列页面为准。开始前请先遮住解析。${p.note?esc(p.note):''}</p>`:''}
 ${review?`<div class="tip">已提交　${objective?'客观题答对 '+right+' / '+objective+' 道。':''}空白 ${a.answers.filter(x=>x===null).length} 题。写作和翻译请对照解析自评，不估算考试分数。</div>`:`<p class="small">倒计时从首次打开开始，离开页面不会暂停。时间结束后自动提交。</p><div class="examClock">${qs.length>5?'<button data-act="map">答题卡</button>':''}<span id="answered"></span><strong id="clock"></strong></div>`}
 ${qs.length>5&&review?`<div class="mapbar"><button class="btn" data-act="map">${icon('grid-3x3',17)}答题卡</button><span class="small">${review?'点击题号回看解析':'可按题号跳转，空白题可稍后补答'}</span></div>`:''}
 <form id="answerForm">${qs.map((q,i)=>`<section class="q" id="q${i}">${reference(q,i)}
 ${q.passage?`<div class="example">${para(q.passage)}</div>`:''}
 ${q.audio?audioPlayer(q.audio):''}<h3>${esc(q.num||i+1)}. ${esc(q.prompt)}</h3>
 ${q.options?'<div class="'+(q.options.length>4?'many':'choices')+'">'+q.options.map((o,j)=>`<label class="choice ${review?(j===q.key?'correct':a.answers[i]===j?'wrong':''):''}"><input type="radio" name="q${i}" data-q="${i}" value="${j}" ${a.answers[i]===j?'checked':''} ${review?'disabled':''}> ${labels[j]}. ${o===("选项 "+labels[j])?"":esc(o)}</label>`).join('')+'</div>'+(!review?`<button type="button" data-clear="${i}">清空选择</button>`:''):`<textarea data-q="${i}" aria-label="第 ${i+1} 题回答" rows="7" maxlength="12000" placeholder="在这里写下你的答案" ${review?'readonly':''}>${esc(a.answers[i])}</textarea><small id="words${i}">${words(a.answers[i])} 词</small>`}
 ${review?`<div class="example"><strong>${a.answers[i]===null?'未作答 · ':''}${q.options?'正确答案 '+labels[q.key]:'参考表达与自查'}</strong>${q.transcript?para(q.transcript):''}${para(q.analysis)}</div>`:''}</section>`).join('')}</form>
 <div class="row bottom">${review?`<button class="btn primary" data-start="${p.id}">再练一次</button><a href="${reviewLink(p)}" class="btn">复习对应考点</a><a href="#/history/wrong" class="btn">${icon('list-checks')}错题本</a>`:`<button class="btn primary" data-act="submit">提交答卷</button>`}<a href="#/exam/${p.level}" class="btn">返回训练</a></div></article>`,p.name)
 acts.map=()=>pop(`<h2>答题卡</h2><p>已答 ${a.answers.filter(x=>x!==null).length} / ${qs.length} 道　白色为未答题${review?'，红色为答错的题目':''}。</p><div class="jumps">${jumpList()}</div>`);
 if(review)return;
 function tick(){let t=Math.ceil((a.start+p.minutes*60000-Date.now())/1000);if(t<=0){submitPaper();return}$('#clock').textContent='剩余 '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
 $('#answerForm').oninput=e=>{let el=e.target,i=+el.dataset.q;if(a.end||!qs[i])return;a.answers[i]=qs[i].options?Number(el.value):(el.value.trim()?el.value:null);if(!qs[i].options)$('#words'+i).textContent=words(el.value)+' 词';persist();answerCount()};
 countdown=setInterval(tick,1000);answerCount();tick()
}
function words(x){return (x||'').match(/[A-Za-z]+(?:['-][A-Za-z]+)*/g)?.length||0}
function answerCount(){let a=activeExam.answers;$('#answered').textContent='已答 '+a.filter(v=>v!==null).length+' / '+a.length}
acts.submit=()=>pop(`<h2>提交答卷？</h2><p>还剩 ${activeExam.answers.filter(x=>x===null).length} 道空白题，提交后将保留本次答卷。</p><div class="row"><button data-act="close" class="btn">继续作答</button><button class="btn primary" data-act="submitNow">确认提交</button></div>`);
acts.submitNow=submitPaper;
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let {start,clear,jump}=b.dataset;if(jump!=null){modal.close();const sec=$('#q'+jump);if(sec)scrollTo(0,sec.getBoundingClientRect().top+scrollY-$('header').offsetHeight-70);return}if(start&&papers.has(start))startPaper(papers.get(start));if(clear!=null&&activeExam&&!activeExam.end){$$(`input[name=q${clear}]`).forEach(t=>t.checked=false);activeExam.answers[clear]=null;persist();answerCount()}})


const dictation=(()=>{
 const translations={
  cet4s1:['每周五，市内公交将运营到午夜。','有关部门原计划七月启动这项服务，但一场音乐节让启动时间提前到了六月。'],
  cet4s2:['我们三点在图书馆见面好吗？','今天图书馆提前闭馆。','那四点在街对面的咖啡馆见怎么样？','太好了。','我会带上笔记。'],
  cet4s3:['只有十二名学生参加了上午的研习活动。','因为许多学生上午有课，社团把活动改到了晚上。','之后，出席人数翻了一番。'],
  cet6s1:['我们今晚提交报告好吗？','我更愿意再等一等。','统计数据看起来很可靠，但还有两名受访者尚未确认他们被引用的话。','那我们现在就联系他们吧。'],
  cet6s2:['两组人读了同一篇文章。','其中一组马上重读了一遍。','另一组凭记忆写了一份摘要。','当天两组表现一样好，但一周后，第二组记住的内容更多。'],
  cet6s3:['一座城市即使种了成千上万棵树，也可能仍然很少有树荫供行人乘凉。','关键在于这些树长在哪里。','例如，在人流量大的步行路线旁种树，能比在偏僻的山坡上增种树木为更多人遮阳。']
 };
 // Keep drafts in memory while switching passages. No text is sent to the server.
 const drafts=new Map();
 const wordsOf=s=>[...s.matchAll(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g)].map(m=>({start:m.index,raw:m[0],key:m[0].toLowerCase().replaceAll('’',"'")}));
 function marked(s,tokens,ok){
  let k=0,out='';
  for(const [i,w] of tokens.entries()){
   out+=esc(s.slice(k,w.start))+(ok.has(i)?esc(w.raw):`<mark>${esc(w.raw)}</mark>`);k=w.start+w.raw.length
  }
  return out+esc(s.slice(k))
 }
 // Align the longest common subsequence to avoid marking every later word after an omission.
 function compare(en,typed,zh){
  const a=wordsOf(en),b=wordsOf(typed),m=a.length,n=b.length;
  const dp=Array.from({length:m+1},()=>new Uint16Array(n+1));
  for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)dp[i][j]=a[i-1].key===b[j-1].key?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
  const ar=new Set(),br=new Set();
  for(let i=m,j=n;i&&j;){
   if(a[i-1].key===b[j-1].key){ar.add(--i);br.add(--j)}
   else if(dp[i-1][j]>=dp[i][j-1])i--;else j--
  }
  const k=dp[m][n],exact=k===m&&k===n;
  const result=exact?'全部写对':!n?'查看原句':`匹配 ${k} / ${m} 词${n>k?'，有 '+(n-k)+' 个词需要检查':''}`;
  return {exact,html:`<section class="zd-result"><h3>${result}</h3>
  ${n&&!exact?`<small>你的听写 · 标出多写或写错的词</small><p lang="en" class="zd-user">${marked(typed,b,br)}</p>`:''}
  <small>原句${!exact&&n?' · 标出应补或改写的词':''}</small><p lang="en">${n?marked(en,a,ar):esc(en)}</p><p>${esc(zh)}</p></section>`}
 }
 let cleanup=()=>{};
 function leave(){cleanup();cleanup=()=>{}}
 function show(id){
  leave();
  const list=[4,6].flatMap(n=>(byId.get('cet'+n)?.chapters[2]?.sections||[]).filter(s=>s.audio&&s.example&&translations[s.audio]).map(s=>({s,n,en:s.example.match(/[^.!?]+[.!?]+/g).map(t=>t.trim()),zh:translations[s.audio]})));
  if(!list.length)return screen(crumbs('逐句听写')+'<p>尚未载入听力课程。请检查课程数据后重试。</p>','逐句听写');
  const page=list.find(p=>p.s.audio===id)||list[0],{s,n,en,zh}=page;
  const draft=drafts.get(s.audio)||{idx:0,answers:en.map(()=>''),checked:en.map(()=>false)};
  drafts.set(s.audio,draft);
  const pos=list.indexOf(page),next=list[pos+1],makeLink=p=>'#/exam/dictate/'+p.s.audio;
  const label=p=>level(p.n)+' · '+p.s.title;
  screen(`<div class="zd-page">${crumbs(`<a href="#/exam/${n}">四六级训练</a>`,'逐句听写')}
  <div class="zd-head"><h1>逐句听写</h1><a class="btn" href="${href(s.link)}">${icon('book-open',17)}回到课文</a></div>
  <div class="zd-layout"><aside class="zd-list panel"><h2>听力材料</h2>
  ${[4,6].map(l=>`<h3>大学英语${level(l)}</h3>${list.filter(p=>p.n===l).map((p,i)=>`<a href="${makeLink(p)}" ${p===page?'aria-current="page"':''}><span>0${i+1}</span>${esc(p.s.title)}</a>`).join('')}`).join('')}</aside>
  <div class="zd-main panel">
  <select id="zd-pick" aria-label="选择听力材料">${list.map(p=>`<option value="${makeLink(p)}" ${p===page?'selected':''}>${esc(label(p))}</option>`).join('')}</select>
  <h2>${esc(label(page))}</h2>
  <div class="zd-sound"><div class="zd-head"><strong>${icon('headphones',18)}整段录音</strong>
  <div class="zd-row"><select id="zd-speed" aria-label="整段播放速度">${[.5,.75,1,1.25,1.5].map(v=>`<option value="${v}" ${v===1?'selected':''}>${v}×</option>`).join('')}</select><label><input type="checkbox" id="zd-loop"> 循环整段</label></div></div>
  <audio id="zd-audio" controls preload="metadata" aria-label="播放整段听力" src="audio/${esc(s.audio)}.mp3"></audio><small>整段与单句均配有离线合成录音。</small></div>
  <div class="zd-head"><strong id="zd-count"></strong><div class="zd-row" id="zd-jumps"></div></div>
  <div class="zd-row zd-play"><button class="btn" id="zd-say">${icon('volume-2',17)}听本句</button><button class="btn" id="zd-slow">${icon('turtle',17)}慢速</button>
  <button class="btn" id="zd-stop">停止</button><label><input type="checkbox" id="zd-repeat"> 单句循环</label></div>
  <textarea id="zd-write" rows="3" aria-label="本句听写" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="700" lang="en" placeholder="听到什么就写什么…"></textarea>
  <div class="zd-head"><small>忽略大小写和句末标点，缩写须保留撇号。</small><button class="btn primary" id="zd-check">核对本句</button></div>
  <div id="zd-answer" aria-live="polite"></div>
  <div class="zd-row zd-bottom"><button class="btn" id="zd-prev">上一句</button><button class="btn" id="zd-again">重写本句</button><button class="btn" id="zd-next">下一句</button></div>
  <details class="zd-notes"><summary>展开双语全文与听力提示</summary>${en.map((t,i)=>`<p lang="en">${esc(t)}</p><p>${esc(zh[i])}</p>`).join('')}<strong>听力提示</strong><p>${esc(s.explain)}</p></details>
  <small>本次打开网站期间保留草稿，刷新或关闭后清空。</small>
  </div></div></div>`,'逐句听写 · '+s.title);
  const el=$('#zd-audio'),write=$('#zd-write'),answer=$('#zd-answer'),jumps=$('#zd-jumps'),check=$('#zd-check'),repeat=$('#zd-repeat');
  let token=0;
  function stopVoice(){token++;ZWords.stop();$('#zd-say')?.classList.remove('zd-active');$('#zd-slow')?.classList.remove('zd-active')}
  function stop(){stopVoice();el.pause()}
  function vis(){if(document.hidden)stop()}
  document.addEventListener('visibilitychange',vis);
  cleanup=()=>{document.removeEventListener('visibilitychange',vis);stop();el.onplay=null};
  $('#zd-pick').onchange=e=>location.hash=e.target.value;
  $('#zd-speed').onchange=e=>el.playbackRate=Number(e.target.value);
  $('#zd-loop').onchange=e=>el.loop=e.target.checked;
  el.onplay=stopVoice;
  function play(slow){
   stop();
   const serial=token,btn=$(slow?'#zd-slow':'#zd-say');
   
   btn.classList.add('zd-active');
   function read(){
    const start=Date.now();
    ZWords.talk(en[draft.idx],'US',()=>{
     if(serial!==token)return;
     if(repeat.checked&&!document.hidden&&Date.now()-start>600)read();else btn.classList.remove('zd-active')
    },slow,'audio/ds-'+s.audio+'-'+draft.idx+'.mp3')
   }
   read()
  }
  $('#zd-say').onclick=()=>play(false);$('#zd-slow').onclick=()=>play(true);$('#zd-stop').onclick=stop;
  function draw(){
   const i=draft.idx;
   $('#zd-count').textContent=`第 ${i+1} / ${en.length} 句`;
   jumps.innerHTML=en.map((t,k)=>{
    const ok=draft.checked[k]&&compare(t,draft.answers[k],zh[k]).exact;
    return `<button data-zd="${k}" aria-label="第 ${k+1} 句${ok?'，已写对':''}" class="${ok?'zd-ok':''}" ${k===i?'aria-current="step"':''}>${k+1}</button>`
   }).join('');
   check.textContent=write.value.trim()?'核对本句':'查看原句';
   answer.innerHTML=draft.checked[i]?compare(en[i],draft.answers[i],zh[i]).html:'';
   $('#zd-prev').disabled=i===0;
   $('#zd-next').textContent=i===en.length-1?(next?'下一段':'返回训练'):'下一句'
  }
  function jump(i){stop();draft.idx=i;write.value=draft.answers[i];draw()}
  jumps.onclick=e=>{const idx=e.target.dataset.zd;if(idx!=null)jump(+idx)};
  $('#zd-prev').onclick=()=>{if(draft.idx>0)jump(draft.idx-1)};
  $('#zd-next').onclick=()=>{if(draft.idx<en.length-1)jump(draft.idx+1);else location.hash=next?makeLink(next):'#/exam/'+n};
  $('#zd-again').onclick=()=>{stop();write.value='';write.oninput();write.focus()};
  write.oninput=()=>{draft.answers[draft.idx]=write.value;draft.checked[draft.idx]=false;draw()};
  check.onclick=()=>{draft.checked[draft.idx]=true;draw()};
  jump(draft.idx)
 }
 return {show,leave}
})();
