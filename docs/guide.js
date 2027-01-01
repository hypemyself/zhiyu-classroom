'use strict';
window.ZGuide=(()=>{
// References are resolved against the loaded catalogue. A suffix such as "tongji.3.2"
// locates a particular section. For Core Java, use the volume-prefixed chapter id.
function lesson(ref){
 const [id,no,idx='1']=ref.split('.'),b=byId.get(id);
 const ch=b?.chapters.find(c=>c.id===no||String(c.num)===no);
 return ch?.sections[Number(idx)-1]?.link
}
const pathData={
 python:[
 ['crash','基础与项目','先从变量和列表学起。读完第 11 章后，可任选游戏、数据或网站项目，画出输入和输出。'],
 ['think','问题分解','用函数拆解问题，比较递归和迭代。遇到熟悉的列表和字典时，试着解释修改与复制的区别。'],
 ['automate','日常自动化','从第 10 章起把文件、文本和表格串起来。先在少量样本上核对输出，再考虑批量操作。'],
 ['fluent','进阶机制','用序列协议、闭包和迭代器重新理解前面的案例，再进入对象协议与并发。']
 ],
 java:[
 ['javanotes','程序设计入门','练习变量、分支、方法与对象。学到第 5 章后，尝试用类描述一次选课。'],
 ['corejava','系统学习','卷 I 先学接口、泛型和集合，再到卷 II 比较流与循环、理解文件和数据库操作。'],
 ['effectivejava','设计与取舍','拿自己熟悉的类做对照，先读构造与相等性，再检查接口、异常和并发设计。']
 ],
 c:[
 ['primerplus','打好基础','从输入输出入手，练习控制流与函数。能够在纸上跟踪一段循环后再读数组。'],
 ['kr','精读程序','重点读第 3 至 6 章，把控制流和数据流分别画出来。碰到早期写法时参考附录。'],
 ['pointers','指针与内存','按对象、地址、解引用的顺序拆解表达式。用数组和链表练习追踪对象的生存期。'],
 ['beej','专题查漏','选读指针算术、文件、作用域和字符编码，比较同一问题在不同平台上的处理方式。'],
 ['modern','现代 C','回到 C23 的类型和标准库，再学习内存模型、线程与原子访问。']
 ],
 cpp:[
 ['learn','逐步入门','从第 0 章认识工具，再看类型、函数、引用与类。按需查阅位运算等专题。'],
 ['primer','系统梳理','梳理容器与算法的配合，再读动态内存和拷贝控制。注意每份资源由谁持有。'],
 ['effective','设计复盘','按条目复核构造、析构与复制策略。将早期惯用法与现代标准库工具对照阅读。']
 ],
 math:[
 ['princeton','建立直觉','先读图像、极限和导数，借助图形理解变化率。学积分时再回看第 15 至 19 章。'],
 ['tongji7','第七版上册精讲','与第八版任选一种路线。按第七版的课本页码读完小节，完成分层习题，再做章末自测。'],
 ['tj8','第八版逐节精讲','上册按定义、条件、推导、应用复习。下册从向量和空间几何开始，再攻克多元微积分与级数。']
 ],
 english:[
 ['cet4','四级基础','先练用句法推测词性，再做听力笔记和阅读定位。每周完成一次写作或翻译。'],
 ['cet6','六级进阶','加练长句、讲座与论证。对照原文解释每个判断的依据，最后再做限时模拟。']
 ]
};
const short={crash:'入门到实践',think:'Think Python',automate:'自动化实战',fluent:'流畅的 Python',javanotes:'Java 入门',corejava:'Java 核心技术',effectivejava:'Effective Java',primerplus:'C Primer Plus',kr:'K&R',pointers:'C 和指针',beej:'Beej 教程',modern:'Modern C',learn:'LearnCpp',primer:'C++ Primer',effective:'Effective C++',princeton:'普林斯顿微积分',tongji:'同济高数概览',tongji7:'同济高数',tj8:'同济高数',cet4:'大学英语四级',cet6:'大学英语六级'};
const routeList=s=>(pathData[s.id]||[]).filter(([id])=>byId.has(id));
function routeCard(s){
 const list=routeList(s);
 return !list.length?'':`<div class="zg-strip panel"><a href="#/guide/paths/${s.id}" class="zg-link">${icon('route')}推荐路线</a><div>${list.map(([id,stage])=>`<a href="#/book/${id}" title="${esc(byId.get(id).title)}">${esc(stage)} · ${esc(short[id])}</a>`).join('')}</div></div>`
}
function paths(filter){
 const list=filter?[filter]:subjects;
 screen(`<div class="zg-page">${crumbs('<a href="#/guide">知识速查</a>','学习路线')}
 <div class="zg-heading"><h1>学习路线</h1><a class="btn" href="#/books">${icon('library')}全部教材</a></div>
 <p class="zg-lead">零基础可以按顺序读，有基础可以直接从需要的阶段开始。每本书单独记录进度。</p>
 <div class="zg-nav">${[['','全部路线'],...subjects.map(s=>[s.id,s.title])].map(([id,t])=>`<a href="#/guide/paths${id?'/'+id:''}" ${id===(filter?.id||'')?'aria-current="page"':''}>${esc(t)}</a>`).join('')}</div>
 ${list.map(s=>`<section class="panel zg-path" ${subjectStyle(s)}>
 <div class="zg-heading"><h2>${badge(s)}${s.title}</h2><a class="zg-link" href="#/guide/${s.id}">${s.id==='math'?'公式速查':s.id==='english'?'语法与写作':'语法速查'}</a></div>
 <ol>${routeList(s).map(([id,stage,note])=>{
 const b=byId.get(id),cur=lessons.get(data.seen[id]?.key),next=b.main.find(l=>!data.done[l.key]);
 return `<li><div class="zg-step"><small>${stage} · ${esc(b.edition)}</small><h3><a href="#/book/${id}">${esc(b.title)}</a></h3><p>${esc(note)}</p>
 <div class="zg-pct"><progress max="${b.main.length}" value="${completed(b.main)}" aria-label="完成进度"></progress><small>${completed(b.main)} / ${b.main.length} 节</small></div></div>
 <div class="zg-goto"><a class="btn" href="#/book/${id}">目录</a><a class="btn primary" href="${href(cur||next||b.main[0])}">${next?(cur?'续读':'开始'):'回顾'}</a></div></li>`}).join('')}</ol></section>`).join('')}</div>`,'学习路线')
}
// Ordered concept groups. The references within a row are close reading companions.
const groups=`
入门与环境 crash.1 think.1 automate.1 automate.cha
变量与类型 crash.2 think.2 automate.1 fluent.8
列表与序列 crash.3 think.9 automate.6 fluent.2 crash.4
列表的引用与变更 fluent.6 think.9 automate.6 crash.4
序列接口 fluent.12 think.11 crash.3 fluent.2
条件判断 crash.5 think.5 automate.2
遍历与搜索 crash.4 think.7 automate.3 fluent.17 crash.7
字典与集合 crash.6 think.10 automate.7 fluent.3
函数与参数 crash.8 think.3 automate.4 fluent.7 think.6
接口与注解 think.4 fluent.8 fluent.13 crash.8
高阶函数 fluent.9 think.18 fluent.7
类和实例 crash.9 think.16 fluent.11 think.14 fluent.5
对象与方法 think.15 fluent.11 crash.9
继承 think.17 fluent.14 crash.9
文件与数据 crash.10 automate.10 think.13 automate.11
数据库操作 think.13 automate.16 crash.18
测试与调试 crash.11 automate.5 automate.chb
文本匹配 think.8 automate.9 fluent.4 automate.8
文本分析 think.12 automate.8 fluent.4
图像与绘制 crash.12 automate.21
数据整理 crash.16 automate.18 think.12 automate.14
网络数据 crash.17 automate.13 crash.16
Java 入门 javanotes.1 corejava.v1ch1 corejava.v1ch2 effectivejava.1
程序结构 javanotes.2 corejava.v1ch3 javanotes.3
方法设计 javanotes.4 effectivejava.8 corejava.v1ch4
创建对象 corejava.v1ch4 javanotes.5 effectivejava.2
相等与继承 corejava.v1ch5 effectivejava.3 javanotes.5
接口设计 corejava.v1ch6 effectivejava.4 javanotes.5
Lambda 与流 corejava.v2ch1 effectivejava.7 corejava.v1ch6
异常处理 corejava.v1ch7 effectivejava.10 javanotes.8
泛型 corejava.v1ch8 effectivejava.5 javanotes.10
集合与容器 corejava.v1ch9 javanotes.10 effectivejava.9 javanotes.7
图形界面 corejava.v1ch10 javanotes.6 corejava.v1ch11
界面进阶 corejava.v2ch11 javanotes.13 corejava.v1ch11
并发 corejava.v1ch12 javanotes.12 effectivejava.11
文件与网络 corejava.v2ch2 javanotes.11 corejava.v2ch4
序列化与输入输出 effectivejava.12 corejava.v2ch2 javanotes.11
注解处理 corejava.v2ch8 effectivejava.6
通用编程与正确性 effectivejava.9 javanotes.8
C 入门 primerplus.1 kr.1 pointers.1 modern.1 beej.2 primerplus.2 modern.2
基本类型 primerplus.3 kr.2 pointers.3 beej.14 modern.5 beej.37
运算与表达式 primerplus.5 pointers.5 kr.2 modern.4 beej.15
循环与分支 primerplus.6 kr.3 pointers.4 modern.3 beej.3 primerplus.7
函数 primerplus.9 kr.4 pointers.7 modern.7 beej.4 beej.25
指针与数组 kr.5 pointers.6 primerplus.10 beej.5 modern.11 pointers.8 beej.6
指针运算和多级指针 beej.11 pointers.13 kr.5 modern.11 beej.23
数组的表示 beej.33 pointers.8 primerplus.10 beej.30
字符串 primerplus.11 pointers.9 beej.7 primerplus.4 beej.21
存储期 primerplus.12 beej.13 modern.13 pointers.18 kr.4 modern.12
堆内存与释放 pointers.11 beej.12 primerplus.12 modern.13
结构体和指针 kr.6 pointers.12 beej.8 primerplus.14 pointers.10 modern.6 beej.20
文件与输入输出 beej.9 kr.7 primerplus.13 pointers.15 modern.14 primerplus.8
系统接口 kr.8 beej.18 modern.14
位操作 primerplus.15 beej.24 pointers.5
宏与预处理 primerplus.16 pointers.14 modern.17 beej.19
标准库 modern.8 kr.extra-b pointers.16 primerplus.16
通用类型选择 modern.18 beej.32
数据结构 primerplus.17 pointers.17 kr.6
多文件程序 kr.4 modern.10 beej.17
失败与退出 modern.15 beej.28
非局部跳转 modern.19 beej.34 beej.31
多线程与原子操作 modern.20 beej.39
内存一致性 beej.40 modern.21
C++ 起步 learn.0 primer.1 effective.1 learn.1
变量与基本类型 learn.4 primer.2 learn.5 learn.10
引用和指针 learn.12 primer.2
字符串与数组 primer.3 learn.17 learn.5
运算符与转换 primer.4 learn.6 learn.10 learn.extra-o
控制流 primer.5 learn.8
函数与作用域 primer.6 learn.2 effective.4 learn.7 learn.20 learn.extra-f
类的接口 primer.7 learn.14 effective.4 learn.15 learn.13 learn.23
资源与拷贝控制 primer.13 effective.2 learn.22 learn.15
动态内存管理 primer.12 effective.3 learn.19 effective.8 learn.22
输入输出 primer.8 learn.28
标准容器 primer.9 learn.16 primer.3
算法与迭代器 primer.10 learn.18
运算符重载 primer.14 learn.21
面向对象设计 primer.15 effective.6 learn.24 learn.25
模板与泛型 primer.16 effective.7 learn.26 learn.11
异常与健壮性 primer.18 learn.27 learn.9
工具与库 effective.9 learn.extra-a primer.17
函数与极限 tongji.1.1 princeton.1
极限的求法 tongji.1.3 princeton.3 princeton.4
数列极限 tongji.1.2 princeton.22
连续性与可导性 tongji.1.4 princeton.5 tongji.2.1
求导与切线 tongji.2.1 princeton.6 princeton.7
求导法则 tongji.2.2 princeton.9 princeton.10
相关变化率 tongji.2.3 princeton.8
极限与洛必达法则 tongji.3.1 princeton.14
泰勒展开与误差 tongji.3.2 princeton.24 princeton.25
单调区间与极值 tongji.3.3 princeton.11 princeton.12 princeton.13
换元和分部积分 tongji.4.1 princeton.18 princeton.19 tongji.4.2
分割求和与定积分 tongji.5.1 princeton.15 princeton.16 princeton.17
反常积分 tongji.5.3 princeton.20 princeton.21
体积与弧长 tongji.6.1 princeton.29
参数方程与极坐标 tongji.10.1 princeton.27
微分方程 tongji.7.1 princeton.30
数项级数 tongji.12.1 princeton.22 princeton.23
幂级数 tongji.12.2 princeton.24 princeton.26
词汇与搭配 cet4.1 cet6.1
复杂句法 cet4.2 cet6.2
听力笔记 cet4.3 cet6.3
阅读定位 cet4.4 cet6.4
作文论证 cet4.5 cet6.5
翻译表达 cet4.6 cet6.6
`.trim().split('\n').map(line=>{const a=line.split(' '),i=a.findIndex(s=>s.includes('.'));return [a.slice(0,i).join(' '),...a.slice(i)]});
let linksByChapter;
function related(l){
 if(!linksByChapter){
   linksByChapter=new Map();
   for(const [label,...refs] of groups){
    const row=refs.map(lesson).filter(Boolean);
    for(const x of row){
     if(!linksByChapter.has(x.ch))linksByChapter.set(x.ch,[]);
     for(const y of row)if(y.b!==x.b)linksByChapter.get(x.ch).push({label,from:x,to:y})
    }
   }
 }
 const matches=(linksByChapter.get(l.ch)||[]).slice().sort((a,b)=>(a.from===l?0:1)-(b.from===l?0:1));
 const selected=[],ids=new Set();
 for(const item of matches){if(!ids.has(item.to.key)){selected.push(item);ids.add(item.to.key)}if(selected.length===4)break}
 if(!selected.length)return '';
 return `<section class="zg-related"><h3>${icon('library-big',18)}对照其他教材</h3>${selected.map(({label,to})=>`<a href="${href(to)}"><small>${esc(label)} · ${esc(short[to.b.id])}</small><strong>${titleCh(to.ch)}${to.i?' · '+esc(to.sec.title):''}</strong></a>`).join('')}</section>`
}


const split=s=>s.trim().split('\n').map(row=>row.split('¦').map(x=>x.replaceAll('↵','\n')));
const comp=split(String.raw`
控制台输出¦print("Hi")¦System.out.println("Hi");¦printf("Hi\n");¦std::cout << "Hi\n";
声明整数¦count = 3¦int count = 3;¦int count = 3;¦int count{3};
常量与约定¦MAX_SIZE = 100¦final int MAX_SIZE = 100;¦const int MAX_SIZE = 100;¦constexpr int MAX_SIZE = 100;
布尔条件¦0 < x < 10¦0 < x && x < 10¦0 < x && x < 10¦0 < x && x < 10
整除正整数¦7 // 2¦7 / 2¦7 / 2¦7 / 2
保留小数¦7 / 2¦7.0 / 2¦7.0 / 2¦7.0 / 2
自增 1¦n += 1¦++n;¦++n;¦++n;
条件分支¦if x > 0:↵    y = x↵else:↵    y = 0¦if (x > 0) {↵    y = x;↵} else {↵    y = 0;↵}¦if (x > 0) {↵    y = x;↵} else {↵    y = 0;↵}¦if (x > 0) {↵    y = x;↵} else {↵    y = 0;↵}
条件表达式¦v = a if ok else b¦v = ok ? a : b;¦v = ok ? a : b;¦v = ok ? a : b;
循环三次¦for i in range(3):↵    n += i¦for (int i=0; i<3; ++i)↵    n += i;¦for (int i=0; i<3; ++i)↵    n += i;¦for (int i=0; i<3; ++i)↵    n += i;
按条件循环¦while n > 0:↵    n -= 1¦while (n > 0) --n;¦while (n > 0) --n;¦while (n > 0) --n;
整数序列¦a = [3, 1, 4]¦int[] a = {3, 1, 4};¦int a[] = {3, 1, 4};¦std::vector<int> a{3, 1, 4};
序列长度¦len(a)¦a.length¦sizeof a / sizeof a[0]¦a.size()
求和遍历¦for v in a:↵    total += v¦for (int v : a)↵    total += v;¦for (size_t i=0; i<n; ++i)↵    total += a[i];¦for (int v : a)↵    total += v;
整数求平方¦def square(x):↵    return x * x¦static int square(int x) {↵    return x * x;↵}¦int square(int x) {↵    return x * x;↵}¦int square(int x) {↵    return x * x;↵}
取绝对值¦abs(-5)¦Math.abs(-5)¦abs(-5)¦std::abs(-5)
字符串内容相等¦s == t¦s.equals(t)¦strcmp(s, t) == 0¦s == t
字符串长度¦len(s)¦s.length()¦strlen(s)¦s.size()
空值检测¦p is None¦p == null¦p == NULL¦p == nullptr
单行注释¦# 备注¦// 备注¦// 备注¦// 备注
`);
const items={
 python:split(String.raw`
列表切片¦a[1:4:2]¦取下标 1 和 3 的元素，右端点 4 不含在内。列表切片会创建一个新列表，里面的对象仍可能共享。¦fluent.2
列表推导式¦[v * v for v in a if v > 0]¦先依次取值，再检查条件。仅对正数求平方，保留原顺序。¦crash.4
列表追加¦a.append(x)↵a.extend([y, z])¦第一句追加一个对象，第二句逐项加入。两个方法都修改原列表并返回 None。¦think.9.2
序号与元素¦for i, value in enumerate(a, 1):↵    print(i, value)¦从 1 编号，原列表的下标仍从 0 开始。¦think.7
同时遍历¦for k, v in zip(keys, values):↵    print(k, v)¦默认到最短序列用完为止。Python 3.10 起可传 strict=True 检查长度一致。¦fluent.17
整数区间¦list(range(5, 0, -2))¦结果为 [5, 3, 1]。步长不能为零，方向不符时区间为空。¦automate.3
按长度排序¦sorted(names, key=len, reverse=True)¦返回新列表，长名字排在前面。相同长度沿用原来的相对顺序。¦fluent.2
拆分与拼接¦words = line.split()↵text = " ".join(words)¦split() 自动处理连续空白。join 的所有元素都需要是字符串。¦automate.8
格式化输出¦f"{score:.2f}"¦按两位小数生成文本，数值本身没有变化。要继续运算请保留原数。¦crash.2
字典计数¦counts[x] = counts.get(x, 0) + 1¦键不存在时读取默认值 0。get 不写入字典，赋值才保存结果。¦think.10.2
集合交集与差集¦common = a & b↵left_only = a - b¦a 和 b 都为集合时，交集保留共同元素，差集保留仅属于 a 的元素。¦fluent.3
函数可选参数¦def greet(name, mark="!"):↵    return name + mark¦调用 greet("Lin") 得到 Lin!。可变默认参数会在多次调用间共享，应谨慎使用。¦crash.8
生成器¦sum(v * v for v in values)¦逐项求平方并立即累加，避免专门构造平方列表。空序列的和为 0。¦fluent.17.2
读取文本¦from pathlib import Path↵text = Path("notes.txt").read_text(encoding="utf-8")¦适合较小的文本文件。文件很大时可改成 open 配合 with 逐行读取。¦automate.10
正则匹配¦import re↵re.findall(r"\d+", "Room 12, Row 3")¦返回字符串列表 ['12', '3']。如果要参与计算，还要逐项转成整数。¦automate.9
统计频次¦from collections import Counter↵Counter("banana").most_common(1)¦得到 [('a', 3)]。Counter 用元素作键，因此待计数的元素必须可哈希。¦fluent.3
JSON 解码¦import json↵obj = json.loads('{"pages":12}')¦loads 从文本读取，load 接受文件对象。示例中的 pages 会对应整数 12。¦automate.18
异常分支¦try:↵    n = int(s)↵except ValueError:↵    n = 0¦约定 s 是字符串，转换失败才回退到 0。若无效输入不能视为零，应改为提示用户。¦crash.10
`),
 java:split(String.raw`
字符串比较¦Objects.equals(a, b)¦java.util.Objects 可处理 null。比较两个字符串时看内容，两个 null 也相等。¦effectivejava.3
查找子串¦int pos = text.indexOf("Java");¦首次出现位置从 0 算，未找到时返回 -1。用于 substring 前先判断结果。¦corejava.v1ch3
取部分字符串¦String part = text.substring(1, 4);¦截取索引 1 至 3，按 UTF-16 代码单元计，需要先检查长度。¦javanotes.2
构造字符串¦String label = new StringBuilder()↵    .append("Week ").append(3).toString();¦append 可以串接不同类型。需要不可变字符串时调用 toString。¦corejava.v1ch4
解析整数¦int n = Integer.parseInt("101", 2);¦按二进制解释得到 5。格式不合法或超出 int 可表示范围时会抛出 NumberFormatException。¦javanotes.2
读取整行¦String line = scanner.nextLine();¦scanner 是 Scanner 实例。刚用 nextInt 读取数字后，当前行的换行符可能仍在。¦javanotes.11
数组排序¦Arrays.sort(a);¦对数组本身排序。需要保留旧顺序时可以先用 Arrays.copyOf 复制。¦javanotes.7
动态列表¦var names = new ArrayList<String>();↵names.add("Li");↵String first = names.get(0);¦使用 size() 查长度。索引范围是从 0 到 size() 减 1。¦corejava.v1ch9
键值计数¦Map<String, Integer> counts = new HashMap<>();↵counts.merge("bus", 1, Integer::sum);¦没有值时写入 1，已有值时相加。普通 HashMap 不保证迭代顺序。¦corejava.v1ch9.2
集合去重¦var unique = new LinkedHashSet<>(names);¦保留元素的首次出现顺序。对自定义键，要保证 equals 和 hashCode 的约定一致。¦effectivejava.3.4
先筛选后求和¦int n = scores.stream().filter(v -> v >= 60)↵    .mapToInt(Integer::intValue).sum();¦scores 为整数列表。先保留及格成绩，再转为 IntStream 累加。空流结果为 0。¦corejava.v2ch1.2
自定义排序¦names.sort(Comparator.comparingInt(String::length)↵    .thenComparing(Comparator.naturalOrder()));¦先按长度升序，再按字符串自然顺序比较。names 必须支持更改。¦corejava.v1ch6.2
只读参数¦static double first(List<? extends Number> xs) {↵    return xs.get(0).doubleValue();↵}¦假定列表非空。允许读取不同 Number 子类型的元素，不能向这种列表随意添加数值。¦corejava.v1ch8.2
日期计算¦LocalDate d = LocalDate.of(2024, 2, 28);↵LocalDate next = d.plusDays(1);¦java.time.LocalDate 不可变。闰年示例得到 2 月 29 日，原日期不变。¦corejava.v2ch6.2
文本文件¦String s = Files.readString(Path.of("a.txt"));¦默认按 UTF-8 解码。调用处处理或声明 IOException，较大文件可考虑 Files.lines 配合资源管理。¦corejava.v2ch2
自动关闭¦try (var r = Files.newBufferedReader(path)) {↵    System.out.println(r.readLine());↵}¦资源会在离开 try 时关闭，即使执行中出现异常。readLine 到文件末尾时返回 null。¦corejava.v1ch7
原子加一¦var count = new AtomicInteger(0);↵int after = count.incrementAndGet();¦来自 java.util.concurrent.atomic。返回加一后的值。多个变量之间的一致性需要另行协调。¦corejava.v1ch12.2
`),
 c:split(String.raw`
格式化输出¦printf("%zu\n", sizeof(double));¦stdio.h 中的 printf 用 %zu 输出 size_t。对象大小按 C 语言的字节计，由具体平台决定。¦primerplus.4
读取一行¦char buf[80];↵if (fgets(buf, sizeof buf, stdin)) {↵    puts(buf);↵}¦fgets 最多读取 79 个字符并补零，读到换行符时会保留它。puts 还会另加一次换行。¦primerplus.8
过滤换行¦s[strcspn(s, "\r\n")] = '\0';¦string.h 中的 strcspn 定位第一个回车或换行。要求 s 是可写、以零结尾的字符串。¦primerplus.11
字符串长度¦size_t n = strlen("abc");¦得到 3，不包括末尾的零字符。多字节编码下，字节数与显示字符数可能不同。¦beej.7
字符串内容比较¦if (strcmp(a, b) < 0) puts("a first");¦两个参数都要有终止零。返回值只保证负、零、正三种关系，不保证为 -1 或 1。¦pointers.9
格式化到缓冲区¦char s[32];↵int n = snprintf(s, sizeof s, "%d", value);¦n 为负表示编码错误。若非负且不小于缓冲区大小，结果被截断。这里假定 value 为 int。¦kr.7
数组元素个数¦int a[] = {4, 9, 2};↵size_t n = sizeof a / sizeof a[0];¦只有当前作用域里的 a 仍是完整数组时才这样计算，传入函数后通常只剩指针。¦pointers.8
地址和解引用¦int n = 5;↵int *p = &n;↵*p += 2;¦p 保存 n 的地址。最后一行通过指针改写 n，结果是 7。访问前要保证对象仍存在。¦pointers.6
申请与释放¦int *p = malloc(8 * sizeof *p);↵if (p != NULL) {↵    p[0] = 42;↵    free(p);↵}¦stdlib.h 中的 malloc 分配未初始化的存储。释放后不要再解引用。可变长度还需检查乘法溢出。¦pointers.11
归零分配¦int *a = calloc(5, sizeof *a);↵if (a) { printf("%d", a[0]); free(a); }¦申请 5 个 int 的空间，所有位初始化为零。仍需检查分配失败并在使用后释放。¦beej.12
内存移动¦memmove(buf + 1, buf, 3);¦把开头的 3 字节右移一位，要求 buf 至少有 4 个可写字节。string.h 中的 memmove 允许区域重叠。¦pointers.9
按位检测¦unsigned mask = 1u << 3;↵int set = (flags & mask) != 0;¦flags 为无符号整数时，检查从最低位起编号 3 的位。移位量要小于操作数提升后的位宽。¦primerplus.15
字符分类¦if (isdigit((unsigned char)c)) puts("digit");¦ctype.h 中的分类函数要求实参为 EOF 或可表示为 unsigned char 的值。先单独检查 EOF。¦beej.21
结构体成员¦struct Point { int x, y; };↵struct Point a = {1, 2};↵struct Point *p = &a;↵p->x = 3;¦结构体变量通过点访问成员，结构体指针使用 ->。最后 a.x 为 3。¦kr.6
文件读取¦FILE *fp = fopen("a.txt", "r");↵if (fp) {↵    int ch = fgetc(fp);↵    if (ch != EOF) putchar(ch);↵    fclose(fp);↵}¦fgetc 的返回值保存在 int 中，才能区分有效字节与 EOF。读取结束后可以用 ferror 判断是否出错。¦primerplus.13
字符串转长整数¦char *end;↵long n = strtol(s, &end, 10);¦用 end == s 判断是否未读到数字。转换前将 errno 置零，之后检查 ERANGE 和剩余字符。¦modern.8
`),
 cpp:split(String.raw`
流输入与输出¦int n{};↵if (std::cin >> n) std::cout << n << '\n';¦需要 <iostream>。只有输入成功时才输出。读取整行可用 std::getline。¦primer.8
动态数组¦std::vector<int> a{2, 5};↵a.push_back(8);↵auto v = a.at(2);¦需要 <vector>。at 会检查边界，越界时抛出异常。扩容可能使原有指针、引用和迭代器失效。¦learn.16
固定数组¦std::array<int, 3> a{4, 5, 6};↵auto n = a.size();¦需要 <array>。长度是类型的一部分，传参时可以按值复制，也可按引用传递。¦learn.17
范围遍历¦for (auto& x : a) ++x;¦按引用取得容器中的元素，直接修改原值。改成 auto x 时通常只修改副本。¦learn.16.2
查找子串¦auto pos = s.find("cat");↵if (pos != std::string::npos) std::cout << pos;¦需要 <string>。未找到时返回 npos，位置 0 表示从开头匹配成功。¦primer.3
升序排序¦std::sort(a.begin(), a.end());¦需要 <algorithm>。迭代器需支持随机访问。排序区间包含起点，不包含终点。¦primer.10
二分查找下界¦auto it = std::lower_bound(a.begin(), a.end(), x);¦对升序序列，返回首个不小于 x 的位置。读元素前先和 end() 比较，找精确值时还需判断相等。¦learn.18
按条件计数¦auto n = std::count_if(a.begin(), a.end(),↵    [](int x){ return x % 2 == 0; });¦需要 <algorithm>。传入的 Lambda 判断一个整数是否为偶数，不会重排容器。¦primer.10
累加¦auto sum = std::accumulate(a.begin(), a.end(), 0LL);¦需要 <numeric>。初始值 0LL 使累加器类型为 long long，避免用 int 累加较大的整数。¦primer.10
词频统计¦std::map<std::string, int> freq;↵++freq[word];¦需要 <map> 和 <string>。缺失的键会插入并把计数值初始化为 0，单纯查找可改用 find。¦primer.11
资源独占¦auto p = std::make_unique<int>(9);↵auto q = std::move(p);¦需要 <memory> 和 <utility>。转移后 q 持有对象，原来的 unique_ptr 为空。¦learn.22
只读引用¦void print(const std::string& s) {↵    std::cout << s;↵}¦避免复制整个字符串，不能通过该引用改写字符串。引用本身不接管对象。¦primer.6
默认析构¦struct Shape {↵    virtual ~Shape() = default;↵};¦若允许通过基类指针删除派生对象，基类通常需要公开的虚析构函数。¦effective.2.3
函数模板¦template<class T>↵T twice(T x) { return x + x; }¦模板实例化时要能完成加法，结果能返回为 T。传入字符串时会拼接两次。¦primer.16
捕获异常¦try { v.at(i); }↵catch (const std::out_of_range& e) {↵    std::cerr << e.what();↵}¦需要 <stdexcept> 和 <iostream>。按常量引用捕获可避免按值复制时丢失派生类信息。¦learn.27
`),

 math:split(String.raw`
三角恒等式¦\sin^2x+\cos^2x=1,\quad 1-\cos x=2\sin^2(x/2)¦第二个等式可以把两个接近的数相减改写成平方，用于极限与积分。¦tj8.1.6
和角与差角¦\sin(u\pm v)=\sin u\cos v\pm\cos u\sin v¦余弦的和角公式里则是 cos u cos v 减 sin u sin v。¦tj8.1.6
指数与对数的等价量¦e^x-1\sim x,\quad \ln(1+x)\sim x,\quad (1+x)^a-1\sim ax¦x 趋于 0，实常数 a 非零，替换前确认无首项相消。¦tj8.1.7
反三角函数求导¦(\arcsin x)'=\frac1{\sqrt{1-x^2}},\quad(\arctan x)'=\frac1{1+x^2}¦反正弦的求导式要求 |x| < 1，反正切适用于全体实数。¦tj8.2.2
对数与指数求导¦(\ln|u|)'=\frac{u'}{u},\qquad (a^u)'=a^u\ln a\,u'¦u 可导，第一式 u 非零，第二式 a 是正常数。¦tj8.2.2
参数曲线求导¦\frac{dy}{dx}=\frac{y'(t)}{x'(t)},\quad\frac{d^2 y}{dx^2}=\frac{1}{x'(t)}\frac{d}{dt}\frac{dy}{dx}¦按所求阶数要求参数函数相应可导，并要求分母非零。¦tj8.2.4
平面曲线的曲率¦\kappa=\frac{|y''|}{(1+(y')^2)^{3/2}}¦适用于二阶可导的函数图像。曲率非零时，曲率半径是它的倒数。¦tj8.3.7
幂函数积分与例外¦\int x^a\,dx=\frac{x^{a+1}}{a+1}+C,\quad\int\frac{dx}{x}=\ln|x|+C¦第一式取 x 正且 a ≠ −1。第二式在不跨越 0 的区间上成立。¦tj8.4.1
两类常见积分¦\int\frac{dx}{1+x^2}=\arctan x+C,\quad\int\frac{dx}{\sqrt{1-x^2}}=\arcsin x+C¦识别分母是二次式还是二次式开平方。第二式要求 |x| < 1。¦tj8.4.1
定积分的奇偶性¦\int_{-a}^a f(x)\,dx=\int_0^a[f(x)+f(-x)]\,dx¦a > 0，f 在整个区间上可积。奇函数积分为 0，偶函数积分是右半段的两倍。¦tj8.5.3
积分上限函数求导¦\frac{d}{dx}\int_{u(x)}^{v(x)}f(t)\,dt=f(v(x))v'(x)-f(u(x))u'(x)¦f 连续，上下限可导。下限项带负号。¦tj8.5.2
曲线弧长¦L=\int_a^b\sqrt{1+[f'(x)]^2}\,dx¦图像 y=f(x) 在闭区间上连续可微。¦tj8.6.2
一阶线性微分方程¦y'+Py=Q,\quad y=e^{-\int P\,dx}\left(\int Qe^{\int P\,dx}\,dx+C\right)¦P、Q 在考虑的区间连续，指数内统一选取同一个原函数。¦tj8.7.4
空间点到平面距离¦d=\frac{|Ax_0+By_0+Cz_0+D|}{\sqrt{A^2+B^2+C^2}}¦平面 Ax+By+Cz+D=0 的法向量非零。分子需取绝对值。¦tj8.8.3
二元函数全微分¦dz=f_x\,dx+f_y\,dy¦函数可微时成立，偏导仅存在不能保证可微。¦tj8.9.3
梯度与方向导数¦D_{\mathbf u}f=\nabla f\cdot\mathbf u¦f 可微，方向向量先单位化。梯度非零时沿梯度方向增长最快。¦tj8.9.7
二阶判别式¦D=f_{xx}f_{yy}-f_{xy}^2¦二阶偏导连续，且在内部驻点处判断。D<0 是鞍点，D>0 看首项偏导 fxx 正负定极小或极大，D=0 另判。¦tj8.9.8
球坐标体积元¦dV=\rho^2\sin\varphi\,d\rho\,d\varphi\,d\theta¦φ 为从正 z 轴量起的极角，θ 为方位角，ρ 为到原点的距离。¦tj8.10.3
第一类曲线积分¦\int_L f\,ds=\int_a^b f(\mathbf r(t))\|\mathbf r'(t)\|\,dt¦按分段光滑参数曲线积分，函数连续，使用速度大小，与定向无关。¦tj8.11.1
高斯公式¦\iint_{\partial V}\mathbf F\cdot\mathbf n\,dS=\iiint_V \nabla\cdot\mathbf F\,dV¦有界区域边界分片光滑且封闭，法向朝外，向量场在区域及边界的邻域连续可微。¦tj8.11.6
几何级数¦\sum_{n=0}^{\infty}ar^n=\frac{a}{1-r},\qquad |r|<1¦先确定首项和公比。首项非零且公比绝对值大于等于 1 时发散。¦tj8.12.1
傅里叶系数¦a_n=\frac1\pi\int_{-\pi}^\pi f(x)\cos(nx)\,dx,\quad b_n=\frac1\pi\int_{-\pi}^\pi f(x)\sin(nx)\,dx¦周期 2π 的可积函数。常数项为 a₀/2，正弦项从 n=1 开始。¦tj8.12.7
夹逼准则¦g(x)\le f(x)\le h(x)\Rightarrow \lim f(x)=L¦去心邻域内夹住目标函数，并证明两边在同一趋近方式下都趋于 L。数列也可以这样处理。¦tj8.1.6
两个重要极限¦\lim_{x\to0}\frac{\sin x}{x}=1,\quad\lim_{x\to0}(1+x)^{1/x}=e¦三角函数必须用弧度。换元后要检查新变量也趋于零。¦tj8.1.6
等价无穷小¦\sin x\sim x,\quad 1-\cos x\sim x^2/2¦当 x 趋于 0，等价量之比趋于 1。可替换乘除因子，遇到加减先检查首项会不会抵消。¦tj8.1.7
连续函数零点定理¦f(a)f(b)<0\Rightarrow \exists\,c\in(a,b),\ f(c)=0¦函数在闭区间 [a,b] 连续且 a < b。两端异号能保证存在零点，唯一性需另证。¦tj8.1.10
导数定义¦f'(a)=\lim_{h\to0}\frac{f(a+h)-f(a)}{h}¦内点处，左右差商须趋于同一个有限值。可导推出连续，反过来不一定成立。¦tj8.2.1
乘积与商的导数¦(uv)'=u'v+uv',\quad\left(\frac uv\right)'=\frac{u'v-uv'}{v^2}¦两个函数都可导，求商时还要求分母非零。注意分子中两个乘积的先后次序。¦tj8.2.2
复合函数链式法则¦[f(g(x))]'=f'(g(x))g'(x)¦内层函数在 x 可导，外层函数在 g(x) 可导。逐层求导时保留每层的自变量。¦tj8.2.2
基本函数求导¦\begin{aligned}(x^\alpha)'&=\alpha x^{\alpha-1},& (e^x)'&=e^x\\(\ln x)'&=1/x,&(\sin x)'&=\cos x\end{aligned}¦对一般实指数和自然对数，这里取 x > 0。指数函数与正弦函数则适用于所有实数。¦princeton.9
隐函数求导¦F(x,y)=0\quad\Rightarrow\quad y'=-F_x/F_y¦在曲线上的点附近，一阶偏导连续且该点 Fᵧ 非零。对 x 求导时记得 y 也是 x 的函数。¦tj8.2.4
拉格朗日中值定理¦f'(\xi)=\frac{f(b)-f(a)}{b-a},\quad a<\xi<b¦函数在 [a,b] 连续、在 (a,b) 可导，a < b。存在一点的切线与两端点的割线平行。¦tj8.3.1
洛必达法则¦\lim\frac{f(x)}{g(x)}=\lim\frac{f'(x)}{g'(x)}¦仅在 0/0、∞/∞ 等适用情形下使用。去心邻域内两函数可导，g 和 g′ 不为零，右侧极限存在或为无穷大。重复使用要重新判断。¦tj8.3.2
泰勒展开¦e^x=1+x+\frac{x^2}{2}+\frac{x^3}{6}+o(x^3)¦当 x 趋于 0。若低阶项相消，继续展开到首个不相消的阶次。¦tj8.3.3
换元积分¦\int f(g(x))g'(x)\,dx=F(g(x))+C¦在所求区间内 F′ = f，g 可导，且取值落在 F 的定义域内。求导逆向核对。¦tj8.4.2
分部积分¦\int u\,dv=uv-\int v\,du¦对连续可微的函数使用乘积求导法则的逆运算。优先让求导后更简单的因子作 u。¦tj8.4.3
牛顿–莱布尼茨公式¦\int_a^b f(x)\,dx=F(b)-F(a)¦f 在 [a,b] 连续且 F 是其原函数。结果是带符号的面积，求几何面积要分段处理符号。¦tj8.5.2
反常积分判别¦\int_1^\infty x^{-p}\,dx\text{ converges}\iff p>1¦正无穷端和零点处条件不同。若积分从 0 到 1，同一被积函数在 p < 1 时才收敛。¦tj8.5.5
绕横轴旋转体积¦V=\pi\int_a^b [f(x)]^2\,dx¦连续非负曲线 y = f(x) 与横轴、两端竖线围成的区域绕横轴旋转。空心圆环须扣去内盘。¦tj8.6.2
可分离微分方程¦y'=p(x)q(y)\Rightarrow\int\frac{dy}{q(y)}=\int p(x)\,dx+C¦取连续的 p、q，并在 q(y) 非零的区间分离变量。另检查 q(y) = 0 给出的常数解。¦tj8.7.2
向量点积¦\mathbf a\cdot\mathbf b=|\mathbf a||\mathbf b|\cos\theta¦两个非零向量的夹角取 0 至 π。点积为零说明它们垂直，勿与得到向量的叉积混淆。¦tj8.8.2
多元链式法则¦\frac{dz}{dt}=f_x x'(t)+f_y y'(t)¦z = f(x(t),y(t))，f 在对应点可微，x、y 关于 t 可导。每条依赖路径都贡献一项。¦tj8.9.4
极坐标换元¦x=r\cos\theta,\ y=r\sin\theta,\ dA=r\,dr\,d\theta¦取 r ≥ 0。确定半径、角度范围时，区域内部除零面积集合外应恰好覆盖一次。¦tj8.10.2
格林公式¦\oint_{\partial D}P\,dx+Q\,dy=\iint_D(Q_x-P_y)\,dA¦分片光滑边界沿正向行进，区域在左侧。P、Q 在闭区域的邻域有连续一阶偏导。¦tj8.11.3
级数比值判别法¦\rho=\lim_{n\to\infty}\left|\frac{a_{n+1}}{a_n}\right|¦各项最终非零，极限存在。ρ < 1 时绝对收敛，ρ > 1 时发散，ρ = 1 时改用其他方法。¦tj8.12.2
幂级数收敛半径¦\sum_{n=0}^\infty a_n(x-x_0)^n,\quad R=\lim\left|\frac{a_n}{a_{n+1}}\right|¦系数最终非零且比值极限存在时可用。中心距离小于 R 则绝对收敛，大于 R 则发散，端点需分别检查。¦tj8.12.3
`),
 english:split(String.raw`
主谓一致¦The number of applicants has risen.¦主语中心词是单数 number。若改为 A number of applicants，表达“许多申请者”，谓语用复数。¦cet4.2.1
现在完成时¦We have used this lab since May.¦since 接起点，for 接持续时长。动作延续至今时用 have / has 加过去分词。¦cet4.2.2
分词作状语¦Working in pairs, students can spot errors faster.¦句首 working 的逻辑主语就是 students。改写时检查到底是谁在合作。¦cet4.2.3
非限制性定语从句¦The library, which opened in May, is already popular.¦which 后补充图书馆的信息。去掉两个逗号之间的从句，主干仍然完整。¦cet6.2.1
被动语态¦The survey was conducted in April.¦强调调查和时间，施动者可以省去。be 的时态和单复数由语境与主语决定。¦cet4.6.1
表达目的¦We revised the guide so that new users could follow it.¦so that 后跟完整从句，可以引入与主句不同的主语。两者主语一致时也可考虑用 to 加动词原形。¦cet4.6.2
介词与动名词¦I look forward to meeting the team.¦此处 to 是介词，后面可以接名词或动名词。记住整个搭配 look forward to doing。¦cet4.1.3
部分倒装¦Only then did we notice the delay.¦Only 加状语放在句首，把助动词移至主语前。用了 did，后面的动词恢复原形。¦cet6.2.2
虚拟条件句¦If I had left earlier, I would have caught the bus.¦表达与过去事实相反的假设。条件从句用 had 加过去分词，主句用 would have 加过去分词。¦cet6.2.3
提出建议¦One practical step is to extend library hours during exams.¦直接写明行动和场景。下句可说明由谁执行，或解释它解决什么问题。¦cet4.5.1
举例说明¦For instance, a shared calendar can prevent double bookings.¦举例后点出它如何支持前一句。例子可以具体，但不要虚构调查数字。¦cet4.5.2
段落主题句¦Short breaks can help students maintain focus.¦先提出可以解释的观点，再用机制或实例展开。一段只论证一个重点。¦cet6.5.1
让步与转折¦Although the service is free, access remains limited.¦although 引导从句，后面直接接主句。避免在同一句中再加 but 引出主句。¦cet6.5.2
谨慎表达结论¦The results suggest that sleep may affect attention.¦suggest 表示证据支持某种推断。只有相关性时，避免用 prove 或 cause 直接断定因果。¦cet6.1.1
名词化与改写¦The expansion of the network reduced waiting times.¦可改写为 Expanding the network reduced waiting times. 比较两版主语，选择更容易读懂的版本。¦cet6.1.2
同位语补充背景¦Suzhou, a city in eastern China, is known for its gardens.¦把城市位置放进同位语，两侧用逗号隔开，主句专注于介绍特色。¦cet6.6.1
比例与百分点¦The share rose from 20% to 25%, up five percentage points.¦比例上升 5 个百分点，相对原值增长 25%。rise to 引出终值，rise by 引出增量。¦cet6.6.2
指代与衔接¦The lab extended its opening hours. This change helped commuters.¦用 this 加概括性名词，明确上一句话的哪项变化影响了通勤者。¦cet6.6.3
`)
};

function show(arg,more=[]){
 if(arg==='paths')return paths(S(more[0]));
 const section=S(arg),id=section?.id||'compare',rows=section?items[id]:comp;
 const labels=['主题','Python','Java','C','C++'],tabs=[['compare','语法对照'],...subjects.map(s=>[s.id,s.title])];
 const hint=({math:'按定理或条件检索。公式可复制为 LaTeX。',english:'从句法、写作到翻译，点按例句下方的教材标题可返回对应课节。',compare:'按相同任务比较四种语言，代码省略了头文件、导入和上下文。'})[id]||'常用语法和标准库示例。点按卡片下方的教材标题，回到对应课节。';
 const titles=({math:'公式与定理',english:'语法与写作',compare:'四种语言语法对照'})[id]||section.title+' 常用写法';
 function card([name,src,note,ref],i){
 const l=lesson(ref),content=id==='math'?math(src,true):id==='english'?`<p lang="en">${esc(src)}</p>`:`<pre><code>${esc(src)}</code></pre>`;
 return `<article class="zg-item panel" data-zg-row="${i}"><div class="zg-heading"><h3>${esc(name)}</h3><button type="button" title="${id==='math'?'复制 LaTeX':'复制示例'}" aria-label="复制${esc(name)}" data-zg-copy="${i}">${icon('copy',16)}</button></div>
 <div class="zg-sample">${content}</div><p>${esc(note)}</p>${l?`<a href="${href(l)}">${icon('book-open',15)}<span>${esc(short[l.b.id])} · ${titleCh(l.ch)}</span></a>`:''}</article>`
 }
 const body=section?`<div class="zg-grid" ${subjectStyle(section)}>${rows.map(card).join('')}</div>`:`<div class="zg-matrix panel"><table aria-label="四种编程语言语法对照"><thead><tr>${labels.map(n=>`<th scope="col">${n}</th>`).join('')}</tr></thead>
 <tbody>${rows.map(([name,...values],i)=>`<tr data-zg-row="${i}"><th scope="row">${name}</th>${values.map((v,j)=>`<td data-label="${labels[j+1]}"><code>${esc(v)}</code></td>`).join('')}</tr>`).join('')}</tbody></table>
 <p>示例使用 Python 3、Java、C99 及以上和 C++17 语法。Python 全大写名称是常量约定。C 数组长度写法只适用于完整数组。字符串示例中，Java 引用非空，C 字符串以空字符结尾，C++ 采用 std::string。各语言的长度单位可能不同。</p></div>`;
 screen(`<div class="zg-page">${crumbs('知识速查')}
 <div class="zg-heading"><h1>知识速查</h1><a class="btn" href="#/guide/paths">${icon('route')}学习路线</a></div>
 <div class="zg-nav">${tabs.map(([key,text])=>`<a href="#/guide${key==='compare'?'':'/'+key}" ${id===key?'aria-current="page"':''}>${text}</a>`).join('')}</div>
 <div class="zg-heading"><h2>${titles}</h2>${id==='math'?'<a class="zg-link" href="#/lab">高数实验室</a>':id==='english'?'<a class="zg-link" href="#/words">背词中心</a>':''}</div>
 <p class="zg-lead">${hint}</p>${id==='math'?ZPractice.links():id==='compare'||ZWorkshop.has(id)?ZWorkshop.entry(id):''}
 <label class="zg-search">${icon('search')}<input type="search" aria-label="搜索当前分类" placeholder="${id==='math'?'搜索公式或适用条件，如极限':id==='english'?'搜索语法或英文表达，如 suggest':'搜索本页知识点或代码'}"><span aria-live="polite">${rows.length} 条</span></label>
 <p class="zg-nothing panel" hidden>本分类没有匹配项，试试其他关键词或切换上方分类。</p>${body}</div>`,'知识速查 · '+titles);
 const input=$('.zg-search input'),results=$$('[data-zg-row]'),normalizeTerm=s=>s.normalize('NFKC').toLowerCase();
 const index=rows.map(row=>normalizeTerm((section?row.slice(0,3):row).join(' ')));
 input.oninput=()=>{
  const words=normalizeTerm(input.value).trim().split(/\s+/);let n=0;
  results.forEach((el,i)=>{el.hidden=!words.every(w=>index[i].includes(w));if(!el.hidden)n++});
  $('.zg-search span').textContent=n+' 条';$('.zg-nothing').hidden=n!==0;
 };
 for(const btn of $$('[data-zg-copy]'))btn.onclick=async()=>{try{await navigator.clipboard.writeText(rows[Number(btn.dataset.zgCopy)][1]);toast(id==='math'?'已复制 LaTeX 公式':'示例已复制')}catch{toast('当前环境无法自动复制，请手动选择内容。')}};
}
return {show,related,routeCard};
})();
