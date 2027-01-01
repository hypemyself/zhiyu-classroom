'use strict';
window.ZSpace=(()=>{
 const lessons8=[
  ['平面与法向量','平面绕 y 轴倾斜时，法向量如何跟随？','斜率 a',-1.5,1.5,.05,.6,'z=ax,\\qquad \\mathbf n=(-a,0,1)','取平面内两条不平行向量 $(1,0,a)$、$(0,1,0)$。它们与橙色向量的点积都为零，所以橙色向量垂直整个平面。试把斜率调成 0，看它是否指向正 z 轴。','8.3'],
  ['抛物面的偏导数','固定 y = 0.5，沿 x 方向走，切线有多陡？','横坐标 x',-1,1,.05,.5,'z=x^2+y^2,\\qquad f_x=2x','蓝线是抛物面与平面 $y=0.5$ 的交线。沿这条曲线求导时 $y$ 保持不变。橙色切线斜率随 $x$ 改变，试比较正、负两个位置。','9.2'],
  ['二重积分的体积','在单位正方形上，用小柱体逼近曲面下方的体积。','每边分割数 n',1,15,1,4,'\\int_0^1\\!\\int_0^1(2-x^2-y^2)\\,dx\\,dy=\\frac43','每个柱体的底面积为 $1/n^2$，高度取小格中点处的函数值。将所有柱体体积相加后得到近似值。分割越细，此处误差越接近零。青色网格表示真实曲面。','10.1'],
  ['沿螺线做功','沿单位半径螺线行进，旋转力场做了多少功？','转过的角度 θ / π',0,4,.05,2,'\\mathbf r(t)=(\\cos t,\\sin t,t/\\pi),\\quad \\mathbf F=(-y,x,0)','将路径代入力场，得到 $(-\\sin t,\\cos t,0)$。它与速度 $(-\\sin t,\\cos t,1/\\pi)$ 的点积恒为 1，所以从 0 走到 $\\theta$ 时，功就是 $\\theta$。橙箭头表示当前受力方向。图中竖轴按 0.7 倍比例显示。','11.2'],
  ['方波的傅里叶逼近','增大项数，观察跳跃点附近的振荡。','奇次项数 N',1,40,1,6,'S_N(x)=\\frac4\\pi\\sum_{k=1}^{N}\\frac{\\sin((2k-1)x)}{2k-1}','目标函数在 $(-\\pi,0)$ 取 −1，在 $(0,\\pi)$ 取 1，作周期延拓。橙线为部分和，跳跃点处每一项都是零。附近的振荡区域会变窄，但超调幅度不趋于零，这就是吉布斯现象。','12.7']
 ];
 const name=n=>lessons8[n-8]?.[0]||'空间图解';
 const round=x=>Number(x.toFixed(5)),pi=Math.PI;
 function show(arg){
  let n=Number(arg);if(!Number.isInteger(n)||n<8||n>12)n=8;
  let [title,prompt,label,min,max,step,start,formula,idea,ref]=lessons8[n-8],lesson=ZPractice.groups.get(ref)?.[0].s.link;
  let angle=-35,pitch=28,v=start;
  const slider=(id,t,a,b,c,value)=>`<label><span>${t}<output for="${id}">${value}</output></span><input type="range" id="${id}" min="${a}" max="${b}" step="${c}" value="${value}"></label>`;
  screen(`${crumbs('<a href="#/lab">高数实验室</a>','空间与级数')}<div class="bar"><h1>空间与级数</h1><a href="#/book/tjlower">下册目录</a></div>
   <div class="cw-nav">${lessons8.map(([t],i)=>`<a href="#/space/${8+i}" class="btn ${i+8===n?'primary':''}">${t}</a>`).join('')}</div>
   <div class="panel space-box"><div class="space-figure"><svg id="geometry" viewBox="0 0 540 440" role="img" aria-label="${title}"></svg>
   <small>${n<12?'在图中拖动旋转，也可以使用右侧或下方的角度滑块。':'蓝色为目标方波，橙色为傅里叶部分和。'}</small></div>
   <div class="space-controls"><small>第 ${n} 章 · 交互实验</small><h2>${title}</h2><p>${prompt}</p>
   ${slider('param',label,min,max,step,v)}${n===12?'':slider('yaw','水平旋转',-180,180,1,angle)+slider('tilt','俯视角',5,80,1,pitch)}
   <div id="measure" aria-live="polite"></div><button class="btn" id="geo-reset">${icon('rotate-ccw')}恢复初值</button></div>
   </div><article class="panel desk space-explain"><h2>如何读图</h2><div class="formula">${math(formula,true)}</div>${para(idea,true)}
   <div class="row mini">${lesson?`<a class="btn" href="${href(lesson)}">回到 ${ref} ${esc(lesson.sec.title)}</a>`:''}<a class="btn primary" href="#/practice/${ref}">做配套练习</a></div></article>`,title);
  const svg=$('#geometry');
  function draw(){
   const rad=angle*pi/180,elev=pitch*pi/180;
   const camera=([x,y,z])=>{
    const a=x*Math.cos(rad)-y*Math.sin(rad),b=-x*Math.sin(rad)-y*Math.cos(rad);
    return [270+108*a,225+108*(b*Math.sin(elev)-z*Math.cos(elev)),b*Math.cos(elev)+z*Math.sin(elev)]
   };
   const pt=p=>camera(p).slice(0,2).map(c=>c.toFixed(2)).join(',');
   const blue='#4e85eb',orange='#e78031',green='var(--green)',neutral='var(--soft)';
   let marks=[],results=[],tiles=[];
   const line=(pts,color=green,w=1.3,o=1,arrow=false)=>marks.push(`<polyline fill="none" stroke="${color}" opacity="${o}" points="${pts.map(pt).join(' ')}" stroke-linejoin="round" stroke-width="${w}" ${arrow?'marker-end="url(#pointer)"':''}/>`);
   const dot=p=>marks.push(`<circle cx="${camera(p)[0]}" cy="${camera(p)[1]}" r="5.5" fill="${orange}" stroke="var(--white)" stroke-width="2"/>`);
   function tile(ps,fill){tiles.push([ps.reduce((a,p)=>a+camera(p)[2],0)/ps.length,`<polygon points="${ps.map(pt).join(' ')}" fill="${fill}" stroke="#185e63" stroke-width=".65"/>`])}
   function series(count,fn){return Array.from({length:count+1},(_,j)=>fn(j/count))}
   function wire(f){
    for(let i=0;i<=16;i++)for(let a of [0,1])line(series(32,t=>a?f(t,i/16):f(i/16,t)),green,1.3,.62)
   }
   const origin=n===10?[-.9,-.9,-.84]:n===11?[0,0,-1.4]:n===9?[0,0,-.86]:[0,0,0];
   if(n!==12)for(let d=0;d<3;d++){
    let p=origin.slice(),u=origin.slice();if(n!==10&&d<2)p[d]=-1.6;u[d]=d===2?1.65:1.56;
    line([p,u],neutral,1.3,.83);let [x,y]=camera(u);marks.push(`<text x="${x+4}" y="${y-5}" fill="${neutral}" font-size="18" font-style="italic">${'xyz'[d]}</text>`)
   }
   if(n===8){
    wire((i,j)=>[2*i-1,2*j-1,v*(2*i-1)]);
    line([origin,[-v*.9,0,.9]],orange,3.5,1,true);dot(origin);results=[['法向量 n',`(${-v}, 0, 1)`],['倾角 α',round(Math.atan(Math.abs(v))*180/pi)+'°']]
   }
   if(n===9){
    const f=(x,y)=>[x,y,x*x+y*y-.86];wire((i,j)=>f(2*i-1,2*j-1));
    line(series(60,t=>f(2*t-1,.5)),blue,3.6);
    line([-.46,.46].map(d=>[v+d,.5,v*v+.25+2*v*d-.86]),orange,3.5);dot(f(v,.5));results=[['高度 z',round(v*v+.25)],['切线斜率',round(2*v)]]
   }
   if(n===10){
    const coord=(x,y,z)=>[1.8*x-.9,1.8*y-.9,z-.84],height=(x,y)=>2-x*x-y*y;
    let volume=0;
    for(let i=0;i<v;i++)for(let j=0;j<v;j++){
     const h=height((i+.5)/v,(j+.5)/v);volume+=h/(v*v);
     const base=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]],cap=base.map(([x,y])=>coord(x/v,y/v,h)),foot=base.map(([x,y])=>coord(x/v,y/v,0));
     for(let k=0;k<4;k++){const l=(k+1)%4;tile([cap[k],cap[l],foot[l],foot[k]],k%2?'#64b4b1':'#8bd1be')}
     tile(cap,'#ffe0a1')
    }
    marks.push(...tiles.sort((a,b)=>a[0]-b[0]).map(t=>t[1]));wire((x,y)=>coord(x,y,height(x,y)));
    results=[['小柱数量',v*v],['体积近似值',round(volume)],['绝对误差',round(Math.abs(volume-4/3))]]
   }
   if(n===11){
    const f=t=>[Math.cos(t),Math.sin(t),.7*t/pi-1.4],t=v*pi,p=f(t);
    line(series(220,i=>f(i*4*pi)),green,2,.3);line(series(220,i=>f(i*t)),blue,4);
    line([p,[p[0]-.7*p[1],p[1]+.7*p[0],p[2]]],orange,3,1,true);dot(p);results=[['转过圈数',round(v/2)],['累计功',round(t)],['高度 z',v]]
   }
   if(n===12){
    const pts=series(1000,i=>{let x=(2*i-1)*pi,y=0;for(let k=1;k<=v;k++)y+=4/pi*Math.sin((2*k-1)*x)/(2*k-1);return (30+480*i).toFixed(2)+','+(215-y*108).toFixed(2)});
    marks.push(`<path d="M24 215H520M270 36V392" stroke="${neutral}"/><path d="M30 323H270 M270 107H510" stroke="${blue}" stroke-width="3" fill="none" stroke-dasharray="7 5"/><polyline points="${pts.join(' ')}" fill="none" stroke-width="2.6" stroke="${orange}"/><g fill="${neutral}" font-size="18"><text x="18" y="236">−π</text><text x="500" y="236">π</text><text x="248" y="236">0</text><text x="247" y="112">1</text><text x="278" y="330">−1</text></g>`);
    results=[['最高谐波次数',2*v-1],['S(0)',0]]
   }
   svg.innerHTML=`<defs><marker id="pointer" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="${orange}"/></marker></defs>`+marks.join('');
   $('#measure').innerHTML=results.map(([k,x])=>`<div><span>${k}</span><strong>${x}</strong></div>`).join('');
   for(let [key,u] of [['param',v],['yaw',angle],['tilt',pitch]])if($('#'+key)){$('#'+key).value=u;$('output[for="'+key+'"]').textContent=u+(key==='param'?'':'°')}
  }
  $$('.space-controls input').forEach(el=>el.oninput=()=>{v=+$('#param').value;if(n!==12){angle=+$('#yaw').value;pitch=+$('#tilt').value}draw()});
  $('#geo-reset').onclick=()=>{angle=-35;pitch=28;v=start;draw()};
  if(n!==12){
   let drag;svg.style.touchAction='none';svg.style.cursor='grab';
   svg.onpointerdown=e=>{drag=[e.clientX,e.clientY,angle,pitch];svg.setPointerCapture(e.pointerId)};
   svg.onpointermove=e=>{if(!drag)return;angle=Math.round(((drag[2]+(e.clientX-drag[0])*.6+540)%360)-180);pitch=Math.min(80,Math.max(5,Math.round(drag[3]-(e.clientY-drag[1])*.4)));draw()};
   svg.onlostpointercapture=()=>drag=null
  }
  draw()
 }
 return {name,show}
})();
