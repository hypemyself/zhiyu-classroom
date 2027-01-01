'use strict';
window.ZWorkshop=(()=>{
 // Each frame is authored, independent of the learner's environment.
 const labels={python:'Python',java:'Java',c:'C 语言',cpp:'C++'},keys=Object.keys(labels),has=id=>keys.includes(id);
 const lessonsByLanguage=Object.fromEntries(keys.map(id=>[id,[]]));
 function add(id,name,match,goal,source,steps,pitfall,question,choices,key,reason){
 const code=source.split('|'),frames=steps.map(s=>{let [line,text,...lanes]=s.split('；');return {line:+line,text,lanes:lanes.map(v=>v.split('~'))}});
 lessonsByLanguage[id].push({name,match,goal,code,frames,pitfall,question,choices:choices.split('|'),key,reason})
 }
 add('python','列表与浅拷贝',/列表|切片|复制|序列|可变|拷贝|别名/,'用对象标签跟踪两个变量，区分共享同一张表与只共享其中的元素。',
 'a = [[1], [2]]|b = a.copy()|b[0].append(3)|b[1] = [4]|print(a)',
 ['1；外层列表 A 有两个槽位，各自指向一个小列表。；a → A~P~Q；P~1；Q~2',
 '2；复制只创建新的外层列表 B，内层对象仍是 P 与 Q。；a → A~P~Q；b → B~P~Q；P~1；Q~2',
 '3；通过 b[0] 找到 P，原地追加，a[0] 也会看到变化。；a → A~P~Q；b → B~P~Q；P~1~3；Q~2',
 '4；给槽位赋值只更换 B 的连线，A 仍保留 Q。；a → A~P~Q；b → B~P~R；P~1~3；Q~2；R~4',
 '5；从 A 走到 P 和 Q，读出两份最新内容。；a → A~P~Q；b → B~P~R；输出~[[1, 3], [2]]'],
 '浅拷贝只复制最外层。要修改嵌套结构之前，先找出目标对象是否由多处共享。','若第二行改成 b = a，第四行执行后 a[1] 是什么？','[2]|[4]|[1, 3]',1,'此时 a 和 b 指向同一张外层表，更换槽位后两边都指向 [4]。');
 add('python','字典计数',/字典|映射|哈希|集合|统计|文本|字符串/,'从空字典开始，区分查不到键时的默认值和真正写入的键值对。',
 'counts = {}|for k in "aba":|    n = counts.get(k, 0)|    counts[k] = n + 1|print(counts)',
 ['1；先建一张空表。；counts~空',
 '3；首字符为 a，get 未找到键，返回默认值 0。此时字典仍为空。；k~a；n~0；counts~空',
 '4；给键 a 写入 1，字典开始拥有一个键。；k~a；counts~a: 1',
 '4；第二轮读到 b，查询结果也是 0，再写入 1。；k~b；n~0；counts~a: 1~b: 1',
 '3；第三轮又读到 a，查表得到的是上轮以前保留的 1。；k~a；n~1；counts~a: 1~b: 1',
 '5；更新同一个键 a，结果保留两个不同的键。；counts~a: 2~b: 1；输出~{\'a\': 2, \'b\': 1}'],
 '直接用 counts[k] 读取尚不存在的键会抛出 KeyError。get 可以返回指定默认值，但不会自动写入。','在输出后调用 counts.get("z", 8)，字典现在有几个键？','2 个|3 个|8 个',0,'get 返回 8，既没有执行赋值，也没有增加键。');
 add('python','递归与回栈',/递归|调用|函数|栈|分治|算法/,'把调用和返回分开看。每层调用有独立的参数，返回时才完成等待中的加法。',
 'def total(n):|    if n == 0:|        return 0|    return n + total(n-1)|print(total(3))',
 ['5；调用 total(3)，先等它返回才能输出。图中最右端是当前调用。；调用栈~3',
 '4；total(3) 暂停，要先求 total(2)。；调用栈~3~2；等待~3 + ?',
 '4；逐层减一，直到进入 total(0)。；调用栈~3~2~1~0；等待~3 + ?~2 + ?~1 + ?',
 '3；基例直接返回 0，最内层调用结束。；调用栈~3~2~1；返回~0',
 '4；total(1) 得到 1 + 0，结果交给 total(2)。；调用栈~3~2；返回~1',
 '4；total(2) 得到 2 + 1，结果交给 total(3)。；调用栈~3；返回~3',
 '5；最后计算 3 + 3，所有 total 调用均已返回。；调用栈~空；输出~6'],
 '这个基例只适用于非负整数。负整数不断减一，永远不会到达 0。','改为 total(4)，同时存在的 total 调用最多有几层？','4 层|6 层|5 层',2,'依次是 4、3、2、1、0，基例也要占一层。');
 add('python','生成器暂停点',/生成器|迭代|遍历|循环|惰性|推导式/,'理解生成器保存执行位置的方式，判断下一次请求将从哪里继续。',
 'def seq():|    for x in [2, 3, 4]:|        yield x * x|g = seq()|a = next(g)|b = list(g)|print(a, b)',
 ['4；调用生成器函数只返回一个可迭代的生成器对象。；g~尚未启动',
 '3；首次 next 进入函数体，取 x = 2，交出 4 后暂停。；x~2；g~暂停；交出~4',
 '5；调用者把 4 赋给 a，循环还没处理下一个数。；a~4；g~暂停',
 '6；list 请求余下的值，先读到 9 再读到 16，之后迭代结束。；a~4；b~9~16；g~耗尽',
 '7；第一次得到的 4 已被取走，所以 b 只含后两项。；输出~4 [9, 16]'],
 '生成器对象只能沿当前位置继续。要重新遍历需新建对象，或一开始就把结果保存下来。','最后再求 list(g)，结果是什么？','[4, 9, 16]|[]|[9, 16]',1,'g 已耗尽，再次收集时没有剩余元素。');
 add('java','引用与参数副本',/传参|引用|赋值|对象|数组|方法/,'用数组区分形参重新指向与修改同一个对象。栈帧与对象是理解语义的示意。',
 'static void edit(int[] p) {|    p[0] = 8;|    p = new int[]{5};|}|// 调用处|int[] a = {2};|edit(a);|System.out.println(a[0]);',
 ['6；调用方的局部变量 a 保存对象 A 的引用。；调用方~a → A；对象 A~2',
 '7；调用 edit，形参 p 获得该引用值的一份副本。；调用方~a → A；edit~p → A；对象 A~2',
 '2；p 和 a 指向同一数组，第一项的值被修改。；调用方~a → A；edit~p → A；对象 A~8',
 '3；在方法内只给 p 重新赋值，调用方的 a 不变。；调用方~a → A；edit~p → B；对象 A~8；对象 B~5',
 '8；edit 返回，调用方仍从 A 中读取元素。；调用方~a → A；对象 A~8；输出~8'],
 'Java 传递引用值的副本。让形参改指新对象，不会替换调用方的变量。','如果交换方法内两条赋值语句的顺序，最后输出什么？','8|5|2',2,'先改指 B 后再写入，修改的是 B，A 的内容仍为 2。');
 add('java','调用帧与共享对象',/栈|堆|内存|构造|静态|变量|实例/,'跟踪方法帧中的局部计数与对象中的共享字段。',
 'class Box { int n; }|static int bump(Box b, int x) {|    b.n += x;|    return x + 1;|}|// Box 为独立类，调用处|Box a = new Box();|int k = 2;|int m = bump(a, k);|System.out.println(a.n + m);',
 ['7；创建 Box 对象，它的整型实例字段具有默认值 0。；调用方~a → A；A.n~0',
 '8；k 是局部变量，显式赋值为 2。；调用方~a → A~k = 2；A.n~0',
 '9；建立方法帧，复制 a 的引用值和 k 的整数值。；调用方~a → A~k = 2；bump~b → A~x = 2；A.n~0',
 '3；从 b 找到 A，写入字段 0 + 2。；bump~b → A~x = 2；A.n~2',
 '4；返回 x + 1，调用者将 3 存入 m。；调用方~k = 2~m = 3；A.n~2',
 '10；用共享对象中的 2 加局部变量中的 3。；输出~5'],
 '实例字段有默认初始化，局部变量读取前必须明确赋值。不同方法中的同名变量互不覆盖。','接着执行 bump(a, k)，新的 a.n 是多少？','4|3|2',0,'k 仍为 2，字段从上次保留的 2 累加到 4。');
 add('java','多态与方法选择',/多态|继承|重写|重载|抽象|接口|类型/,'分别观察字段访问与被重写实例方法的选择依据。',
 'class A {|    int x = 1;|    int read() { return x; }|}|class B extends A {|    int x = 2;|    @Override int read() { return x; }|}|// 调用处|A item = new B();|int n = item.x;|int m = item.read();',
 ['10；变量声明类型是 A，实际对象为 B，其中保留两个同名字段。；item~声明 A~实际 B；对象~A.x = 1~B.x = 2',
 '11；字段访问由表达式的声明类型确定，因此读到 A.x。；字段~A.x → 1；n~1',
 '12；read 是可重写的实例方法，调用根据实际对象选择实现。；接收者~B；目标~B.read()',
 '7；B 的方法体中 x 指向 B 声明的字段，所以 m 为 2。；n~1；m~2'],
 '同名字段形成隐藏。静态方法也不按被重写的实例方法规则分派。','若删去 B 中的 read 方法，m 等于多少？','2|1|编译错误',1,'此时继承 A.read，其方法体内 x 绑定 A.x。');
 add('java','字符串与相等性',/字符串|相等|equals|哈希|集合|常量/,'用同内容的独立对象检验引用比较与内容比较。',
 'String a = new String("hi");|String b = new String("hi");|boolean p = a == b;|boolean q = a.equals(b);|b = b.concat("!");',
 ['1；显式创建 String 对象 A，保存 hi。；a → A~hi',
 '2；第二次 new 产生另一个对象 B。；a → A~hi；b → B~hi',
 '3；比较两个引用是否指向同一个对象。；引用~A ≠ B；p~false',
 '4；String.equals 比较字符序列，此时相同。；内容~hi = hi；q~true',
 '5；拼接后将返回的新字符串引用保存到 b，原比较结果不会自动重算。；a → A~hi；b → C~hi!；比较记录~p = false~q = true'],
 '比较字符串内容应使用 equals，并考虑接收者是否可能为 null。','最后再调用 a.equals(b) 得到什么？','true|抛出异常|false',2,'a 的内容为 hi，b 当前的内容为 hi!，二者不同。');
 add('c','指针与解引用',/指针|解引用|地址|间接|对象/,'从一个地址推断写入位置，区分对指针赋值和向目标写值。',
 'int a = 10, b = 6;|int *p = &a;|*p = 20;|p = &b;|*p += a;',
 ['1；先创建两个独立整数。地址为便于读图的示意值。；a · 0x1000~10；b · 0x1004~6',
 '2；取地址使 p 保存 a 的位置。；p~0x1000 → a；a · 0x1000~10；b · 0x1004~6',
 '3；经由 p 访问目标整数，把 20 写入 a。；p~0x1000 → a；a · 0x1000~20；b · 0x1004~6',
 '4；切换指针目标，两个整数的值保持不变。；p~0x1004 → b；a · 0x1000~20；b · 0x1004~6',
 '5；读取 b 原值 6，加上 a 的 20，再写回 b。；p~0x1004 → b；a · 0x1000~20；b · 0x1004~26'],
 '声明时的星号用于声明指针，表达式中的星号用于间接访问。地址仅为示意，独立对象的排列并无保证。','若省略第四行，最后 a 的值是多少？','20|40|26',1,'p 仍指向 a，最后一步等价于 a += a。');
 add('c','数组与偏移',/数组|下标|偏移|字符串|遍历|循环/,'把指针位置映射到数组下标，观察偏移单位与元素大小的关系。',
 'int a[] = {4, 7, 9, 2};|int *p = a + 1;|int v = p[1];|++p;|p[-1] = v + 1;',
 ['1；数组有四个连续元素。下方格子按下标 0 至 3 排列。；a~4~7~9~2',
 '2；a 在这里转换为首元素指针，向后偏移一个元素得到下标 1。；a~4~7~9~2；p~→ a[1]',
 '3；p[1] 等于 *(p+1)，从当前位置再往后一个元素。；a~4~7~9~2；v~9',
 '4；前置自增移动指针，数组内容保持不变。；a~4~7~9~2；p~→ a[2]',
 '5；从下标 2 往前一格，写入 9 + 1。；a~4~10~9~2；p~→ a[2]'],
 '指针偏移按所指类型计数。负下标能否使用取决于结果是否仍在同一数组的有效元素内。','在最后一步之后，哪个表达式能合法读出 2？','p[1]|p[2]|p[3]',0,'p 指向 a[2]，向后一个元素为 a[3]。p+2 已是尾后位置，不能解引用。');
 add('c','动态内存的生存期',/分配|释放|malloc|free|动态|存储期|内存|资源/,'区分指针变量与分配得到的内存块。片段位于返回 int 的函数中，已包含 stdlib.h。',
 'int *p = malloc(2 * sizeof *p);|if (!p) return 1;|p[0] = 12;|p[1] = p[0] + 1;|free(p);|p = NULL;',
 ['1；本次演示分配成功，得到一块能保存两个 int 的区域，内容尚未初始化。；p~→ 块 A；块 A~未初始化~未初始化',
 '2；若分配失败，这里会提前返回，避免后续通过空指针写入。；p~非空；块 A~未初始化~未初始化',
 '3；先写入第一个元素。；块 A~12~未初始化',
 '4；只读取已经写入的 p[0]，初始化第二个元素。；块 A~12~13',
 '5；释放整个内存块，该区域的生存期结束。；块 A~已释放；p~不可再读取旧值',
 '6；给当前变量写入空指针值，明确后续状态。；p~NULL'],
 'free 结束内存块生存期。把一个指针置空不负责清除其他别名，也不能恢复旧数据。','调用 free 前，若只把唯一指针 p 设为 NULL，会发生什么？','原区域自动释放|两个元素清零|丢失唯一访问路径',2,'没有保存其他路径时无法再释放该块，造成内存泄漏。');
 add('c','交换与参数传递',/函数|参数|传递|交换|递归|调用/,'比较函数取得的两个指针副本与调用者持有的整数。',
 'void swap(int *x, int *y) {|    int t = *x;|    *x = *y;|    *y = t;|}|// 调用处|int a = 3, b = 8;|swap(&a, &b);',
 ['7；两个整数先存放在调用方。；调用方~a = 3~b = 8',
 '8；传入两份地址，形参 x 与 y 接收地址的副本。；形参~x → a~y → b；调用方~a = 3~b = 8',
 '2；将 a 原值复制到局部变量 t。；t~3；调用方~a = 3~b = 8',
 '3；将 b 的值复制到 a。此时原来的 3 仍保存在 t。；t~3；调用方~a = 8~b = 8',
 '4；把 t 写到 y 指向的位置，交换完成。；t~3；调用方~a = 8~b = 3'],
 'C 的形参接受值的副本。想改变调用者的整数，需要通过有效指针写回目标。','若删掉临时变量并把第四行改成 *y = *x，结果如何？','a = 8，b = 3|a = 8，b = 8|a = 3，b = 3',1,'原来的 3 在第一次覆盖时已经丢失，第二次读取 *x 只能拿到 8。');
 add('cpp','引用与副本',/引用|别名|赋值|形参|指针|参数/,'先分辨别名和对象，再判断赋值操作涉及的目标。',
 'int a = 3, b = 9;|int& r = a;|int copy = r;|r = b;|++r;',
 ['1；定义两个独立整数。；a~3；b~9',
 '2；引用 r 在初始化时绑定到 a。；a · 别名 r~3；b~9',
 '3；用 r 的当前值初始化另一个整数，保留独立副本。；a · 别名 r~3；copy~3；b~9',
 '4；赋值改变 a 的值，r 仍是 a 的另一个名字。；a · 别名 r~9；copy~3；b~9',
 '5；通过 r 自增，发生变化的仍是 a。；a · 别名 r~10；copy~3；b~9'],
 '引用初始化后无法重新绑定。引用赋值写入已绑定对象，赋值后两个值相同不代表同一对象。','若第三行改为 int& copy = r，最后 copy 的值是？','3|9|10',2,'copy 也成为 a 的别名，通过 r 修改 a，观察 copy 时会读到最新的 10。');
 add('cpp','容器与迭代器',/容器|迭代|vector|数组|序列|算法|STL/,'用元素位置与旧迭代器比较插入前后的访问路径，片段已包含 vector 头文件。',
 'std::vector<int> v{6, 8};|v.reserve(4);|auto it = v.begin() + 1;|v.insert(v.begin(), 5);|auto next = v.begin() + 2;|int y = *next;',
 ['1；创建两个元素，暂不对实际容量做假设。；v~6~8；size~2',
 '2；reserve 保证容量至少为 4，不增加有效元素。；v~6~8；capacity~≥ 4',
 '3；此时迭代器指向第二个元素 8。；v~6~8；it~位置 1 → 8',
 '4；在首部插入。容量足够，无须重新分配，但插入点及之后的所有迭代器都失效。；v~5~6~8；it~失效',
 '5；从新起点重新获取指向下标 2 的迭代器。；v~5~6~8；next~位置 2 → 8',
 '6；通过新的有效迭代器读取结果。；v~5~6~8；y~8'],
 '没有重新分配也不保证原迭代器有效。应按具体操作和插入位置判断。','若第四行改成 v.push_back(5)，原先的 it 是否仍有效？','有效|失效|无法判断',0,'容量至少为 4，增加到 3 个元素无需重新分配。原 it 在插入点之前，所以仍然有效。');
 add('cpp','作用域与析构',/析构|构造|生命|资源|RAII|所有权|智能指针|异常|作用域/,'假设 Guard 构造时登记资源，析构时释放。跟踪正常离开嵌套作用域时的先后次序。',
 'void job() {|    Guard a;|    {|        Guard b;|        Guard c;|    }|}',
 ['2；进入函数，a 构造完毕。右侧为后构造的对象。；存活对象~a',
 '4；进入内部作用域，构造 b。；存活对象~a~b',
 '5；同一作用域又构造 c。；存活对象~a~b~c',
 '6；离开内层，先析构最后完成构造的 c。；存活对象~a~b；已析构~c',
 '6；继续析构 b，外层对象 a 仍存活。；存活对象~a；已析构~c~b',
 '7；离开函数才轮到 a。；存活对象~无；已析构~c~b~a'],
 '这里跟踪具有自动存储期的局部对象。通过裸指针动态分配的对象不会因为局部指针离开作用域而自动释放。','若在构造 c 后立即 return，析构顺序是什么？','a、b、c|c、b、a|只有 a',1,'正常 return 同样要退出内外两层作用域，按构造完成的逆序清理对象。');
 add('cpp','虚函数与对象切片',/虚函数|多态|继承|重写|派生|基类|切片/,'同一个派生对象分别用基类引用和基类值接收，比较虚函数的选择。',
 'struct A {|    virtual int id() { return 1; }|};|struct B : A {|    int id() override { return 2; }|};|// 调用处|B obj;|A& ref = obj;|A copy = obj;|int x = ref.id();|int y = copy.id();',
 ['8；构造一个完整的 B 对象，其中含有 A 基类子对象。；obj~A 部分~B 扩展',
 '9；通过 A 类型的引用观察原对象，动态类型仍为 B。；ref → obj~实际 B',
 '10；按值创建新的 A 对象。派生部分未参与复制，发生切片。；ref → obj~实际 B；copy~独立 A',
 '11；虚调用经引用分派到 B 覆盖的 id。；调用~B::id；x~2',
 '12；copy 自身就是 A 对象，因此调用 A 的实现。；调用~A::id；结果~x = 2~y = 1'],
 '保留动态类型时宜用基类引用或指针。按值存入基类对象会让派生部分丢失。','将第十行改成 A& copy = obj，最后 y 为多少？','1|无法编译|2',2,'此时两个引用都观察同一个 B 对象，虚调用都选择 B::id。');
 add('python','循环与跳过',/分支|条件|continue|range|循环/,'按实际迭代顺序跟踪累加器，找出没有执行加法的那一轮。',
 's = 0|for n in range(1, 4):|    if n == 2:|        continue|    s += n|print(s)',
 ['1；先初始化累加器。；s~0',
 '2；range 的右端点不取，依次产生 1、2、3。；s~0；n~1',
 '3；1 不等于 2，条件不成立，跳过分支体。；s~0；条件~False',
 '5；把 1 加进累加器。；s~1；n~1',
 '2；取下一个数，本轮的 n 为 2。；s~1；n~2',
 '3；判断成立，进入分支。；s~1；条件~True',
 '4；continue 直接转到下一轮，不执行本轮的加法。；s~1；跳过~2',
 '2；最后一个数为 3。；s~1；n~3',
 '3；条件为假，本轮继续累加。；s~1；条件~False',
 '5；在原值上加 3。；s~4；n~3',
 '6；迭代结束，打印累计值。；输出~4'],
 'continue 跳过当前一轮的剩余语句，break 会结束整个循环。','把 continue 换成 break，最终打印什么？','1|4|6',0,'第二轮执行 break 后直接离开循环，第三轮不会开始，留下第一轮的和 1。');
 add('python','默认参数与共享状态',/默认参数|默认值|可变参数/,'对照两次调用，观察默认列表的创建时机。',
 'def collect(x, bag=[]):|    bag.append(x)|    return bag|a = collect(2)|b = collect(5)|print(a, b)',
 ['1；执行定义语句时创建空列表 L，并保存为默认参数。；默认列表 L~空',
 '4；第一次没有传 bag，使用 L。；x~2；bag~L',
 '2；在 L 的末尾追加 2。；L~2',
 '3；交回原列表的引用。；a~L；L~2',
 '5；第二次也省略 bag，再次取出 L。；x~5；a 和 bag~L',
 '2；追加 5，a 观察到的同一列表随之改变。；L~2~5',
 '3；把同一个 L 交给 b。；a 和 b~L；L~2~5',
 '6；两次读取的都是 L 当前的内容。；a~[2, 5]；b~[2, 5]'],
 '需要每次创建新列表时，可将默认值设为 None，在函数体内判断后创建列表。','若第五行写为 b = collect(5, [])，此时 a 是什么？','[5]|[2, 5]|[2]',2,'显式实参指向第二张列表。第二次追加不会碰到第一次返回的 L。');
 add('java','循环中的累加器',/循环|for |while|迭代|累加/,'沿增强 for 循环依次读取元素，追踪满足条件时的和。',
 'int sum = 0;|int[] a = {3, 1, 4};|for (int x : a) {|    if (x > 2) sum += x;|}|System.out.println(sum);',
 ['1；局部变量先赋初值。；sum~0',
 '2；数组按给定顺序保存三个整数。；a~3~1~4',
 '3；把第一个整数的值复制给 x。；sum~0；x~3',
 '4；3 大于 2，累加它。；sum~3；x~3',
 '3；读取第二个数，sum 仍保持上一轮的值。；sum~3；x~1',
 '4；条件不成立，跳过加法。；sum~3；条件~false',
 '3；读取最后一个元素。；sum~3；x~4',
 '4；条件成立，更新 sum。；sum~7；x~4',
 '6；没有更多元素，离开循环并显示结果。；输出~7'],
 '增强 for 中的基本类型变量保存本次读取的值。给它重新赋值不会回写原数组。','若把循环体换成 x = 0，循环后 a[0] 是多少？','0|3|7',1,'被修改的是局部变量 x，数组首元素仍是 3。要修改它，可以通过下标为数组元素赋值。');
 add('java','异常与 finally',/异常|finally|catch|抛出/,'从异常触发点跳到匹配的处理分支，观察清理代码的时机。',
 'int n = 0, result = 1;|try {|    result = 12 / n;|    result++;|} catch (ArithmeticException e) {|    result = -1;|} finally {|    result += 2;|}|System.out.println(result);',
 ['1；除数为零，先给结果变量一个初值。；n~0；result~1',
 '3；整数除零抛出异常，右侧未完成，赋值也未发生。；result~1；异常~除零',
 '5；跳过第四行，匹配到算术异常处理分支。；result~1；分支~catch',
 '6；在处理分支将结果设为约定值。；result~-1',
 '8；离开这个结构之前执行 finally 的加法。；result~1',
 '10；异常已处理，程序继续向后执行。；输出~1'],
 '区分整数除法和浮点除法的行为。这里只分析 int。异常发生时，后面的普通语句不会继续在 try 块内执行。','若把 n 的初始值改为 3，结果是什么？','4|5|7',2,'正常路径先得到 4，再自增到 5，跳过 catch，执行 finally 加 2，得到 7。');
 add('c','字符数组的终止符',/字符|字符串|strlen|终止符/,'用下标逐格追踪字符数组，并分清容量和当前字符串长度。',
 'char s[5] = "sun";|size_t a = strlen(s);|s[1] = \'\\0\';|size_t b = strlen(s);|size_t c = sizeof s;',
 ['1；三个可见字符后面是终止符，剩余元素也被初始化为零。；s~s~u~n~0~0',
 '2；strlen 遇到第一个零字节停止，终止符不计入长度。；a~3；s~s~u~n~0~0',
 '3；改写第二个元素，后面的 n 仍留在原位。图中 0 表示零字节。；s~s~0~n~0~0',
 '4；这次扫过一个字符就碰到零字节。；a~3；b~1',
 '5；这里 s 是原数组，sizeof 得到整个数组占用的字节数。；a~3；b~1；c~5'],
 'strlen 需要可访问的终止符。函数形参写为 char s[] 时实际是指针，不能沿用这里的 sizeof 结论。','若第三行改为把下标 2 的元素设为零字节，b 为多少？','1|2|5',1,'先读到 s、u，然后遇到终止符，因此长度是 2。');
 add('c','循环边界与求和',/循环|边界|累加|for |遍历/,'把循环的判断和自增分开看，掌握数组最后一个有效下标。',
 'int a[] = {2, 5, 8};|int sum = 0;|for (int i = 0; i < 3; ++i) {|    sum += a[i];|}',
 ['1；数组有三个元素，有效下标为 0、1、2。；a~2~5~8',
 '2；先把累加器置零。；sum~0',
 '3；初始化 i 后判断条件，0 小于 3。；i~0；sum~0',
 '4；下标 0 对应 2。；i~0；sum~2',
 '3；本轮结束后，自增再判断。；i~1；sum~2',
 '4；读到下标 1 的 5。；i~1；sum~7',
 '3；自增到 2，条件仍成立。；i~2；sum~7',
 '4；最后一次加上 8。；i~2；sum~15',
 '3；自增后 i 为 3，条件失败，退出循环。；条件~假；sum~15'],
 '把条件写成 i 小于等于 3 会读到数组末尾之外，引发未定义行为，不能据此预测具体数值。','若从 i = 1 开始，保留原条件，最终 sum 为多少？','13|15|7',0,'仅访问 a[1] 和 a[2]，两项相加为 5 + 8 = 13。');
 add('cpp','范围循环与引用',/范围循环|遍历|循环|auto/,'比较同一个容器在按值与按引用遍历后的内容。',
 'std::vector<int> v{2, 4};|for (auto x : v) {|    ++x;|}|for (auto& y : v) {|    y *= 2;|}',
 ['1；容器内有两个独立的整数。；v~2~4',
 '2；x 取得首元素的副本。；v~2~4；x~2',
 '3；只增加局部副本，首元素不变。；v~2~4；x~3',
 '3；下一轮复制第二个元素并自增，仍未写回。；v~2~4；x~5',
 '5；第二个循环把 y 绑定到第一个元素。；v~2~4；y~v[0]',
 '6；通过别名翻倍首元素。；v~4~4；y~v[0]',
 '5；新一轮创建的引用绑定到第二个元素。；v~4~4；y~v[1]',
 '6；翻倍第二个元素，循环结束。；v~4~8'],
 '需要只读访问且希望避免复制时，可写 const auto&。这里使用普通整数元素，按值遍历会复制。','若第一轮循环也改成 auto& x，最后的 v 是什么？','{4, 8}|{5, 9}|{6, 10}',2,'第一次循环先将 2、4 改为 3、5，第二次再分别乘 2。');
 add('cpp','映射与默认插入',/映射|map|关联容器|计数/,'沿键值变化理解 std::map 中读取、插入、更新的区别。',
 'std::map<char, int> freq;|++freq[\'a\'];|int b = freq[\'b\'];|++freq[\'a\'];|auto n = freq.size();',
 ['1；创建空的有序映射。；元素数~0',
 '2；键 a 不存在，下标操作先插入值为 0 的整数，再自增。；a~1；元素数~1',
 '3；即使只想读取，下标访问缺失的 b 也会插入。；a~1；b~0；元素数~2',
 '4；a 已存在，对应的值从 1 增至 2。；a~2；b~0；元素数~2',
 '5；size 统计键值对的数量。；a~2；b~0；n~2'],
 '检查键是否存在可以用 find。at 在缺失时抛出异常，下标运算符则会插入默认值。','若第三行改为 auto it = freq.find(\'b\');，最后 n 为多少？','1|2|3',0,'find 没找到 b 时返回末尾迭代器，不会创建键值对。最后只保留 a。');

 const url=(id,i=0)=>'#/workshop/'+id+'/'+(i+1);
 const sample=(id,i=0)=>lessonsByLanguage[id][i];
 function entry(id){
 if(id!=='compare'&&!has(id))return '';
 const compare=id==='compare';
 return `<a class="panel wk-entry" href="${compare?'#/workshop/compare':url(id)}"><span>${icon('panels-top-left',23)}</span><div><strong>${compare?'四种语言，同一道推理题':labels[id]+' · 程序逐步图解'}</strong><p>${compare?'修改参数后，调用方能看到什么？先预测，再对照四种写法。':lessonsByLanguage[id].map(t=>t.name).join('　·　')}</p></div>${icon('arrow-right',20)}</a>`
 }
 function corner(l){
 const id=l.b.s.id;if(!has(id))return '';
 const arr=lessonsByLanguage[id];let idx=-1;
 for(let text of [l.sec.title,l.ch.title,l.sec.goal]){if(!text)continue;idx=arr.findIndex(t=>t.match.test(text));if(idx>=0)break}
 return `<a class="wk-inline" href="${idx>=0?url(id,idx):'#/workshop/'+id}">${icon('workflow',18)}<span>${labels[id]} 逐步图解　${idx>=0?sample(id,idx).name:'查看六个原理专题'}</span>${icon('chevron-right',16)}</a>`
 }
 const contrasts=[
 ['修改形参','调用前 n = 3。执行 inc 后，调用方读到的 n 是多少？',[
 ['def inc(x):|    x += 1|n = 3|inc(n)','3','整数不可变。x += 1 在函数内重新绑定局部名字，调用方的 n 没变。',0],
 ['static void inc(int x) {|    x++;|}|// 调用处|int n = 3;|inc(n);','3','int 的值复制到参数 x，自增只改变 x。',0],
 ['void inc(int *x) {|    ++*x;|}|// 调用处|int n = 3;|inc(&n);','4','传递 n 的地址。对 *x 自增会写入调用方的 n。',3],
 ['void inc(int& x) {|    ++x;|}|// 调用处|int n = 3;|inc(n);','4','参数 x 是 n 的别名，自增同样修改原对象。',0]],['3','4']],
 ['集合赋值','把 a 赋给 b，再通过 b 改写首项。此时 a 的第一项是多少？',[
 ['a = [2, 6]|b = a|b[0] = 7','7','两个名字指向同一个列表。若要独立的外层对象，可用 a.copy()。',0],
 ['int[] a = {2, 6};|int[] b = a;|b[0] = 7;','7','数组变量保存引用。复制引用保留了对同一数组的访问。',0],
 ['int a[] = {2, 6};|int *b = a;|b[0] = 7;','7','表达式中的数组名转换成首元素指针。这里给指针赋值，C 数组本身不支持整体赋值。',1],
 ['std::vector<int> a{2, 6};|auto b = a;|b[0] = 7;','2','此处按值复制 vector，两个容器各自保存整数元素。若改成 auto& b = a 就会共享。',1]],['2','7']],
 ['负数整除','比较负数整除的取整方向。下列片段中的 q 是多少？',[
 ['q = -7 // 3','-3','向下取整到不大于真实商的最大整数，余数为 2。',2],
 ['int q = -7 / 3;','-2','整数除法向零截断，余数为 -1。',1],
 ['int q = -7 / 3;','-2','按 C99 及之后的规则，整数商向零截断，余数为 -1。',1],
 ['int q = -7 / 3;','-2','按 C++11 及之后的规则，整型商向零截断，余数为 -1。',0]],['-3','-2']],
 ['循环边界','数组有 3 个元素。这段循环结束时，s 是多少？',[
 ['a = [2, 5, 8]|s = 0|for i in range(1, len(a)):|    s += a[i]','13','range 的起点包含 1，终点不包含 3，访问的是下标 1 和 2。',4],
 ['int[] a = {2, 5, 8};|int s = 0;|for (int i = 1; i < a.length; i++) {|    s += a[i];|}','13','循环跳过下标 0，只加 5 和 8。',4],
 ['int a[] = {2, 5, 8};|int s = 0;|for (int i = 1; i < 3; ++i) {|    s += a[i];|}','13','判断发生在循环体之前，i 等于 3 时退出。',5],
 ['std::vector<int> a{2, 5, 8};|int s = 0;|for (int x : a) {|    s += x;|}','15','这里用范围循环，遍历整个容器，因此首项 2 也会累加。',4]],['13','15']],
 ['短路求值','条件判断结束后，整数 n 是多少？',[
 ['n = 0|if n != 0 and 8 // n > 1:|    n = 2','0','左边为假，and 不再求右边的值。条件体被跳过，整除没有发生。',4],
 ['int n = 0;|if (n != 0 && 8 / n > 1) {|    n = 2;|}','0','短路与在左边为假时停止求值。因此这里不会触发整数除零异常。',5],
 ['int n = 0;|if (n != 0 && 8 / n > 1) {|    n = 2;|}','0','左操作数为零，右操作数不会被求值。这里不会出现整数除零。',5],
 ['int n = 0;|if (n == 0 && ++n > 0) {|    n = 2;|}','2','左侧为真，右侧执行前置自增，得到 1。条件成立，随后进入分支赋值为 2。',4]],['0','2']]
 ];
 const block=(code,id)=>`<div class="wk-code">${code.map((line,k)=>`<div><small>${k+1}</small><code>${hljs.highlight(line,{language:id}).value}</code></div>`).join('')}</div>`;
 function tabset(id){
 return `<div class="wk-tabs">${['compare',...keys].map(k=>`<a href="${url(k)}" ${id===k?'aria-current="page"':''}>${labels[k]||'四语言对照'}</a>`).join('')}</div>`
 }
 function head(id,idx,titles){
 return crumbs('<a href="#/guide">知识速查</a>','程序逐步图解')+`<div class="wk-head"><h1>程序逐步图解</h1>${tabset(id)}</div><div class="wk-select">${titles.map((s,i)=>`<a href="${url(id,i)}" ${i===idx?'aria-current="page"':''}>${i+1}　${esc(s)}</a>`).join('')}</div>`
 }
 function compare(i,focus){
 const [title,goal,rows,answers]=contrasts[i];
 screen(head('compare',i,contrasts.map(x=>x[0]))+`<section class="panel wk-compare"><h2>${goal}</h2><p>每份代码都独立阅读，片段省略了导入、头文件与外围类或函数。选择预测值后查看推理。</p><div class="wk-progress">${summary('compare')}</div><div class="wk-four">${rows.map(([src,a,r,k],j)=>`<section><h3>${labels[keys[j]]}</h3>${block(src.split('|'),keys[j])}<div class="wk-answers">${answers.map((v,n)=>`<button class="btn" data-order="${n}">${v}</button>`).join('')}</div><p aria-live="polite"></p><a href="${url(keys[j],k)}">${icon('workflow',16)} ${sample(keys[j],k).name}</a></section>`).join('')}</div><div class="wk-bottom"><a href="#/guide">返回语法对照</a><a class="btn primary" href="${url('compare',(i+1)%contrasts.length)}">下一道对照题 ${icon('arrow-right',16)}</a></div></section>`,'四语言推理对照');
 $$('.wk-four section').forEach((s,j)=>bindQuiz(s,answers.indexOf(rows[j][1]),rows[j][2],'compare'+i+keys[j],'compare'));
 if(has(focus))$$('.wk-four section')[keys.indexOf(focus)]?.scrollIntoView({block:'center'});
 }
 const quizList=[];
 for(const id of keys)lessonsByLanguage[id].forEach((t,i)=>quizList.push({id:id+i,name:labels[id]+' · '+t.name,group:id,link:url(id,i),max:t.frames.length}));
 contrasts.forEach(([t],i)=>keys.forEach(id=>quizList.push({id:'compare'+i+id,name:labels[id]+' · '+t,group:'compare',link:url('compare',i)+'/'+id,max:1})));
 const record=id=>data.study.workshop?.[id]||{};
 const valid=x=>x===undefined||x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([key,v])=>{
  const q=quizList.find(x=>x.id===key);
  return !!q&&v&&typeof v==='object'&&!Array.isArray(v)&&[undefined,true,false].includes(v.ok)&&
  (v.frame===undefined||Number.isInteger(v.frame)&&v.frame>=0&&v.frame<q.max)&&
  (v.tries===undefined||Number.isSafeInteger(v.tries)&&v.tries>0)
 });
 function update(id,values){const w=data.study.workshop??={};w[id]={...record(id),...values};persist()}
 function summary(group){
  const ls=quizList.filter(t=>t.group===group),bad=ls.filter(t=>record(t.id).ok===false).length;
  return `<span>${icon('list-checks',17)} 已答对 ${ls.filter(t=>record(t.id).ok).length} / ${ls.length}</span><a href="#/history/wrong">${bad?'待订正 '+bad+' 题':'我的错题本'}</a>`
 }
 function mistakes(){
  const bad=quizList.filter(t=>record(t.id).ok===false),done=quizList.filter(t=>record(t.id).ok).length;
  return `<div class="bar"><h2>编程自测 · ${bad.length} 题待订正</h2><a href="#/workshop">程序逐步图解</a></div>
   <p>已答对 ${done} / ${quizList.length} 题。重新打开题目，独立答对即可移出错题本。</p>
   ${bad.map(q=>`<a class="visit panel" href="${q.link}">${icon('workflow')}<div><strong>${esc(q.name)}</strong><br><small>${q.group==='compare'?'四语言对照':'案例变式'} · 已尝试 ${record(q.id).tries} 次</small></div><span class="external">重练</span></a>`).join('')}`
 }
 function bindQuiz(root,key,reason,id,group){
  const btns=Array.from(root.querySelectorAll('[data-order]')),box=root.querySelector('[aria-live]');
  const retry=document.createElement('button');retry.className='btn wk-retry';retry.type='button';retry.textContent='重新作答';retry.hidden=true;box.after(retry);
  retry.onclick=()=>{btns.forEach(b=>{b.disabled=false;b.classList.remove('wk-yes','wk-no');b.removeAttribute('aria-pressed')});box.textContent='';retry.hidden=true;btns[0].focus()};
  btns.forEach((el,j)=>el.onclick=()=>{
   if(el.disabled)return;
   btns.forEach((b,k)=>{b.disabled=true;b.classList.toggle('wk-yes',k===key);b.classList.toggle('wk-no',k===j&&j!==key);b.setAttribute('aria-pressed',String(k===j))});
   const old=record(id);
   update(id,{ok:key===j,tries:(old.tries||0)+1});
   box.textContent=(key===j?'判断正确。':'应选「'+btns[key].textContent+'」。')+reason+(key!==j?' 已加入错题本。':old.ok===false?' 已完成订正。':'');
   retry.hidden=false;
   $('.wk-progress').innerHTML=summary(group);icons($('.wk-progress'))
  })
 }

 function show(arg,r=[]){
 const id=has(arg)?arg:'compare',all=id==='compare'?contrasts:lessonsByLanguage[id],pick=Number(r[0])-1;
 const idx=Number.isSafeInteger(pick)&&pick>=0&&pick<all.length?pick:0;
 if(id==='compare')return compare(idx,r[1]);
 const topic=all[idx],{frames}=topic;
 const next=idx+1<all.length?id:keys[(keys.indexOf(id)+1)%keys.length],nextIdx=(idx+1)%all.length;
 screen(head(id,idx,all.map(t=>t.name))+`<section class="wk-demo panel"><h2>${topic.name}</h2><p>${esc(topic.goal)}</p>
 <div class="wk-progress">${summary(id)}</div><div class="wk-lab"><section>${block(topic.code,id)}<small>预设演示 · 代码片段省略外围环境，亮行对应当前步骤。</small></section>
 <div class="wk-state"><div class="wk-info"><strong>${icon('layers',18)} 状态变化</strong><small id="wk-count"></small></div><div class="wk-meter"></div>
 <div id="wk-live" aria-live="polite" aria-atomic="true"></div></div></div>
 <div class="wk-controls"><button class="btn" id="wk-prev">${icon('arrow-left',16)} 上一步</button><button class="btn" id="wk-reset">${icon('rotate-ccw',16)} 重置</button><button class="btn primary" id="wk-next">下一步 ${icon('arrow-right',16)}</button></div>
 <div class="wk-tip">${icon('lightbulb',18)}<div><strong>易错点</strong><p>${esc(topic.pitfall)}</p></div></div>
 <section class="wk-quiz"><h3>换个条件想一想</h3><p>${esc(topic.question)}</p><div class="wk-answers">${topic.choices.map((v,n)=>`<button class="btn" data-order="${n}">${esc(v)}</button>`).join('')}</div><p aria-live="polite"></p></section>
 <div class="wk-bottom"><a href="#/books/${id}">${labels[id]} 教材</a><a href="${url(next,nextIdx)}" class="btn primary">下一例 · ${sample(next,nextIdx).name} ${icon('arrow-right',16)}</a></div></section>`,topic.name+' · '+labels[id]);
 let step=record(id+idx).frame||0;
 const nextBtn=$('#wk-next'),prev=$('#wk-prev');
 const meter=$('.wk-meter');
 frames.forEach((f,i)=>{const bt=document.createElement('button');bt.title='第 '+(i+1)+' 步 · 第 '+f.line+' 行';bt.setAttribute('aria-label',bt.title);bt.onclick=()=>move(i);meter.appendChild(bt)});
 function move(n){
 const before=step;step=Math.max(0,Math.min(n,frames.length-1));
 if(before!==step)update(id+idx,{frame:step});
 const {text,line,lanes}=frames[step],prior=frames[step-1]?.lanes||[];
 $$('.wk-code>div').forEach((el,i)=>el.classList.toggle('wk-here',i+1===line));
 $('#wk-count').textContent='第 '+(step+1)+' / '+frames.length+' 步 · 第 '+line+' 行';
 Array.from(meter.children).forEach((b,i)=>{b.classList.toggle('wk-visited',i<step);b.setAttribute('aria-pressed',String(i===step))});
 $('#wk-live').innerHTML=`<div class="wk-cells">${lanes.map(([key,...cells])=>`<div><span>${esc(key)}</span><div>${cells.map((item,i)=>`<code class="${prior.find(a=>a[0]===key)?.[i+1]!==item?'wk-new':''}">${esc(item)}</code>`).join('')}</div></div>`).join('')}</div><p>${esc(text)}</p>`;
 prev.disabled=step===0;nextBtn.disabled=step===frames.length-1;
 }
 nextBtn.onclick=()=>move(step+1);prev.onclick=()=>move(step-1);$('#wk-reset').onclick=()=>move(0);move(step);
 bindQuiz($('.wk-quiz'),topic.key,topic.reason,id+idx,id);
 }
 return {has,entry,corner,show,valid,mistakes,quizList}
})();
