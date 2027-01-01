'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const app=$('#app'),modal=$('#modal'),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(s,n=18)=>`<i data-lucide="${s}" style="width:${n}px;height:${n}px" aria-hidden="true"></i>`;
function icons(root=document){lucide.createIcons({root,attrs:{'stroke-width':1.85}})}
const subjects=[
 ['python','Python','从基础语法到自动化与项目实战',4,'#297ed1','#e7f3ff','python'],
 ['java','Java','面向对象、集合框架与并发编程',3,'#ed7640','#fff0e6','java'],
 ['c','C 语言','指针、内存管理与底层逻辑',5,'#7564cb','#efedff','c-lang'],
 ['cpp','C++','类与对象、泛型编程与标准库',3,'#3070bf','#e5f0ff','cplusplus'],
 ['math','高等数学','同济上下册精讲、空间图解与课后巩固',2,'#0b987c','#dff7ed'],
 ['english','英语四六级','听力、读写、历年真题与模拟训练',2,'#cc8620','#fff1d2']
].map(([id,title,desc,count,color,bg,img])=>({id,title,desc,count,color,bg,img,books:[]}));
const byId=new Map(),lessons=new Map(),S=id=>subjects.find(s=>s.id===id),KEY='zhiyu.campus.learning',brand='知屿课堂';
const isBackupSite=site=>site===brand||site==='知屿学堂';
const newStudy=()=>({notes:[],tasks:[],days:{},vocab:{},prefs:{},corrected:[]});
const blank=()=>({site:brand,version:2,done:{},seen:{},papers:[],marks:[],study:newStudy()});
let practiceJump=null,explicitKey='',data=blank(),lastRaw=null,blocked=false,missing=[],sectionView=null,timer=0,noticeTimer;
function warn(m){$('#warning').textContent=m}
function toast(m){$('#toast').textContent=m;$('#toast').className='show';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#toast').className='',2900)}
function persist(d=data){
 try{if(blocked || localStorage.getItem(KEY)!==lastRaw){warn('其他页面已更新记录，或原记录无法读取。请先导出本页备份，刷新后再学习。');return false}
 const raw=JSON.stringify(d); localStorage.setItem(KEY,raw);lastRaw=raw;data=d;warn('');return true
 }catch{warn('本机存储不可用或空间不足，本次更改可能未保存。请导出备份。');return false}
}
function theme(dark){document.documentElement.classList.toggle('night',dark);$('[data-act=theme]').innerHTML=icon(dark?'sun':'moon',21);icons()}
try{theme(localStorage.getItem(KEY+'.dark')==='true');lastRaw=localStorage.getItem(KEY);if(lastRaw){let d=JSON.parse(lastRaw);if(!isBackupSite(d.site)||![1,2].includes(d.version)||!d.seen||!d.done||!d.papers||!d.marks)throw Error();data=d}}
catch{blocked=true;warn('本机记录无法读取，已停止写入，原数据将保留。')}
const fmtTime=t=>new Date(t).toLocaleString('zh-CN',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
const aliases=new Map();
function normalize(d){
 const replace=k=>aliases.get(k)||k;
 if(!d||!d.done||!d.seen||!Array.isArray(d.marks)||Array.isArray(d.done)||typeof d.done!=='object')return d;
 if(isBackupSite(d.site)){
  d.site=brand;
  if(d.version===1){d.version=2;d.study=newStudy()}
 }
 d.done=Object.fromEntries(Object.entries(d.done).map(([k,v])=>[replace(k),v]));
 for(const rec of Object.values(d.seen))if(rec)rec.key=replace(rec.key);
 d.marks=d.marks.map(replace);return d
}
const isTJ=b=>['tongji7','tjlower','tj8'].includes(b.id);
function addBook(b,sub){
 b.s=sub;b.all=[];byId.set(b.id,b);if(!isTJ(b))sub.books.push(b);
 for(const ch of b.chapters)for(const [i,sec] of ch.sections.entries()){
 const key=b.id+'/'+ch.id+'/'+(sec.id||encodeURIComponent(sec.title).replace(/[%]/g,'_'));
 aliases.set(b.id+'/'+ch.id+'/'+encodeURIComponent(sec.title).replace(/[%]/g,'_'),key);
 if(lessons.has(key))throw Error('重复的课节 '+key);
 let l={key,b,ch,sec,i,num:b.all.length}; lessons.set(key,l);b.all.push(l);sec.link=l}
 b.main=b.all.filter(l=>!l.ch.reference)
}
const href=l=>'#/read/'+l.key;
window.addEventListener('storage',e=>{if((e.key===KEY||e.key===null)&&localStorage.getItem(KEY)!==lastRaw)warn('另一页已更改本机进度，请刷新后继续学习。')});
const recent=()=>Object.values(data.seen).filter(a=>lessons.has(a.key)).sort((a,b)=>b.time-a.time);
const pct=items=>items.length?Math.floor(100*completed(items)/items.length):0,completed=items=>items.filter(l=>data.done[l.key]).length;
const subjectStyle=s=>`style="--accent:${s.color};--pale:${s.bg}"`;
const badge=s=>`<span class="badge" ${subjectStyle(s)}>${s.img?`<img src="img/${s.img}.svg" alt="">`:s.id==='math'?'<em>∫</em><i>x</i>':'<strong>Aa</strong>'}</span>`;
const titleCh=c=>`${c.volume?c.volume+' · ':''}${/^\d+$/.test(c.num)?'第 '+c.num+' 章':c.num}　${esc(c.title)}`;
const crumbs=(...arr)=>`<div class="crumbs"><a href="#/">首页</a>${arr.map(s=>icon('chevron-right',14)+s).join('')}</div>`;
function sources(b,name='参考资料'){let more=({corejava:['https://www.informit.com/store/core-java-volume-ii-advanced-features-9780137871070','卷 II'],tongji:['https://xuanshu.hep.com.cn/front/h5Mobile/bookDetails?bookId=62bc8b97938b7cc2960eebb7','下册']})[b.id];return ext(b.source,name)+(more?'　'+ext(...more):'')}
const ext=(url,name)=>`<a class="external" href="${esc(url)}" target="_blank" rel="noreferrer">${esc(name)} ${icon('external-link',15)}</a>`;
function screen(html,title){document.title=title+' · '+brand;app.innerHTML=html;scrollTo(0,0);icons()}
function home(){
 const last=lessons.get(recent()[0]?.key),dt=new Date(),date=dt.toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'});
 screen(`<section class="hero">
 <div class="date">${icon('sun',21)} ${date.replace('星期','　星期')}</div>
 <h1>${last?'欢迎回来，<span>继续学习</span>':'今天，想学点<span>什么？</span>'}</h1>
 <p>${last?esc(last.b.title)+' · '+esc(last.sec.title):'6 个学科，19 门课程。选一本书，按自己的节奏学。'}</p>
 <a class="btn primary" href="${last?href(last):'#/books'}">${icon('book-open',19)}${last?'继续学习':'浏览全部课程'}</a>
 </section>
 ${ZCampus.home()}${ZStudy.home()}
 <div class="bar"><h2>${icon('layout-grid',23)}学科专区</h2><div class="switch"><button data-act="grid" class="picked" title="卡片视图" aria-label="卡片视图">${icon('layout-grid')}</button><button data-act="list" title="列表视图" aria-label="列表视图">${icon('list',20)}</button></div></div>
 <section class="grid areas">${subjects.map((s,i)=>{
 let ls=s.books.flatMap(b=>b.main),p=completed(ls)+(s.id==='math'?completed([...byId.values()].filter(isTJ).flatMap(b=>b.main)):0);
 return `<a class="area" href="#/books/${s.id}" ${subjectStyle(s)}>
 <div class="row">${badge(s)}<div><h3>${s.title}</h3><small>${icon('book-open',15)}${s.count} 门课程</small></div></div>
 <p>${s.desc}</p>
 <svg class="waves" aria-hidden="true" viewBox="0 0 180 95" preserveAspectRatio="none">${Array.from({length:15},(_,k)=>`<path d="M0 ${95+k*2} C65 ${97-k*3} 95 ${22+k*6} 180 ${18+k*4}"/>`).join('')}</svg>
 ${p?`<small class="learned">${icon('circle-check',14)} 已学 ${p} 节</small>`:''}</a>`}).join('')}</section>
 ${last?`<div class="bar"><h2>${icon('history',22)}最近学习</h2><a href="#/history">查看记录</a></div>${recent().slice(0,3).map(visited).join('')}`:''}`,'学习首页')
}
function bookCard(b){if(b.id==='tongji'&&byId.has('tj8'))return ZEighth.card();let pos=lessons.get(data.seen[b.id]?.key);
return `<article class="book panel" ${subjectStyle(b.s)}><div class="row">${ZStudy.cover(b)}<div><small>${b.s.title} · ${esc(b.edition)}</small><h3><a href="#/book/${b.id}">${esc(b.title)}</a></h3></div></div>
<p>${esc(b.desc)}</p>${b.id==='tongji'&&byId.has('tongji7')?'<a class="tj-switch" href="#/book/tj8">第八版逐节精讲</a>　<a class="tj-switch" href="#/book/tongji7">第七版上册精讲</a>　<a class="tj-switch" href="#/book/tjlower">第七版下册精讲</a>':''}<div class="space"></div>${progress(b)}<div class="row"><a class="btn primary" href="${href(pos||b.main[0])}">${icon('book-open')}${pos?'继续学习':'开始学习'}</a><a class="btn" href="#/book/${b.id}">${icon('list')}课程目录</a></div></article>`}
function progress(b){return `<div class="prog"><div><small>${completed(b.main)} / ${b.main.length} 节已完成</small><small>${pct(b.main)}%</small></div><div class="track"><div style="width:${pct(b.main)}%"></div></div></div>`}
function shelf(s){let title=s?.title||'全部课程',books=s?.books||subjects.flatMap(s=>s.books);
screen(`${crumbs('课程库')}<h1>${title}</h1>
<div class="tabs">${[{id:'',title:'全部'},...subjects].map(a=>`<a class="${(s?.id||'')===a.id?'on':''}" href="#/books${a.id?'/'+a.id:''}">${a.title}</a>`).join('')}</div>
${s?.id==='math'?'':s?ZGuide.routeCard(s):'<a class="btn" href="#/guide/paths">'+icon('route')+'按推荐路线学习</a>'}
${s?.id==='english'?'<a class="btn primary" href="#/exam">进入四六级训练</a>':''}
${s?.id==='math'&&byId.has('tj8')?ZEighth.shelf():`${s&&ZWorkshop.has(s.id)?ZWorkshop.entry(s.id):''}<div class="grid books">${books.map(bookCard).join('')}</div>`}`,title)}
function catalog(b,sel){
 if(b.id==='tongji7')return ZTJ.catalog(b,sel);
 let vol='';return b.chapters.map((c,ci)=>{
 let v=c.volume!==vol&&c.volume?`<h3 class="vol">${esc(c.volume)}</h3>`:'';vol=c.volume;
 return v+`<details class="chapter" ${(sel?sel.ch===c:ci===0||!!v)?'open':''}><summary><span>${titleCh({...c,volume:''})}${c.reference?' · 选读':''}</span><small>${completed(c.sections.map(s=>s.link))}/${c.sections.length}</small></summary>
 ${c.sections.map(s=>`<a class="${sel===s.link?'sel':''}" href="${href(s.link)}">${icon(data.done[s.link.key]?'circle-check':'circle',15)}<span>${isTJ(b)?s.ref+"　":""}${esc(s.title)}</span>${b.id==="tj8"&&!sel?"<small>第 "+s.page+" 页</small>":""}</a>`).join('')}</details>`}).join('')
}
function book(b,view){if((b.id==='tj8'||b.id==='tongji'&&view!=='overview')&&byId.has('tj8'))return ZEighth.book(byId.get('tj8'),view);if(b.id==='tjlower')return ZPractice.lower(b);if(b.id==='tongji7')return ZTJ.book(b);let pos=lessons.get(data.seen[b.id]?.key);screen(`${crumbs(`<a href="#/books/${b.s.id}">${b.s.title}</a>`,'课程目录')}
<section class="panel intro"><div class="row">${badge(b.s)}<div><small>${esc(b.edition)} · ${esc(b.author)}</small><h1>${esc(b.title)}</h1></div></div><p>${esc(b.desc)}　${sources(b)}</p>${progress(b)}
<div class="row"><a class="btn primary" href="${href(pos||b.main[0])}">${icon('book-open')}${pos?'继续学习':'开始学习'}</a>${practiceLink(b)}</div></section>${b.id==='tongji'?ZEighth.banner()+ZPractice.links():''}<div class="bar"><h2>课程目录</h2><button class="btn" data-act="expand">全部展开</button></div><section class="panel catalog">${catalog(b)}</section>`,b.title)}
const practiceLink=b=>b.s.id==='english'?`<a class="btn" href="#/exam/${b.id.slice(-1)}">${icon('headphones')}真题与模拟</a>`:'';
function math(src,displayMode=false){return katex.renderToString(src,{throwOnError:false,strict:'ignore',displayMode,trust:false})}
function para(val,isMath=false){return String(val??'').split(/\n+/).filter(Boolean).map(p=>'<p>'+p.split(/(`[^`]*`)/g).map(v=>v.startsWith('`')?'<code>'+esc(v.slice(1,-1))+'</code>':isMath?v.split(/\$/).map((t,i)=>i%2?math(t):esc(t)).join(''):esc(v)).join('')+'</p>').join('')}
function renderSection(l){
 if(l.b.id==='tongji7')return ZTJ.section(l);
 let {sec:s,b}=l,m=b.s.id==='math',en=b.s.id==='english',p=v=>para(v,m),lang=b.s.id;
 return `<section class="lesson" id="s${l.i}">
 <h2>${esc(s.title)}</h2>${ZStudy.intro(l)}${ZTJ.paired(l)}${p(s.text)}${ZStudy.detail(l)}
 ${s.formula?`<div class="formula">${math(s.formula,true)}</div>`:''}
 ${s.figure?`<figure><img src="${esc(s.figure)}" width="640" height="320" alt="${esc(s.caption)}"><figcaption>${esc(s.caption)}</figcaption></figure>`:''}
 ${m?ZLab.render(l):''}
 ${s.code?`<div class="snippet"><div>${b.s.title}<button data-copy="${l.i}">${icon('copy',15)}复制代码</button></div><pre><code class="hljs">${ZStudy.code(s.code,lang)}</code></pre></div>`:''}
 ${s.code?ZStudy.explain(l):''}
 ${s.output?`<div class="output"><small>预期结果</small><pre>${esc(s.output)}</pre></div>`:''}
 ${s.audio?audioPlayer(s.audio)+'<details class="trans"><summary>查看听力文本与分析</summary>':''}
 ${s.example?`<div class="example"><h3>${en?s.audio?'听力文本':'例句与情境':'例题'}</h3>${p(s.example)}</div>`:''}
 ${s.explain?`<h3>${en?'分析':m?'解题过程':'案例解析'}</h3>${p(s.explain)}`:''}
 ${s.audio?'</details>':''}
 ${s.depth?`<h3>再想一步</h3>${p(s.depth)}`:''}
 ${s.tip?`<div class="tip">${icon('lightbulb',21)}<div>${p(s.tip)}</div></div>`:''}
 ${s.exercises?.length?`<h3>课后练习</h3>${s.exercises.map((e,i)=>`<div class="exercise"><strong>练习 ${i+1}</strong>${p(e.q)}<details><summary>查看答案与解析</summary>${p(e.a)}</details></div>`).join('')}`:''}
 ${lessonFoot(l)}`
}
function lessonFoot(l){const b=l.b;return `${b.s.id==='math'?ZPractice.entry(l):ZWorkshop.corner(l)}${ZStudy.tools(l)}
 <div class="actions"><button class="btn" data-mark="${l.i}">${icon(data.marks.includes(l.key)?'bookmark-check':'bookmark')}${data.marks.includes(l.key)?'已收藏':'收藏本节'}</button><button data-finish="${l.i}" class="btn ${data.done[l.key]?'':'primary'}">${icon('circle-check')}${data.done[l.key]?'已完成 · 撤销':'标记本节完成'}</button></div>
 <div class="adjacent">${l.num>0?`<a href="${href(b.all[l.num-1])}">上一节</a>`:'<span></span>'}${l.num+1<b.all.length?`<a href="${href(b.all[l.num+1])}">下一节</a>`:practiceLink(b)}</div>
 </section>`
}
function remember(view,y){if(!view||blocked)return;let l=view.l;if(l.b.id==='tj8'){
 const part=l.ch.num<8?'upper':'lower';
 data.study.prefs[part+'Resume']=l.key;data.study.prefs[part+'Offset']=Math.max(0,Math.round(y));data.study.prefs[part+'Width']=innerWidth
 }data.seen[l.b.id]={key:l.key,time:Date.now(),width:innerWidth,y:Math.max(0,Math.round(y))};persist()}
function cachePos(){if(!sectionView)return;let v=sectionView,ls=v.l.ch.sections;if(isTJ(v.l.b)){remember(v,scrollY);return}
 let i=ls.reduce((a,s,i)=>$('#s'+i).getBoundingClientRect().top<180?i:a,0);
 if(scrollY>4&&scrollY+innerHeight>=document.documentElement.scrollHeight-3)i=ls.length-1;
 let l=ls[i].link;if(v.l!==l){v.l=l;history.replaceState(null,'',href(l));$$('.chapter a').forEach(a=>a.classList.toggle('sel',a.hash===href(l)));}
 remember(v,scrollY)
}
function read(l,openPlot=false,unit=""){
 const {b,ch}=l,first=ch.sections[0].link.num,end=first+ch.sections.length,prev=b.all[first-1],next=b.all[end],old=b.id==='tj8'?ZEighth.position(l):data.seen[b.id],y=old?.key===l.key&&explicitKey!==l.key&&(!old.width||Math.abs(innerWidth-old.width)<80)?old.y:null;explicitKey='';const targetPractice=practiceJump?.key===l.key?practiceJump.index:null;practiceJump=null;
 screen(`<div class="readbar"><button data-act="drawer" class="btn">${icon('menu')}目录</button><a href="#/book/${b.id}">${esc(b.title)}</a>${ZStudy.readtools()}</div>
 <div class="reader"><aside><div class="sidehead"><a href="#/books/${b.s.id}">${icon('library-big')}返回选书</a><button class="icon" data-act="drawer" aria-label="关闭目录">${icon('x')}</button></div><a href="#/book/${b.id}"><h3>${esc(b.title)}</h3></a>${progress(b)}<div class="catalog">${catalog(b,l)}</div></aside><button class="shade" aria-label="关闭目录" data-act="drawer"></button>
 <article class="paper panel">${b.id==='tj8'?ZEighth.reader(l):b.id==='tongji7'?ZTJ.reader(l):b.id==='tjlower'?ZPractice.lowerReader(l):`<small>${esc(b.edition)}${ch.reference?' · 选读，不计入完成率':''}</small><h1>${titleCh(ch)}</h1>
 <div class="v2-goal">${ZStudy.goal(l)}</div>
 ${ch.sections.map(s=>renderSection(s.link)).join('')}
 ${ZGuide.related(l)}
 <div class="row bottom">${prev?`<a class="btn" href="${href(prev.ch.sections[0].link)}">上一章</a>`:''}<a class="btn" href="#/book/${b.id}">本书目录</a>${practiceLink(b)}${next?`<a class="btn primary" href="${href(next)}">下一章</a>`:''}</div>`}</article>${b.id==='tj8'?ZEighth.outline(l):b.id==='tongji7'?ZTJ.outline(l):ZStudy.outline(l)}</div>`,isTJ(b)?l.sec.title:ch.title);
 sectionView={l};if(b.id==='tj8')ZEighth.mount(l);if(b.id==='tongji7')ZTJ.mount(l);ZStudy.mount(l);ZLab.mount(app);let v=sectionView;
 const side=$('aside .catalog'),a=side.querySelector('.sel');side.scrollTop=Math.max(0,a.getBoundingClientRect().top-side.getBoundingClientRect().top-100);
 function position(){if(sectionView!==v)return;
 if(unit&&b.id==='tj8'){const t=document.getElementById('e8-'+unit);if(t){t.scrollIntoView({block:'start'});remember(v,scrollY);return}}
 if(openPlot){$('#tj-plot')?.scrollIntoView({block:'start'});remember(v,scrollY);return}if(targetPractice!=null){$$('.tj-ex')[targetPractice]?.scrollIntoView({block:'start'});remember(v,scrollY);return}scrollTo(0,y??(l.i&&!isTJ(b)?$('#s'+l.i).getBoundingClientRect().top+scrollY-($('header').offsetHeight+(innerWidth<=930?80:18)):0));remember(v,scrollY)}
 position();document.fonts.ready.then(position)
}
window.addEventListener('scroll',()=>{clearTimeout(timer);if(sectionView)timer=setTimeout(cachePos,220)},{passive:true});
window.addEventListener('pagehide',()=>{if(sectionView)cachePos()});


function pop(html){modal.innerHTML=`<button data-act="close" class="icon close" aria-label="关闭">${icon('x')}</button>`+html;if(!modal.open)modal.showModal();icons(modal)}
function visited(a){const l=lessons.get(a.key);return `<a class="panel visit" href="${href(l)}">${badge(l.b.s)}<div><h3>${esc(l.b.title)}</h3><small>${titleCh(l.ch)} · ${esc(l.sec.title)}</small></div><div class="space"></div><small>${a.time?fmtTime(a.time):'已收藏'}</small></a>`}
function record(){screen(`${ZStudy.head('backup')}<section class="panel intro"><h3>本机进度</h3><p>读过 ${recent().length} 门课，完成 ${Object.keys(data.done).length} 节，保存了 ${data.papers.length} 份答卷。数据仅保存在当前浏览器。切换设备或在线、离线版本时，请手动迁移备份。</p>
<div class="row"><button class="btn primary" data-act="export">${icon('download')}导出备份</button><button class="btn" data-act="import">${icon('upload')}导入备份</button><input type="file" accept=".json" hidden id="file"></div></section>
<div class="bar"><h2>最近学习</h2></div>${recent().map(visited).join('')||'<p>还没有阅读记录。<a class="external" href="#/books">去选一本书</a></p>'}
<div class="bar"><h2>我的收藏</h2></div>${data.marks.filter(k=>lessons.has(k)).map(key=>visited({key})).join('')||'<p>点击课文下方的“收藏本节”，在这里回看。</p>'}
<div class="bar"><h2>我的答卷</h2><a href="#/exam">去训练</a></div>${data.papers.slice().reverse().map(paperRow).join('')||'<p>还没有训练记录。</p>'}`,'学习记录');$('#file').onchange=restore}
function backup(){let a=document.createElement('a');a.download='知屿课堂-个人进度-'+Date.now()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function valid(d){
 const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),time=v=>Number.isSafeInteger(v)&&v>0&&v<9e15;
 return obj(d)&&d.version===2&&d.site===brand&&ZStudy.valid(d.study)&&obj(d.done)&&Object.entries(d.done).every(([key,v])=>lessons.has(key)&&v===true)&&obj(d.seen)&&Object.entries(d.seen).every(([id,a])=>obj(a)&&lessons.get(a.key)?.b.id===id&&time(a.time)&&Number.isInteger(a.y)&&a.y>=0&&a.y<2e7&&(a.width===undefined||Number.isSafeInteger(a.width)))&&Array.isArray(d.marks)&&d.marks.every(k=>lessons.has(k))&&Array.isArray(d.papers)&&d.papers.every(a=>obj(a)&&time(a.start)&&validPaper(a))&&new Set(d.papers.map(a=>a.id)).size===d.papers.length
}
async function restore(e){let file=e.target.files[0];e.target.value='';if(!file)return;try{
 if(file.size>10e6)throw Error();let d=normalize(JSON.parse(await file.text()));if(!valid(d))throw Error();
 pop(`<h2>确认替换本机记录？</h2><p>本机的 ${Object.keys(data.done).length} 节完成标记、${data.marks.length} 个收藏及 ${data.papers.length} 份答卷将被替换，包含笔记、计划、巩固练习和背词进度。</p><p>备份含 ${Object.keys(d.seen).length} 门阅读记录、${Object.keys(d.done).length} 节完成标记、${d.marks.length} 个收藏及 ${d.papers.length} 份答卷、${Object.keys(d.study.drills||{}).length} 道巩固题记录、${d.study.notes.length} 条笔记与 ${Object.keys(d.study.vocab).length} 个背词记录。</p>${Array.from(byId.values()).filter(b=>d.seen[b.id]||data.seen[b.id]).map(b=>`<small>${esc(b.title)}　${completed(b.main)} 节变为 ${b.main.filter(l=>d.done[l.key]).length} 节</small><br>`).join('')}<div class="row"><button data-act="close" class="btn">取消</button><button data-act="export" class="btn">先导出现有记录</button><button id="apply" class="btn primary">确认替换</button></div>`);
 $('#apply').onclick=()=>{modal.close();if(persist(d)){route();toast('备份已恢复')}}
}catch{toast('备份格式、版本或内容不匹配，原记录已保留。')}}
function search(){
 pop(`<h2>搜索课程与知识点</h2><input id="query" type="search" placeholder="输入书名、章节或关键词" autocomplete="off" aria-label="关键词"><div id="results"></div>`);
 const q=$('#query');q.focus();function update(){const k=q.value.trim().toLowerCase();
 let books=Array.from(byId.values()).filter(b=>b.id!=='tongji'&&(b.s.title+' '+b.title).toLowerCase().includes(k));
 let ls=k?Array.from(lessons.values()).map(l=>[l,[l.sec.title,l.ch.title,l.sec.ref,l.sec.text,l.sec.code,l.sec.explain,l.sec.depth,l.sec.example,l.sec.caption,l.sec.tip].findIndex(t=>t?.toLowerCase().includes(k))]).filter(a=>a[1]>=0).sort((a,b)=>a[1]-b[1]||Number(b[0].b.id==='tj8')-Number(a[0].b.id==='tj8')):[];
 $('#results').innerHTML=books.map(b=>`<a href="#/book/${b.id}"><strong>${esc(b.title)}</strong><small>${esc(b.edition)} · 课程目录</small></a>`).join('')+ls.slice(0,80).map(([l])=>`<a href="${href(l)}"><strong>${esc(l.sec.title)}</strong><small>${esc(l.b.title)} · ${titleCh(l.ch)}</small></a>`).join('')+(ls.length>80?'<p>已显示前 80 节，可继续输入以缩小范围。</p>':'')||'<p>未找到结果，请换个关键词。</p>'}
 q.oninput=update;q.onkeydown=e=>{if(e.key==='Enter')$('#results a')?.click()};update()
}
function about(){screen(`${crumbs('学习指南与资料来源')}<div class="panel intro info">
<h1>学习指南与资料来源</h1>
<h2>学习工具</h2><p>在<a class="external" href="#/history">学习中心</a>安排今日任务、导出笔记与备份。选中课文可高亮或批注，选中英文单词可以查词。<a class="external" href="#/words">背词中心</a>支持间隔复习、听音和拼写。语音采用可用的本机语音或站内合成朗读，口音随设备而异。<a class="external" href="#/guide/paths">学习路线</a>串联教材，<a class="external" href="#/lab">高数实验室</a>支持拖动参数。</p><p>打开<a class="external" href="#/words/past4">四级高频词</a>或<a class="external" href="#/words/past6">六级高频词</a>可按级别练习。词频以 2022 年 6 月至 2026 年 6 月共 22 套样本的听力与阅读为限。背词中心的“词库来源”列出统计口径和出处。部分双语例句来自 Tatoeba，经 ManyThings 整理，例句下方提供作者与许可。</p>
<h2>如何使用这座书架</h2><p>课程按参考书的卷册和章节编排，提供独立编写的中文讲解和精选案例。课节按学习主题组织，与原书小节不一定逐一对应。按 Ctrl K 查找知识点，进入教材后点击目录切换课节。阅读位置自动记录，完成率只统计手动标记的必修节。选读材料可以单独标记。</p>
<h2>在自己的电脑上实践</h2><p><a class="external" href="#/workshop">程序逐步图解</a>提供四门语言共 24 个只读案例和 5 组对照题。选错的自测题会收入错题本，重练答对后移出。希望动手时，可在本机安装 Python 3 与 PyCharm、JDK 17 与 IntelliJ IDEA，或支持对应 C / C++ 标准的编译器。代码片段可能需要放进相应的主程序，并准备课里提到的依赖和数据。本站没有代码执行或提交功能。</p>
<p>高数课可从<a class="external" href="#/book/tj8">同济第八版逐节精讲</a>开始，先对照图解推导公式，独立完成习题再展开答案。教材与全解页码按本次参考的上下册标注，选题解析与巩固练习由本站编写。<a class="external" href="#/book/tongji7">同济第七版上册精讲</a>按教材顺序逐节配有推导、交互图解、例题和练习。可按书页或本次参考 PDF 页码跳转。第八版上下册分别记录最近阅读的课节。<a class="external" href="#/practice/edition/8">第八版题库</a>收录 162 道课后选题、13 道章末总习题和 83 道原创练习。选题依据第八版教材和《习题全解指导》改写，另编分步解析。第 6.1 节没有独立编号的课后习题，配有元素法练习和本章总习题。<a class="external" href="#/book/tjlower">第七版下册</a>可按节号查看讲义，<a class="external" href="#/practice">巩固题库</a>支持自评、订正与打印。英语先按级别学习，再到训练区实测。站内合成朗读可离线播放，外部资料需联网。</p>
<h2>分享与迁移</h2><p>只分享网址或原始离线压缩包。个人备份含答卷与阅读记录，请自己留存。共用设备时请使用不同的浏览器个人资料。无痕浏览、清除站点数据、切换地址或浏览器都会影响记录。更新前从“学习中心”的“记录与备份”导出备份，换入口后选择导入并核对。请避免同时在多个标签页写入进度。</p>
<h2>参考书与考试资料</h2><p>以下链接仅作延伸阅读，需要联网。课程为独立学习笔记，不含原书扫描件。书名及标识归各自权利人所有。</p>
${subjects.map(s=>`<h3>${s.title}</h3>${s.books.map(b=>`<p>${sources(b,b.title)}　${esc(b.edition)} · ${esc(b.author)}</p>`).join('')}`).join('')}
<p>${ext('https://github.com/EbookFoundation/free-programming-books','开放编程书目')} · ${ext('https://cet.neea.edu.cn/html1/folder/16113/1588-1.htm','考试大纲与样题')}</p>
<h3>开源组件许可</h3>${['devicon','lucide','katex','cdn-assets','lexicon'].map(s=>`<a class="external" href="lib/LICENSE-${s}.txt" target="_blank" rel="noopener">${s==='cdn-assets'?'highlight.js':s==='lexicon'?'词典与音标':s}</a>`).join('　')}</div>`,'学习指南')}
function route(){
 ZCampus.leave();ZWords.leave();ZStudy.leave();modal.close();clearTimeout(timer);sectionView=null;closeExam();
 const [page='',arg,...r]=location.hash.slice(2).split('/'),openPlot=page==='read'&&arg==='tongji7'&&r.at(-1)==='plot';if(openPlot)r.pop();const unit=arg==='tj8'&&/^(?:u[0-9]+|book|try)$/.test(r.at(-1))?r.pop():'';const b=byId.get(arg),l=lessons.get(aliases.get([arg,...r].join('/'))||[arg,...r].join('/'));
 $$('nav a').forEach(a=>a.classList.toggle('active',a.id===(!page?'home':['lab','space','workshop'].includes(page)?'guide':['book','read','tjtest'].includes(page)?'books':page)));
 if(page==='practice')ZPractice.show(arg,r);else if(page==='space')ZSpace.show(arg);else if(page==='workshop')ZWorkshop.show(arg,r);else if(page==='books')shelf(S(arg));else if(page==='book'&&b)book(b,r[0]);else if(page==='read'&&l)read(l,openPlot,unit);else if(page==='history')arg==='backup'?record():ZStudy.show(arg,r);else if(page==='words')ZWords.show(arg,r);else if(page==='guide')ZGuide.show(arg,r);else if(page==='lab'){screen(crumbs('<a href="#/guide">知识速查</a>','高数实验室')+'<h1>高数实验室</h1>'+ZPractice.links()+ZTJ.labIndex()+ZLab.all(),'高数实验室');ZLab.mount(app);if($('#tj-choose'))$('#tj-choose').onsubmit=e=>{e.preventDefault();location.hash=$('#tj-choose select').value}}else if(page==='tjtest'&&byId.has('tongji7'))ZTJ.quiz(arg);else if(page==='about')about();else if(page==='exam')examPage(arg,r);else if(page)screen('<div class="panel intro"><h1>找不到这页课程</h1><p>链接可能不完整，请重新选择教材或搜索章节。</p><a class="btn primary" href="#/books">全部课程</a></div>','查找课程');else home()
}
function toggleLayout(list){$('.areas').classList.toggle('linear',list);$$('.switch button').forEach(e=>e.classList.toggle('picked',e.dataset.act===(list?'list':'grid')))}
const acts={search,grid:()=>toggleLayout(false),list:()=>toggleLayout(true),theme(){let d=!document.documentElement.classList.contains('night');theme(d);try{localStorage.setItem(KEY+'.dark',d)}catch{}},drawer(){ $('.reader').classList.toggle('open')},size(){let t=$('.paper');t.dataset.size=(Number(t.dataset.size||0)+1)%3},expand(){let expand=$('[data-act=expand]');let state=expand.textContent==='全部展开';$$('.chapter').forEach(d=>d.open=state);expand.textContent=state?'全部收起':'全部展开'},close(){modal.close()},export:backup,import:()=>$('#file').click()};
document.addEventListener('click',async e=>{
 let a=e.target.closest('a'),btn=e.target.closest('button');
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 if(a?.getAttribute('href')?.startsWith('#/')){modal.close();if(sectionView){clearTimeout(timer);remember(sectionView,scrollY)}
 if(a.dataset.retry!=null)practiceJump={key:a.hash.slice(7),index:Number(a.dataset.retry)};
 if(a.hash.startsWith('#/read/')&&a.closest('.catalog,#results,.adjacent,.bottom,.tj-pages,.tj-ref')){const l=lessons.get(a.hash.slice(7));if(l&&data.seen[l.b.id]?.key===l.key)explicitKey=l.key}
 if(a.hash===location.hash){e.preventDefault();route()}
 return}
 if(!btn)return;let d=btn.dataset;if(d.act&&Object.hasOwn(acts,d.act))return acts[d.act]();
 if(!sectionView)return;const l=sectionView.l.ch.sections[d.finish??d.copy??d.mark]?.link;if(!l)return;
 if(d.copy!=null){try{await navigator.clipboard.writeText(l.sec.code);toast('代码已复制')}catch{toast('请选中代码手动复制')}return}
 if(d.mark!=null){const has=data.marks.includes(l.key);if(has)data.marks=data.marks.filter(k=>k!==l.key);else data.marks.unshift(l.key);btn.innerHTML=icon(has?'bookmark':'bookmark-check')+(has?'收藏本节':'已收藏')}
 if(d.finish!=null){let y=!!data.done[l.key];if(y)delete data.done[l.key];else data.done[l.key]=true;ZStudy.finished(l,!y);
 btn.innerHTML=icon('circle-check')+(y?'标记本节完成':'已完成 · 撤销');btn.classList.toggle('primary',y);$('aside .prog').outerHTML=progress(l.b);
 const entry=$$('.catalog a').find(a=>a.hash===href(l));entry.querySelector('svg').outerHTML=icon(y?'circle':'circle-check',15);entry.parentNode.querySelector('small').textContent=completed(l.ch.sections.map(s=>s.link))+'/'+l.ch.sections.length;
 }icons();remember({l},scrollY);sectionView.l=l
});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}if(e.key==='Escape')$('.reader')?.classList.remove('open')});
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()});
history.scrollRestoration='manual';
async function init(){
 const ids=[...subjects.map(s=>s.id),'e8a','e8b','e8c','e8d','pickA','pickB','pickC','pickD','teachA','teachB','teachC','teachD','lower','tasksA','tasksB','tasksC','plus8','tongji7','papers'];
 const packed=window.zhiyuBootData?await window.zhiyuBootData:null;
 if(packed&&ids.some(id=>!Object.hasOwn(packed,id)))throw Error('课程资源不完整');
 icons();const all=packed?ids.map(id=>packed[id]):await Promise.all(ids.map(async id=>{try{let r=await fetch('data/'+id+'.json');if(!r.ok)throw Error();return await r.json()}catch{missing.push(id);return []}}));
 subjects.forEach((s,i)=>all[i].forEach(b=>addBook(b,s)));
 if(byId.has('tongji'))byId.get('tongji').title='高等数学 · 原章节概览';
 if(all.at(-2)?.chapters)addBook(all.at(-2),S('math'));ZPractice.init(...all.slice(subjects.length+12,-3));ZEighth.init(...all.slice(subjects.length,subjects.length+12));ZPractice.eighth(byId.get("tj8"),all.at(-3));setPapers(all.at(-1));
 if(missing.length){blocked=true;warn('部分课程资料未载入，请刷新页面或检查离线包是否完整。')}
 else if(!blocked){try{normalize(data);if(!valid(data))throw Error()}catch{blocked=true;data=blank();warn('本机记录与当前版本不兼容，已暂停写入。请恢复之前的课程包，原记录仍在本机。')}}
 ZCampus.init();window.addEventListener('hashchange',route);route()
}
window.zhiyuStartApp=init;
if(!window.zhiyuBootData)window.addEventListener('DOMContentLoaded',init);

