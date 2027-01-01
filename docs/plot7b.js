'use strict';
window.ZPlot7B=(()=>{
const {sqrt,log,exp,sin,cos,PI,sinh,asinh,atan,abs,max,min}=Math;
const round=v=>v!==0&&Math.abs(v)<.0005?v.toExponential(2):String(+v.toFixed(3));
const B='b',G='g',O='o';
const mk=(title,hint,slider,limits,legend,draw)=>({title,hint,slider,limits,legend,draw});
const c={
'4.1':mk('原函数可以整体平移','拖动积分常数，比较两条曲线在同一横坐标处的切线斜率。',['常数 C',-3,3,.1,1],[0,3,-6,7,1,2],['F₀ = x² − 2x','F₀ + C','两条切线'],(p,a)=>{
 const f=x=>x*x-2*x; p.fn(f);p.fn(x=>f(x)+a,G);
 for(let h of [0,a]){p.line(.7,-1.55+h,2.3,.05+h,O);p.dot(1.5,-.75+h,O)}
 return ['竖直位移',a,'x = 1.5 处的斜率',1]
}),
'4.2':mk('用角度替换根式','改变角度 t（弧度），从竖直向上开始、向右为正，直角边长由正弦和余弦给出。',['角度 t',-1.5,1.5,.05,.8],[-3.5,3.5,-.4,3.6,1,1,true],['上半圆','纵坐标','半径 3'],(p,a)=>{
 const x=3*sin(a),y=3*cos(a);p.fn(t=>sqrt(max(0,9-t*t)),B,-3,3);p.line(0,0,x,y,O);p.line(x,0,x,y,G);p.dot(x,y,G);
 return ['x = 3 sin t',x,'根式 = 3 cos t',y]
}),
'4.3':mk('分部积分后两项怎样抵消','例题的原函数可拆成蓝、绿两项。橙色曲线是它们的和，取积分常数为零。',['横坐标 x',-1,1.3,.05,.6],[-1.1,1.4,-.5,4.7,.5,1],['2e²ˣ cos x / 5','e²ˣ sin x / 5','原函数 F'],(p,a)=>{
 const f=x=>.4*exp(2*x)*cos(x),g=x=>.2*exp(2*x)*sin(x),h=x=>f(x)+g(x);
 p.fn(f);p.fn(g,G);p.fn(h,O);p.at(a,h(a),O);
 return ['两项之和 F(x)',h(a),'导数 e²ˣ cos x',exp(2*a)*cos(a)]
}),
'4.4':mk('部分分式重组','把两个分式相加，观察它们在 x = 1 左侧的贡献。竖虚线处没有定义，图中只截取有限高度。',['横坐标 x',-2,.7,.05,0],[-2.4,3.5,-9,9,1,3],['2 / (x − 1)','(1 − 2x) / (x² + 1)','两项之和'],(p,a)=>{
 const f=x=>2/(x-1),g=x=>(1-2*x)/(x*x+1),h=x=>f(x)+g(x);
 for(const [l,r] of [[-2.4,.95],[1.05,3.5]]){p.fn(f,B,l,r);p.fn(h,O,l,r)}
 p.fn(g,G);p.line(1,-9,1,9,O,true);p.at(a,h(a),O);
 return ['第一项',f(a),'第二项',g(a),'原式',h(a)]
}),
'4.5':mk('配方后认出标准形式','例题被积函数是 1 / √((2x − 3)² + 4)。当 u 等于零时，分母最小。',['横坐标 x',-1,4,.05,1.5],[-1.3,4.3,-.03,.63,1,.2],['被积函数','当前位置'],(p,a)=>{
 const f=x=>1/Math.hypot(2*x-3,2);p.fn(f);p.at(a,f(a),G);return ['u = 2x − 3',2*a-3,'被积函数值',f(a)]
}),
'5.1':mk('用矩形逼近曲边面积','在 [0,1] 上用右端点作高。增大等分数，比较矩形面积和与准确值 1/3。',['等分数 n',1,40,1,5],[-.05,1.1,-.05,1.14,.25,.25],['y = x²','右端点矩形'],(p,n)=>{
 for(let i=1;i<=n;i++)p.poly([[(i-1)/n,0],[i/n,0],[i/n,(i/n)**2],[(i-1)/n,(i/n)**2]],G);p.fn(x=>x*x,B,0,1);
 const s=(n+1)*(2*n+1)/(6*n*n);return ['右端点和',s,'高估量',s-1/3]
}),
'5.2':mk('移动积分终点','当终点滑过不同位置时，累计面积 A(x) 的变化率恰好等于当前高度。',['积分上限 x',0,3,.05,2],[-.1,3.2,-.2,3.7,1,1],['f(t) = 1 + sin t','累计面积','终点高度'],(p,a)=>{
 const f=x=>1+sin(x);p.fill(f,0,a);p.fn(f,B,0,3);p.at(a,f(a),O);return ['A(x) = x + 1 − cos x',a+1-cos(a),'A′(x)',f(a)]
}),
'5.3':mk('换元前后的面积相等','比较例题在上限 a 与换元后上限 a² 处的累计面积。换元改变条带宽度，也改变高度。',['上限 a',.1,1,.05,.75],[-.05,1.08,-.1,3,.25,1],['x³ exp(x²)','t exp(t) / 2'],(p,a)=>{
 const f=x=>x**3*exp(x*x),g=x=>x*exp(x)/2;p.fill(f,0,a,B);p.fill(g,0,a*a,G);p.fn(f,B,0,1);p.fn(g,G,0,1);p.at(a,f(a),B);p.at(a*a,g(a*a),G);
 return ['新上限 a²',a*a,'两块面积各为',((a*a-1)*exp(a*a)+1)/2]
}),
'5.4':mk('无穷远处还有多少面积','把 1/x² 从 1 积到 R，总面积趋向 1。滑动 R 看截断误差怎样缩小。',['截断点 R',1,10,.1,4],[0,10.5,-.08,1.15,2,.25],['1 / x²','已累计','截断点'],(p,a)=>{
 const f=x=>1/(x*x);p.fill(f,1,a);p.fn(f,B,1,10.5);p.at(a,f(a),O);return ['已累计',1-1/a,'余下面积 1/R',1/a]
}),
'5.5':mk('幂指数的临界值','比较 x⁻ᵖ 和 1/x 的尾部。在 [1,∞) 上只有 p 大于 1 才收敛。图像只显示到 8，结论依靠极限。',['指数 p',.2,3,.1,1.5],[0,8.4,-.06,1.16,2,.25],['x⁻ᵖ','截取到 8 的面积','1 / x'],(p,a)=>{
 const f=x=>x**(-a);p.fill(f,1,8);p.fn(f,B,1,8);p.fn(x=>1/x,O,1,8,true);return ['截到 8',a===1?log(8):(8**(1-a)-1)/(1-a),'积到无穷远',a>1?1/(a-1):'发散']
}),
'6.1':mk('密度累加成质量','从左端取到位置 x，绿色区域代表这段线的质量。两端密度不同，不能用末端密度乘全长。',['截取长度 x（米）',0,2,.05,1.4],[-.1,2.15,-.5,8,.5,2],['线密度 3 + x²','累计质量','截面'],(p,a)=>{
 const f=x=>3+x*x;p.fill(f,0,a);p.fn(f,B,0,2);p.at(a,f(a),O);return ['密度（克/米）',f(a),'质量（克）',3*a+a**3/3]
}),
'6.2':mk('切片旋转成圆环','橙线段绕横轴旋转后，外半径为 x，内半径为 x²。注意高度之差与平方之差的区别。',['切片位置 x',0,1,.01,.7],[-.06,1.09,-.05,1.13,.25,.25],['上边界 y = x','下边界 y = x²','截线'],(p,a)=>{
 p.fill(x=>x,0,1,G,x=>x*x);p.fn(x=>x,B,0,1);p.fn(x=>x*x,G,0,1);p.line(a,a*a,a,a,O);p.dot(a,a*a,O);p.dot(a,a,O);return ['截线长',a-a*a,'圆环面积',PI*(a*a-a**4)]
}),
'6.3':mk('闸板上受力最强的水平条','例题中深处的压强更大，但板越往下越窄。横轴是深度（米），纵轴是每米深度受到的压力（千牛/米）。',['深度 h（米）',0,3,.05,1.5],[-.15,3.15,-2,34,1,10],['压力密度','上部累计压力','所选深度'],(p,a)=>{
 const f=h=>39.2*h*(1-h/3);p.fill(f,0,a);p.fn(f,B,0,3);p.at(a,f(a),O);return ['每米压力（千牛）',f(a),'累计压力（千牛）',39.2*(a*a/2-a**3/9)]
}),

'7.1':mk('初始斜率决定哪条解曲线','保持 y″ = 6x 与 y(1) = 2，改变初始斜率 k。所有解都经过同一点，切线方向随 k 变化。',['斜率 k',-2,5,.1,4],[-.4,2.1,-2,11,.5,3],['y = x³ + (k−3)(x−1) + 1','固定点','切线'],(p,a)=>{
 p.fn(x=>x**3+(a-3)*(x-1)+1);p.fn(x=>2+a*(x-1),O,-.2,2,true);p.dot(1,2,G);return ['y(1)',2,'y′(1)',a,'y(2)',6+a]
}),
'7.2':mk('初值怎样改变增长过程','对 y′ = y(1−y)，让初值在 0 与 1 之间移动。到达两个端点时会出现分离变量容易漏掉的常值解。',['初始值 y₀',0,1,.05,.25],[-3.6,5.3,-.12,1.14,2,.25],['解曲线','初值','平衡解'],(p,a)=>{
 p.line(-3.6,0,5.3,0,O,true);p.line(-3.6,1,5.3,1,O,true);const f=x=>a/(a+(1-a)*exp(-x));p.fn(f);p.dot(0,a,G);return ['初始增长率',a*(1-a),'y(4)',f(4)]
}),
'7.3':mk('同一条射线上斜率相同','对 y′ = 1 + y/x + (y/x)²，拖动比值 u = y/x。两点的方向线段平行，表示经过各点的解具有相同斜率。',['比值 u',-1,1,.05,.5],[-.2,3.6,-3.7,3.7,1,2],['y = ux','射线上的点','斜率方向'],(p,a)=>{
 const m=1+a+a*a;p.fn(x=>a*x,B,0,3.5);for(let x of [1,2.5]){p.line(x-.32,a*x-.32*m,x+.32,a*x+.32*m,O);p.dot(x,a*x,G)}return ['两点斜率',m,'斜率与 u 的差',m-a]
}),
'7.4':mk('把倒数作为新变量','例题 y′ + y = xy² 的正解 y = 1/(x+1) 取倒数后就是直线 z = x+1。拖动横坐标检验变换。',['横坐标 x',-.75,3,.05,1],[-.95,3.3,-.25,4.5,1,1],['原方程的解 y','倒数 z','对应位置'],(p,a)=>{
 const f=x=>1/(1+x);p.fn(f,B,-.75,3);p.fn(x=>x+1,G,-.75,3);p.line(a,f(a),a,a+1,O,true);p.dot(a,f(a),B);p.dot(a,a+1,G);return ['y',f(a),'z',a+1,'y × z',1]
}),
'7.5':mk('从二阶方程读出速度','例题中 y = tan x，速度 p = 1 + y²。比较函数值的符号和斜率，检查能否除以 p。',['横坐标 x',-1,1,.05,.55],[-1.2,1.2,-2.5,4.8,.5,1],['y = tan x','速度 p','切线'],(p,a)=>{
 const f=Math.tan,m=1+f(a)**2;p.fn(f);p.fn(x=>1+f(x)**2,G);p.fn(x=>f(a)+(x-a)*m,O,a-.45,a+.45,true);p.dot(a,f(a),B);p.dot(a,m,G);return ['位置 y',f(a),'速度 p',m,'加速度 2yp',2*f(a)*m]
}),
'7.6':mk('齐次解加上特解','对 y″ + y = 1，取特解 1。固定 sin x 的系数，改变 cos x 的系数，观察两条曲线的竖直间距。',['系数 A',-2,2,.1,1],[-.4,6.6,-2.7,3.7,2,1],['A cos x + sin x','加上特解 1'],(p,a)=>{
 const f=x=>a*cos(x)+sin(x);p.fn(f);p.fn(x=>1+f(x),G);p.dot(0,a,B);p.dot(0,a+1,G);return ['解的初值',1+a,'初始导数',1,'竖直间距',1]
}),
'7.7':mk('复根怎样决定振动','保持初值 y(0) = 2、y′(0) = −1 与衰减率 2，改变复根虚部 ω。例题对应 ω = 3。虚线标出两侧振幅包络。',['角频率 ω',1,8,.25,3],[-.13,3.2,-3.9,3.9,1,2],['衰减振动','振幅包络'],(p,a)=>{
 const f=x=>exp(-2*x)*(2*cos(a*x)+3*sin(a*x)/a),r=Math.hypot(2,3/a);for(let s of [-1,1])p.fn(x=>s*r*exp(-2*x),G,0,3,true);p.fn(f,B,0,3);return ['正弦因子周期',2*PI/a,'y(1)',f(1)]
}),
'7.8':mk('碰到二重根时试乘 x²','对 y″ − 2y′ + y = 6eˣ，试设 y = Ax²eˣ。调节 A，让代入后的左端曲线与右端吻合。',['待定系数 A',0,4,.1,1],[-1.3,1.1,-1,24,.5,5],['目标 6eˣ','代入后 2Aeˣ'],(p,a)=>{
 p.fn(x=>6*exp(x));p.fn(x=>2*a*exp(x),G,-1.3,1.1,true);p.dot(0,6,B);p.dot(0,2*a,G);return ['x = 0 时的差',2*a-6,'曲线是否重合',a===3?'是':'否']
}),
'7.9':mk('欧拉方程的对数振动','观察 x²y″ + xy′ + ω²y = 0 的一个解。横轴按 x 等距，波峰间距逐渐变大；用 ln x 计量，周期固定。',['频率 ω',1,6,.25,3],[0,10.5,-1.25,1.25,2,.5],['sin(ω ln x)','x = 1 及下一同向零点（若在窗口内）'],(p,a)=>{
 p.fn(x=>sin(a*log(x)),B,.22,10);p.dot(1,0,G);let next=exp(2*PI/a);if(next<=10)p.dot(next,0,G);return ['对数坐标周期',2*PI/a,'下个同向零点',next]
}),
'7.10':mk('消元后找回第二个未知量','对 u′ = u + 2v、v′ = 2u + v，沿时间轴观察两个解。它们的和以 e³ᵗ 增长，差以 e⁻ᵗ 衰减。',['时间 t',0,1,.02,.5],[-.07,1.08,-.5,11.5,.25,3],['u(t)','v(t)','差值'],(p,a)=>{
 const f=x=>(exp(3*x)+exp(-x))/2,g=x=>(exp(3*x)-exp(-x))/2;p.fn(f,B,0,1);p.fn(g,G,0,1);p.line(a,f(a),a,g(a),O);p.dot(a,f(a),B);p.dot(a,g(a),G);return ['u',f(a),'v',g(a),'u − v',exp(-a)]
})
};

let uid=0;
function render(ref){
 if(!Object.hasOwn(c,ref))return '';
 const e=c[ref], [name,lo,hi,step,x]=e.slider,id='p7b-'+(++uid);
 return '<div class="p7b" data-p7b="'+ref+'"><div class="p7b-head"><strong>'+e.title+'</strong><button type="button">恢复初值</button></div>'+
 '<div class="p7b-hint">'+e.hint+'</div><div class="p7b-canvas"></div><div class="p7b-key">'+e.legend.map((s,i)=>'<span class="p7b-'+[B,G,O][i]+'">'+s+'</span>').join('')+'</div>'+
 '<label for="'+id+'">'+name+'<output for="'+id+'">'+round(x)+'</output></label><input id="'+id+'" type="range" min="'+lo+'" max="'+hi+'" value="'+x+'" step="'+step+'"><div class="p7b-values" aria-live="polite"></div></div>'
}
function draw(el){
 const e=c[el.dataset.p7b],input=el.querySelector('input'),a=+input.value,canvas=el.querySelector('.p7b-canvas');
 const [l,r,b,t,dx,dy,equal]=e.limits,W=max(225,min(820,Math.floor(el.clientWidth||440)-4)),H=min(285,max(190,W*.5)),id=input.id+'-clip';
 const ww=equal?min(W-48,(H-44)*(r-l)/(t-b)):W-48,hh=equal?ww*(t-b)/(r-l):H-44;
 const x0=34+(W-48-ww)/2,y0=15+(H-44-hh)/2;
 const X=x=>+(x0+ww*(x-l)/(r-l)).toFixed(2),Y=y=>+(y0+hh*(t-y)/(t-b)).toFixed(2);
 const col=k=>'var(--p7b-'+k+')',point=([x,y])=>X(x)+','+Y(y);
 let graph='',ticks='';
 function line(x,y,u,v,k=B,dash=false){graph+='<line x1="'+X(x)+'" y1="'+Y(y)+'" x2="'+X(u)+'" y2="'+Y(v)+'" stroke="'+col(k)+'" stroke-width="'+(k==='grid'?1:k==='axis'?1.3:2.5)+'" '+(dash?'stroke-dasharray="6 4"':'')+'/>'}
 function dot(x,y,k=B){graph+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="4" stroke="var(--p7b-bg)" stroke-width="1.2" fill="'+col(k)+'"/>'}
 function at(a,h,k=G){line(a,0,a,h,k,true);dot(a,h,k)}
 function pts(f,lo,hi,n=200){return Array.from({length:n+1},(_,i)=>{let x=lo+(hi-lo)*i/n;return [x,f(x)]})}
 function fn(f,k=B,lo=l,hi=r,dash=false){graph+='<polyline points="'+pts(f,lo,hi).map(point).join(' ')+'" fill="none" stroke="'+col(k)+'" '+(dash?'stroke-dasharray="6 4"':'')+' stroke-linejoin="round" stroke-width="2.5"/>'}
 function poly(ps,k=G,stroke=true){graph+='<polygon points="'+ps.map(point).join(' ')+'" stroke="'+(stroke?col(k):'none')+'" fill="'+col(k)+'" fill-opacity=".19"/>'}
 function fill(f,lo,hi,k=G,g=()=>0){poly([...pts(f,lo,hi),...pts(g,hi,lo)],k,false)}
 function label(x,y,s,anchor){ticks+='<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'">'+s+'</text>'}
 const sx=dx*Math.max(1,Math.ceil(33*(r-l)/ww/dx)),sy=dy*Math.max(1,Math.ceil(21*(t-b)/hh/dy));
 for(let i=Math.ceil(l/sx);i<=Math.floor(r/sx);i++){let x=i*sx;line(x,b,x,t,i?'grid':'axis');label(X(x),Y(b)+17,round(x),'middle')}
 for(let i=Math.ceil(b/sy);i<=Math.floor(t/sy);i++){let y=i*sy;line(l,y,r,y,i?'grid':'axis');label(X(l)-6,Y(y)+4,round(y),'end')}
 const arr=e.draw({fn,dot,line,fill,poly,at},a);
 canvas.innerHTML='<svg role="img" aria-label="'+e.title+'" viewBox="0 0 '+W+' '+H+'"><defs><clipPath id="'+id+'"><rect x="'+x0+'" y="'+y0+'" width="'+ww+'" height="'+hh+'"/></clipPath></defs><g clip-path="url(#'+id+')">'+graph+'</g><g fill="var(--soft)" font-size="12">'+ticks+'</g></svg>';
 el.querySelector('output').textContent=round(a);el.querySelector('.p7b-values').innerHTML=arr.map((v,i)=>i%2?'<b>'+(typeof v==='number'?round(v):v)+'</b></span>':'<span>'+v).join('')
}
const ro=typeof ResizeObserver==='function'?new ResizeObserver(rows=>{for(const {target} of rows)if(target.isConnected)draw(target)}):null;
function mount(root){
 root.querySelectorAll('[data-p7b]').forEach(el=>{
 const input=el.querySelector('input'),item=c[el.dataset.p7b];if(!item||!input)return;
 input.oninput=()=>draw(el);el.querySelector('button').onclick=()=>{input.value=item.slider[4];draw(el)};
 draw(el);ro?.observe(el)
 })
}
return {render,mount}
})();

