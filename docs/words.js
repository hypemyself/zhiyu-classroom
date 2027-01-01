'use strict';
window.ZWords=(()=>{
 const {day,ledger}=ZStudy,stats=()=>data.study.vocab,prefs=()=>data.study.prefs,empty=()=>({stage:0,miss:0,star:false,due:'',last:''});
 const status=w=>Object.hasOwn(stats(),w)?stats()[w]:empty(),dayDue=v=>!!v.due&&v.due<=day();
 let bank,all=[],idx=new Map(),sources=[],sets={},examples={},sounds={},speaking,media,stamp=0,seqTimer,session,playing=false,active=0;
 const common=new Set('i the a an he she you it that this these those there here just then very for have had has be am is are were was if can so may from each get or and why which who at about as on by not no all up with to of in its his her their our also how out say know do did does will would much what even only should could need go going want see think people things make some other more like my us them me we they than but one into when where first any most such two now let good many new take don t over been different your yours ourselves herself himself themselves myself yourself itself because too said being might after between well really before according since around something anything somebody someone anyone nowhere everyone everybody both either neither whose whether although however while without through toward towards upon must within below until during above among across beyond along behind besides against under off near outside inside seems quite less least same own again few every able another rather still once thus ever always sometimes often later next last yet three four little thing else cannot further past almost several instead everything used five okay yeah yes sure never maybe perhaps eventually shall doing went took getting usually came made found way today day year time right long better work world life come help use place far years month months'.split(' '));
 const books=[['base','四级基础','先熟悉日常表达','sprout'],['cet4','四级核心词','按样本考卷覆盖排序','book-open'],['cet6','六级核心词','进阶词汇与搭配','graduation-cap'],['past','真题高频词','样本中多卷重复出现','chart-column'],['listen','听力重点','辨音、拼写与复述','headphones'],['read','阅读重点','理解上下文与用法','book-text'],['write','写作表达','搭配与论证用词','pen-line'],['cs','计算机英语','读懂技术文档','code-xml'],['star','我的生词本','收藏与划词记录','star'],['wrong','错词复习','答错或不熟悉的词','rotate-ccw'],['due','到期复习','按记忆间隔安排','calendar-check'],['past4','四级真题高频词'],['past6','六级真题高频词']];
 const modes={card:'单词卡片',cn:'看英选中',en:'看中选英',listen:'听音辨词',spell:'单词拼写',gap:'例句填空',auto:'自动播放'};
 function list(id){if(id==='star')return all.filter(x=>status(x.w).star);if(id==='due')return all.filter(x=>dayDue(status(x.w))).sort((a,b)=>status(a.w).due.localeCompare(status(b.w).due));if(id==='wrong')return all.filter(x=>status(x.w).miss>0);return sets[id]||[]}
 async function load(){
 if(bank)return bank;
 bank=Promise.all(['lexicon','examples','voice-index'].map(async f=>{const r=await fetch('data/'+f+'.json');if(!r.ok)throw Error(f);return r.json()})).then(([d,ex,au])=>{
 examples=ex;sounds=au;sources=d.sources;all=d.words.filter(x=>/^[a-z][a-z '.-]{0,70}$/.test(x.w)&&x.zh);idx=new Map(all.map(x=>[x.w,x]));
 const by=(a,b)=>b.p4+b.p6-a.p4-a.p6||b.n4+b.n6-a.n4-a.n6||Number(!!examples[b.w])-Number(!!examples[a.w]);
 const order=(fn)=>all.filter(fn).sort(by);
 const count=x=>!common.has(x.w)&&x.w.length>=3;
 const perLevel=n=>order(x=>count(x)&&x['p'+n]>=2).sort((a,b)=>b['p'+n]-a['p'+n]||b['n'+n]-a['n'+n]);
 const ranked=(t,n)=>order(x=>x.tags.includes(t)).sort((a,b)=>Number(count(b))-Number(count(a))||b['p'+n]-a['p'+n]||b['n'+n]-a['n'+n]);
 sets={past4:perLevel(4),past6:perLevel(6),base:ranked('base',4),cet4:ranked('cet4',4),cet6:ranked('cet6',6),cs:order(x=>x.tags.includes('cs')).sort((a,b)=>Number(!!examples[b.w]?.pair)-Number(!!examples[a.w]?.pair)),past:order(x=>count(x)&&x.p4+x.p6>=2),listen:order(x=>count(x)&&x.listen>0).sort((a,b)=>b.listen-a.listen),read:order(x=>count(x)&&x.read>0).sort((a,b)=>b.read-a.read),write:order(x=>x.tags.includes('write')||examples[x.w]?.writing)};
 ZWordPlus.connect({all,idx,sources,speaker,star,groupSize,prefs,fixed,batch,status,list});
 return d
 }).catch(err=>{bank=null;throw err});return bank
 }
 const link=(id,title,cls='btn')=>`<a class="${cls}" href="#/words/${id}">${title}</a>`;
 const title=id=>id==='quick'?'每日小练':books.find(x=>x[0]===id)?.[1]||'全部词汇';
 const details=x=>Object.hasOwn(examples,x.w)?examples[x.w]:{},def=x=>details(x).zh||x.zh;
 const ipa=(x,uk=false)=>(uk?x.ipaUK:x.ipaUS)||x.ipa||'';
 const speaker=(w,txt='发音',lang='US')=>`<button type="button" class="say" data-say="${esc(w)}" data-lang="${lang}" aria-label="${esc(txt||'朗读 '+w)}">${icon('volume-2',17)}${esc(txt)}</button>`;
 function stop(){stamp++;clearTimeout(seqTimer);window.speechSynthesis?.cancel();if(media){media.pause();media.removeAttribute('src');media=null}if(speaking){URL.revokeObjectURL(speaking);speaking=null}}
 function leave(){active++;stop();session=null;playing=false}
 function talk(t,lang='US',then,slow=false,recording=''){stop();const now=stamp;const rate=slow?0.75:Math.min(1.5,Math.max(0.7,Number(prefs().speed)||1));const end=()=>{if(now===stamp&&then)seqTimer=setTimeout(then,500)};
 const fail=()=>{if(now!==stamp)return;toast('此设备未提供对应语音，可在系统语言设置中添加语音包。');end()};
 function speakSystem(){
 if(!window.speechSynthesis)return fail();const voices=speechSynthesis.getVoices(),locale=lang==='CN'?'zh-CN':lang==='GB'?'en-GB':'en-US';
 const matches=voices.filter(v=>v.lang.toLowerCase().replace('_','-')===locale.toLowerCase());
 const v=matches.find(x=>x.localService)||matches[0];
 if(!v&&lang==='GB'){toast('没有可用英音，改用站内美音或系统英语。');return talk(t,'US',then)}
 const u=new SpeechSynthesisUtterance(t);u.lang=locale;u.rate=rate;if(v)u.voice=v;
 u.onend=end;u.onerror=fail;speechSynthesis.speak(u)
 }
 if(recording){
 media=new Audio(recording);media.playbackRate=rate;media.onended=end;media.play().catch(()=>{if(now===stamp)speakSystem()});return
 }
 if(lang!=='US'||!Object.hasOwn(sounds,t.toLowerCase()))return speakSystem();
 const [n,a,len]=sounds[t.toLowerCase()];
 fetch('audio/w'+n+'.mp3',{headers:{Range:'bytes='+a+'-'+(a+len-1)}}).then(async r=>{if(!r.ok)throw Error();let blob=await r.blob();if(r.status!==206)blob=blob.slice(a,a+len);if(now!==stamp)return;
 const src=URL.createObjectURL(new Blob([blob],{type:'audio/mpeg'}));speaking=src;media=new Audio(src);media.playbackRate=rate;media.onended=end;await media.play()
 }).catch(()=>{if(now===stamp)speakSystem()})
 }
 if(window.speechSynthesis)speechSynthesis.getVoices();
 function pronounce(x){return `<div class="pronounce">${speaker(x.w,'美音','US')}${ipa(x)?`<span>/${esc(ipa(x))}/</span>`:''}${speaker(x.w,'英音','GB')}${x.ipaUK&&ipa(x,true)!==ipa(x)?`<span>/${esc(ipa(x,true))}/</span>`:''}<button class="say" data-slow="${esc(x.w)}">慢速</button></div>`}
 function countText(x){let a=[];if(x.p4)a.push('四级 '+x.p4+' 卷 · '+x.n4+' 次');if(x.p6)a.push('六级 '+x.p6+' 卷 · '+x.n6+' 次');return a.join('　')||'本次样本未统计到'}
 function face(x){const ex=details(x),form=Array.isArray(x.forms)?x.forms.join(' · '):x.forms;
 return `<div class="defn"><strong>${esc(def(x))}</strong>${ex.pair?`<p>常用搭配　${esc(ex.pair)}</p>`:''}
 ${ex.en?`<div class="bilingual"><p lang="en">${esc(ex.en)}</p><p>${esc(ex.cn)}</p>${speaker(ex.en,'朗读例句',prefs().accent||'US')}${ex.by?`<details><summary>例句署名</summary><small>${esc(ex.by)} · <a href="https://www.manythings.org/anki/" target="_blank" rel="noreferrer">ManyThings</a> · <a href="https://creativecommons.org/licenses/by/2.0/fr/" target="_blank" rel="noreferrer">CC BY 2.0 FR</a></small></details>`:''}</div>`:''}
 ${form?`<p>词形　${esc(form)}</p>`:''}${ex.more?`<p>${esc(ex.more)}</p>`:''}<small>真题样本　${esc(countText(x))}</small>${ZWordPlus.detail(x)}</div>`}
 function star(x){let b=status(x.w).star;return `<button aria-pressed="${b}" aria-label="${b?'移出生词本':'加入生词本'}" title="${b?'移出生词本':'加入生词本'}" data-star="${esc(x.w)}" class="icon">${icon('star',22)}</button>`}
 function wordModal(x){if(playing){playing=false;stop();const b=$('[data-word=auto]');if(b)b.textContent='继续播放'}modal.addEventListener('close',stop,{once:true});pop(`<div class="wordhead"><h2>${esc(x.w)}</h2>${star(x)}</div>${pronounce(x)}${face(x)}<div class="row mini">${link('star','我的生词本')}${link('','背词中心')}</div>`)}
 async function lookup(t){try{await load();const s=t.toLowerCase().trim(),base=idx.get(s)||all.find(x=>x.forms&&(Array.isArray(x.forms)?x.forms:x.forms.split(/\s+/)).includes(s));if(base)return wordModal(base);
 pop(`<h2>${esc(s)}</h2>${speaker(s)}<p>本地词库暂未收录这个写法，可以尝试词根或原形。</p><a class="external" href="#/words">查找其他词</a>`)
 }catch{toast('词库未加载，请刷新后再试。')}}
 const groupSize=()=>{const v=Number(prefs().target);return Number.isInteger(v)&&v>=1&&v<=200&&(v!==20||prefs().grouped)?v:50};
 const fixed=id=>Object.hasOwn(sets,id);
 const batches=()=>data.study.batches??={};
 function batch(id,chosen){
 const items=list(id),n=groupSize(),count=Math.max(1,Math.ceil(items.length/n)),pos=batches()[id];
 const first=items.findIndex(x=>!status(x.w).last);
 const next=first<0?count:Math.floor(first/n)+1;
 const saved=pos?.size===n?pos.page:0;
 let page=Number(chosen)||saved||next;if(!Number.isSafeInteger(page)||page<1||page>count)page=next;
 const offset=(page-1)*n,rows=items.slice(offset,offset+n),done=rows.filter(x=>status(x.w).last).length;
 return {id,n,count,page,offset,rows,done,next,first,items}
 }
 function bookmark(s,i){
 if(!s?.batch)return;
 let {page,n}=s.batch;let r=batches(),row=r[s.id];if(row?.size!==n)row={size:n,stops:{}};
 if(row.page!==page||row.mode!==s.mode||row.stops[s.mode+'_'+page]!==i)row.flipped=false;row.page=page;row.mode=s.mode;row.stops[s.mode+'_'+page]=Math.max(0,i);r[s.id]=row;r.active=s.id;
 }
 function resumed(b,mode){
 const row=batches()[b.id];
 if(row?.size===b.n&&Object.hasOwn(row.stops,mode+'_'+b.page)&&row.stops[mode+'_'+b.page]<b.rows.length)return row.stops[mode+'_'+b.page];
 return mode==='card'?Math.max(0,b.rows.findIndex(x=>!status(x.w).last)):0
 }
 function dayNav(b,second=false){
 const {id,count,page,offset,n,rows,done}=b;
 const nav=`<div class="day-nav">${page>1?link(id+'/day/'+(page-1),'上一天'):'<button class="btn" disabled>上一天</button>'}<button class="btn" data-word="calendar" data-book="${id}" data-day="${page}">${icon('calendar-days',17)}第 ${page} / ${count} 天${icon('chevrons-up-down',14)}</button>${page<count?link(id+'/day/'+(page+1),'下一天'):'<button class="btn" disabled>下一天</button>'}</div>`;
 if(second)return `<div class="day-bottom">${nav}</div>`;
 const pos=resumed(b,'card'),inProgress=pos>0&&pos<rows.length;
 return `<article class="day-plan panel"><div class="day-line"><div><small>${title(id)}　·　每天 ${n} 词</small><h2>第 ${page} 天 <span>第 ${offset+1}–${offset+rows.length} 词</span></h2></div>${nav}</div>
 <div class="day-line"><div class="day-meter"><small>本组已学 ${done} / ${rows.length} 词</small><div class="track"><div style="width:${100*done/rows.length}%"></div></div></div>
 <div class="row mini">${link(id+'/card/'+page,inProgress?'从第 '+(pos+1)+' 词继续':done===rows.length?'复习这一天':'开始这一天','btn primary')}${inProgress?link(id+'/card/'+page+'/reset','从头背'):''}</div></div>
 </article>`
 }
 function calendar(b){
 const {id,count,page,n,items}=b;
 pop(`<h2>选择学习日</h2><p>${title(id)} · ${items.length} 词 · 每天 ${n} 词</p>
 <form id="jumpday"><label>跳至第 <input type="number" min="1" max="${count}" value="${page}" required aria-label="学习日"> 天</label><button class="btn primary">跳转</button></form>
 <div class="pickday">${Array.from({length:count},(_,i)=>{const xs=items.slice(i*n,(i+1)*n),num=xs.filter(x=>status(x.w).last).length;return link(id+'/day/'+(i+1),`<strong>第 ${i+1} 天</strong><small>${num===xs.length?'已学完':num+' / '+xs.length+' 词'}</small>`,(page===i+1?'this-day ':'')+(num===xs.length?'day-done':''))}).join('')}</div>`);
 $('#jumpday').onsubmit=e=>{e.preventDefault();let v=Number($('#jumpday input').value);modal.close();location.hash='#/words/'+id+'/day/'+v};
 const cur=$('.pickday .this-day');if(cur)cur.parentNode.scrollTop=Math.max(0,cur.offsetTop-45);
 }
 function startBox(){const p=prefs(),target=groupSize(),id=fixed(p.book)?p.book:'cet4',newToday=ledger().newWords,due=list('due').length;
 const days=p.testDate?Math.round((Date.parse(p.testDate)-Date.parse(day()))/86400000):null,b=batch(id),remaining=b.items.filter(x=>!status(x.w).last).length;
 const latest=batches().active,prior=fixed(latest)&&batches()[latest]?batch(latest):null,savedMode=prior&&batches()[latest]?.mode||'card',priorPos=prior&&resumed(prior,savedMode);
 const showLast=prior&&(latest!==id||savedMode!=='card'||prior.page!==b.page);
 const here=resumed(b,'card');
 return `<div class="wordbanner panel"><div><small>${icon('sun',18)}　今日背词 · ${title(id)} · 第 ${b.page} 天</small><h1>${newToday>=target?'今日新词目标已完成':remaining===0?'这本词书已学完':'今天再学 '+Math.min(remaining,target-newToday)+' 个新词'}</h1><p>新学 ${newToday} / ${target}　·　到期 ${due}　·　已掌握 ${Object.values(stats()).filter(v=>v.stage>=4).length} 词</p>
 <div class="row mini">${link(id+'/card/'+b.page,here?'继续第 '+(here+1)+' 词':newToday>=target?'加练一组':!remaining?'复习本组':'开始背词','btn primary')}<button class="btn" data-word="calendar" data-book="${id}" data-day="${b.page}">${icon('calendar-days')}按天跳转</button><button class="btn" data-word="prefs">${icon('sliders-horizontal')}计划设置</button></div>
 <small>${days!==null&&days>=0?(days?'距目标日 '+days+' 天，按当前词书建议每天新学 '+Math.ceil(remaining/days)+' 词。':'今天是目标日，优先回顾错词。'):'每天一组，自动记住位置。到期复习单独安排。'}</small></div>
 <div class="word-illustration" aria-hidden="true"><span>Ab</span><b>word</b><i>${icon('audio-lines',39)}</i></div></div>
 ${showLast?`<div class="resume-day panel"><span>${icon('history')}　上次学到　${title(latest)} · 第 ${prior.page} 天 · ${modes[savedMode]} · 第 ${priorPos+1} 词</span>${link(latest+'/'+savedMode+'/'+prior.page,'继续上次','btn primary')}</div>`:''}`}

 function center(){screen(`${startBox()}${ZWordPlus.daily()}
 <div class="w-search"><label>${icon('search')}<input id="wordsearch" type="search" placeholder="全词库查词，支持英文和中文" autocomplete="off"></label><button class="btn" data-word="source">${icon('library')}词库来源</button></div><div id="wordhits"></div>
 <div class="shelfbar">${[['past4','notebook','四级高频'],['past6','notebook','六级高频'],['star','star','生词本'],['wrong','rotate-ccw','错词'],['due','calendar-check','待复习']].map(([id,ic,t])=>link(id,icon(ic,17)+t+' '+list(id).length)).join('')}</div>
 <div class="bar"><h2>选择词书</h2><small>${all.length} 个独立词条</small></div><div class="dictgrid">${books.slice(0,8).map(([id,t,desc,ic],i)=>{const set=list(id),n=set.filter(x=>status(x.w).last).length;
 return `<a class="panel dict" href="#/words/${id}" style="--cover:${['#248976','#2870ae','#6656a5','#bd6748','#1d829b','#48739b','#aa6344','#347b73'][i]}"><span>${icon(ic,28)}</span><div><h3>${t}</h3><small>${desc}</small><div class="track"><div style="width:${100*n/(set.length||1)}%"></div></div><small>已学 ${n} / ${set.length}</small></div></a>`}).join('')}</div><p class="hint">各词书可有交集，同一个单词共用进度。连续正确复习或选择“已掌握”后进入长期复习。单词卡与翻译来自本地词库，例句为部分词条配备。</p>`,'背词中心');
 $('#wordsearch').oninput=e=>{let q=e.target.value.trim().toLowerCase();let hits=all.filter(x=>x.w.includes(q)||def(x).includes(q)).sort((a,b)=>Number(b.w===q)-Number(a.w===q)||a.w.indexOf(q)-b.w.indexOf(q)).slice(0,20);$('#wordhits').innerHTML=q?hits.map(wordRow).join('')||'<p>没有匹配的词，试试原形。</p>':'';icons($('#wordhits'))}
 }
 function wordRow(x){let v=status(x.w);return `<div class="wordrow"><button class="open-word" data-openw="${esc(x.w)}"><strong>${esc(x.w)}</strong><span>${esc(def(x).slice(0,84))}</span></button><small>${esc(countText(x))}${v.last?' · '+(v.stage>=4?'已掌握':'复习中'):''}</small>${speaker(x.w,'',prefs().accent||'US')}${star(x)}</div>`}
 function shelf(id,pg){
 let b=fixed(id)?batch(id,pg):null,arr=b?b.rows:list(id);
 screen(`${crumbs('<a href="#/words">背词中心</a>',title(id))}<div class="bar"><h1>${title(id)}</h1><button data-word="prefs" class="btn">计划设置</button></div>
 ${id.startsWith('past')?`<div class="tabs">${[['past','四、六级合并'],['past4','只看四级'],['past6','只看六级']].map(([k,t])=>link(k,t,id===k?'on':'')).join('')}</div><p class="hint">按所选范围中出现的试卷数排序，至少出现于两份样本。已过滤常见虚词和部分基础词。</p>`:''}${b?dayNav(b):''}<div class="panel desk"><h3>选择练习方式</h3><div class="row mini wordmodes">${Object.entries(modes).map(([k,t])=>link(id+'/'+k+(b?'/'+b.page:''),t,'btn '+(k==='card'?'primary':''))).join('')}</div><small>${b?'练习只使用当前这一天的单词。到期复习和错词另列。':''}填空只选配有对应例句的词。</small></div>
 <div class="bar"><h2>${b?`本组 ${arr.length} 词 · 全书 ${b.items.length} 词`:arr.length+' 词'}</h2><div class="wp-tools"><button class="btn" aria-pressed="false" data-word="mask">遮住释义</button><button data-word="source">查看统计口径</button></div></div>
 <div class="row mini filters"><input id="filterwords" type="search" placeholder="在这本词书中查找"><select id="wordfilter" aria-label="筛选进度"><option value="">全部</option><option value="new">未学</option><option value="known">已掌握</option><option value="learned">复习中</option></select></div><div id="listwords"></div><button class="btn" id="morewords">继续加载</button>${b?dayNav(b,true):''}`,title(id));
 let limit=b?b.n:50;
 function draw(){let f=$('#wordfilter').value,q=$('#filterwords').value.toLowerCase().trim();let hits=(q&&b?b.items:arr).filter(x=>{let v=status(x.w);return (!f||f===(v.stage>=4?'known':v.last?'learned':'new'))&&(x.w.includes(q)||def(x).includes(q))});
 $('#listwords').innerHTML=hits.slice(0,limit).map((x,i)=>{let pos=b?b.items.indexOf(x):i;return wordRow(x).replace('<div class="wordrow">','<div class="wordrow">'+(b?(q?link(id+'/day/'+(Math.floor(pos/b.n)+1),'第 '+(Math.floor(pos/b.n)+1)+' 天','day-number'):'<small class="day-number">'+(pos%b.n+1)+'</small>'):''))}).join('')||'<p class="hint">暂时没有匹配的单词。</p>';$('#morewords').hidden=hits.length<=limit;icons($('#listwords'))}
 $('#morewords').onclick=()=>{limit+=50;draw()};$('#wordfilter').onchange=$('#filterwords').oninput=()=>{limit=Math.max(50,b?.n||0);draw()};draw()
 }
 function config(){
 const p=prefs();pop(`<h2>背词计划</h2><form id="plans" class="zform"><label>主词书<select name="book">${books.filter((b,i)=>i<8||i>=11).map(([id,t])=>`<option value="${id}" ${(p.book||'cet4')===id?'selected':''}>${t}</option>`).join('')}</select></label>
 <label>每天一组的词数（默认 50，可设 1–200）<input type="number" name="target" required value="${groupSize()}" min="1" max="200"></label><label>考试或目标日期（可选）<input type="date" name="testDate" value="${esc(p.testDate)}"></label>
 <label>首选口音<select name="accent"><option value="US">美式 · 优先站内音频</option><option value="GB" ${p.accent==='GB'?'selected':''}>英式 · 设备语音</option></select></label>
 <label>播放速度<select name="speed">${[0.7,0.85,1,1.2,1.5].map(n=>`<option value="${n}" ${n===Number(p.speed||1)?'selected':''}>${n} 倍</option>`).join('')}</select></label>
 <small>复习间隔依次为当天、1、3、7、14、30、60、90 天。答错会回到当天。错词需在不同日期连续答对两次才移出。英音、释义与例句朗读取决于设备，缺少英音时会提示并回退。</small><button class="btn primary">保存设置</button></form>`);
 $('#plans').onsubmit=e=>{
 e.preventDefault();const n=groupSize();
 Object.assign(p,Object.fromEntries(new FormData(e.target)),{grouped:true});
 if(groupSize()!==n){
 data.study.batches={};
 // A previous day's number refers to different words after regrouping.
 const m=location.hash.match(/^#\/words\/([a-z]+[46]?)\/day\/\d+$/);
 if(m&&fixed(m[1]))history.replaceState(null,'','#/words/'+m[1])
 }
 modal.close();if(persist())toast('计划已更新');route()
 }
 }
 function grade(x,score){const v=status(x.w);ZWordPlus.grade(v,score,session.mode);stats()[x.w]=v;persist()}
 const mix=a=>{let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 function start(id,mode,pg,reset){
 const b=fixed(id)?batch(id,pg):null;
 let xs=id==='quick'?ZWordPlus.quick(mode):b?b.rows:list(id);
 if(id==='wrong'){
  const retry=xs.filter(x=>!status(x.w).retry||status(x.w).last!==day());
  if(retry.length)xs=retry;
 }
 if(mode==='gap')xs=xs.filter(x=>details(x).en&&new RegExp('\\b'+x.w+'\\b','i').test(details(x).en));
 if(!xs.length)return screen(`${crumbs('<a href="#/words">背词中心</a>',title(id))}<div class="panel intro"><h2>当前没有可练的词</h2><p>可以先选其他词书或切换练习方式。</p>${link(id,'返回词书')}</div>`,title(id));
 const queue=b||id==='quick'?xs:xs.slice(0,groupSize());
 let i=b&&!reset?resumed(b,mode):0;
 if(i>=queue.length)i=0;
 if(reset&&batches()[id])batches()[id].flipped=false;
 if(reset)history.replaceState(null,'','#/words/'+id+'/'+mode+'/'+b.page);
 session={id,mode,queue,i,ok:0,batch:b,answered:0};card()
 }
 function finishBatch(b){
 const {id}=b,item=batches()[id],remaining=b.rows.findIndex(x=>!status(x.w).last);
 item.flipped=false;
 if(remaining<0){item.page=batch(id).next;item.mode='card'}else{item.stops['card_'+b.page]=remaining;item.mode='card'}
 history.replaceState(null,'','#/words/'+id+'/day/'+item.page)
 }
 function card(){const s=session;if(!s)return;const {id,mode,queue,i,batch:b}=s,x=queue[i];stop();playing=false;
 if(b){bookmark(s,x?i:0);if(!x&&mode!=='auto')finishBatch(b);persist()}
 if(!x){
 const left=b?b.rows.filter(x=>!status(x.w).last).length:0;
 const more=b&&b.page<b.count,skipped=mode!=='auto'&&s.answered===0;
 screen(`<article class="panel wordcard"><h1>${b?'第 '+b.page+' 天 · ':''}${left||skipped?'本轮结束':'本组已完成'}</h1>
 <p>${mode==='auto'?'仅播放，不计入掌握进度':'本轮作答 '+s.answered+' 词 · 答对或已掌握 '+s.ok+' 词'}${b?' · 本组已学 '+(b.rows.length-left)+' / '+b.rows.length:''}</p><div class="row mini">
 ${left?link(id+'/card/'+b.page,'继续本组未学词','btn primary'):more?link(id+'/day/'+(b.page+1),'查看下一天','btn primary'):''}
 ${link(b?id+'/'+mode+'/'+b.page+'/reset':id+'/'+mode,id==='quick'?'再练一组':'再练本组')+link('wrong','复习错词')+link('','背词中心')}</div></article>`,'本组完成');return}
 const ex=details(x),choices=['cn','en','listen'].includes(mode);
 const isReverse=mode==='en',prompt=mode==='listen'?'听音选择对应的单词':isReverse||mode==='spell'?def(x):mode==='gap'?ex.en.replace(new RegExp('\\b'+x.w+'\\b','gi'),'______'):x.w;
 const options=[x];for(let y of mix(all)){if(y.w!==x.w&&def(y)!==def(x)&&options.every(z=>def(z)!==def(y)))options.push(y);if(options.length===4)break}
 screen(`${crumbs('<a href="#/words">背词中心</a>',link(b?id+'/day/'+b.page:id==='quick'?'report':id,id==='quick'?'背词日报':title(id),'external'),modes[mode])}
 <article class="wordcard panel"><div class="wcbar"><span>${b?`第 ${b.page} 天 · `:''}${modes[mode]}　${i+1} / ${queue.length}</span>${star(x)}</div><div class="track"><div style="width:${100*(i+1)/queue.length}%"></div></div>
 <h1 class="${['card','auto','cn'].includes(mode)?'bigword':'question'}">${esc(prompt)}</h1>
 ${mode==='listen'||mode==='spell'?`<button class="btn" data-word="sound">${icon('volume-2')}播放单词</button>`:isReverse||mode==='gap'?'':pronounce(x)}
 <div id="taskbody">
 ${mode==='card'?'<button class="btn primary reveal" data-word="flip">翻面查看释义</button>':mode==='auto'?`${face(x)}<button class="btn primary" data-word="auto">连续播放</button>`:choices?`<div class="wordoptions">${mix(options).map((y,k)=>`<button data-choice="${esc(y.w)}"><strong>${'ABCD'[k]}</strong> ${esc(mode==='cn'?def(y):y.w)}</button>`).join('')}</div>`:`<form id="spell"><input type="text" lang="en" spellcheck="false" autocomplete="off" autocapitalize="none" placeholder="输入完整单词" aria-label="拼写" required><button class="btn primary">核对</button></form>`}
 </div>
 <div class="wcfoot">${link(b?id+'/day/'+b.page:id==='quick'?'report':id,b?'返回当天词表':id==='quick'?'查看日报':'退出本组','external')}<button data-word="skip">${mode==='auto'?'下一词':'暂时跳过'}</button></div></article>`,modes[mode]);
 if(b&&mode==='card'&&batches()[id].flipped)$('[data-word=flip]').click();
 if($('#spell'))$('#spell').onsubmit=e=>{e.preventDefault();answer($('#spell input').value.trim().toLowerCase()===x.w)};
 function answer(ok){
 s.answered++;if(b)bookmark(s,(i+1)%queue.length);grade(x,ok?2:0);if(ok)s.ok++;
 const last=i+1===queue.length;
 const review=status(x.w),reviewText=review.retry?'已答对，另一天再答对一次即可移出错词本。':ok?'下次复习 · '+review.due:'今天晚些时候再试一次，连续两次在不同日期答对后移出错词本。';
 if(b&&last){finishBatch(b);persist()}
 $('#taskbody').innerHTML=`<p class="${ok?'good':'bad'}">${ok?'回答正确':'再记一次 · 已加入错词'}　<strong>${esc(x.w)}</strong></p><small>${reviewText}</small><br>${pronounce(x)}${face(x)}<button class="btn primary" data-word="next">${last?'查看结果':'下一词'}</button>`;$('.wcfoot button').hidden=true;icons()
 }
 $$('[data-choice]').forEach(el=>el.onclick=()=>answer(el.dataset.choice===x.w))
 }
 function auto(){if(!session||session.mode!=='auto')return;const s=session,x=s.queue[s.i];if(!x)return;playing=true;$('[data-word=auto]').textContent='暂停播放';let q=[[x.w,prefs().accent||'US'],[def(x).slice(0,55),'CN']];if(details(x).en)q.push([details(x).en,prefs().accent||'US']);
 function play(){if(!playing||session!==s)return;let el=q.shift();if(el)talk(el[0],el[1],play);else{s.i++;card();if(s.i<s.queue.length)auto()}}play()}
 document.addEventListener('click',async e=>{
 const el=e.target.closest('button');if(!el)return;const d=el.dataset,act=d.word;
 if(d.star){let v=status(d.star);v.star=!v.star;stats()[d.star]=v;$$('[data-star]').filter(bt=>bt.dataset.star===d.star).forEach(bt=>bt.outerHTML=star(idx.get(d.star)));icons();if(persist())toast(v.star?'已加入生词本':'已移出生词本');if(location.hash==='#/words/star'&&!modal.open)shelf('star');return}
 if(d.openw)return lookup(d.openw);
 if(d.say||d.slow){playing=false;if($('[data-word=auto]'))$('[data-word=auto]').textContent='连续播放';return talk(d.say||d.slow,d.lang||prefs().accent||'US',null,!!d.slow)}
 if(act==='calendar'&&fixed(d.book))return calendar(batch(d.book,d.day));
 if(act==='prefs')return config();
 if(act==='mask'){
  const hidden=$('#listwords').classList.toggle('wp-mask');
  el.setAttribute('aria-pressed',String(hidden));el.textContent=hidden?'显示释义':'遮住释义';return
 }
 if(act==='source'){let info=await load();pop(`<h2>词库与统计口径</h2>${para(info.notes)}<p>高频榜筛选所选级别内至少两份样本出现的词，剔除常见虚词和部分基础词。次数只代表已收集材料。词书不等同于官方完整大纲。写作词为精选推荐。</p><p>本地美音覆盖 ${Object.keys(sounds).length} 词，采用合成语音。其他发音会使用浏览器语音。拼写相同、读法不同的词需结合语境判断。</p><p><a class="external" href="lib/LICENSE-lexicon.txt" target="_blank">词典及许可</a>　${ext('https://www.manythings.org/anki/','Tatoeba 双语例句')}</p><h3>统计样本</h3>${sources.map(t=>`<p>${ext(t.url,t.title)}</p>`).join('')}`);return}
 const s=session;if(!s)return;const x=s.queue[s.i];if(!x)return;
 if(act==='next'||act==='skip'){s.i++;return card()}
 if(act==='sound')return talk(x.w,prefs().accent||'US');
 if(act==='auto'){if(playing){stop();playing=false;el.textContent='继续播放'}else auto();return}
 if(act==='flip'){if(s.batch){batches()[s.id].flipped=true;persist()}$('#taskbody').innerHTML=face(x)+'<div class="row mini grades"><button class="btn" data-grade="0">不认识</button><button class="btn" data-grade="1">有点模糊</button><button class="btn primary" data-grade="3">已掌握</button></div>';icons();return}
 if(d.grade!==undefined){s.answered++;grade(x,+d.grade);if(+d.grade===3)s.ok++;s.i++;card()}
 });
 async function show(id,r){const ticket=++active;screen('<div class="panel intro">正在打开词库…</div>','背词中心');try{await load();if(ticket!==active)return;
 if(ZWordPlus.show(id))return;
 if(id==='quick'&&['listen','spell'].includes(r[0]))return start(id,r[0]);
 if(!books.some(b=>b[0]===id))center();else if(Object.hasOwn(modes,r[0]))start(id,r[0],r[1],fixed(id)&&r[2]==='reset');else shelf(id,r[0]==='day'?r[1]:null)
 }catch(e){console.error(e);if(ticket===active)screen('<div class="panel intro"><h2>未能打开词库</h2><p>请检查网络或离线包后重试。</p><a class="btn" href="#/words">重试</a></div>','背词中心')}}
 return {show,leave,lookup,talk,stop,load,isPlaying:()=>playing||!!(media&&!media.paused)}
})();

