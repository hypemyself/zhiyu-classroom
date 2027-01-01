'use strict';
window.ZStudy=(()=>{
const state=()=>data.study,day=(offset=0,from=new Date())=>{const d=new Date(from);d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const isDate=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v));
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v),num=v=>Number.isSafeInteger(v)&&v>=0&&v<9e15,str=(v,n=20000)=>typeof v==='string'&&v.length<=n;
function validBatches(x){return x===undefined||obj(x)&&Object.entries(x).every(([k,r])=>k==='active'?str(r,20):/^[a-z]+[46]?$/.test(k)&&obj(r)&&num(r.size)&&r.size>0&&r.size<=200&&num(r.page)&&r.page>0&&(r.flipped===undefined||typeof r.flipped==='boolean')&&(!r.mode||['card','cn','en','listen','gap','spell','auto'].includes(r.mode))&&obj(r.stops)&&Object.entries(r.stops).every(([a,p])=>/^[a-z]+_\d+$/.test(a)&&num(p)&&p<r.size))}
function valid(x){
return obj(x)&&ZWorkshop.valid(x.workshop)&&ZPractice.valid(x.drills)&&validBatches(x.batches)&&ZTJ.valid(x.tj)&&['notes','tasks','corrected'].every(a=>Array.isArray(x[a]))&&['days','vocab','prefs'].every(a=>obj(x[a]))&&
 x.notes.every(t=>obj(t)&&lessons.has(t.key)&&num(t.id)&&str(t.body)&&(t.category===undefined||str(t.category,30))&&str(t.quote)&&['text','code','formula','clip'].includes(t.kind))&&
 x.tasks.every(t=>obj(t)&&str(t.title,160)&&(!t.key||lessons.has(t.key))&&isDate(t.date)&&num(t.id)&&typeof t.done==='boolean')&&
 Object.entries(x.days).every(([k,v])=>isDate(k)&&obj(v)&&['seconds','lessons','newWords','reviews','tests'].every(f=>num(v[f]))&&['wReview','wMiss','wAudio','wType','wTest','wHit'].every(f=>v[f]===undefined||num(v[f])))&&
 Object.entries(x.vocab).every(([k,v])=>/^[a-z][a-z '.-]{0,70}$/.test(k)&&obj(v)&&num(v.stage)&&v.stage<=7&&num(v.miss)&&(v.retry===undefined||typeof v.retry==='boolean')&&typeof v.star==='boolean'&&(!v.due||isDate(v.due))&&(!v.last||isDate(v.last)))&&
 Object.entries(x.prefs).every(([k,v])=>/^[a-zA-Z]+$/.test(k)&&['boolean','string','number'].includes(typeof v)&&String(v).length<130)&&x.corrected.every(k=>str(k,160))
}
function ledger(){return state().days[day()]??={seconds:0,lessons:0,newWords:0,reviews:0,tests:0}}
let lastEvent=Date.now(),lastTick=Date.now(),lastSave=Date.now();
function pulse(){lastEvent=Date.now()}
function tick(force=false){
 const now=Date.now(),diff=Math.min(10,Math.floor((now-lastTick)/1000));
 if(diff<=0)return;lastTick=now;
 if(blocked||!byId.size||(!force&&document.hidden)||!/^#\/(read|tjtest|practice|space|workshop|guide|lab|words|exam\/(?:sheet|dictate)|history\/wrong)/.test(location.hash))return;
 if(now-lastEvent>120000&&!ZWords.isPlaying()&&!$$('audio').some(a=>!a.paused))return;
 ledger().seconds+=diff;if(force||now-lastSave>=20000){lastSave=now;persist()}
}
for(const e of ['pointerdown','keydown','scroll','touchstart'])window.addEventListener(e,pulse,{passive:true});
setInterval(()=>tick(),5000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)tick(true);else{lastTick=Date.now();pulse()}});
window.addEventListener('pagehide',()=>tick(true));
const timeLabel=t=>t<60?t+' 秒':(t>=3600?Math.floor(t/3600)+' 小时 ':'')+Math.floor(t/60%60)+' 分钟';
function streak(){let c=0;const ok=i=>Object.values(state().days[day(-i)]||{}).some(n=>n>0);for(let i=ok(0)?0:1;i<4000&&ok(i);i++)c++;return c}
function home(){let tasks=state().tasks.filter(t=>t.date===day()),due=Object.values(state().vocab).filter(v=>v.due&&v.due<=day()).length;
return `<section class="startrow">${[['guide/paths','route','学习路线','从入门到进阶'],['words','languages','背词中心',due?'今天复习 '+due+' 词':'四级 · 六级 · 专业英语'],['lab','chart-spline','高数实验室','拖动参数看变化'],['workshop','blocks','编程专题','四种语言分步演示']].map(([path,ico,title,desc])=>`<a href="#/${path}"><span>${icon(ico,22)}</span><div><strong>${title}</strong><small>${desc}</small></div></a>`).join('')}</section>`}
const tabs=[['','今日学习'],['notes','我的笔记'],['marks','我的收藏'],['wrong','错题本'],['backup','记录与备份']];
function head(a){return `<div class="hubtop"><h1>学习中心</h1><small>记录保存在本机浏览器</small></div><div class="tabs hubtabs">${tabs.map(([id,t])=>`<a href="#/history${id?'/'+id:''}" class="${a===id?'on':''}">${t}</a>`).join('')}</div>`}
const tile=(k,v,ic)=>`<div class="panel tile"><small>${icon(ic,17)} ${k}</small><strong>${v}</strong></div>`;
function dashboard(date=day()){
 if(!isDate(date))date=day();
 let s=state(),tasks=s.tasks.filter(t=>t.date===date),today=s.days[day()]||{},now=s.days[date]||{},dates=Array.from({length:84},(_,i)=>day(i-83));
 const sum=(field,a,b=0)=>dates.slice(a,b||undefined).reduce((acc,d)=>acc+(s.days[d]?.[field]||0),0),thisWeek=sum('seconds',-7),previous=sum('seconds',-14,-7);
 const due=Object.values(s.vocab).filter(v=>v.due&&v.due<=day()).length;
 screen(`${head('')}<div class="stats">${tile('今日时长',timeLabel(today.seconds||0),'clock')+tile('连续学习',streak()+' 天','flame')+tile('累计完成',Object.keys(data.done).length+' 节','book-check')+tile('近 7 天',timeLabel(thisWeek),'calendar-days')}</div>
 ${ZCampus.report()}<div class="hub-grid"><article class="panel desk"><div class="bar"><h2>${date===day()?'今日计划':date+' 计划'}</h2><button class="btn" data-hub="add" data-date="${date}">${icon('plus',16)}添加</button></div>
 <div class="row"><input type="date" id="taskDate" value="${date}" aria-label="查看日期"><small>完成 ${tasks.filter(t=>t.done).length} / ${tasks.length} 项</small></div>
 ${tasks.map(t=>`<div class="todo"><input type="checkbox" data-task="${t.id}" aria-label="完成任务" ${t.done?'checked':''}><span class="${t.done?'strike':''}">${t.key?`<a href="${href(lessons.get(t.key))}">${esc(t.title)}</a>`:esc(t.title)}</span><button class="icon" data-hub="edit" data-id="${t.id}" title="编辑任务">${icon('pencil',16)}</button><button class="icon" data-hub="del" data-id="${t.id}" title="删除任务">${icon('trash-2',16)}</button></div>`).join('')||'<p class="hint">还没有计划。可以在这里添加，或在课文中点“加入计划”。</p>'}
 <div class="row mini"><a class="btn primary" href="#/words">${icon('languages')}${due?'待复习 '+due+' 词':'背单词'}</a><a class="btn" href="#/guide/paths">学习路线</a></div></article>
 <article class="panel desk"><div class="bar"><h2>学习日历</h2><small>近 12 周</small></div>
 <div class="heat">${dates.map(d=>{const rec=s.days[d]||{},m=(rec.seconds||0)/60;return `<button data-hub="date" data-date="${d}" title="${d} · ${timeLabel(rec.seconds||0)}" aria-label="${d}" class="h${m>=60?4:m>=30?3:m>=10?2:Object.values(rec).some(n=>n)?1:0} ${d===date?'chosen':''}"></button>`}).join('')}</div>
 <div class="scale"><small>${dates[0]}</small><small>少　▢ ▤ ▦ ■　多</small><small>今天</small></div><p>${date}　${timeLabel(now.seconds||0)} · 完成 ${now.lessons||0} 节 · 学词 ${(now.newWords||0)+(now.reviews||0)} 次</p></article></div>
 <article class="panel desk report"><h2>最近一周</h2><p>完成 ${sum('lessons',-7)} 节，新学 ${sum('newWords',-7)} 词，复习 ${sum('reviews',-7)} 次，提交 ${sum('tests',-7)} 份答卷。学习时长比前 7 天${thisWeek===previous?'没有变化':(thisWeek>previous?'增加 ':'减少 ')+timeLabel(Math.abs(thisWeek-previous))}。</p><small>只统计新版中的有效活动。切到后台或静置两分钟后暂停，音频播放期间除外。</small></article>
 <div class="bar"><h2>最近学习</h2><a href="#/history/backup">全部记录与备份</a></div>${recent().slice(0,4).map(visited).join('')||'<a class="btn" href="#/books">选择第一门课</a>'}`,'学习中心');
 $('#taskDate').onchange=e=>{if(isDate(e.target.value))dashboard(e.target.value)};
 $$('[data-task]').forEach(el=>el.onchange=()=>{s.tasks.find(t=>t.id===+el.dataset.task).done=el.checked;persist();dashboard(date)})
}
function editTask(t,l,date=day()){
 pop(`<h2>${t?'编辑':'添加'}学习计划</h2><form class="zform"><label>学习任务<input required name="title" maxlength="160" value="${esc(t?.title|| (l?l.b.title+' · '+l.sec.title:''))}" placeholder="例如　复习本周的极限题"></label><label>计划日期<input type="date" name="date" required value="${t?.date||date}"></label><button class="btn primary">保存计划</button></form>`);
 $('#modal form').onsubmit=e=>{e.preventDefault();let f=new FormData(e.target),title=f.get('title').trim(),d=f.get('date');if(!title||!isDate(d))return toast('请填写任务和日期');if(t)Object.assign(t,{title,date:d});else state().tasks.push({id:Date.now(),title,date:d,key:l?.key||'',done:false});let ok=persist();modal.close();if(!sectionView)dashboard(d);if(ok)toast('计划已保存')}
}
function saveFile(name,content){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type:'text/markdown;charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function editNote(l,quote='',kind='text',existing=null){
 const t=existing||{id:Date.now(),key:l.key,quote:quote.slice(0,16000),kind,body:''};
 pop(`<h2>${t.kind==='clip'?'高亮与批注':t.kind==='code'?'收藏代码':t.kind==='formula'?'收藏公式':'课节笔记'}</h2><p>${esc(l.sec.title)}</p>${t.quote?`<div class="cliptext">${t.kind==='formula'?math(t.quote,true):esc(t.quote)}</div>`:''}<form class="zform"><label>分类<input type="text" name="category" list="noteCats" maxlength="30" placeholder="例如　期末复习" value="${esc(t.category||'')}"></label><datalist id="noteCats">${[...new Set(state().notes.map(n=>n.category).filter(Boolean))].map(c=>`<option value="${esc(c)}"></option>`).join('')}</datalist><small>支持 Markdown 标题、列表、行内代码、**加粗** 和 $公式$</small><textarea rows="5" maxlength="16000" placeholder="写下自己的理解或疑问" aria-label="笔记内容" ${t.quote?'':'required'}>${esc(t.body)}</textarea><button class="btn primary">保存到笔记</button></form>`);
 $('#modal textarea').focus();$('#modal form').onsubmit=e=>{e.preventDefault();let body=$('#modal textarea').value.trim();if(!body&&!t.quote)return toast('请填写笔记');t.category=$('#modal input[name="category"]').value.trim();t.body=body;if(!existing)state().notes.unshift(t);let ok=persist();modal.close();if(sectionView){highlight();markCounts()}else notes();if(ok)toast('已保存到我的笔记')}
}
function markCounts(){$$('[data-note-count]').forEach(e=>{const k=e.dataset.noteCount,n=state().notes.filter(t=>t.key===k).length;e.textContent=n?'本节笔记 '+n:'记笔记'})}
function highlight(){
 if(!sectionView)return;
 $$('.lesson mark[data-note]').forEach(m=>{const p=m.parentNode;m.replaceWith(m.textContent);p.normalize()});
 for(const l of sectionView.l.ch.sections.map(x=>x.link)){
 const root=$('#s'+l.i);if(!root)continue;for(const t of state().notes.filter(t=>t.key===l.key&&t.kind==='clip'&&t.quote)){
 let walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),str='',parts=[],node;
 while(node=walker.nextNode()){parts.push([node,str.length]);str+=node.data}
 let start=str.indexOf(t.quote);if(start<0)continue;
 for(const [n,a] of parts){const low=Math.max(0,start-a),high=Math.min(n.length,start+t.quote.length-a);if(high<=low||n.parentElement.closest('mark,button,svg,.katex,summary'))continue;
 let r=document.createRange();r.setStart(n,low);r.setEnd(n,high);let m=document.createElement('mark');m.dataset.note=t.id;m.title=t.body||'查看笔记';r.surroundContents(m)}
 }}
}
function notes(key){
 const list=state().notes;
 screen(`${head('notes')}<div class="bar"><h2>笔记与摘录</h2><div class="row mini"><button data-hub="md" class="btn">导出 Markdown</button><button class="btn" data-hub="pdf">打印 / PDF</button></div></div>
 <div class="row mini filters"><select id="noteSub" aria-label="科目"><option value="">全部学科</option>${subjects.map(s=>`<option value="${s.id}">${s.title}</option>`).join('')}</select><select id="noteCat" aria-label="笔记分类"><option value="">全部分类</option>${[...new Set(list.map(n=>n.category||'未分类'))].map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select><input type="search" id="noteQ" placeholder="搜索笔记或课文摘录"></div><div id="notes"></div>`,'我的笔记');
 function update(){const sub=$('#noteSub').value,q=$('#noteQ').value.trim().toLowerCase();
 $('#notes').innerHTML=list.map(t=>{let l=lessons.get(t.key);if($('#noteCat').value&&$('#noteCat').value!==(t.category||'未分类')||sub&&sub!==l.b.s.id||!(l.b.title+' '+l.sec.title+' '+t.quote+' '+t.body).toLowerCase().includes(q))return '';return `<article class="panel desk noteCard" data-nid="${t.id}"><small>${l.b.s.title} · ${fmtTime(t.id)}</small><h3><a href="${href(l)}">${esc(l.b.title)} · ${esc(l.sec.title)}</a></h3>${t.quote?`<div class="cliptext">${t.kind==='formula'?math(t.quote,true):esc(t.quote)}</div>`:''}<small>${esc(t.category||'未分类')}</small><div class="campus-note">${ZCampus.note(t.body)}</div><div class="row mini"><a class="external" href="${href(l)}">回到原文</a><button data-hub="note" data-id="${t.id}">编辑</button><button data-hub="drop" data-id="${t.id}">删除</button></div></article>`}).join('')||'<p class="hint">没有符合条件的笔记。选中课文可以高亮、批注，代码和公式可以单独收藏。</p>';icons()}
 update();$('#noteQ').oninput=update;$('#noteSub').onchange=$('#noteCat').onchange=update
}
function errors(){
 let all=new Map();
 for(const a of data.papers.filter(a=>a.end).sort((a,b)=>a.end-b.end)){
 const p=papers.get(a.paper);p.questions.forEach((q,i)=>{const id=p.id+'_'+i;if(!q.options||a.answers[i]==null)return;if(q.key===a.answers[i]||state().corrected.includes(a.id+'_'+i))all.delete(id);else all.set(id,{p,q,i,a})})}
 return Array.from(all.values()).reverse()
}
function wrong(){
 const list=errors();screen(`${head('wrong')}${ZPractice.mistakes()}${ZTJ.mistakes()}${ZWorkshop.mistakes()}<div class="bar"><h2>英语待订正 · ${list.length} 题</h2><a href="#/words/wrong">错词复习</a></div><p>仅收录已交卷且答错的客观题。跳过的题保持空白，重答正确后移出。</p>
 ${list.map(({p,q,i,a},k)=>`<article class="panel desk noteCard"><small>${esc(paperTitle(p))} · 第 ${esc(q.num)} 题</small><h3>${esc(q.prompt)}</h3><div class="row mini"><button class="btn primary" data-redo="${k}">单题重练</button><a href="#/exam/sheet/${a.id}" class="btn">原答卷</a></div></article>`).join('')||'<article class="panel desk hint">暂时没有需要订正的题。 <a class="external" href="#/exam">去训练</a></article>'}`,'错题本');
 $$('[data-redo]').forEach(b=>b.onclick=()=>{let {p,q,i,a}=list[+b.dataset.redo],src=p.questions.slice(0,i+1).reverse().find(o=>o.audio||o.passage);
 pop(`<h2>第 ${esc(q.num)} 题</h2>${p.source?ext(p.source,'查看外部原题'):''}${src?.audio?audioPlayer(src.audio):''}${src?.passage?`<details><summary>展开材料</summary>${para(src.passage)}</details>`:''}<p>${esc(q.prompt)}</p>${q.options.map((v,j)=>`<button class="choice" data-try="${j}">${String.fromCharCode(65+j)}. ${esc(v)}</button>`).join('')}<div id="retryResult"></div>`);
 $$('[data-try]').forEach(el=>el.onclick=()=>{if(+el.dataset.try===q.key){state().corrected.push(a.id+'_'+i);persist();$('#retryResult').innerHTML=`<strong>已订正</strong>${para(q.analysis)}<button class="btn" id="retryDone">完成</button>`;$$('[data-try]').forEach(j=>j.disabled=true);$('#retryDone').onclick=()=>modal.close();modal.addEventListener('close',()=>{if(location.hash==='#/history/wrong')wrong()},{once:true})}else $('#retryResult').textContent='再试一次，留意题干的限定条件。'})
 })
}
function show(arg){if(arg==='notes')return notes();if(arg==='marks')return screen(head('marks')+'<div class="bar"><h2>收藏的课节</h2><a href="#/words/star">收藏的单词</a></div>'+(data.marks.map(key=>visited({key})).join('')||'<p>在课文下方收藏课节。代码与公式摘录可在“我的笔记”中查看。</p>'),'我的收藏');if(arg==='wrong')return wrong();dashboard()}


