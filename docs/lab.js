'use strict';
window.ZLab = (() => {
  const {PI, sin, cos, exp, abs, floor, sqrt, min, max, round, pow, atan2} = Math;
  const clamp = (x,a,b) => max(a,min(b,x));
  const frac = (x,k=5) => x && abs(x)<pow(10,-k) ? x.toExponential(2) : String(+x.toFixed(k));
  const pts = (n,fn) => Array.from({length:n+1},(_,i)=>fn(i/n,i));
  const show = (src,block=false) => math(src,block);
  const specs = {
    limit: {
      title:'用夹逼定理看清零点附近的极限',short:'函数极限',
      formula:String.raw`\lim_{x\to0}\frac{\sin x}{x}=1`,
      hint:'把 x 从两侧推向零。比较蓝点与上下界的距离，再把 x 恰好调到零。角度以弧度计。',
      labels:[['b','sin x / x'],['g','cos x'],['v','上界 1']],
      sliders:[['自变量 x',-1.5,1.5,.01,.96]],
      steps:[
        ['从单位圆得到不等式','对第一象限的角，比较内接三角形、扇形和外切三角形的面积。',String.raw`0<x<\pi/2\quad\Rightarrow\quad\sin x<x<\tan x`],
        ['将函数夹住','在这个区间里，x 和 cos x 都为正。用 x 作除数，再利用 cos x 和 sin x / x 都是偶函数，就得到零点两侧的界。',String.raw`\cos x\leq \frac{\sin x}{x}\leq 1`],
        ['取左右极限','当 x 趋向 0，上下界都趋向 1。夹逼定理给出同一个极限。原式在 0 处仍然没有定义。',String.raw`\lim_{x\to0}\cos x=1=\lim_{x\to0}\frac{\sin x}{x}`]
      ]
    },
    tangent: {
      title:'沿抛物线把割线推成切线',short:'导数与切线',
      formula:String.raw`f(x)=x^2,\quad P=(1,1)`,
      hint:'固定 P，拖动另一点 Q。尝试把 h 从正数减到零，再从负数靠近零，观察两侧的斜率。',
      labels:[['b','抛物线'],['o','割线 PQ'],['v','P 点切线']],
      sliders:[['横向增量 h',-1,1,.01,.82]],
      steps:[
        ['先计算两点之间的升高量','Q 的横坐标是 1+h。展开平方，再减去固定点高度。',String.raw`\Delta y=(1+h)^2-1=2h+h^2`],
        ['化简割线斜率','只有当两点不重合时，才能约去分子与分母中的 h。',String.raw`m=\frac{2h+h^2}{h}=2+h\quad(h\ne0)`],
        ['取极限并写出切线方程','从两边靠近时，斜率都趋于 2。过固定点 P，点斜式给出切线。',String.raw`f'(1)=2,\qquad y=1+2(x-1)`]
      ]
    },
    integral:{
      title:'用小矩形量出曲线下的面积',short:'定积分',
      formula:String.raw`\int_0^1 x^2\,dx=\frac{1}{3}`,
      hint:'拖动分段数，观察矩形顶部与蓝线之间的缝隙。切换取样点，比较左端点、右端点和中点的误差。',
      labels:[['b','y = x²'],['g','近似面积'],['o','取样点']],
      sliders:[['等长小区间数 n',1,80,1,6]],
      choices:['左端点','中点','右端点'],initial:2,
      steps:[
        ['等分区间','先看右端点法。将单位区间分成 n 份，把第 k 个右端点的函数值作为矩形高度。',String.raw`\Delta x=\frac1n,\quad x_k=\frac{k}{n},\quad f(x_k)=\frac{k^2}{n^2}`],
        ['加起所有矩形','每个高度都乘同一个宽度。套用前 n 个正整数的平方和公式。',String.raw`R_n=\frac1{n^3}\sum_{k=1}^{n}k^2=\frac{(n+1)(2n+1)}{6n^2}`],
        ['比较上下和','曲线在区间上递增。左端点低估，右端点高估。两者之差为 1/n，分得越细，越接近同一面积。',String.raw`L_n\le \int_0^1x^2\,dx\le R_n,\quad\lim_{n\to\infty}R_n=\tfrac13`]
      ]
    },
    taylor:{
      title:'改变阶数，追踪近似误差',short:'泰勒近似',
      formula:String.raw`T_n(x)=\sum_{k=0}^{n}\frac{x^k}{k!}`,
      hint:'先调到二阶，在 x = 0.1 与 x = 2 处各读一次误差。固定 x 后再提高阶数，看两条曲线怎样贴近。',
      labels:[['b','指数函数'],['o','泰勒多项式'],['v','比较位置']],
      sliders:[['多项式阶数 n',0,10,1,2],['比较位置 x',-2,2,.05,1.5]],
      steps:[
        ['确定展开中心','在 0 处，指数函数及每一阶导数都等于 1，故常数项和一次项分别为 1 和 x。',String.raw`f^{(k)}(0)=1,\qquad T_1(x)=1+x`],
        ['让高阶导数也相同','把 k 次项求 k 次导数会得到 k! 倍的系数。让这个值等于 1，就确定了每一项。',String.raw`T_3(x)=1+x+\frac{x^2}{2}+\frac{x^3}{6}`],
        ['给误差设一个上界','余项里的中间点落在 0 与 x 之间。取这个区间上指数函数的最大值即可控制误差。',String.raw`|e^x-T_n(x)|\leq e^{\max(0,x)}\frac{|x|^{n+1}}{(n+1)!}`]
      ]
    },
    surface:{
      title:'转动曲面，读出截面与偏导数',short:'空间曲面',
      formula:String.raw`z=x^2+y^2,\qquad z=h`,
      hint:'水平拖动图形旋转视角。橙色水平截线上的点 P 满足 x = y ≥ 0。固定它的 y 坐标，观察紫色竖直截线和粉色切线。',
      labels:[['g','抛物面'],['o','水平截线'],['v','固定 y 的截线'],['r','沿 x 的切线']],
      sliders:[['绕 z 轴旋转',-180,180,1,32,'°'],['俯视角',8,83,1,26,'°'],['水平截面高度 h',0,4,.05,1.5]],
      steps:[
        ['用水平面切开抛物面','令 z 为非负常数 h。截线在 xy 平面上的投影是半径为根号 h 的圆。h 为零时退化为原点。',String.raw`x^2+y^2=h,\qquad r=\sqrt{h}`],
        ['选定一点并固定 y','令 a 为截线上满足 x=y≥0 的点的横坐标。固定 y=a，原来的曲面就变成竖直平面中的一条抛物线。',String.raw`a=\sqrt{h/2},\quad P=(a,a,h),\quad z=x^2+a^2`],
        ['读出沿 x 方向的斜率','对截线求普通导数。得到的值就是该点关于 x 的偏导数。改变观察方向不会改变它的真实大小。',String.raw`f_x(a,a)=2a=\sqrt{2h},\quad z-h=2a(x-a)`]
      ]
    },
    polar:{
      title:'为什么极坐标的面积微元多一个 r？',short:'二重积分',
      formula:String.raw`\iint_D (x^2+y^2)\,dA`,
      hint:'改变扇形的半径和张角。相同的角度增量、相同的径向宽度，在外圈和内圈切出的面积有何不同？',
      labels:[['g','积分区域 D'],['o','外圈样块'],['v','内圈样块']],
      sliders:[['最大半径 R',.1,1,.02,1],['张角 α',10,90,1,75,'°']],
      steps:[
        ['分别写出两个变量的范围','区域由从正 x 轴逆时针扫过的角度和到原点的距离决定。计算时先把角度换成弧度。',String.raw`0\leq r\leq R,\qquad 0\leq\theta\leq\alpha`],
        ['解释面积微元中的 r','半径为 r 的圆上，微小弧长为 r dθ。乘径向宽度 dr，得到面积微元。被积函数本身等于半径平方。',String.raw`dA=r\,dr\,d\theta,\qquad (x^2+y^2)\,dA=r^3\,dr\,d\theta`],
        ['先沿半径积分，再扫过张角','内层积分与方向无关，所以外层只需乘弧度数。取 R=1、张角为 90°，即可还原四分之一圆盘的结果 π/8。',String.raw`\int_0^\alpha\int_0^R r^3\,dr\,d\theta=\frac{\alpha R^4}{4}`]
      ]
    },
    fourier:{
      title:'看看跳跃处的傅里叶部分和',short:'傅里叶级数',
      formula:String.raw`f(x)=x\ (-\pi<x<\pi),\quad f(x+2\pi)=f(x)`,
      hint:'把取样点移到 π，再逐步增加正弦项。观察跳跃处的值，以及跳跃附近越来越窄的振荡。横轴用 π 的倍数表示。',
      labels:[['b','锯齿波'],['o','正弦部分和'],['v','观察位置']],
      sliders:[['正弦项数 N',1,40,1,5],['横坐标 x / π',-1.5,1.5,.005,.9]],
      steps:[
        ['用奇偶性减少计算','原函数为奇函数，常数项和余弦系数为零。函数与正弦的乘积为偶函数，故只需积正半段。',String.raw`b_n=\frac{2}{\pi}\int_0^\pi x\sin(nx)\,dx`],
        ['分部积分求系数','对 x 求导，对正弦积分。边界处的正弦都为 0，余弦在 nπ 处等于正负交替的 1。',String.raw`b_n=\frac{2}{\pi}\left[-\frac{x\cos(nx)}n+\frac{\sin(nx)}{n^2}\right]_0^\pi=\frac{2(-1)^{n+1}}n`],
        ['在跳跃处检验部分和','当 x=π 时，每个正弦项都为零。部分和在这里取左右极限的平均值。靠近跳跃处时，局部过冲不会随着项数增加完全消失。',String.raw`S_N(\pi)=0=\frac{\pi+(-\pi)}{2}`]
      ]
    }
  };
  const lessonsMap = {
    tongji: {'ch01/lesson3':'limit','ch02/lesson1':'tangent','ch03/lesson2':'taylor',
      'ch05/lesson1':'integral','ch08/lesson3':'surface','ch09/lesson1':'surface','ch10/lesson1':'polar','ch12/lesson3':'fourier'},
    princeton: {'ch03/lesson1':'limit','ch06/lesson1':'tangent','ch07/lesson1':'limit','ch13/lesson1':'tangent',
      'ch15/lesson1':'integral','ch16/lesson1':'integral','ch24/lesson1':'taylor','ch25/lesson1':'taylor'}
  };
  let seq=0;
  function html(id,standalone=false){
    const s=specs[id],num=++seq;
    const source=Object.keys(lessonsMap.tongji).find(k=>lessonsMap.tongji[k]===id);
    return `<div class="zl-box" data-zl="${id}" role="group" aria-label="${s.title}">
      <div class="zl-title"><span>交互图解 · ${s.short}</span><button type="button" data-zl-reset>恢复初值</button></div>
      <h3>${s.title}</h3>
      <div class="zl-eq">${show(s.formula,true)}</div>
      <p class="zl-hint">${s.hint}</p>
      <div class="zl-legend">${s.labels.map(([color,label])=>`<span><i style="background:var(--zl-${color})"></i>${label}</span>`).join('')}</div>
      <div class="zl-plot" role="img" aria-label="${s.title}"></div>
      <div class="zl-stats" aria-live="polite" aria-atomic="true"></div>
      <div class="zl-controls">
      ${s.choices?`<div class="zl-tabs">${s.choices.map((name,i)=>`<button type="button" data-zl-mode="${i}" aria-pressed="${i===s.initial}">${name}</button>`).join('')}</div>`:''}
      ${s.sliders.map(([label,a,b,step,start,unit=''],i)=>`<label class="zl-range" for="zl-range-${num}-${i}"><span>${label}</span><output for="zl-range-${num}-${i}">${start}${unit}</output><input id="zl-range-${num}-${i}" type="range" min="${a}" max="${b}" value="${start}" step="${step}" aria-label="${label}"></label>`).join('')}
      </div>
      <div class="zl-steps"><div class="zl-stephead"><strong>分步推导</strong><button type="button" data-zl-expand>全部展开</button></div>
        ${s.steps.map(([label,body,equation],i)=>`<details class="zl-step"><summary>第 ${i+1} 步　${label}</summary><p>${body}</p><div class="zl-eq">${show(equation,true)}</div></details>`).join('')}
      </div>
      ${standalone?`<a class="zl-source" href="#/read/tongji/${source}">阅读同济对应课节</a>`:''}
      </div>`
  }
  function all(){
    return `<div class="zl-all"><p class="zl-lead">先预测结果，再拖动滑块检验。每个实验都可以展开推导，或回到对应课节。</p>
      <div class="zl-index">${Object.entries(specs).map(([id,s])=>`<button type="button" data-zl-pick="${id}">${s.short}</button>`).join('')}</div>
      ${Object.keys(specs).map(id=>html(id,true)).join('')}</div>`
  }

  const col = c=>`var(--zl-${c})`;
  const xy = ([x,y])=>`${x.toFixed(2)} ${y.toFixed(2)}`;
  const path = (arr,c='b',w=2,dash='',fill='none',opacity=1) => `<path d="M${arr.map(xy).join('L')}" fill="${fill}" stroke="${col(c)}" stroke-width="${w}" stroke-dasharray="${dash}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (coord,c='o',r=5,open=false) => `<circle cx="${coord[0]}" cy="${coord[1]}" r="${r}" fill="${open?'var(--zl-paper)':col(c)}" stroke="${open?col(c):'var(--zl-paper)'}" stroke-width="2"/>`;
  const label = ([x,y],t,c='a',anchor='middle') => `<text x="${x}" y="${y}" text-anchor="${anchor}" dominant-baseline="middle" fill="${col(c)}">${t}</text>`;
  const stats = pairs => pairs.map(([t,v,c])=>`<div><span>${t}</span><b style="color:${col(c||'k')}">${v}</b></div>`).join('');
  const sinx=x=>x===0?1:sin(x)/x;
  function taylor(x,n){let sum=1,term=1;for(let k=1;k<=n;k++)sum+=term*=x/k;return sum}
  // Sum the omitted terms directly to avoid cancellation when T_n is close to exp(x).
  function expError(x,n){
    let term=1,tail=0;
    for(let k=1;k<=n+36;k++){
      term*=x/k;
      if(k>n)tail+=term;
    }
    return abs(tail);
  }
  function fourier(x,n){let sum=0;for(let k=1;k<=n;k++)sum+=(k%2?2:-2)*sin(k*PI*x)/k;return abs(sum)<1e-12?0:sum}
  const ranges = {
    limit:[-1.6,1.6,-.06,1.14,[-1.5,-1,-.5,0,.5,1,1.5],[.25,.5,.75,1]],
    tangent:[-.12,2.2,-.7,4.45,[0,.5,1,1.5,2],[1,2,3,4]],
    integral:[-.03,1.05,-.04,1.07,[0,.2,.4,.6,.8,1],[.25,.5,.75,1]],
    taylor:[-2.05,2.05,-1.25,7.9,[-2,-1,0,1,2],[2,4,6]],
    fourier:[-1.55,1.55,-4.4,4.4,[-1.5,-1,-.5,0,.5,1,1.5],[-PI,PI]]
  };
  function graph(id,W,H,values,mode,clipId){
    if(id==='surface')return surface(W,H,...values);
    if(id==='polar')return polar(W,H,...values);
    const [x0,x1,y0,y1,xt,yt] = ranges[id],L=W<400?32:40,T=17,B=H-30,R=W-15;
    const X=x=>L+(R-L)*(x-x0)/(x1-x0),Y=y=>B-(B-T)*(y-y0)/(y1-y0),p=(x,y)=>[X(x),Y(y)];
    const line=(x,y,xx,yy,c='grid',w=1,dash='')=>path([p(x,y),p(xx,yy)],c,w,dash);
    const curve=(f,c='b',w=2.7,n=200,a=x0,b=x1,dash='')=>path(pts(n,t=>{const x=a+(b-a)*t;return p(x,f(x))}),c,w,dash);
    let g=`<defs><clipPath id="${clipId}"><rect x="${L-5}" y="${T-6}" width="${R-L+11}" height="${B-T+12}"/></clipPath></defs>`;
    for(const x of xt){
      let t=x;if(id==='fourier')t=x===0?'0':(x<0?'−':'')+(abs(x)===1?'π':abs(x)===.5?'π/2':'3π/2');
      g+=line(x,y0,x,y1)+label([X(x),B+16],t);
    }
    for(const y of yt)g+=line(x0,y,x1,y)+label([L-6,Y(y)],id==='fourier'?(y<0?'−π':'π'):y,'a','end');
    g+=line(x0,0,x1,0,'axis',1.2)+line(0,y0,0,y1,'axis',1.2);
    g+=`<g clip-path="url(#${clipId})">`;
    const [a,b]=values;let readout,drag;
    const xFromPoint=x=>x0+(x1-x0)*(x-L)/(R-L);
    if(id==='limit'){
      const y=sinx(a);
      g+=curve(cos,'g',2)+line(x0,1,x1,1,'v',2,'6 5')+curve(sinx);
      g+=line(a,0,a,1,'axis',1.5,'4 4')+dot(p(0,1),'b',5,true);
      if(a!==0)g+=dot(p(a,1),'v',4)+dot(p(a,cos(a)),'g',4)+dot(p(a,y),'b',5);
      readout=[['当前位置 x',frac(a)],['余弦下界',frac(cos(a)),'g'],['sin x / x',a?frac(y,7):'未定义','b']];
      drag=(x,y,dx,start)=>[0,xFromPoint(x)]
    }else if(id==='tangent'){
      let q=1+a;
      g+=curve(x=>x*x)+curve(x=>2*x-1,'v',2.2,2,x0,x1,'6 4');
      if(a!==0)g+=curve(x=>(2+a)*(x-1)+1,'o',2.1,2)+path([p(1,1),p(q,1),p(q,q*q)],'g',1.4,'3 3')+dot(p(q,q*q),'o',5);
      g+=dot(p(1,1),'b',5)+label([X(1)-15,Y(1)-15],'P','b');
      if(abs(a)>.18)g+=label([X(q)+11,Y(q*q)-11],'Q','o');
      readout=[['割线斜率',a?frac(2+a):'两点重合','o'],['切线斜率','2','v'],['斜率差的绝对值',a?frac(abs(a)):'—']];
      drag=(x,y,dx,start)=>[0,xFromPoint(x)-1]
    }else if(id==='integral'){
      let sum=0,marks='';
      for(let i=0;i<a;i++){
        const x=(i+mode/2)/a,h=x*x;
        g+=path([p(i/a,0),p(i/a,h),p((i+1)/a,h),p((i+1)/a,0)],'g',a>40?.65:1,'','var(--zl-fill)');
        marks+=dot(p(x,h),'o',a>28?2.3:3.7);sum+=h/a;
      }
      g+=curve(x=>x*x,'b',2.6,128,0,1)+marks;
      readout=[['矩形总面积',frac(sum,6),'g'],['精确面积','1/3','b'],[sum>1/3?'高估量':'低估量',frac(abs(sum-1/3),7),'o']];
      drag=x=>[0,round(1+(x-L)*79/(R-L))]
    }else if(id==='taylor'){
      const y=exp(b),yy=taylor(b,a);
      g+=curve(exp,'b',3.2)+curve(x=>taylor(x,a),'o',2.2,200,x0,x1,'7 4');
      g+=line(b,y0,b,y1,'v',1.4,'3 4')+dot(p(b,y),'b',5)+dot(p(b,yy),'o',4);
      readout=[['真实值',frac(y,7),'b'],['多项式值',frac(yy,7),'o'],['绝对误差',frac(expError(b,a),7),'v']];
      drag=x=>[1,xFromPoint(x)]
    }else{
      for(let j=-1;j<=1;j++)g+=curve(x=>PI*(x-j*2),'b',2.5,2,max(x0,j*2-1),min(x1,j*2+1));
      for(let j of [-1,1])g+=dot(p(j,-PI),'b',4,true)+dot(p(j,PI),'b',4,true);
      const yy=fourier(b,a),sx=PI*(b-2*floor((b+1)/2)),jump=abs(b)===1;
      g+=curve(x=>fourier(x,a),'o',2.2,660)+line(b,y0,b,y1,'v',1.4,'4 4')+dot(p(b,yy),'o');
      if(!jump)g+=dot(p(b,sx),'b',4);
      readout=[['左右极限均值',jump?'0':frac(sx),'b'],['部分和',frac(yy),'o'],['绝对误差',frac(abs(yy-(jump?0:sx))),'v']];
      drag=x=>[1,xFromPoint(x)]
    }
    return {drawing:g+'</g>',readout,drag}
  }
  function surface(W,H,deg,el,h){
    const u=deg*PI/180,v=el*PI/180;
    const sc=min((W-50)/5.45,(H-44)/(4.8*cos(v)+5.4*sin(v)+.2));
    const R=sqrt(h),a=R/Math.SQRT2;
    const proj=(x,y,z)=>[W/2+(x*cos(u)-y*sin(u))*sc,H/2+((2-z)*cos(v)-(x*sin(u)+y*cos(u))*sin(v))*sc];
    const at=(r,t)=>proj(r*cos(t),r*sin(t),r*r);
    let g='';
    for(let i=-2;i<=2;i++)g+=path([proj(-2,i,0),proj(2,i,0)],'grid',1)+path([proj(i,-2,0),proj(i,2,0)],'grid',1);
    for(const [x,y,z,t] of [[2.42,0,0,'x'],[0,2.42,0,'y'],[0,0,4.48,'z']]){
      let end=proj(x,y,z);
      g+=path([proj(0,0,0),end],'axis',1.4)+label([end[0],end[1]-10],t,'k');
    }
    const patches=[];
    for(let i=0;i<12;i++)for(let j=0;j<32;j++){
      const r=i/6,r2=(i+1)/6,t=j*PI/16,tt=(j+1)*PI/16;
      const d=(r+r2)/2;
      const depth=pow(d,2)*sin(v)-d*sin((t+tt)/2+u)*cos(v);
      const nodes=[at(r,t),at(r2,t),at(r2,tt),at(r,tt),at(r,t)];
      patches.push([depth,path(nodes,'g',.75,'','var(--zl-mesh)',.35+.22*cos(t+u)+i*.017)])
    }
    g+=patches.sort((a,b)=>a[0]-b[0]).map(p=>p[1]).join('');
    g+=path(pts(100,t=>at(2,t*2*PI)),'g',1.7);
    const bound=sqrt(4-a*a);
    g+=path(pts(66,t=>{const x=(2*t-1)*bound;return proj(x,a,x*x+a*a)}),'v',2.5);
    g+=path(pts(100,t=>at(R,2*PI*t)),'o',2.8);
    const len=.83/sqrt(1+4*a*a);
    g+=path([proj(a-len,a,h-2*a*len),proj(a+len,a,h+2*a*len)],'r',2.3);
    const pt=proj(a,a,h);
    g+=path([proj(a,a,0),pt],'axis',1.6,'4 4')+dot(pt,'o',5)+label([pt[0]+12,pt[1]-11],'P','k');
    return {drawing:g,readout:[['截线半径',frac(R,3),'o'],['P 的坐标 x = y',frac(a,3),'v'],['x 方向斜率',frac(2*a,3),'r']],drag:(x,y,dx,start)=>[0,round(((start+dx*360/W+540)%360+360)%360-180)]}
  }
  function polar(W,H,r,deg){
    const alpha=deg*PI/180;
    const sc=min(W-70,H-60),u=(W-sc)/2,v=(H+sc)/2;
    const p=(rr,theta)=>[u+rr*sc*cos(theta),v-rr*sc*sin(theta)];
    const arc=(rr,first=0,last=alpha)=>pts(60,t=>p(rr,first+(last-first)*t));
    let g=path([p(1.07,0),p(0,0),p(1.07,PI/2)],'axis',1.4)+path(arc(1,0,PI/2),'grid',1.5,'4 4');
    g+=label([u-9,v+11],0)+label([u+sc,v+14],1)+label([u-11,v-sc],1)+label([u+1.07*sc+7,v],'x')+label([u,v-1.07*sc-7],'y');
    g+=path([p(0,0),...arc(r),p(0,0)],'g',2,'','var(--zl-fill)');
    for(let i=1;i<5;i++)g+=path(arc(r*i/5),'g',1,'','none',.68);
    for(let j=1;j<8;j++)g+=path([p(0,0),p(r,alpha*j/8)],'g',1,'','none',.68);
    for(const [i,c] of [[1,'v'],[4,'o']]){
      const inner=r*i/5,outer=r*(i+1)/5,t=alpha*3/8,tt=alpha*4/8;
      g+=path([...arc(inner,t,tt),...arc(outer,t,tt).reverse(),p(inner,t)],c,1.1,'',col(c),.84);
    }
    g+=dot(p(r,alpha),'o');
    return {drawing:g,readout:[['张角（弧度）',frac(alpha)],['扇形面积',frac(alpha*r*r/2,6),'g'],['积分值',frac(alpha*pow(r,4)/4,7),'o']],drag:(x,y)=>[1,atan2(v-y,x-u)*180/PI]}
  }

  function mount(root=document){
    root.querySelectorAll('.zl-index').forEach(nav=>{
      if(nav.dataset.zlMounted)return;
      nav.dataset.zlMounted='1';
      nav.addEventListener('click',ev=>{
        const btn=ev.target.closest('button[data-zl-pick]');
        if(!btn)return;
        const box=nav.parentNode.querySelector(`[data-zl="${btn.dataset.zlPick}"]`);
        const top=box.getBoundingClientRect().top+window.scrollY-(document.querySelector('header')?.offsetHeight||74)-16;
        window.scrollTo(0,top);
        box.querySelector('[data-zl-reset]').focus({preventScroll:true});
      });
    });
    root.querySelectorAll('.zl-box').forEach(box=>{
      if(box.dataset.zlMounted)return;
      box.dataset.zlMounted='1';
      const id=box.dataset.zl,s=specs[id],clipId='zl-clip-'+(++seq);
      const controls=Array.from(box.querySelectorAll('input[type=range]'));
      const tabs=Array.from(box.querySelectorAll('[data-zl-mode]'));
      const plot=box.querySelector('.zl-plot'),stat=box.querySelector('.zl-stats');
      const steps=Array.from(box.querySelectorAll('.zl-step')),expand=box.querySelector('[data-zl-expand]');
      let mode=s.initial,dragFn,pointer,lastWidth=0;
      function paint(){
        lastWidth=plot.clientWidth;
        const W=max(230,lastWidth||540),H=clamp(round(W*.54),245,350);
        const values=controls.map((control,i)=>{
          const v=Number(control.value),t=v+(s.sliders[i][5]||'');
          control.previousElementSibling.textContent=t;
          control.setAttribute('aria-valuetext',t);
          return v;
        });
        tabs.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===mode)));
        const {drawing,readout,drag}=graph(id,W,H,values,mode,clipId);
        dragFn=drag;
        plot.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${drawing}</svg>`;
        stat.innerHTML=stats(readout);
      }
      function adjust(ev){
        if(pointer?.id!==ev.pointerId)return;
        const rect=plot.getBoundingClientRect();
        const scale=plot.firstChild.viewBox.baseVal.width/rect.width;
        const [i,v]=dragFn((ev.clientX-rect.left)*scale,(ev.clientY-rect.top)*scale,(ev.clientX-pointer.x)*scale,pointer.angle);
        const was=controls[i].value;
        controls[i].value=v;
        if(controls[i].value!==was)paint();
      }
      plot.addEventListener('pointerdown',ev=>{
        if(!ev.isPrimary||ev.button!==0)return;
        pointer={id:ev.pointerId,x:ev.clientX,angle:Number(controls[0].value)};
        plot.setPointerCapture(ev.pointerId);
        adjust(ev);
      });
      plot.addEventListener('pointermove',adjust);
      plot.addEventListener('lostpointercapture',()=>pointer=null);
      controls.forEach(input=>input.addEventListener('input',paint));
      tabs.forEach((btn,i)=>btn.addEventListener('click',()=>{mode=i;paint()}));
      box.querySelector('[data-zl-reset]').addEventListener('click',()=>{
        controls.forEach((control,i)=>control.value=s.sliders[i][4]);
        mode=s.initial;paint();
      });
      const opened=()=>steps.every(step=>step.open);
      const disclosure=()=>{expand.textContent=opened()?'全部收起':'全部展开'};
      expand.addEventListener('click',()=>{
        const next=!opened();
        steps.forEach(step=>step.open=next);disclosure();
      });
      steps.forEach(step=>step.addEventListener('toggle',disclosure));
      paint();
      if(window.ResizeObserver){
        const ro=new ResizeObserver(()=>{
          if(!box.isConnected)ro.disconnect();
          else if(lastWidth!==plot.clientWidth)paint();
        });
        ro.observe(plot);
      }
    });
  }
  function render(l){
    const id=lessonsMap[l.b.id]?.[l.ch.id+'/'+(l.sec.id||'lesson'+(l.i+1))];
    return id?html(id):'';
  }
  return {all,render,mount};
})();

