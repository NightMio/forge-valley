// 界面符号与山谷均为程序绘制，不依赖贴图、字体文件或网络。
const $=id=>document.getElementById(id),sprites={};
// 每个地标绑定自己的建设记录，跳过某台机器也不会错画别的建筑。
// 基地按地块迭代：只有真实拥有后继设备时才用新建筑顶替旧建筑/占地；只改画面，绝不动存档里的设备。
function landmarks(){return {
 village:!!have('工作台'),mine:!!hist('燧石镐'),kiln:!!have('熔炉'),smith:!!hist('铁锤'),
 steam:!!have('小型燃煤锅炉'),alloy:!!have('蒸汽合金炉'),hammer:!!have('蒸汽锻造锤'),extract:!!have('蒸汽提取机'),
 brick:!!have('砖高炉'),steel:!!hist('钢锭'),circuit:!!hist('基础电子电路'),
 grid:!!have('LV 蒸汽涡轮'),wire:!!have('LV 线材轧机'),coil:!!hist('铜线','轧线'),mill:!!have('LV 卷板机'),sheet:!!hist('钢板','卷板'),
 ebf:!!have('电力高炉'),mv:!!have('MV 蒸汽涡轮'),still:!!have('MV 蒸馏塔'),cool:!!have('循环冷却塔'),hv:!!have('HV 蒸汽涡轮'),
 ship:['一级火箭','二级火箭','三级火箭','四级火箭'].reduce((k,n,i)=>have(n)||have(['月球航线','火星航线','小行星航线','内行星航线'][i])?i+1:k,0),
 pad:!!have('火箭发射台'),route:!!have('月球航线'),freeze:!!have('真空冷冻机'),
 pboiler:!!have('高压蒸汽锅炉'),sboiler:!!have('大型钢锅炉'),mvmill:!!have('MV 卷板机'),
 ev:!!have('EV 蒸汽涡轮'),iv:!!have('IV 蒸汽涡轮'),
 lcr:!!have('大型化学反应釜'),clean:!!have('洁净室'),drill:!!have('矿石钻机'),
 assembly:!!have('装配线'),molec:!!have('大型分子装配器'),
 me:!!(have('ME 控制器')||have('ME 终端')||have('ME 驱动器')||have('能量接收器')||have('ME 箱')||have('ME 合成 CPU')),
 mecpu:!!have('ME 合成 CPU'),
 circ:have('IV 电路组装机')?5:have('EV 电路组装机')?4:have('HV 电路组装机')?3:have('MV 电路组装机')?2:have('LV 电路组装机')?1:0,
 furn:have('强导压炉改装')?4:have('超高压炉改装')?3:have('高压炉改装')?2:have('坎塔尔线圈组')?1:0
}}
// 时间只读自存档；装饰动画使用独立时钟，绝不推进生产或采集。
let artKey='',paintValley,showingPlace='';
function scene(){
 const c=$('valley');if(!c.clientWidth||!c.clientHeight)return;
 const w=Math.max(1,Math.min(1536,Math.round(c.clientWidth/c.clientHeight*86))),place=S.place||'基地';
 const town=place==='月球'?{moon:true,station:!!have('月面观测站')}:place==='基地'?landmarks():{place},key=JSON.stringify(town)+':'+w;
 if(artKey!==key){
  c.width=w*2;c.height=172;
  showingPlace=place;
  c.setAttribute('aria-label',town.moon?'月球表面，远眺地球与着陆器':town.place?place+' · 远行风景':'山谷工厂，随建设进度扩张，昼夜交替');
  paintValley=buildValley(c,w,town);
  if(!artKey)animateValley(c);
  artKey=key;
 }
 paintValley();
}
const quietValley=window.matchMedia('(prefers-reduced-motion: reduce)');
function animateValley(c){
 let visible=true,frame=0,timer=0;
 function resume(){
  cancelAnimationFrame(frame);clearTimeout(timer);
  if(document.hidden||!visible)return;
  frame=requestAnimationFrame(()=>{
   // 仅旅行抵达时也能切换画面，不依赖有工单刚好完工。
   if(showingPlace!==(S.place||'基地'))scene();else paintValley();
   timer=setTimeout(resume,quietValley.matches?800:65);
  });
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(c);
 document.addEventListener('visibilitychange',resume);resume();
}
function valleyClock(day){
 const minute=(Math.floor(day*1440)+360)%1440,clock=$('valleyTime'),period=$('valleyPeriod');
 const text=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
 if(clock.textContent!==text){clock.textContent=text;period.textContent=minute>=300&&minute<480?'清晨':minute>=480&&minute<1020?'白昼':minute>=1020&&minute<1140?'黄昏':'夜晚'}
}
function buildValley(c,w,town){
 // 保留地标的 86 格坐标；每格拆为 2×2 像素。缩小镇区时仍让笔触对齐像素边界。
 const plan=town.moon||town.place?null:valleyPlan(town,w);
 const mid=Math.floor(w*.5),scale=town.moon?Math.min(1,w/300):plan?.sx||1,screen=c.getContext('2d');
 const smokestacks=[],lights=[],flames=[],movers=[];
 let vertical=0;
 function layer(){const a=document.createElement('canvas');a.width=c.width;a.height=c.height;return a}
 const hills=layer();
 let g=hills.getContext('2d'),seed=37,zoom=1;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function b(x,y,W,H,col){
  const X=2*(mid+(x-mid)*zoom),Y=2*(68+(y-68)*(vertical||zoom)),l=Math.round(X),t=Math.round(Y);
  g.fillStyle=col;g.fillRect(l,t,Math.max(1,Math.round(X+W*zoom*2)-l),Math.max(1,Math.round(Y+H*(vertical||zoom)*2)-t));
 }
 function line(x,y,X,Y,col){const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))*2));for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,.75,.75,col)}
 if(town.moon){
  // 月面只缓存一张背景，星空无云，地平线上保留地球和着陆航标。
  const metal='#e1e7ee',shade='#8595ac',edge='#252941',gold='#f8af4a',glass='#77d7fa';
  b(0,0,w,86,'#090f25');
  for(let i=0;i<w*.65;i++)b(rand()*w,rand()*49,i%6?.5:1,.5,i%2?'#879ac2':'#eeeefa');
  const earth=w*.24;
  disc(earth,18,15,'#284878');disc(earth,18,14,'#78cbea');disc(earth,18,12.5,'#367dc8');
  for(const [dx,y,W,H] of [[-10,12,12,3],[-9,15,7,3],[-5,18,7,3],[-3,21,4,6],[6,13,5,6],[4,19,6,4]])b(earth+dx,y,W,H,'#84b873');
  for(const [dx,y,W] of [[-8,9,14],[-10,11,7],[-11,16,9],[1,14,7],[-6,21,15],[-4,27,8]])b(earth+dx,y,W,1.5,metal);
  for(let x=-30;x<w+60;x+=52)mountain(x,33+rand()*12,51,'#8589a5','#464e73',false);
  for(let x=0;x<w;x+=.5){let y=53+2*Math.sin(x/18)+rand();b(x,y,.5,36,'#aeb2c2');b(x,y,.5,2,'#d7dae0');b(x,y+5,.5,8,'#878da4')}
  for(let i=0;i<w;i++)b(rand()*w,57+rand()*28,1+rand()*4,.5,i%2?'#737995':'#d0d6e2');
  for(let i=0;i<w/15;i++){
   const x=rand()*w,y=56+rand()*27,d=3+rand()*10;
   b(x-d,y,d*2,2,shade);b(x-d+2,y-1,d*2-4,2,'#4e536c');b(x-d+2,y+2,d*2-4,1,metal);
  }
  zoom=scale;
  const x=mid-41;
  b(x-23,65,68,2,'#6d7089');b(x-14,38,28,19,edge);b(x-12,39,24,16,gold);b(x-8,39,4,16,'#ffd98e');
  b(x-10,27,20,13,edge);b(x-8,28,16,10,metal);b(x-6,24,12,4,metal);b(x-7,30,14,5,edge);b(x-6,31,5,2,glass);b(x+1,31,4,2,glass);
  for(const side of [-1,1]){line(x+side*10,47,x+side*21,65,edge);line(x+side*6,56,x+side*21,64,edge);b(x+side*21-4,64,8,2,edge);b(x+side*11-2,42,4,10,metal)}
  for(let j=0;j<10;j++)b(x-3,46+j*2,6,1,edge);
  b(x+5,16,1,9,metal);b(x+4,15,3,2,'#f06943');b(x+31,36,1,30,edge);b(x+32,36,13,8,'#d5462a');b(x+32,36,4,8,gold);
  if(town.station){
   const X=mid+87;disc(X,46,17,metal);b(X-19,46,38,19,edge);b(X-17,48,34,12,shade);
   for(let i=-1;i<=1;i++)b(X-3+i*10,51,6,4,glass);
   line(X,33,X+5,28,edge);line(X-2,23,X+12,33,metal);line(X+5,28,X+10,20,edge);b(X+9,19,3,2,gold);
  }
  for(let i=0;i<(town.station?1:3);i++){
   const X=mid+30+i*30;b(X+11,47,2,18,edge);b(X,43,26,13,metal);
   for(let j=0;j<8;j++)b(X+1+j%4*6,44+Math.floor(j/4)*6,5,5,j%3?'#38539d':'#456ebe');
  }
  zoom=1;g=screen;
  return function paintMoon(){
   const day=S.day||0,t=quietValley.matches?0:performance.now()/1000;
   valleyClock(day);g.drawImage(hills,0,0);
   g.globalAlpha=.15*(1-Math.sin(day*Math.PI*2));b(0,0,w,86,'#080e32');g.globalAlpha=1;
   zoom=scale;
   b(x+4,15,3,2,Math.sin(t*3)>0?'#ffc881':'#c24639');
   const rover=mid+Math.sin(t*.22)*Math.min(111,w/scale*.4);
   b(rover-12,78,29,1,'#625f78');b(rover-10,69,20,6,edge);b(rover-9,70,18,4,metal);b(rover+3,65,6,5,edge);b(rover+5,66,3,2,glass);
   b(rover-5,63,1,7,edge);b(rover-7,62,5,2,gold);
   for(let i=-1;i<=1;i++){b(rover+i*7-2,74,5,5,edge);b(rover+i*7-1,75,3,3,shade)}
   zoom=1;
  };
 }
 // 露天地点共用同一套天体与天气，地形种子独立，避免影响原山谷纹理。
 seed=59;
 const stars=Array.from({length:Math.ceil(w/4)},()=>[rand()*w,rand()*35,rand()*6]);
 const clouds=Array.from({length:Math.ceil(w/66)+2},(_,i)=>({
  x:i*65+rand()*20,y:6+rand()*17,v:.9+rand()*1.1,
  lobes:Array.from({length:7},()=>[rand()*6+1.5,rand()*6+5])
 }));
 const ripples=Array.from({length:Math.ceil(w/10)},()=>[rand()*w,58+rand()*5,rand()*7]);
 if(town.place){
  seed=town.place.charCodeAt(0)+town.place.length;
  const paint=fieldScenery(town.place,w,hills,screen,{b,line,pine,mountain,disc,rand,sky});
  g=screen;return paint;
 }
 seed=37;
 const village=layer(),land=layer(),terrain=land.getContext('2d');
 function mountain(x,y,a,lit,shade,snow){
  for(let i=-a;i<a;i+=.5){
   const t=Math.abs(i)/a,top=y+t*(63-y)+1.5*Math.sin(i/4)+Math.sin(i/1.7)*.6+rand(),sun=i<Math.sin(top/3)*3;
   b(x+i,top,.5,68-top,sun?lit:shade);
   const ridge=top+2+Math.abs(Math.sin(i/7))*10+rand()*2;
   if(ridge<52)b(x+i,ridge,.5,54-ridge,sun?'#effae31c':'#1e63741c');
   if(snow&&t<.19+rand()*.11)b(x+i,top,.5,Math.max(.5,9-32*t+Math.sin(i)*1.4+rand()*3),sun?'#fff8dc':'#c2e0dc');
  }
 }
 for(let x=-30;x<w+40;x+=70)mountain(x,15+rand()*13,73,'#a6cbc3','#78acb4',true);
 for(let x=0;x<w+60;x+=84)mountain(x,29+rand()*9,83,'#6daaa1','#508e8b',false);
 function pine(x,y,h,col,lit){
  b(x-.75,y-h*.6,1.5,h*.62,'#463e30');
  for(let i=0;i<h*.88;i+=.5){
   const branch=i/(h*.22)%1,d=(i/h*.7+.24)*h*.22*(.5+.6*branch)+rand()*.55;
   b(x-d,y-h+i,2*d+.5,.5,col);b(x-d,y-h+i,d*(.7+rand()*.45),.5,lit);
   if(rand()<.3)b(x-d+.5,y-h+i,d*.6,.5,'#c0d97738');
  }
 }
 for(let x=0;x<w;x+=2)pine(x,55+rand()*3,5+rand()*13,'#4c857d','#61a087');
 for(let x=0;x<w;x+=4)pine(x,58+rand()*3,8+rand()*15,'#326b63','#488972');
 b(0,56.5,w,11,'#5ca59d');b(0,57,w,1,'#357972');b(0,59,w,.5,'#ade0c8');
 for(let i=0;i<w;i++)b(rand()*w,58+rand()*8,rand()*9,.5,rand()>.5?'#86bfaf':'#4b928e');
 g=village.getContext('2d');
 for(let x=0;x<w;x+=.5){
  const y=64+Math.sin(x/21)*1.4+rand();
  b(x,y,.5,25,'#4b573a');b(x,y,.5,4,'#9db557');b(x,y,.5,1,'#d0d874');b(x,y+4,.5,3,'#708f48');b(x,y+9,.5,10,'#6b503a');b(x,y+12+rand()*3,.5,10,'#4e4035');
 }
 for(let i=0;i<w;i++)b(rand()*w,66+rand()*18,1+rand()*3,.5,['#b2bd59','#d0b065','#342f29','#885e3b'][i%4]);
 const left=mid+plan.left*scale,right=mid+plan.right*scale;
 for(let x=0;x<w;x+=8+rand()*10)if(x<left-26||x>right+26)pine(x,69,15+rand()*25,'#214f44','#367255');
 zoom=scale;vertical=plan.sy;
 valleyTown(town,plan,mid,w,{b,line,move:movers,smoke:smokestacks,light:lights,fire:flames});
 c.setAttribute('aria-label','山谷基地 · '+plan.lots.map(l=>l.name).join('、'));
 zoom=1;vertical=0;
 for(let i=0;i<8;i++){const x=i%2?w-rand()*w*.04:rand()*w*.04;if(x<left-18||x>right+18)pine(x,87,29+rand()*30,'#183e35','#245341')}
 // 仅在尺寸或建设阶段改变时生成纹理，逐帧只合成图层和少量动态笔触。
 function disc(x,y,r,col){for(let j=-r;j<=r;j+=.5){const a=Math.sqrt(r*r-j*j);b(x-a,y+j,a*2+.5,.5,col)}}
 function sky(day,t,night,dusk,look){
  // 天空分阶渐变，朝霞和晚霞在地平线附近最浓。
  const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  let top=blend(blend([81,170,204],[108,100,157],dusk),[15,25,58],night);
  let low=blend(blend([255,242,188],[255,166,92],dusk),[67,100,135],night);
  if(look){const hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];top=blend(top,hx(look.sky[0]),.72);low=blend(low,hx(look.sky[1]),.72)}
  if(town.place)b(0,43,w,43,'rgb('+low.map(Math.round).join(',')+')');
  for(let y=0;y<45;y+=1.5)b(0,y,w,1.5,'rgb('+blend(top,low,y/42).map(Math.round).join(',')+')');
  if(night>.05||look?.stars)for(const [x,y,k] of stars){
   g.globalAlpha=Math.max(night,look?.stars?.6:0)*(.68+.29*Math.sin(k+t*1.5));b(x,y,k>5?1:.5,.5,'#fff9d4');if(k>5.8)b(x,y-.5,.5,1.5,'#fffce5');
  }
  const moon=day>=.5,p=(day% .5)*2,x=w*(.1+p*.8),y=29-19*Math.sin(p*Math.PI);
  g.globalAlpha=Math.min(1,p*18,(1-p)*18);const glow=moon?'#c2efff':'#ffe086';
  disc(x,y,15,glow+'20');disc(x,y,11,glow+'38');disc(x,y,moon?6:7.5,moon?'#e6f5ff':'#fff8cf');
  if(moon){disc(x+2,y-1,1.5,'#bfd6e9');disc(x-2,y+2,1,'#bfd6e9')}
  if(!look?.airless)for(const cloud of clouds){
   const x=(cloud.x+t*cloud.v)%(w+95)-52,y=cloud.y;
   g.globalAlpha=(.55+.15*cloud.v)*(1-.75*night);
   b(x-5,y+1,47,1.5,'#e6f0e6');b(x+6,y+3,23,.5,'#edf6ea');
   cloud.lobes.forEach(([h,d],i)=>{b(x+i*5,y-h,d,h+1,'#fff4de');b(x+i*5+1,y-h-1,d-3,1,'#fffde9')});
  }
  // 山脊上空的归鸟。
  g.globalAlpha=1-night;
  if(!look&&!look?.airless)for(let i=0;i<5;i++){
   const x=(t*5+w*.3)%(w+50)-i*6,y=10+Math.sin(t*.35)*2+Math.abs(i-2)*2,dy=Math.sin(t*4+i);
   line(x-2,y-dy,x,y,'#425660');line(x,y,x+2,y-dy,'#425660');
  }
  g.globalAlpha=1;
 }
 function industry(t,night,dusk){
  zoom=scale;vertical=plan.sy;
  for(const [x,y] of smokestacks)for(let i=0;i<7;i++){
   const p=((t*.21+i/7+x)%1+1)%1,a=x+p*p*12+Math.sin(p*7+x)*p*2,d=1.1+5*p;
   g.globalAlpha=.65*(1-p);b(a-d,y-p*17,d*2,d,'#f3f2de');b(a-d*.6,y-p*17-d*.35,d,d*.5,'#ffffff');
  }
  g.globalAlpha=1;
  for(const step of movers)step(t);
  zoom=1;vertical=0;g.globalCompositeOperation='source-atop';
  if(dusk>0){g.globalAlpha=.17*dusk;b(0,0,w,86,'#ff8753')}
  if(night>0){g.globalAlpha=.58*night;b(0,0,w,86,'#0b163c')}
  g.globalCompositeOperation='source-over';zoom=scale;vertical=plan.sy;
  for(const [x,y,d,h,c,rate] of lights){
   const pulse=rate?.62+.36*Math.sin(t*rate+x+y):1;
   g.globalAlpha=night*pulse*.13;b(x-1,y-1,d+2,h+2,c);
   g.globalAlpha=(rate?.58+night*.4:night*.88)*pulse;b(x,y,d,h,c);
  }
  g.globalAlpha=1;
  for(const [x,y,d] of flames){
   b(x-d/2,y-2,d,2,'#ff7027');for(let j=1;j<d-1;j+=1.5){const h=2.7+Math.sin(t*6+j+x)*1.4;b(x-d/2+j,y-h,1.5,h,'#ffb731');b(x-d/2+j,y-h*.6,1,h*.6,'#fff49f')}
   b(x-d*.8,y-6,d*1.6,8,'#ff993323');
  }
  zoom=1;vertical=0;
  if(town.route){
   const x=w*.39+Math.sin(t*.09+1)*w*.26,y=5+2*Math.cos(t*.18);
   b(x-7,y,15,1,'#394958');for(const i of [-7,3]){b(x+i,y-1,5,3,'#1c4157');b(x+i+.5,y-.5,4,1.5,'#76a5de')}
   b(x-1.5,y-1.5,3,4,'#fff1a6');b(x-1,y-1,2,2,'#eea046');
  }
 }

 g=screen;
 return function paint(){
  const day=S.day||0,t=quietValley.matches?0:performance.now()/1000;
  const sun=Math.sin(day*2*Math.PI),night=Math.min(1,Math.max(0,.26-sun*2.6)),dusk=Math.max(0,1-Math.abs(sun)*2.5);
  valleyClock(day);
  sky(day,t,night,dusk);
  g=terrain;g.clearRect(0,0,c.width,c.height);
  g.drawImage(hills,0,0);
  for(const [x,y,k] of ripples)b(x+Math.sin(t+k)*2,y,3+Math.sin(t*1.7+k)*2,.5,'#b6ead5');
  g.drawImage(village,0,0);
  industry(t,night,dusk);
  g=screen;g.drawImage(land,0,0);
  if(night>0)for(let i=0;i<10;i++){
   g.globalAlpha=night*(.5+.5*Math.sin(t*2+i));b((i*107)%w+Math.sin(t+i)*4,69+Math.sin(t*.6+i)*5,1,1,'#fff79a');
  }
  g.globalAlpha=1;
 };
}