const extra={
 'crash/ch1':['从第一条输出开始','脚本按语句顺序执行。第二行只计算出 5，值没有绑定到变量，也没交给输出函数。在交互窗口直接输入表达式时，解释器会回显它的值，这正是两种场景结果不同的原因。','1 先输出学院名称，默认在末尾换行。|2 加法生成整数 5，这一行没有输出。|3 两个参数默认用一个空格隔开，最终显示“小组人数 5”。'],
 'crash/ch2':['从旧值推到新值','等号右边先求值。把第 4 行遮住时，count 指向整数 2。读完右边得到 3 后，才让左边的名称改为指向 3。字符串两侧的空格会被 strip 去除，中间的空格会保留。','1 引号让 007 保持字符串身份。|2 strip 生成去掉首尾空白的新字符串。|3 给计数器设置起点。|4 先取旧值再加一，count 变为 3。|5 f 字符串按名称填入括号里的值。'],
 'crash/ch3':['模拟值日排班','队首代表今天值班的人。轮班有两个动作，先从队首取走，再放到队尾。若先追加后删除，取错下标就可能删掉新来的同学。可以用另一张纸记录 today，防止把返回值当成剩下的列表。','1 三个位置从 0 编到 2。|2 返回“林”并将原列表缩为周、许。|3 将林追加到末尾，顺序变为周、许、林。|4 下标 0 对应周，负下标 -1 对应林。'],
 'crash/ch4':['切片、推导式与循环要分开读','先看范围。¤sessions[-3:]¤ 从倒数第三个元素一直取到最后，产生新列表 ¤[2,3,2]¤。若写成 ¤[1:3]¤ 则只取下标 1、2 两项。¶再看推导式。¤[n * 15 for n in sessions[-3:]]¤ 可以拆成“先准备一个空列表，按顺序取出 n，再追加 n × 15”。取出 2、3、2，得到 30、45、30。¶最后才是输出循环。¤for m in minutes¤ 会逐个取得元素。若任务是查看每个元素的下标，可使用 ¤enumerate(minutes)¤。需要重复三次时，¤range(3)¤ 依次给出 0、1、2。','1 记录五天分别做过几组练习。|2 只保留最后三天，组数乘以 15 就是分钟数。|3 进入三轮循环，m 分别为 30、45、30。|4 末尾用空格代替换行，三次输出排在同一行。|5 退回原缩进，所以只在全部循环结束后求和一次，得到 105。'],
 'crash/ch5':['分支的短路顺序','从上往下检查分支，一个条件命中后就跳过其余分支。试把日期改成周日，此时即使已经预约也会首先得到闭馆。再保持周三，把 booked 改为假，才会进入最后的分支。','1 把日期和剩余座位数分别绑定到两个变量。|2 True 表示已经预约。|3 周三不在周末列表里，跳过闭馆分支。|5 左边为假，还要看右边。已预约使整个条件为真。|6 执行本行，跳过 else。'],
 'crash/ch6':['缺项时应补零还是报错','当某个字段在记录中必须出现，直接取下标能让缺失的数据引起注意。电子书是可选项，取不到才使用默认值 0。若记录里明确写的是 None，get 仍会返回 None，这时要先清理数据再计算。','1 两条记录的字段不完全相同。|2 累计从零开始。|3 每一轮 row 代表一个字典。|4 第一轮加 3 和 2，第二轮再加 4 和 0。|5 两轮结束，打印 9。'],
 'crash/ch7':['理解 continue 和 break','空行只跳过本轮，“结束”则退出整个循环。两处控制语句都在下标更新之后。若把更新放到循环的最后，第一行碰到空值就会不断跳回开头，永远读不到第二个名字。','1 名单中既有空字符串也有终止信号。|5 先移到下一项，下轮不会重复取值。|7 空名不计数，回到条件。|9 遇到结束，直接退出循环。|10 只有小叶、小满执行这一步。|11 结果为 2，小吴没有被读取。'],
 'crash/ch8':['参数与返回值','先把实参填入形参位置，再运行函数体。返回的两个值打包成元组，调用侧按相同顺序拆开。若单位改成零，整除与取余都没有定义，实际使用需要提前限制 unit 大于零。','1 未传单位时使用默认的 60。|2 整除取完整单位的个数，取余得到剩余分钟。|4 135 分钟等于 2 小时 15 分钟。|5 显式指定 45 分钟为一课时，共 3 课时，剩余 0。'],
 'crash/ch9':['区分两位读者的书签','构造器每次都创建自己的集合。对 a 的方法调用把 a 传给 self，向集合插入同一个章号两次只保留一次。若想记录重复阅读的次数，可以把集合换成“章号到次数”的字典。','3 每个实例都创建自己的空集合。|5 只向当前实例的集合添加章号。|7 创建两个独立对象。|8 a 记录第 3 章。|9 重复添加不会生成新条目。|10 a 有一条，b 仍为空。'],
 'crash/ch12':['逐帧更新坐标','屏幕坐标通常向下增大，所以向上移动需要减小 y。当速度固定时，时间间隔翻倍，单帧位移也翻倍。三帧经过的时间加起来是 0.10 秒，位置共减少 20 像素。','1 初始位置在纵坐标 300 处。|2 速度单位是像素每秒。|3 读入 0.05、0.02、0.03 秒。|4 三次分别减 10、4、6，y 依次为 290、286、280。|5 只在显示时取整，避免丢失小数部分。'],
 'corejava/v1ch3':['从数组追踪到平均数','增强 for 循环取得每个分数的值。循环运行三次，sum 从 0 变化为 80、170、251。再除以 3 会出现不能整除的情况，此时要检查除法两侧是否已经有浮点数。','3 创建包含三个成绩的数组。|4 累加器最初是 0。|5 每次将当前分数加到累计值。'],
 'corejava/v2ch1':['给流画一条处理路径','把数据源、中间操作和终止操作分别圈出来。中间操作返回一个新的流，不会把源列表改写成筛选后的结果。只有执行终止操作时，才需要从源逐项取数据。','4 初始化三条以分钟表示的时长。|5 从列表得到顺序流，准备定义流水线。|6 只允许大于等于 15 的值通过，保留 15、25。|7 每项乘 60 转为秒，得到 900、1500。|8 求和是终止操作，此时才实际处理数据。|9 输出 2400。|10 原列表仍为 [10, 15, 25]。'],
 'kr/ch-1':['逐个字符模拟计数','两个连续空格形成的状态是 0 到 0，仍在词外。第一个字母 r 让状态从 0 变到 1，计数加一。其余字母只是在词内移动，不再计数。遇到空格，状态回到 0。','3 字符串头尾都包含空格。|4 inside 记住前一个位置是否在词内，words 保存累计次数。|5 只有还没遇到结束符才继续读。|6 now 根据当前位置是否为空格赋值。'],
 'kr/ch-5':['区分地址与地址里的值','把数组画成连续格子，指针画在格子上方。表达式 ¤*p++¤ 等价于 ¤*(p++)¤，取的是本次移动之前的地址对应的值。若改成 ¤(*p)++¤，语义将变为修改该地址中的元素，而这里的 const 约束不允许这样修改。','2 end 指向第一个不参与求和的位置。|3 累加器初值是 0。|4 依次读取 2 和 8，p 到达 end 后不会解引用它。|5 返回 10。|8 四个元素的下标从 0 到 3。|9 只对下标 1、2 求和，下标 3 的 7 没有计入。'],
 'primer/ch-1':['把输入看成一个逐步消耗的序列','每轮测试循环条件时，都尝试读取下一个整数。前三次成功，total 依次成为 12、19、23。下一次提取已经没有整数可读，流的状态使条件为假，因此不会把 4 重复计算一遍。','4 用内存中的字符串模拟输入流。|5 初始化临时值和合计。|6 读取的同时检查是否成功。|7 只有本轮读取成功才会累加。']
};
Object.assign(extra,window.ZExtra||{});
const extraFor=l=>extra[l.b.id+'/'+l.ch.id];
const intro=l=>l.i===0&&extraFor(l)?`<small class="learn-goal">本节重点 · ${extraFor(l)[0]}</small>`:'';
const detail=l=>l.i===0&&extraFor(l)?para(extraFor(l)[1].replaceAll('¤','`').replaceAll('¶','\n')):'';
function explain(l){const lines=extraFor(l)?.[2];if(!lines||l.i!==l.ch.sections.findIndex(x=>x.code))return '';
return `<details class="walk" open><summary>逐行推演</summary>${lines.split('|').map(t=>`<button data-trace="${parseInt(t)}"><small>第 ${parseInt(t)} 行</small><span>${esc(t.slice(t.indexOf(' ')+1))}</span></button>`).join('')}</details>`}
function goal(l){const {ch,b}=l,prev=b.chapters[b.chapters.indexOf(ch)-1];return `<strong>本章目标</strong><p>${esc(ch.sections.slice(0,3).map(s=>s.title).join(' · '))}</p>${prev?`<a href="${href(prev.sections[0].link)}">前置阅读　${esc(prev.title)}</a>`:''}`}
function code(src,lang){return src.split('\n').map((line,i)=>`<span class="line-code" data-line="${i+1}">${hljs.highlight(line,{language:lang}).value}</span>`).join('\n')}
function cover(b){return `<div class="book-cover" ${subjectStyle(b.s)}>${badge(b.s)}<span>${esc({python:'PYTHON',java:'JAVA',c:'C',cpp:'C++',math:'MATH',english:b.id==='cet4'?'CET-4':'CET-6'}[b.s.id])}</span></div>`}
function tools(l){return `<div class="memo-bar"><button data-do="note" data-i="${l.i}">${icon('notebook-pen',16)} <span data-note-count="${l.key}">记笔记</span></button><button data-do="plan" data-i="${l.i}">${icon('calendar-plus',16)} 加入计划</button>${l.sec.code||l.sec.formula?`<button data-do="keep" data-i="${l.i}">${icon('pin',16)} 收藏${l.sec.code?'代码':'公式'}</button>`:''}</div>`}
function outline(l){return `<div class="outline"><strong>本章导览</strong>${l.ch.sections.map(s=>`<a href="${href(s.link)}" class="${s.link===l?'here':''}">${esc(s.title)}</a>`).join('')}<div class="outline-end"><a href="#/history/notes">我的笔记</a><a href="#/guide">知识速查</a></div></div>`}
function readtools(){return `<div class="rtools"><button class="icon" title="正文宽度" aria-label="正文宽度" data-campus="width">${icon('move-horizontal',18)}</button>${[['size','type','字号'],['line','list-collapse','行距'],['eye','eye','护眼阅读'],['focus','maximize','专注模式']].map(([id,ic,name])=>`<button class="icon" data-do="${id}" aria-label="${name}" title="${name}">${icon(ic,18)}</button>`).join('')}</div>`}
let selected=null;
function settings(){const p=state().prefs;$('.paper').classList.toggle('narrow',!!p.narrow);$('.paper').dataset.size=Number(p.size||0)%3;$('.paper').dataset.gap=Number(p.gap||0)%3;
 $('.reader').classList.toggle('cream',!!p.eye);$('.reader').classList.toggle('focus-mode',!!p.focus);
 for(let k of ['eye','focus'])$('[data-do='+k+']').setAttribute('aria-pressed',!!p[k])}
