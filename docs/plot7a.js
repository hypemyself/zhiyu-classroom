'use strict';
window.ZPlot7A = (()=>{
 const {abs,min,max,cos,sin,PI,log,log1p,sqrt,exp,floor,ceil}=Math;
 const fmt=n=>typeof n!=='number'?n:n!==0&&abs(n)<1e-5?n.toExponential(2):String(+n.toFixed(5));
 const range=(a,b,step,value,name='自变量 x')=>[name,a,b,step,value],sl=(...args)=>[range(...args)];
 const specs={
 '1.1':['复合后的输入范围','把 x 从负半轴拖到正半轴。绿色水平线经过的两点为什么会给出同一个值？','ln(4 − x²)|相同函数值|当前输入',[-2.3,2.3,-3,2],sl(-1.98,1.98,.01,1.2),(g,x)=>{
 const f=t=>log(4-t*t),y=f(x);
 g.plot(f,0,-1.999,1.999);g.line(-x,y,x,y,1,true);g.dot(-x,y,1);g.pick(x,y);return ['内层 4 − x²',4-x*x,'外层 ln',y,'非负原像',abs(x)]}],
 '1.2':['误差带能包住多少项？','点列按整数下标取值。缩小 ε，观察误差带以及保证此后所有项都达标的门槛。','数列 aₙ|极限 1.5 ± ε|充分门槛 N',[0,35,.58,1.78],sl(.05,.25,.01,.1,'误差半径 ε'),(g,e)=>{
 const N=ceil(1.25/e-1e-10),a=n=>(3*n+(-1)**n)/(2*n+1);
 g.band(0,35,1.5-e,1.5+e);g.h(1.5-e,1);g.h(1.5+e,1);g.v(N,2);
 for(let i=1;i<35;i++)g.dot(i,a(i),0,false,3);
 return ['取 N',N,'aₙ（n = N+1）',a(N+1),'此项误差',abs(a(N+1)-1.5)]}],
 '1.3':['缩小邻域，检查误差','横向绿色带是输出允许范围，竖向色带对应 δ = ε/6。观察 x = 2 的实心点是否会影响去心极限。','x² + x|误差界|f(2) = −1',[.9,3.1,-2,12],sl(.3,4.2,.1,2.4,'输出误差 ε'),(g,e)=>{
 const d=e/6,f=x=>x*x+x;
 g.band(2-d,2+d,-2,12,3);g.band(.9,3.1,6-e,6+e);g.h(6-e,1);g.h(6+e,1);g.plot(f);g.dot(2,6,0,true);g.dot(2,-1,2);
 return ['δ',d,'左边界函数值',f(2-d),'右边界函数值',f(2+d)]}],
 '1.4':['从两侧逼近竖直渐近线','把距离 h 缩小。左、右值向相反方向增大，纵轴随幅度自动调整。','(x + 1)/(x − 2)|左侧取值|右侧取值',h=>[.8,3.2,-3.6/h-1,3.6/h+1],sl(.02,1,.01,.4,'离 2 的距离 h'),(g,h)=>{
 let f=x=>(x+1)/(x-2);g.plot(f,0,.8,2-h/2);g.plot(f,0,2+h/2,3.2);g.v(2,3);
 g.dot(2-h,f(2-h),1);g.dot(2+h,f(2+h),2);return ['f(2 − h)',f(2-h),'f(2 + h)',f(2+h),'两侧较小的绝对值',3/h-1]}],
 '1.5':['有理化留下的空点','原式 (√(4 + 3x) − 2)/x 在零点无定义。左右移动 x，比较商与 3/4 的差。','原商|极限 3/4|取样点',[-1.3,1.5,.52,1.3],sl(-1.2,1.4,.01,-.8),(g,x)=>{
 const f=t=>3/(sqrt(4+3*t)+2);
 g.h(.75,1);g.plot(f);if(x)g.pick(x,f(x));g.dot(0,.75,0,true);
 return ['原式',x?f(x):'无定义','补点后',f(x),'距极限',x?abs(f(x)-.75):'—']}],
 '1.6':['两个重要极限怎样相遇','给 (1 + 2sin x) 的 3/x 次幂取自然对数，得到蓝、绿两条曲线函数值的乘积再乘 6。两项分别趋于 1，所以原式趋于 e⁶。','sin x / x|ln(1 + 2sin x) / (2sin x)|共同极限 1',[-.4,.65,.5,2.1],sl(-.38,.6,.01,.4),(g,x)=>{
 const u=t=>t?sin(t)/t:1,v=t=>t?log1p(2*sin(t))/(2*sin(t)):1;
 g.h(1,2);g.plot(u);g.plot(v,1);if(x){g.dot(x,u(x),0);g.dot(x,v(x),1)}g.dot(0,1,2,true);
 return ['蓝线的值',x?u(x):'—','绿线的值',x?v(x):'—','原式',x?exp(6*u(x)*v(x)):'无定义']}],
 '1.7':['相减后剩下的是几阶？','将 √(1 + 2x) − 1 − x 除以 x²。与水平线的距离越小，二阶近似越准确。','剩余量 / x²|极限 −1/2|取样点',[-.46,.9,-1.25,-.18],sl(-.44,.85,.01,.52),(g,x)=>{
 const f=t=>-1/(sqrt(1+2*t)+1+t);g.h(-.5,1);g.plot(f);if(x)g.pick(x,f(x));g.dot(0,-.5,0,true);return ['剩余量',x*x*f(x),'比值',x?f(x):'未定义','二阶近似',-.5*x*x]}],
 '1.8':['让两支函数接起来','先调右支起点 a，再调点值 b。空心圆只表示趋近的位置，实心点才是函数值。','左支 x + 1|右支 a + sin(x − 1)|点值 b',[-1.5,3.5,-.65,4.7],[range(0,3.5,.1,1,'右极限 a'),range(0,3.5,.1,3,'点值 b')],(g,a,b)=>{
 g.plot(x=>x+1,0,-1.5,1);g.plot(x=>a+sin(x-1),1,1,3.5);g.dot(1,2,0,true,6);g.dot(1,a,1,true);g.dot(1,b,2);
 return ['左极限',2,'右极限',a,'x = 1 处',a!==2?'跳跃间断':b!==2?'可去间断':'连续']}],
 '1.9':['对数如何改变极限？','分别观察内层真数和外层对数。x 趋近零时，内层始终靠近正数 5，外层可连续传递极限。','2 + sin(3x)/x|取自然对数后|ln 5',[-1.6,1.6,-.15,5.5],sl(-1.5,1.5,.01,1.1),(g,x)=>{
 let u=t=>t?2+sin(3*t)/t:5,v=t=>log(u(t));g.h(log(5),2);g.plot(u);g.plot(v,1);g.dot(0,5,0,true);g.dot(0,log(5),1,true);
 if(x){g.dot(x,u(x),0);g.dot(x,v(x),1)}return ['真数',x?u(x):'无定义','外层函数值',x?v(x):'无定义','外层极限',log(5)]}],
 '1.10':['从端点异号到零点','在 [0, 1] 上移动切分点 c。每次只保留符号不同的两个端点之间的区间。','x³ + x − 1|含根区间|切分点',[0,1,-1.15,1.15],sl(.01,.99,.001,.65,'切分点 c'),(g,x)=>{
 const f=t=>t*t*t+t-1,a=f(x)<0?x:0,b=f(x)<0?1:x;g.band(a,b,-1.15,1.15);g.plot(f);g.pick(x,f(x));return ['f(c)',f(x),'左端点',a,'右端点',b]}],
 '2.1':['把割线转成切线','固定 P = (4, 3)，让另一点从两侧靠近。h 为零时只保留切线。','√(2x + 1)|P 点切线|两点割线',[-.45,8.5,.1,4.8],sl(-4,4,.02,-3.6,'增量 h'),(g,h)=>{
 let f=x=>sqrt(2*x+1),m=2/(sqrt(9+2*h)+3);g.plot(f);g.tan(4,3,1/3,1);
 if(h){g.tan(4,3,m,2);g.dot(4+h,f(4+h),2)}g.dot(4,3,1);return ['割线斜率',h?m:'—','切线斜率',1/3,'斜率差',h?abs(m-1/3):'—']}],
 '2.2':['同时读取原函数与导函数','将 x 调到 1 验算导数。再比较一对正负相反的位置，观察两条曲线的对称性。','x ln(1+x²)/(1+x²)|导函数|切线',[-4,4,-.9,.9],sl(-3.9,3.9,.05,1),(g,x)=>{
 const f=t=>t*log1p(t*t)/(1+t*t),d=t=>((1-t*t)*log1p(t*t)+2*t*t)/(1+t*t)**2;
 g.plot(f);g.plot(d,1);g.tan(x,f(x),d(x),2);g.dot(x,d(x),1);g.dot(x,f(x),0);return ['f(x)',f(x),'斜率 f′(x)',d(x),'f′(−x)',d(-x)]}],
 '2.3':['高阶求导中的四步循环','正弦每求导一次，相位增加 π/2。把阶数依次调到 0、4、8，观察图像重合。','sin x|第 n 阶导数|比较位置',[-PI,PI,-1.25,1.25],[range(0,12,1,3,'导数阶数 n'),range(-3,3,.01,.75)],(g,n,x)=>{
 const f=t=>[sin(t),cos(t),-sin(t),-cos(t)][n%4];g.plot(sin);g.plot(f,1,undefined,undefined,true);g.v(x,2);g.dot(x,f(x),1);
 return ['导函数',['sin x','cos x','−sin x','−cos x'][n%4],'sin x',sin(x),'第 n 阶值',f(x)]}],
 '2.4':['一根直杆，两种变化率','固定杆长 5 米，底端以 0.4 米/秒向右滑。蓝线给出所有可能的距离与高度组合，绿线是当前直杆。','x² + y² = 25|直杆与两端|对应坐标',[-.5,5.5,-.5,5.5],sl(.1,4.95,.05,3,'底端距离 x（米）'),(g,x)=>{
 const y=sqrt(25-x*x);g.plot(t=>sqrt(max(0,25-t*t)),0,0,5);g.line(x,0,0,y,1);g.dot(0,y,1);g.dot(x,0,1);g.line(0,y,x,y,2,true);g.pick(x,y);
 return ['高度（米）',y,'dy/dx',-x/y,'dy/dt（米/秒）',-.4*x/y]}],
 '2.5':['在切线上估算平方根','基点取 25。观察曲线、切线在远处如何分开，在 h = 0.2 时查看例题的微小误差。','√x|线性近似|同一增量的两种结果',[4,46,1.8,7.4],sl(-20,20,.1,.2,'增量 h'),(g,h)=>{
 const x=25+h,y=sqrt(x),z=5+h/10;g.plot(sqrt);g.tan(25,5,.1,1);g.dot(25,5,1);g.line(x,z,x,y,2);g.dot(x,z,1);g.dot(x,y,0);
 return ['真实增量',y-5,'微分',h/10,'近似值偏大',z-y]}],

 '3.1':['与弦平行的那条切线','固定左端 1，移动右端 b。割线斜率等于某点的瞬时斜率 1/ξ，且位于两端斜率之间。','ln x|端点连线|ξ 处切线',[.5,6.5,-.55,2.2],sl(1.1,6,.05,4,'右端 b'),(g,b)=>{
 const m=log(b)/(b-1),c=1/m;g.plot(log);g.line(1,0,b,log(b),1);g.tan(c,log(c),m,2);g.dot(1,0,1);g.dot(b,log(b),1);g.dot(c,log(c),2);
 return ['中值点 ξ',c,'两线斜率',m,'斜率所在区间','('+fmt(1/b)+', 1)']}],
 '3.2':['先取对数，再求极限','幂式取对数得到 2ln(1 + 3x)/x。比较原商与导数之比，它们在 x > 0 时通常并不相等。','对数后的商|导数之比|共同极限 6',[0,1.05,1.2,6.6],sl(.001,1,.001,.3,'从右趋近的 x'),(g,x)=>{
 const f=t=>t?2*log1p(3*t)/t:6,d=t=>6/(1+3*t);g.h(6,2);g.plot(f);g.plot(d,1);g.dot(0,6,0,true);g.dot(x,f(x),0);g.dot(x,d(x),1);
 return ['原商',f(x),'导数之比',d(x),'还原幂式',exp(f(x))]}],
 '3.3':['一次与二次近似的差别','以零为展开中心。对比两阶误差，再把 x 调到 0.08，核对二次近似的精度。','√(1 + x)|1 + x/2|1 + x/2 − x²/8',[-.95,1.2,.15,1.68],sl(-.9,1.1,.01,.08),(g,x)=>{
 const f=t=>sqrt(1+t),p=t=>1+t/2,q=t=>p(t)-t*t/8;g.plot(f);g.plot(p,1);g.plot(q,2);g.v(x,3);[f,p,q].forEach((fn,i)=>g.dot(x,fn(x),i));
 return ['二次近似',q(x),'一次绝对误差',abs(p(x)-f(x)),'二次绝对误差',abs(q(x)-f(x))]}],
 '3.4':['斜率与弯曲方向','停在 x = 0、1、2 分别观察。极值点看一阶导数变号，拐点看凹凸性改变。','x³ − 3x²|切线|拐点',[-1.1,3.1,-5,1],sl(-1,3,.01,1),(g,x)=>{
 const f=t=>t*t*(t-3),d=3*x*(x-2);g.plot(f);g.tan(x,f(x),d,1);g.dot(1,-2,2);g.dot(x,f(x),1);
 return ['一阶导数',d,'二阶导数',6*(x-1),'所在位置',x===0?'极大点':x===2?'极小点':x===1?'拐点':d>0?'递增段':'递减段']}],
 '3.5':['从剪角尺寸找到最大容积','纸板边长为 12 厘米。试着改变剪角边长 x，比较内部极值与两个退化端点的体积。','V = x(12 − 2x)²|最大值|当前纸盒',[0,6,-9,145],sl(0,6,.05,1),(g,x)=>{
 const f=t=>t*(12-2*t)**2;g.plot(f);g.h(128,1);g.dot(2,128,1);g.pick(x,f(x));return ['底边（厘米）',12-2*x,'容积（立方厘米）',f(x),'离最大值还差',128-f(x)]}],
 '3.6':['两支曲线怎样靠近渐近线？','曲线到 y = x 的竖向差为 4/x。试着靠近零，再向两侧远离，比较差的大小。','x + 4/x|渐近线|取样点',[-8,8,-13,13],sl(-7.8,7.8,.1,2),(g,x)=>{
 const f=t=>t+4/t;g.plot(f,0,-8,-.1);g.plot(f,0,.1,8);g.plot(t=>t,1,undefined,undefined,true);g.v(0,1);
 if(x){g.line(x,x,x,f(x),2);g.dot(x,f(x),2)}return ['f(x)',x?f(x):'无定义','竖向差',x?4/x:'—','导数',x?1-4/x**2:'—']}],
 '3.7':['随抛物线滚动的曲率圆','拖动切点观察半径。越靠近顶点，曲线弯得越急，曲率越大。两轴等比例，超出画框的圆弧会被裁去。','y = x²/2|曲率圆|半径与切点',[-4.5,4.5,-.45,5.55],sl(-1.3,1.3,.01,1,'切点横坐标'),(g,x)=>{
 let y=x*x/2,r=(1+x*x)**1.5,a=-(x**3),b=1+1.5*x*x;
 g.plot(t=>t*t/2);g.circle(a,b,r);g.line(x,y,a,b,2,true);g.dot(x,y,2);g.dot(a,b,1);
 return ['曲率',1/r,'半径',r,'圆心','('+fmt(a)+', '+fmt(b)+')']}],
 '3.8':['从同一对端点逼近 √3','二分和割线从 1、2 出发，切线法从 2 出发。先看第一步，再加次数。色带为本次二分后保留的区间。','x² − 3|二分中点|切线法|割线法',[1,2,-2.3,1.3],sl(1,5,1,1,'迭代次数'),(g,n)=>{
 const f=x=>x*x-3;let a=1,b=2,m,t=2,u=1,v=2;
 for(let i=0;i<n;i++){m=(a+b)/2;if(f(m)<0)a=m;else b=m;t=(t+3/t)/2;[u,v]=[v,v-f(v)*(v-u)/(f(v)-f(u))]}
 g.band(a,b,-2.3,1.3);g.plot(f);[m,t,v].forEach((x,i)=>{g.line(x,0,x,f(x),i+1,true);g.dot(x,f(x),i+1)});
 return ['二分法',m,'切线法',t,'割线法',v]}]
 };

 const color=i=>'var(--pa'+i+')';
 function render(ref){
   if(!Object.hasOwn(specs,ref))return '';
   const [title,tip,keys,,controls]=specs[ref];
   return `<section class="p7a" data-plot7a="${ref}" aria-label="${title}">
   <div class="p7a-title"><strong>${title}</strong><button type="button">恢复初值</button></div>
   <p>${tip}</p><div class="p7a-legend">${keys.split('|').map((t,i)=>`<span><i style="background:${color(i)}"></i>${t}</span>`).join('')}</div>
   <div class="p7a-svg"></div><div class="p7a-live" aria-live="polite"></div>
   ${controls.map(([name,min,max,step,value],i)=>`<label for="pa-${ref}-${i}"><span>${name}</span><output for="pa-${ref}-${i}">${value}</output><input id="pa-${ref}-${i}" type="range" aria-label="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`).join('')}
   </section>`
 }
 function ticks(a,b,n){
   const raw=(b-a)/n,base=10**floor(Math.log10(raw)),d=base*[1,2,2.5,5,10].find(t=>base*t>=raw-1e-9),arr=[];
   for(let i=ceil(a/d);i<=floor(b/d);i++)arr.push(+(i*d).toFixed(7));
   return arr
 }
 let serial=0;
 function mount(root){
 for(const card of root.querySelectorAll('.p7a[data-plot7a]')){
   if(card.dataset.mounted)continue;card.dataset.mounted='1';
   const ref=card.dataset.plot7a,[title,,,bounds,controls,draw]=specs[ref],plot=card.querySelector('.p7a-svg'),clip='pa-cut-'+(++serial);
   const inputs=Array.from(card.querySelectorAll('input')),outputs=card.querySelectorAll('output');
   const update=()=>{
    const values=inputs.map((el,i)=>{outputs[i].value=el.value;return Number(el.value)});
    const [a,b,c,d]=typeof bounds==='function'?bounds(...values):bounds;
    const w=min(704,max(255,plot.clientWidth)),equal=['2.4','3.7'].includes(ref);
    const W=equal?min(w-60,ref==='2.4'?260:422):w-59,H=equal?W*(d-c)/(b-a):min(250,max(166,W*.48));
    const L=42+(w-59-W)/2,T=13,R=L+W,B=T+H;
    const X=x=>L+W*(x-a)/(b-a),Y=y=>B-H*(y-c)/(d-c);
    let svg=`<svg viewBox="0 0 ${w} ${B+26}" role="img" aria-label="${title}"><defs><clipPath id="${clip}"><rect x="${L-4}" y="${T-4}" width="${W+8}" height="${H+8}"/></clipPath></defs>`;
    const path=(q,col,stroke=1,dash=false)=>{svg+=`<path d="${q}" fill="none" stroke="${col}" stroke-width="${stroke}" ${dash?'stroke-dasharray="5 4"':''}/>`};
    const label=(x,y,s,end='middle')=>{svg+=`<text x="${x}" y="${y}" text-anchor="${end}">${s}</text>`};
    for(const x of ticks(a,b,max(4,floor(W/53)))){
      path(`M${X(x)} ${T}V${B}`,x?'var(--pa-grid)':'var(--pa-axis)',x?1:1.4);
      label(X(x),B+17,x);
    }
    for(const y of ticks(c,d,max(4,floor(H/35)))){
      path(`M${L} ${Y(y)}H${R}`,y?'var(--pa-grid)':'var(--pa-axis)',y?1:1.4);
      label(L-7,Y(y)+4,y,'end')
    }
    label(R+8,B+4,ref==='1.2'?'n':'x','start');label(L+5,T-3,ref==='1.2'?'aₙ':'y','end');
    svg+=`<g clip-path="url(#${clip})">`;
    const G={
     plot(fn,i=0,lo=a,hi=b,dash=false){
      let p='';for(let j=0;j<=520;j++){
       const x=lo+(hi-lo)*j/520,y=fn(x);
       if(!Number.isFinite(y))continue;
       p+=(p?'L':'M')+X(x).toFixed(2)+' '+Y(y).toFixed(2)
      }
      path(p,color(i),2.3,dash)
     },
     line(x,y,u,v,i=1,dash=false){path(`M${X(x)} ${Y(y)}L${X(u)} ${Y(v)}`,color(i),dash?1.45:2.15,dash)},
     h(y,i){G.line(a,y,b,y,i,true)},v(x,i){G.line(x,c,x,d,i,true)},
     tan(x,y,m,i){G.line(a,y+m*(a-x),b,y+m*(b-x),i)},
     dot(x,y,i=0,open=false,r=4.3){svg+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${open?'var(--pa-paper)':color(i)}" stroke="${open?color(i):'var(--pa-paper)'}" stroke-width="${open?2:1.2}"/>`},
     pick(x,y){G.line(x,max(c,min(d,0)),x,y,2,true);G.dot(x,y,2)},
     circle(x,y,r){svg+=`<circle cx="${X(x)}" cy="${Y(y)}" r="${r*W/(b-a)}" fill="none" stroke="${color(1)}" stroke-width="2"/>`},
     band(x,u,y,v,i=1){svg+=`<rect x="${X(x)}" y="${Y(v)}" width="${X(u)-X(x)}" height="${Y(y)-Y(v)}" fill="${color(i)}" opacity=".14"/>`}
    };
    const stats=draw(G,...values);
    plot.innerHTML=svg+'</g></svg>';
    card.querySelector('.p7a-live').innerHTML=[0,2,4].map(i=>`<div><span>${stats[i]}</span><b>${fmt(stats[i+1])}</b></div>`).join('')
   };
   inputs.forEach(el=>el.oninput=update);
   card.querySelector('button').onclick=()=>{inputs.forEach((el,i)=>el.value=controls[i][4]);update()};
   update();
   if(window.ResizeObserver){let previous=plot.clientWidth;new ResizeObserver(()=>{if(plot.clientWidth!==previous){previous=plot.clientWidth;update()}}).observe(plot)}
 }
 }
 return {render,mount};
})();