// orbits.js 的 11 颗星体各有独立气候与地表：只影响天空配色/星点/云雾，不写任何存档。
const orbitScenery={
 火星:{sky:['#8a3f2a','#f0aa6a'],stars:false,airless:false},
 火卫一:{sky:['#141925','#5f544b'],stars:true,airless:true},
 火卫二:{sky:['#1b1822','#7d614a'],stars:true,airless:true},
 小行星带:{sky:['#060b1c','#253555'],stars:true,airless:true},
 谷神星:{sky:['#0f1626','#566573'],stars:true,airless:true},
 木卫二:{sky:['#12304a','#8fc6d8'],stars:true,airless:false},
 木卫四:{sky:['#101826','#617287'],stars:true,airless:true},
 罗斯128b:{sky:['#160a12','#5c1f2e'],stars:true,airless:true},
 木卫一:{sky:['#2b1a12','#d99a38'],stars:false,airless:false},
 金星:{sky:['#5f3418','#e0a24a'],stars:false,airless:false},
 水星:{sky:['#3d4652','#e7d3a8'],stars:true,airless:true}
};
// 各处地形只画入一张离屏图，逐帧叠加天气、流体与活动物件。发光物独立于暮色遮罩。
function fieldScenery(place,w,land,screen,{b,line,pine,mountain,disc,rand,sky}){
 const mid=w/2,ink='#263d43',lit='#fff2c4',wood='#834c31',motions=[],glows=[],sin=Math.sin,cos=Math.cos;
 const cave=place==='矿洞',deep=place==='深层矿洞',geo=place==='晶洞',hell=place==='下界',rift=place==='末地';
 const open=!(cave||deep||geo||hell||rift);
 const dust=Array.from({length:Math.ceil(w/6)},()=>[rand()*w,rand()*86,rand()*6.28,rand()+.5]);
 function ripple(y,h,color,speed=2){
  motions.push(t=>{for(const [x,k,p,d] of dust)b((x+t*speed*d)%(w+12)-6,y+k*h/86+sin(t+p)*.7,2+3*d+sin(t*2+p),.7,color)});
 }
 function terrain(y,amp,top,body,shade){
  for(let x=0;x<w;x+=.5){const h=y+amp*(sin(x/29)+.53*sin(x/12))+rand();b(x,h,.5,88-h,body);b(x,h,.5,1.5,top);b(x,h+3+rand()*2,.5,1,shade)}
 }
 function crystal(x,y,h,bright,dark){
  const a=h*.23;
  for(let i=-a;i<a;i+=.5){const tip=h-Math.abs(i)*1.65; b(x+i,y-tip,.5,tip,i<0?bright:dark);b(x+i,y-tip,.5,1.5,'#ffffffaa')}
  b(x-1,y-h+3,1,h*.55,'#ffffff80');
  glows.push(t=>{const p=.55+.45*sin(1.7*t+x);screen.globalAlpha=p;b(x-2,y-h+1,4,.5,lit);b(x,y-h-1,.5,4,lit);screen.globalAlpha=1});
 }
 function sandwing(t){
  // 星砂翼龙：扇形金翼、蓝绿眼、三叉冠和拖着星屑的长尾。击败后立即隐去。
  if((S.dragon||0)>=300)return;
  const x=mid+sin(t*.35)*Math.max(0,mid-65)*.76,y=30+sin(t*1.22)*5,flap=sin(t*3.6),edge='#603024',gold='#f2b74b',pale='#ffe598';
  for(let j=0;j<20;j++){
   const dx=sin(t*2-j*.23)*j*.61,dy=j*1.55;
   b(x+dx-2,y+dy,4,2.5,edge);b(x+dx-1,y+dy,2,2,gold);
   if(j>8)b(x+dx+5*sin(j*4+t),y+dy+3,1,.8,pale);
  }
  for(const d of [-1,1]){
   for(let i=0;i<39;i++){
    const X=x+d*(i+3),top=y-2-Math.min(i,19)*.64+Math.max(0,i-19)*.22+i*.27*flap;
    const depth=Math.max(1,(39-i)*.35+5*sin(i*.34)**2*Math.min(1,(39-i)/6));
    b(X,top,1,depth+2,edge);b(X,top+1,1,depth,i%9===1?'#b55f2f':i<19?'#db883b':gold);b(X,top+1,1,2,pale);
   }
   line(x+d*4,y-7,x+d*10,y-15,pale);line(x+d*3,y-8,x+d*5,y-17,gold);
   b(x+d*5-1,y+6,3,6,edge);b(x+d*5-1,y+9,3,2,gold);
  }
  b(x-5,y-6,11,15,edge);b(x-4,y-5,9,12,gold);b(x-2,y-3,5,10,pale);
  b(x-6,y-10,13,8,edge);b(x-5,y-9,11,6,gold);b(x-3,y-6,7,6,edge);b(x-2,y-5,5,4,pale);
  for(const d of [-1,1]){b(x+d*4-1,y-7,3,2,'#203f49');b(x+d*4,y-7,1,1,'#78fff1')}
  b(x,y-14,1,7,pale);
 }
 if(rift){
  b(0,0,w,86,'#100e2a');
  for(let i=0;i<w;i++){
   const x=rand()*w,y=37+sin(x/95)*15+(rand()-.5)*30;
   b(x,y,rand()*17,2,'#965fdf16');b(x,rand()*78,.7,.5,'#d0c0ff');
  }
  disc(w*.22,21,12,'#a086ee23');disc(w*.22,21,9,'#957bd5');disc(w*.22+3,19,9,'#251b45');
  function island(x,y,r){
   for(let i=-r;i<r;i++){
    const a=1-Math.abs(i)/r,h=2+a*r*.7+rand()*3,k=y-2*a+rand()*1.3;
    b(x+i,k,1,h,i<0?'#79547a':'#553e66');b(x+i,k,1,h*.57,'#bf9983');b(x+i,k,1,3,'#dfd29f');b(x+i,k,1,1,'#fff3bc');
   }
   for(let i=-1;i<=1;i++){const X=x+i*r*.38,h=r*(.3+rand()*.37);b(X,y-h,3,h,'#392748');b(X,y-h,1,h,'#ac89c9');b(X-1,y-h,5,2,'#ffcc77')}
  }
  for(let x=10;x<w;x+=58+rand()*45)island(x,45+rand()*20,12+rand()*17);
  island(w*.17,65,40);island(w*.81,69,48);
  glows.push(t=>{for(const [x,y,p] of dust){const k=(y+86-t*2%86)%86;screen.globalAlpha=.58+.4*sin(p+t*1.5);b(x+sin(t+p)*3,k,1,1,p>3?'#ffe2a2':'#c4b6ff')}screen.globalAlpha=1},sandwing);
 }else if(!open){
  const shadow=hell?'#431322':geo?'#191937':deep?'#17182a':'#28252c',wall=hell?'#842527':geo?'#393a69':deep?'#343042':'#635553';
  b(0,0,w,86,shadow);
  for(let i=0;i<w*1.6;i++)b(rand()*w,rand()*72,rand()*16+5,rand()*7+1,wall+'4a');
  for(let x=0;x<w;x+=.5){
   const h=6+Math.abs(sin(x/24))*8+9*Math.abs(sin(x/7))**8+rand()*2;
   b(x,0,.5,h,wall);b(x,0,.5,h*.62,shadow);b(x,h,.5,1,hell?'#cf4a28':geo?'#615697':'#807066');
  }
  terrain(67,3,geo?'#8b80cd':hell?'#d64c30':'#907765',wall,shadow);
  if(cave){
   for(let x=12;x<w;x+=75){
    b(x,11,6,58,shadow);b(x+1,12,3,56,wood);b(x-11,10,30,5,wood);b(x-11,11,30,1,'#d09757');
    for(const d of [-1,1])line(x+2,27,x+2+13*d,14,'#b67242');
    b(x+12,15,1,13,ink);b(x+9,26,7,10,shadow);
    glows.push(t=>{const f=sin(t*6+x);b(x+10,27,5,7,'#f4a235');b(x+11,29+f,3,4,lit);disc(x+12,31,10+f,'#ffb43622')});
    for(let j=0;j<15;j++)b(x+27+rand()*23,29+rand()*25,3,2,j%2?'#c96e43':'#94b5bf');
   }
   for(let x=0;x<w;x+=6)b(x,68,3,6,wood);b(0,68,w,2,'#bdb8aa');b(0,73,w,1,'#aaa39b');
   motions.push(t=>{const x=mid+(mid-32)*sin(t*.27);for(let i=-1;i<=1;i++){const X=x+18*i;b(X-8,58,16,9,ink);b(X-7,59,14,6,'#87969a');b(X-5,54,10,5,'#a66d48');b(X-6,66,4,4,shadow);b(X+2,66,4,4,shadow)}});
  }else if(geo){
   b(0,70,w,16,'#335778');ripple(71,13,'#88ecf3aa');
   for(let x=2;x<w;x+=9+rand()*20){const blue=rand()>.4;crystal(x,66+rand()*5,11+rand()*39,blue?'#7ce7f4':'#d9a4ff',blue?'#337db5':'#815cc2')}
   glows.push(t=>{for(const [x,y,p] of dust)b(x+sin(t+p)*2,(y+86-t*3%86)%86,1,1,'#9feeff9e')});
  }else{
   const y=hell?59:71;
   b(0,y,w,86-y,'#eb4723');b(0,y,w,3,'#ffd962');ripple(y+2,82-y,'#ffbf39',6);
   for(let x=14;x<w;x+=hell?63:127){
    const h=hell?8+rand()*10:3+rand()*4;
    b(x-4,12,h+8,y-9,'#ff532233');b(x,12,h,y-10,'#ed5c21');b(x+1,12,h*.4,y-10,'#ffb629');
    motions.push(t=>{for(let j=0;j<6;j++)b(x+1,13+(t*16+j*8+x)%(y-16),h*.6,2,'#ffec69')});
    if(hell){b(x+25,21,16,48,shadow);b(x+26,20,4,47,wall);b(x+20,18,26,5,'#4f2635');b(x+21,17,24,1,'#d66932')}
    else for(let i=0;i<4;i++)crystal(x+22+i*6,66,7+rand()*12,'#5aede3','#22799d');
   }
   if(hell)terrain(78,3,'#be4127',shadow,wall);
   glows.push(t=>{for(const [x,k,p,d] of dust){const a=(k+t*7*d)%60;screen.globalAlpha=1-a/60;b(x+4*sin(t+p),y-a,1,2,'#ffd258')}screen.globalAlpha=1});
  }
 }
 const look=orbitScenery[place];
 if(open&&look){
  // 11 颗星体各用独立地貌与活动景物：静景画入 land，活动与发光物登记到 motions/glows。
  switch(place){
   case '火星':{
    for(let x=-20;x<w+60;x+=68)mountain(x,27+rand()*9,73,'#c47757','#8c4336',false);
    terrain(62,4,'#e8a56d','#ad4e38','#7e332b');
    for(let i=0;i<w;i++)b(rand()*w,64+rand()*15,rand()*8+2,.5,i%2?'#f3bd84':'#8a3a2c');
    for(let x=18;x<w;x+=92+rand()*36){const h=12+rand()*12;b(x-3,66-h,7,h,'#7a352c');b(x-4,66-h-2,10,4,'#bd6b4a');b(x-1,66-h+1,2,h-2,'#d78b61')}
    b(w*.7,17,2,2,'#ffe2b6');b(w*.86,23,1,1,'#ffe2b6');
    motions.push(t=>{const X=(t*3+w*.3)%w;b(X-6,73,13,4,ink);b(X-4,69,9,4,'#d8d2c2');b(X-2,66,2,4,ink);b(X+2,66,3,3,'#5f9fd0');b(X-5,77,3,3,ink);b(X+2,77,3,3,ink)});
    motions.push(t=>{for(const [x,y,p,d] of dust){const X=(x+t*16*d)%(w+30)-15;b(X,64+y*.22+4*sin(t+p),7*d+2,.6,'#ffd9a855')}});
   }break;
   case '火卫一':{
    terrain(54,3,'#a89a88','#6f6157','#4c4240');
    for(let x=22;x<w;x+=72+rand()*28){const y=61+rand()*7,r=10+rand()*9;
     for(let j=-r;j<=r;j+=.8){const d=Math.sqrt(Math.max(0,r*r-j*j));b(x-d,y+j*.42,.5,.5,'#c1b3a0');b(x-d+1,y+j*.42+1,.5,.5,'#4e4540')}
     b(x-6,y,r*1.2,2,'#3d3532');b(x-4,y+1,r*.9,1,'#9d8f7e');
    }
    motions.push(t=>{for(let i=0;i<5;i++){const X=(w*.1+i*w*.18+7*sin(t*.5+i))%w,Y=64-((t*1.2+i*12)%40);b(X,Y,5,4,'#7a6c61');b(X+1,Y,3,2,'#b1a391')}});
   }break;
   case '火卫二':{
    terrain(57,3,'#d9b98c','#a37e5a','#6e523f');
    terrain(69,5,'#e5c79b','#b48b62','#7b5c45');
    for(let x=8;x<w;x+=52+rand()*25){const y=70+rand()*6;b(x-14,y,30,2,'#5d4534');b(x-10,y+1,24,1,'#f2d8ac');b(x-8,y-2,16,1,'#c69d70')}
    const cx=w*.62,cy=63;
    for(let j=-6;j<=6;j+=.8){const d=Math.sqrt(Math.max(0,36-j*j));b(cx-d,cy+j*.42,.5,.5,'#f5deb4');b(cx-d+1,cy+j*.42+1,.5,.5,'#5d4534')}
    motions.push(t=>{for(const [x,y,p,d] of dust){const X=(x+t*9*d)%w;b(X,62+y*.16,4*d,.6,'#f7e2bd55')}});
   }break;
   case '小行星带':{
    for(let i=0;i<w*.5;i++)b(rand()*w,18+rand()*42,1+rand()*2,.5,i%2?'#9fb5d955':'#c8d8f066');
    for(let i=0;i<7;i++){const x=rand()*w,y=18+rand()*32,r=4+rand()*8;b(x-r,y-r*.6,2*r,1.4*r,'#59647d');b(x-r+1,y-r*.6+1,r*1.4,r*.7,'#8492ac')}
    const bx=w*.62,by=55;
    for(let j=0;j<26;j++){const a=Math.sqrt(Math.max(0,1-((j-13)/15)**2))*18+rand()*3;b(bx-a,by-13+j,2*a,1.2,j<10?'#7d879c':'#4e566b')}
    for(let i=0;i<4;i++)crystal(bx-12+i*7,by+9,8+rand()*9,'#8fe6ff','#3b7ea8');
    for(let i=0;i<10;i++)b(rand()*w,60+rand()*20,3+rand()*5,2+rand()*3,'#3e475c');
    motions.push(t=>{const X=w*.3+8*sin(t*.4),Y=26+4*sin(t*.6);b(X-3,Y,6,4,ink);b(X-2,Y+1,4,2,'#d9d3c0');b(X-4,Y+2,8,1,'#e0a94f');b(X-1,Y+4,2,2,ink)});
    motions.push(t=>{for(let i=0;i<8;i++){const X=((t*6+i*53)%(w+20))-10;b(X,44+14*sin(i*1.7),3,2,'#7f8fa8')}});
   }break;
   case '谷神星':{
    terrain(60,3,'#d7dfe2','#8c8a90','#5a5862');
    for(let x=14;x<w;x+=46+rand()*20){const y=66+rand()*8;line(x,y,x+16+rand()*12,y-6-rand()*4,'#bfeef7');line(x+8,y-2,x+10+rand()*10,y+5,'#e9fbff')}
    for(let x=12;x<w;x+=40+rand()*28)crystal(x,68+rand()*4,8+rand()*15,'#d9f6ff','#7f9fb8');
    const dx=w*.28;
    b(dx-11,52,22,15,'#6c7f8c');b(dx-9,54,18,11,'#c7d5d8');b(dx-6,55,5,5,'#8fd6e6');b(dx+2,55,5,5,'#8fd6e6');b(dx-2,48,4,4,'#738b96');
    motions.push(t=>{for(const [x,y,p,d] of dust)b((x+t*2*d)%w,56+y*.25,1,1,'#eafcff88')});
   }break;
   case '木卫二':{
    terrain(58,2,'#d9f2f7','#8fc8dc','#5e9bb8');
    for(let x=0;x<w;x+=42+rand()*26){let px=x,py=62+rand()*8;for(let j=0;j<8;j++){const nx=px+4+rand()*5,ny=py+(rand()-.5)*5;line(px,py,nx,ny,'#b06a4d');px=nx;py=ny}}
    for(let x=20;x<w;x+=88+rand()*40){const y=60;line(x-9,y,x,y-9,'#6ba7c2');line(x+9,y,x,y-9,'#6ba7c2');b(x-9,y-4,19,4,'#47809f');
     motions.push(t=>{for(let j=0;j<9;j++){const p=(t*.55+j/9)%1;b(x+2.5*sin(t+j*2),y-p*24,1+p*2,1+p*2,p<.6?'#e8fbffaa':'#e8fbff55')}});
    }
    for(let x=0;x<w;x+=6)b(x,50+3*sin(x/33),2,8,'#a4d5e4');
    glows.push(t=>{for(let j=0;j<6;j++){screen.globalAlpha=.22+.14*sin(t+j);b(0,26+j*3,w,3,'#7fffea')}screen.globalAlpha=1});
   }break;
   case '木卫四':{
    terrain(59,4,'#d3e0e6','#8d9ca9','#5c6878');
    for(let x=15;x<w;x+=38+rand()*20){const h=13+rand()*18;b(x-3,68-h,6,h,'#9fb4c2');b(x-3,68-h,6,2,'#eef7fa');b(x+1,68-h+2,2,h-2,'#6e8194');b(x+5,68-h+8,3,h-8,'#b7c9d3')}
    for(let x=0;x<w;x+=30+rand()*20){const y=72+rand()*7;b(x,y,18+rand()*8,1,'#5c6d7e55')}
    motions.push(t=>{for(const [x,y,p,d] of dust){const a=(y+t*4*d)%40;screen.globalAlpha=.5-a/80;b(x,68-a,1,2,'#eaf6ff')}screen.globalAlpha=1});
   }break;
   case '罗斯128b':{
    glows.push(t=>{screen.globalAlpha=.55+.12*sin(t);disc(w*.78,20,14,'#ff6a4344');disc(w*.78,20,7,'#ff9a5c');disc(w*.78,20,4,'#ffe0b0');screen.globalAlpha=1});
    terrain(60,5,'#9a4c45','#5a262c','#33151d');
    for(let x=14;x<w;x+=40+rand()*24){const y=67+rand()*9;line(x,y,x+12+rand()*8,y-3+rand()*6,'#ff8b4a');line(x+3,y+1,x+8,y+4,'#ffd07c')}
    for(let x=10;x<w;x+=55+rand()*30)crystal(x,68+rand()*4,7+rand()*11,'#ff9d6a','#8a3038');
    glows.push(t=>{for(const [x,y,p,d] of dust){const a=(y+t*5*d)%50;screen.globalAlpha=1-a/50;b(x+3*sin(t+p),66-a,1,2,'#ffb066')}screen.globalAlpha=1});
   }break;
   case '木卫一':{
    terrain(56,4,'#f3d05a','#d5962f','#9a6422');
    terrain(70,5,'#ffdf6a','#b87428','#7c4a1c');
    for(let x=0;x<w;x+=.5){const y=74+3*sin(x/26)+rand();b(x,y,.5,12,'#ff5a1f');b(x,y,.5,2,'#ffd35c')}
    ripple(76,10,'#ffb347',5);
    for(let x=24;x<w;x+=80+rand()*40){const y=64+rand()*5;b(x-4,y-10,7,10,'#6c5a1f');b(x-2,y-13,3,4,'#c9b84a');
     motions.push(t=>{for(let j=0;j<8;j++){const p=(t*.45+j/8)%1;b(x+sin(p*6+x)*4,y-12-p*24,2+4*p,2+3*p,p<.5?'#fff3b766':'#ffe08a33')}});
    }
    motions.push(t=>{for(const [x,y,p,d] of dust)b((x+t*10*d)%w,50+y*.3,3*d,.6,'#ffe17a55')});
   }break;
   case '金星':{
    terrain(60,4,'#d9a45c','#8e5c2e','#5f3c20');
    terrain(72,5,'#e6b96e','#7d4f28','#4b2e1a');
    for(let x=10;x<w;x+=44+rand()*24){const y=68+rand()*8;b(x,y-4,26,6,'#5c3c24');b(x+2,y-5,20,2,'#a9763f');b(x+4,y-1,16,1,'#3a2416')}
    motions.push(t=>{for(let j=0;j<6;j++){const X=((t*5+j*87)%(w+80))-40;b(X,30+j*5,70,3,'#ffd27a18')}});
    glows.push(t=>{const k=sin(t*2.3)*sin(t*.7);if(k>.93){const X=w*(.3+.4*((t*.13)%1)),Y=12+8*sin(t);line(X,Y,X+5,Y+9,'#fff7d0');line(X+5,Y+9,X+2,Y+18,'#fff7d0')}});
    motions.push(t=>{for(let i=0;i<w/6;i++)b((i*67+t*90)%w,20+((i*37+t*120)%40),.6,4,'#fff0b055')});
   }break;
   case '水星':{
    terrain(58,4,'#b9b6b2','#7d7a78','#4d4a4c');
    terrain(70,4,'#cac6bf','#8a8580','#5a5554');
    for(let x=16;x<w;x+=42+rand()*22){const y=64+rand()*10,r=5+rand()*8;
     for(let j=-r;j<=r;j+=.8){const d=Math.sqrt(Math.max(0,r*r-j*j));b(x-d,y+j*.45,.5,.5,'#e2ded6');b(x-d+1,y+j*.45+1,.5,.5,'#5d5858')}
    }
    glows.push(t=>{disc(w*.2,16,12,'#fff0b955');disc(w*.2,16,7,'#fffbe6');screen.globalAlpha=.28+.08*sin(t);b(0,54,w,20,'#ffe2a022');screen.globalAlpha=1});
    motions.push(t=>{for(let i=0;i<4;i++){const X=(t*3+i*97)%w;b(X,72,3,2,'#4c4849');b(X+1,71,2,1,'#8d8884')}});
   }break;
  }
 }else if(open){
  const snow=place==='雪山',sea=place==='海洋',river=place==='河流',salt=place==='盐湖',swamp=place==='沼泽';
  const canyon=place==='峡谷',mesa=place==='赤土高地',oil=place==='油田',desert=place==='沙漠',duskwood=place==='暮色森林',forest=place==='森林';
  const arid=desert||oil||mesa||canyon,water=sea||river||salt||swamp;
  function broadleaf(x,y,h){
   const trunk=duskwood?'#372749':'#4e4337',bright=duskwood?'#a383cc':swamp?'#8b9e58':'#86b653',leaf=duskwood?'#624e9f':swamp?'#4a6e56':'#367857';
   b(x-3,y-h,6,h,trunk);b(x-2,y-h,1,h,'#c38b5e');
   for(let i=-2;i<=2;i++){
    const X=x+i*6,Y=y-h+Math.abs(i)*4;
    line(x,y-h*.38,X,Y,trunk);disc(X,Y,9,leaf);disc(X-2,Y-4,6,bright);
    for(let k=0;k<8;k++)b(X-6+rand()*11,Y-7+rand()*9,2,1,k%2?'#fff49b55':'#142e4444');
    if(swamp||duskwood)for(let j=0;j<3;j++)b(X+j*2,Y+4,1,8+rand()*12,leaf);
   }
   line(x-9,y,x,y-6,trunk);line(x+9,y,x,y-6,trunk);
  }
  function bluff(x,y,r){
   for(let j=0;j<85-y;j++){
    const a=r+Math.floor(j/9)*3+Math.floor(rand()*2),shade=['#f2b67b','#a74e39','#d67c4a','#ec9f57','#a33e31'][Math.floor(j/4)%5];
    b(x-a,y+j,2*a,1,shade);b(x+a*.27,y+j,a*.73,1,'#631e3666');b(x-a,y+j,2,1,'#ffdb9888');
   }
   b(x-r-2,y-1,2*r+4,2,'#ffda8e');
  }
  // 不同气候带共用远景轮廓，疏密、海拔和材质随区域变化。
  if(!sea)for(let x=-26;x<w+80;x+=77){
   const y=snow?8+rand()*14:arid?32+rand()*12:24+rand()*15;
   mountain(x,y,87,arid?'#d99777':snow?'#cfe2ec':duskwood?'#9283bc':'#83b6ab',arid?'#b77059':snow?'#829bb9':duskwood?'#646898':'#588fa1',snow);
  }
  if(!arid&&!sea&&!salt)for(let x=0;x<w;x+=3)pine(x,57+rand()*5,5+rand()*(snow?10:15),duskwood?'#504879':'#417669',snow?'#cdeaef':duskwood?'#7761a0':'#64a17c');
  if(water){
   const y=sea?40:swamp?59:54,base=sea?'#247eac':river?'#4dabc1':salt?'#74cdce':'#4d8373';
   b(0,y,w,86-y,base);b(0,y,w,1,'#d8eee4');
   for(let i=0;i<w*.8;i++)b(rand()*w,y+rand()*(86-y),2+rand()*17,.5,i%2?'#f9fff436':'#19355326');
   ripple(y+1,84-y,'#c7faff99',river?9:sea?4:1);
   if(!swamp)motions.push((t,night)=>{
    const sunX=w*(.1+(S.day||0)% .5*1.6);
    for(let i=0;i<16;i++)b(sunX+sin(t+i*5)*(i*.67+2)-3,y+1+i*1.3,5+i/3,.5,night>.5?'#bef3ff99':'#ffefb688');
   });
  }
  if(sea){
   const x=w*.18;
   for(let i=0;i<11;i++){b(x-15-i,42+i,30+i*2,1,'#476070');b(x-14-i,42+i,15+i,1,'#697e7a')}
   for(let j=0;j<26;j++){const r=3+Math.floor(j/8);b(x-r,17+j,2*r,1,j%12<6?'#edecda':'#bb403b')}
   b(x-6,11,12,7,ink);b(x-3,12,6,4,lit);b(x-4,9,8,2,'#b74138');b(x-1,7,2,3,ink);
   motions.push(t=>{
    const X=w*(.6+.23*sin(t*.15)),Y=59+2*sin(t*2);
    b(X-15,Y,31,3,wood);b(X-11,Y+3,23,2,ink);b(X,Y-22,1,23,ink);
    for(let i=0;i<17;i++){b(X-i*.72,Y-20+i,1+i*.72,1,lit);b(X+2,Y-20+i,1+i*.53,1,'#e8a353')}
    b(X-12,Y+5,23,1,'#b7efff');
   });
   glows.push((t,night)=>{const s=sin(t*1.55);screen.globalAlpha=.4+night*.6;b(x-2,12,4,4,lit);for(let j=0;j<50;j++)b(x+2*j*s,14-j*.1,2,1+j*.2,'#fff8c51c');screen.globalAlpha=1});
  }else if(salt){
   terrain(79,2,'#fff8eb','#e3bdb3','#c38aa2');
   for(let x=6;x<w;x+=33+rand()*51){
    const y=60+rand()*13;b(x-12,y,32,2,'#f8ecdb');b(x-6,y+2,20,1,'#fff7e5');
    for(let j=-1;j<2;j++)crystal(x+j*6,y,5+rand()*14,'#fff5e5','#d8b5ca');
   }
  }else if(river){
   terrain(79,4,'#b8ce69','#5c884d','#7ca552');
   for(let x=0;x<w;x+=28+rand()*11){const y=74+rand()*4;b(x-5,y,13,4,'#586f66');b(x-3,y-1,8,2,'#99aca1');for(let j=0;j<4;j++)b(x+j*2,y-6-rand()*6,1,10,'#7ea340')}
   const x=w*.35;
   for(const d of [-1,1]){b(x+24*d-2,36,5,22,wood);b(x+24*d-1,36,1,21,'#e1a360')}
   for(let i=-38;i<=38;i++){const h=43+i*i*.005;b(x+i,h,1,4,wood);b(x+i,h,1,1,'#ffc679');b(x+i,h-6,1,1,ink);if(i%6===0)b(x+i,h-6,1,6,wood)}
   motions.push(t=>{for(let i=0;i<4;i++){const X=(i*w*.25+11*t)%w,Y=66+4*sin(t+i);b(X,Y,6,2,'#ef9850');b(X-2,Y-.6,2,3,wood);b(X+4,Y,1,1,ink)}});
  }else if(swamp){
   for(let x=12;x<w;x+=54+rand()*43)broadleaf(x,60+rand()*7,21+rand()*18);
   for(let x=0;x<w;x+=10+rand()*13){const y=69+rand()*13;b(x,y,9,2,'#315c4d');b(x,y-1,6,2,'#85b959');if(rand()>.45)b(x+3,y-3,3,2,'#eb9eac')}
   motions.push(t=>{for(let i=0;i<10;i++){const X=(w+51*i+t*3)%(w+48)-45;b(X,45+5*sin(i+t*.25),46,3,'#d6f7ba21')}});
  }else if(canyon){
   b(0,63,w,23,'#4e9ca3');ripple(65,10,'#c1fbf0',6);
   for(let x=0;x<w;x+=43)if(Math.abs(x-mid)>w*.22)bluff(x,16+rand()*17,15+rand()*14);
   const len=Math.floor(w*.24);
   for(let i=-len;i<=len;i++){
    const y=42+11*(1-(i/len)**2);b(mid+i,y,1,3,wood);b(mid+i,y-8,1,1,ink);if(i%6===0)b(mid+i,y-8,1,9,ink);
   }
   for(const d of [-1,1]){const x=mid+d*len;b(x-2,29,4,21,wood);b(x-1,29,1,19,'#e5c16d')}
   motions.push(t=>{for(let i=0;i<5;i++){const x=mid+(i-2)*10;b(x,48,5,6+sin(t*3+i),'#bc4534');b(x,48,4,1,lit)}});
  }else if(arid){
   if(mesa)for(let x=12;x<w;x+=55+rand()*36)bluff(x,17+rand()*25,8+rand()*14);
   terrain(54,5,mesa?'#ffc07e':'#f8cf7f',mesa?'#b8593c':'#d6944d','#b27144');
   terrain(69,5,oil?'#c4af8a':mesa?'#ef9d55':'#ffdf99',oil?'#9a7756':mesa?'#944234':'#e7ad55','#ab7240');
   if(oil){
    for(let x=30;x<w;x+=100){
     b(x-24,70,58,3,ink);b(x-14,67,32,4,'#46444a');line(x-10,67,x,40,ink);line(x+12,67,x,40,ink);
     b(x+19,53,4,17,ink);b(x+17,54,8,3,'#ad4e34');
     motions.push(t=>{
      const a=6*sin(t*1.55+x);line(x-18,41-a,x+22,41+a,ink);line(x-18,42-a,x+22,42+a,ink);
      b(x-18,39-a,7,7,'#8c4032');b(x+20,37+a,5,10,ink);b(x+21,39+a,3,6,'#df7832');b(x+22,46+a,1,15-a,ink);
      line(x-15,45-a,x-12,60+a,ink);b(x-15,58+a,6,6,'#5a4940');
     });
    }
    for(let i=0;i<w/42;i++)b(rand()*w,75+rand()*8,rand()*23+5,2,'#382d35');
   }else{
    for(let x=9;x<w;x+=44+rand()*49){
     const y=65+rand()*12,h=9+rand()*12;b(x,y-h,4,h,'#376b42');b(x+1,y-h,1,h,'#9fb95d');b(x-4,y-8,10,3,'#478947');b(x-4,y-13,3,7,'#478947');b(x+6,y-10,2,5,'#7b9e47');
    }
    motions.push(t=>{for(const [x,y,p,d] of dust)b((x+t*d*14)%w,55+y*.33+sin(p+t),d*6,.5,'#fff3b687')});
    if(mesa)motions.push(t=>{const x=mid+w*.28*sin(t*.35),y=19+3*sin(t);for(const d of [-1,1]){line(x,y,x+5*d,y-3,ink);line(x+5*d,y-3,x+11*d,y-2+sin(t*3),ink)}b(x-1,y-1,3,4,ink)});
   }
  }else if(snow){
   terrain(58,3,'#ffffff','#c4d9e3','#a2b9d3');
   for(let x=0;x<w;x+=18+rand()*32)pine(x,71+rand()*8,16+rand()*32,'#3f6872','#cee8f0');
   terrain(77,2,'#ffffff','#edf4f1','#b0cddb');
   motions.push(t=>{for(const [x,y,p,d] of dust)b((x+sin(p+t)*2+t*d*5)%w,(y+t*d*9)%86,d,d,'#ffffff')});
  }else{
   terrain(56,3,duskwood?'#ad90c9':'#daeb80',duskwood?'#514a7b':'#89b455','#658c46');
   terrain(72,4,duskwood?'#8e9cc0':'#d6db76',duskwood?'#343650':'#669949','#435740');
   if(forest||duskwood){
    for(let x=6;x<w;x+=32+rand()*35)broadleaf(x,68+rand()*9,27+rand()*23);
    for(let x=0;x<w;x+=6+rand()*17){const y=74+rand()*10;b(x,y-5,2,5,lit);b(x-2,y-6,6,3,duskwood?'#57d9cb':'#d75134');b(x,y-6,1,1,lit)}
    motions.push(t=>{for(const [x,y,p,d] of dust)b((x+t*3*d+3*sin(t+p)+w)%w,32+(y+t*6*d)%51,2,1,duskwood?'#ecbcff':'#dfb746')});
    if(duskwood)motions.push(t=>{for(let j=0;j<12;j++)b((t*4+j*81)%(w+75)-75,47+11*sin(t*.4+j),72,4,'#c1a3ff28')});
   }else{
    for(let i=0;i<w*.65;i++){const x=rand()*w,y=58+rand()*28;b(x,y,1,3,'#5d8c3c');b(x-1,y,2,1.5,i%3?'#fadd65':'#fff9eb')}
    const x=w*.42;
    for(let i=0;i<29;i++){const a=6+i*.14;b(x-a,37+i,2*a,1,lit);b(x+a-3,37+i,3,1,'#c49771')}
    for(let i=0;i<10;i++)b(x-i,28+i,i*2+1,1,'#a44730');b(x-3,56,6,10,wood);
    motions.push(t=>{
     for(let j=0;j<4;j++){
      const a=t*.58+j*Math.PI/2,dx=cos(a),dy=sin(a);line(x,39,x+dx*18,39+dy*18,ink);
      for(let i=5;i<19;i++)b(x+i*dx-1,38+i*dy,3,3,lit);
     }
     b(x-2,37,4,4,wood);
    });
   }
  }
  if(forest||swamp||duskwood)glows.push((t,night)=>{
   for(const [x,y,p] of dust){const X=x+4*sin(t+p),Y=35+y*.54+3*cos(t*.54+p);screen.globalAlpha=(.6+.4*sin(t*2+p))*(duskwood?1:.2+night*.8);b(X-1,Y-1,3,3,'#afffd355');b(X,Y,1,1,duskwood?'#c9ffff':'#fff887')}
   screen.globalAlpha=1;
  });
 }
 return function paintField(){
  const day=S.day||0,t=quietValley.matches?0:performance.now()/1000,sun=sin(day*2*Math.PI);
  const night=Math.min(1,Math.max(0,.26-sun*2.6)),dusk=Math.max(0,1-Math.abs(sun)*2.5);
  valleyClock(day);
  if(open)sky(day,t,night,dusk,look);
  screen.drawImage(land,0,0);
  for(const move of motions)move(t,night);
  if(open){
   if(dusk){screen.globalAlpha=.14*dusk;b(0,0,w,86,'#ff9239')}
   if(night){screen.globalAlpha=.51*night;b(0,0,w,86,'#101845')}
   screen.globalAlpha=1;
  }
  for(const emit of glows)emit(t,night);
 };
}