function mount(l){settings();markCounts();highlight();bar();document.querySelectorAll('.outline a').forEach(a=>a.onclick=()=>explicitKey=a.hash.slice(7))}
function leave(){hidePick();$('#reader-progress').style.width='0';pulse()}
function bar(){if(!sectionView||!$('.reader'))return;
 $('#reader-progress').style.width=Math.min(100,100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
 if(sectionView.l.b.id==='tj8')return ZEighth.spy();if(sectionView.l.b.id==='tongji7')return ZTJ.spy();if(sectionView.l.b.id==='tjlower')return;let i=0;$$('.lesson').forEach((a,j)=>{if(a.getBoundingClientRect().top<=200)i=j});$$('.outline>a').forEach((a,j)=>a.classList.toggle('here',j===i))}
function hidePick(){selected=null;$('#picktools').hidden=true}
function pick(){
 if(modal.open)return;
 const sel=getSelection(),t=sel?.toString().trim();
 if(!t||!sel.rangeCount||t.length>16000)return hidePick();
 const r=sel.getRangeAt(0),root=(r.commonAncestorContainer.nodeType===1?r.commonAncestorContainer:r.commonAncestorContainer.parentElement);
 const sec=root.closest('.lesson'),l=sec&&sectionView?.l.ch.sections[+sec.id.slice(1)]?.link;
 if(!root.closest('main')||root.closest('textarea,input,.katex,button,select'))return hidePick();
 const word=/^[a-zA-Z][a-zA-Z'-]{0,50}$/.test(t),box=r.getBoundingClientRect();if(!l&&!word)return hidePick();
 selected={t,l};let el=$('#picktools');el.hidden=false;el.innerHTML=(word?'<button data-do="lookup">查词与发音</button>':'')+(l?'<button data-do="clip">高亮批注</button>':'');el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-6,box.left))+'px';el.style.top=Math.min(innerHeight-52,Math.max(8,box.top-51))+'px'
}
let pTimer;document.addEventListener('selectionchange',()=>{clearTimeout(pTimer);pTimer=setTimeout(pick,280)});$('#picktools').onpointerdown=e=>e.preventDefault();
window.addEventListener('scroll',()=>{bar();hidePick()},{passive:true});
document.addEventListener('click',e=>{
 let a=e.target.closest('button,mark');if(!a)return;let d=a.dataset,s=state(),p=s.prefs,task=s.tasks.find(t=>t.id===+d.id),note=s.notes.find(t=>t.id===+(d.note||d.id));
 if(d.hub==='add'||d.hub==='edit')return editTask(task,null,d.date);
 if(d.hub==='date')return dashboard(d.date);
 if(d.hub==='note'||d.note){if(note)editNote(lessons.get(note.key),'','text',note);return}
 if(d.hub==='drop'||d.hub==='del'){pop('<h2>确认删除这'+(note?'条笔记':'项任务')+'？</h2><div class="row mini"><button data-act="close" class="btn">取消</button><button id="rmitem" class="btn primary">确认删除</button></div>');$('#rmitem').onclick=()=>{if(note)s.notes=s.notes.filter(n=>n!==note);else s.tasks=s.tasks.filter(t=>t!==task);persist();modal.close();note?notes():dashboard(task.date)};return}
 if(d.hub==='pdf')return print();
 if(d.hub==='md'){const lines=$$('[data-nid]').map(el=>{let n=s.notes.find(m=>m.id===+el.dataset.nid),l=lessons.get(n.key);return '## '+l.b.title+' · '+l.sec.title+'\n\n'+(n.quote?(n.kind==='code'?'```'+l.b.s.id+'\n'+n.quote+'\n```':n.kind==='formula'?'$$'+n.quote+'$$':'> '+n.quote.replace(/\n/g,'\n> '))+'\n\n':'')+n.body});return lines.length?saveFile(brand+'-笔记-'+day()+'.md',lines.join('\n\n')):toast('还没有可导出的笔记')}
 if(d.do==='lookup'||d.do==='clip'){const sel=selected;if(!sel)return;hidePick();getSelection().removeAllRanges();return d.do==='lookup'?ZWords.lookup(sel.t):editNote(sel.l,sel.t,'clip')}
 if(!sectionView)return;
 if(d.trace){const sec=a.closest('.lesson');sec.querySelectorAll('[data-line]').forEach(v=>v.classList.toggle('lit',v.dataset.line===d.trace));sec.querySelectorAll('[data-trace]').forEach(b=>b.setAttribute('aria-pressed',b===a));const line=sec.querySelector('.lit');if(line&&line.getBoundingClientRect().top<($('header').offsetHeight+64))line.scrollIntoView({block:'center',inline:'nearest'});return}
 const l=sectionView.l.ch.sections[+d.i]?.link;
 if(d.do==='plan')return editTask(null,l);
 if(d.do==='keep')return editNote(l,l.sec.code||l.sec.formula,l.sec.code?'code':'formula');
 if(d.do==='note'){
 const saved=s.notes.filter(t=>t.key===l.key);if(!saved.length)return editNote(l);
 pop(`<h2>本节笔记</h2><button class="btn primary" id="add-note">新增笔记</button>${saved.map(t=>`<button class="note-edit" data-hub="note" data-id="${t.id}">${esc(t.body||t.quote)}</button>`).join('')}`);$('#add-note').onclick=()=>editNote(l);return
 }
 if(['size','line','eye','focus'].includes(d.do)){if(d.do==='size')p.size=(Number(p.size||0)+1)%3;else if(d.do==='line')p.gap=(Number(p.gap||0)+1)%3;else p[d.do]=!p[d.do];settings();persist()}
});
function finished(l,done){let d=ledger();d.lessons=Math.max(0,d.lessons+(done?1:-1));if(done){state().tasks.filter(t=>t.key===l.key&&t.date===day()).forEach(t=>t.done=true);toast('已完成本节 · '+completed(l.b.main)+' / '+l.b.main.length+' 节')}}
return {show,head,home,day,ledger,valid,finished,leave,cover,tools,readtools,outline,explain,code,goal,intro,detail,mount}
})();

