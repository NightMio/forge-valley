// 界面符号与山谷均为程序绘制，不依赖贴图、字体文件或网络。
const $=id=>document.getElementById(id),sprites={};
function icon(n,size=28){if(!sprites[n]){
 const c=document.createElement('canvas');c.width=c.height=20;const ctx=c.getContext('2d'),box=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)},ink='#273b3d',cream='#fff2ca';
 let main=/铜|火|砖|炉|合金|树脂/.test(n)?'#d67942':/锡|水|玻璃|钢|铁|石膏/.test(n)?'#9bb8c8':/木|棍|黏土/.test(n)?'#b77b47':/硫|青铜|橡胶/.test(n)?'#dfb34d':/红/.test(n)?'#dc5541':/LV|电路|工作台/.test(n)?'#349682':'#68767e';
 if(n.includes('青铜'))main='#c7984e';if(n.includes('红合金'))main='#c44c43';if(n.includes('煤'))main='#425358';
 if(/^金[矿锭板]/.test(n))main='#dfaa38';if(n.includes('钻石'))main='#40cfca';if(n==='青金石')main='#3867bb';if(/甘蔗|仙人掌|橡胶林/.test(n))main='#62a253';
 function tone(f){return '#'+main.slice(1).match(/../g).map(t=>Math.min(255,Math.round(parseInt(t,16)*f)).toString(16).padStart(2,'0')).join('')}
 let dark=tone(.68),hi=tone(1.33);
 function frame(x,y,w,h,color=main){box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,color);box(x+1,y+1,w-2,1,hi);box(x+w-2,y+2,1,h-3,dark);box(x+1,y+h-2,w-2,1,dark)}
 if(/镐|铁锤|钳锉|铲|斧/.test(n)){for(let i=0;i<12;i++){box(i+2,14-i,4,4,ink);box(i+3,15-i,2,2,'#ba7440')}if(n.endsWith('镐')){for(let i=0;i<=4;i++){box(5+i*2,1+i*2,5,5,ink);box(6+i*2,2+i*2,3,3,hi)}box(3,1,5,1,ink);box(17,11,1,5,ink)}else if(n.endsWith('铲')){frame(9,2,9,9);box(10,9,3,2,main);box(14,3,3,2,cream)}else if(n.endsWith('斧')){frame(6,2,10,7);frame(11,5,7,8);box(10,5,5,3,main)}else{frame(4,2,8,7);frame(10,7,8,7);box(9,5,4,5,main)}}
 else if(n==='无限水'){frame(1,9,18,9);box(2,10,16,4,'#439ac9');box(4,10,6,1,cream);box(8,3,4,9,'#44bce8');box(9,1,2,6,'#9ceaff');box(14,6,2,2,'#439ac9')}
 else if(n==='刷石机'){frame(1,7,18,11);box(2,8,6,6,'#569fc1');box(12,8,6,6,'#e06026');box(14,9,3,3,'#ffc94d');frame(6,3,8,9);frame(5,10,10,7)}
 else if(n==='漏斗'){frame(1,3,18,6);frame(4,8,12,5);frame(8,12,5,6)}
 else if(n==='青金石'||n==='钻石'){for(let i=0;i<7;i++){const w=3+Math.min(4,i*2,6-i);box(9-w,3+i*2,w*2+2,3,ink);box(10-w,4+i*2,w*2,2,main)}box(6,6,7,2,hi);box(6,8,2,3,cream);box(12,10,2,3,dark)}
 else if(n==='橡胶林'){frame(8,7,5,11,'#a45d2b');frame(2,5,16,7);frame(5,1,10,7);box(11,13,3,3,'#ffba47')}
 else if(/仙人掌|甘蔗/.test(n)){const cactus=n.startsWith('仙人掌');for(let i=0;i<3;i++){const x=2+i*6,y=[6,1,4][i];frame(x,y,5,cactus&&i!==1?13-y:17-y);if(!cactus)box(x,y+5,5,1,ink)}if(cactus)box(5,10,10,3,main);if(n.endsWith('园')||n.endsWith('田'))frame(1,14,18,5,'#b27b40')}
 else if(n.endsWith('桶')){frame(4,5,12,13,'#b0c6c8');box(3,4,14,5,ink);box(4,5,12,3,n==='水桶'?'#4ea6e0':n==='岩浆桶'?'#ff6b24':'#62797e');box(6,10,2,5,cream);box(6,6,5,1,hi)}
 else if(n.endsWith('背包')||n==='木箱'){frame(7,1,6,5,'#b78952');frame(3,4,14,14,'#986338');frame(2,9,16,8,n==='矿工背包'?'#758790':'#d39b54');box(9,8,3,5,ink);box(10,9,1,3,cream)}
 else if(/炉|机器|工作台|蒸汽|轧机|卷板|马达|机壳|仓库/.test(n)){frame(2,4,16,14);box(3,17,3,2,ink);box(14,17,3,2,ink);frame(1,2,18,5);box(4,3,7,1,cream);frame(5,8,10,8,dark);box(7,10,6,4,ink);if(/炉/.test(n)){box(7,12,6,2,'#ee6434');box(9,10,2,4,'#ffcb50');box(8,13,4,1,cream)}else if(n==='工作台'||n==='仓库'){box(4,8,12,7,'#a8754b');box(5,9,10,2,'#e2b56c');box(9,9,2,6,ink)}else{box(8,10,4,4,hi);box(9,11,2,2,ink);box(3,9,1,2,cream)}}
 else if(/线|缆|环|转子/.test(n)){for(let i=0;i<3;i++){let x=1+i*3;frame(x,5-i,12,12);box(x+3,8-i,6,6,ink);box(x+4,9-i,4,4,'#efe6d0')}box(3,16,6,2,dark)}
 else if(/电路|控制器/.test(n)){frame(2,3,16,14);box(4,6,11,1,'#ffd26b');box(5,6,1,8,'#ffda70');box(9,12,7,1,'#ffd26b');box(7,7,6,6,ink);box(8,8,4,4,'#658580')}
 else if(/锭|板|箔|片|红砖|耐火砖/.test(n)){let h=/锭|砖/.test(n)?5:2;for(let i=0;i<6;i++){box(6-i,5+i,13,h+2,ink);box(7-i,6+i,11,h,dark)}box(2,10,11,h,main);for(let i=0;i<5;i++)box(7-i,6+i,11,1,hi);box(3,10,8,1,cream);box(8,6,6,1,cream)}
 else if(/粉|煤|燧石|沙子|矿|圆石|树脂|黏土/.test(n)){for(let [x,y,w,h] of [[4,8,13,9],[7,4,8,8],[2,11,16,5]]){box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,main)}box(7,6,6,5,main);box(5,9,11,5,main);box(8,5,4,2,hi);box(5,9,3,2,hi);box(12,10,3,3,dark);box(4,14,11,2,dark);if(n.endsWith('矿')){box(4,12,3,2,'#c3c8be');box(11,7,3,3,'#65716d');box(8,10,2,2,cream)}}
 else if(n==='原木'){frame(3,2,14,16);box(5,3,10,5,'#e7b474');box(7,4,6,3,'#9a5c38');box(8,5,4,1,cream);box(6,9,2,7,dark);box(12,9,1,8,dark)}
 else{frame(4,4,12,13);frame(3,2,14,5);box(6,9,8,2,hi);box(6,12,5,1,cream)}sprites[n]=c.toDataURL()}
 return `<img class="icon" alt="" width="${size}" height="${size}" src="${sprites[n]}">`}
// 每个地标绑定自己的建设记录，跳过某台机器也不会错画别的建筑。
function landmarks(){return {
 village:!!have('工作台'),mine:!!hist('燧石镐'),kiln:!!have('熔炉'),smith:!!hist('铁锤'),
 steam:!!have('小型燃煤锅炉'),alloy:!!have('蒸汽合金炉'),hammer:!!have('蒸汽锻造锤'),extract:!!have('蒸汽提取机'),
 brick:!!have('砖高炉'),steel:!!hist('钢锭'),circuit:!!hist('基础电子电路'),
 grid:!!have('LV 蒸汽涡轮'),wire:!!have('LV 线材轧机'),coil:!!hist('铜线','轧线'),mill:!!have('LV 卷板机'),sheet:!!hist('钢板','卷板')
}}
// 时间只读自存档；装饰动画使用独立时钟，绝不推进生产或采集。
let artKey='',paintValley;
function scene(){
 const c=$('valley');if(!c.clientWidth||!c.clientHeight)return;
 const w=Math.min(1536,Math.round(c.clientWidth/c.clientHeight*86)),town=landmarks(),key=JSON.stringify(town)+':'+w;
 if(artKey!==key){
  c.width=w*2;c.height=172;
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
   paintValley();timer=setTimeout(resume,quietValley.matches?800:65);
  });
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(c);
 document.addEventListener('visibilitychange',resume);resume();
}
function buildValley(c,w,town){
 // 保留地标的 86 格坐标；每格拆为 2×2 像素。缩小镇区时仍让笔触对齐像素边界。
 const mid=Math.floor(w*.5),span=town.grid||town.wire||town.mill||town.sheet?540:town.steel?400:town.brick?325:278;
 const scale=Math.min(1,w/span),screen=c.getContext('2d'),smokestacks=[],wheels=[],windows=[];
 function layer(){const a=document.createElement('canvas');a.width=c.width;a.height=c.height;return a}
 const hills=layer(),village=layer(),land=layer(),terrain=land.getContext('2d');
 let g=hills.getContext('2d'),seed=37,zoom=1;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function b(x,y,W,H,col){
  const X=2*(mid+(x-mid)*zoom),Y=2*(68+(y-68)*zoom),l=Math.round(X),t=Math.round(Y);
  g.fillStyle=col;g.fillRect(l,t,Math.max(1,Math.round(X+W*zoom*2)-l),Math.max(1,Math.round(Y+H*zoom*2)-t));
 }
 function line(x,y,X,Y,col){const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))*2));for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,.75,.75,col)}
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
 const ink='#243c3a',wood='#995435',light='#d68a49';
 for(let x=0;x<w;x+=8+rand()*10)if(Math.abs(x-mid)>Math.min(130,w*.33))pine(x,69,20+rand()*28,'#214f44','#367255');
 function smoke(x,y){smokestacks.push([x+2,y+2])}
 function house(x,y,W,H,roof,hot){
  b(x,y-H,W,H,ink);b(x+2,y-H+2,W-4,H-3,'#ebc48c');
  for(let i=2;i<W-3;i+=9)b(x+i,y-H+1,1,H-2,wood);
  for(let i=4;i<W-9;i+=9){
   b(x+i,y-10,6,7,ink);b(x+i+1,y-9,4,4,hot?'#ffd676':'#92c5b3');b(x+i+3,y-9,.5,4,wood);
   if(!(town.hammer&&x===mid-104&&i>=9)&&!(x===mid+23&&i===4))windows.push([x+i+1,y-9]);
  }
  for(let i=0;i<10;i++){b(x-3+i,y-H-i,W+6-2*i,1,ink);b(x-2+i,y-H-i,W+3-2*i,1,i===9?'#ffd691':i%3?roof:'#893f30')}
  for(let j=1;j<9;j+=3)for(let i=j;i<W-j;i+=4)b(x+i,y-H-j,.5,2,'#ffca9166');
  b(x-2,y-H,W+4,2,ink);b(x-2,y,W+4,2,ink);b(x+W-9,y-10,6,10,ink);b(x+W-8,y-9,4,9,wood);b(x+W-8,y-6,1,1,'#ffdf7c')
 }
 function stack(x,h){b(x,65-h,10,h,ink);b(x+1,65-h,7,h,'#944538');for(let i=0;i<h;i+=5)b(x+1,65-h+i,6,1,'#d77d4c');b(x-2,64-h,14,4,ink);b(x-1,65-h,12,1,light);smoke(x+2,60-h)}
 // 小屏优先保留全景的左右两座厂房。山体和树木不随建设变化。
 zoom=scale;
 const brass='#eda957',lit='#fff1a6',cyan='#74f4dc',slate='#46747a';
 function tank(x,y,h,col){b(x+2,y-h-2,12,4,ink);b(x,y-h,16,h,ink);b(x+2,y-h+1,12,h-2,col);b(x+3,y-h+2,3,h-4,'#f1d696');b(x+12,y-h+1,2,h-2,'#805740');for(let k of [y-h+4,y-6])b(x-1,k,18,2,ink)}
 function pipe(x,y,W){b(x,y,W,5,ink);b(x+1,y+1,W-2,2,brass);for(let k=4;k<W;k+=16)b(x+k,y-1,2,7,ink)}
 function wheel(x,y,r,col){for(let j=-r;j<=r;j+=.5){let a=Math.round(2*Math.sqrt(r*r-j*j))*.5;b(x-a,y+j,2*a+.5,.5,ink);if(a>1)b(x-a+1,y+j,2*a-1.5,.5,col)}wheels.push([x,y,r])}
 function hall(x,W,H){
  const y=67-H;b(x,y,W,H,ink);b(x+2,y+1,W-4,H-2,slate);
  for(let i=0;i<W-3;i+=14){for(let j=0;j<14;j++){let h=Math.floor(j*.63);b(x+i+j,y-h,1,h+1,ink);if(h>2)b(x+i+j-1,y-h+2,1,h-2,'#a3caca')}
   b(x+i+2,y+4,11,7,ink);b(x+i+3,y+5,9,4,cyan);b(x+i+7,y+5,1,4,ink);b(x+i,y+11,2,H-11,ink)}
  b(x-1,y,W+2,2,ink);b(x+1,y+2,W-2,1,'#c0ebe1');b(x+4,56,W-8,11,ink);for(let i=0;i<4;i++)b(x+6,57+i*2,W-12,1,'#5f8990')
 }
 if(town.grid){
  for(let i=-2;i<=2;i++){
   const x=mid+i*105+4;b(x,22,2,45,ink);line(x-4,66,x,28,ink);line(x+5,66,x+1,28,ink);
   for(let h of [20,25]){b(x-6,h,14,2,ink);b(x-5,h-2,2,2,lit);b(x+5,h-2,2,2,lit);if(i<2)for(let j=0;j<105;j++)b(x+j,h+7*Math.sin(j*Math.PI/105),1,1,ink)}
  }
 }
 if(town.steel){let x=mid-178;b(x,13,5,54,ink);b(x+1,14,2,52,brass);b(x-15,17,66,6,ink);for(let i=-13;i<49;i+=6)line(x+i,21,x+i+4,18,brass);line(x-14,17,x+1,9,ink);line(x+1,9,x+49,17,ink);b(x+39,22,1,14,ink);b(x+37,35,5,3,brass);b(x-10,24,12,7,ink);b(x-8,25,7,4,lit)}
 if(town.circuit){let x=mid+57;b(x,25,23,39,ink);b(x+2,27,19,36,slate);b(x+6,20,11,5,ink);b(x+10,9,2,13,ink);b(x+10,8,2,2,'#ff6e3e');for(let i=0;i<4;i++)b(x+3,29+5*i,17,2,cyan)}
 if(!town.steam){
 let x=mid-45;for(let i=0;i<19;i++){b(x-i,47+i,i*2+2,2,ink);b(x-i+2,47+i,Math.max(1,i*2-2),1,'#eba750');b(x-i+2,47+i,Math.max(i-1,1),1,'#ffe09a');if(i>7)b(x-(i-7)/2,47+i,i-6,1,ink)}line(x-2,44,x+19,67,wood);b(x+22,63,10,3,ink);b(x+24,59,6,5,'#db592c');b(x+26,57,2,6,'#ffcf52');smoke(x+25,54);
 for(let i=0;i<3;i++){b(mid+3+i*9,58-i%2*4,9,9,ink);b(mid+4+i*9,59-i%2*4,7,7,light);line(mid+4+i*9,59-i%2*4,mid+10+i*9,65-i%2*4,wood)}
 }
 if(town.village)house(mid-14,66,36,14,'#c05c37',true);
 if(town.kiln){stack(mid+36,30);house(mid+23,67,31,14,'#638783',true);b(mid+28,59,9,8,ink);b(mid+29,62,7,4,'#ee582e');b(mid+31,61,3,5,lit)}
 if(town.smith)house(mid-104,67,34,15,'#c76a38',true);
 if(town.steam){stack(mid-63,42);pipe(mid-53,55,41);tank(mid-49,66,29,'#b96733');tank(mid-32,66,23,'#b96733');wheel(mid-55,59,8,brass)}
 if(town.alloy){stack(mid+81,37);house(mid+56,67,41,18,'#b65234',true)}
 if(town.hammer){b(mid-96,34,20,7,ink);b(mid-94,35,16,3,brass);b(mid-86,40,4,23,ink);wheel(mid-87,58,9,brass)}
 if(town.extract){tank(mid+100,66,31,'#529591');tank(mid+117,66,25,'#529591');pipe(mid+89,48,42)}
 if(town.brick){let x=mid-151;stack(x+5,50);stack(x+19,45);b(x,32,39,35,ink);for(let j=0;j<8;j++)for(let i=0;i<4;i++)b(x+2+i*9,34+j*4,8,3,(i+j)%2?'#994432':'#be5d37');for(let j of [30,41,51])b(x-2,j,43,3,ink);b(x+9,54,21,13,ink);b(x+11,57,17,9,'#ff692e');b(x+14,60,11,6,lit);pipe(x+33,47,20)}
 if(town.grid){hall(mid+135,42,28);wheel(mid+155,57,10,cyan)}
 if(town.wire)hall(mid-224,56,24);
 if(town.coil)for(let i=0;i<3;i++)wheel(mid-212+i*13,61,6,i===1?brass:'#dc784a');
 if(town.mill){hall(mid+180,56,32);for(let i=0;i<3;i++)wheel(mid+190+i*13,59,7,'#a7c9cb')}
 if(town.sheet){b(mid+207,58,44,2,cyan);for(let j=0;j<4;j++){b(mid+224,60+j*2,29,2,ink);b(mid+225,60+j*2,27,1,'#d0e4ea')}for(let i=-3;i<=3;i++){let x=mid+i*64+16;b(x,51,1,19,ink);b(x-2,49,6,3,ink);b(x-1,50,4,2,lit)}}
 if(town.mine){
 b(mid-270,72,540,1,'#273e35');b(mid-270,74,540,1,'#a28660');for(let i=-270;i<270;i+=6)b(mid+i,73,3,2,'#473931')}
 zoom=1;seed=37;
 for(let j=0;j<10;j++){const inset=rand()*w*(w<510 ? .02 : .055);pine(j%2?inset:w-inset,87,30+rand()*43,'#183e35','#245341')}
 // 仅在尺寸或建设阶段改变时生成纹理，逐帧只合成图层和少量动态笔触。
 seed=59;
 const stars=Array.from({length:Math.ceil(w/4)},()=>[rand()*w,rand()*35,rand()*6]);
 const clouds=Array.from({length:Math.ceil(w/66)+2},(_,i)=>({
  x:i*65+rand()*20,y:6+rand()*17,v:.9+rand()*1.1,
  lobes:Array.from({length:7},()=>[rand()*6+1.5,rand()*6+5])
 }));
 const ripples=Array.from({length:Math.ceil(w/10)},()=>[rand()*w,58+rand()*5,rand()*7]);
 function disc(x,y,r,col){for(let j=-r;j<=r;j+=.5){const a=Math.sqrt(r*r-j*j);b(x-a,y+j,a*2+.5,.5,col)}}
 function sky(day,t,night,dusk){
  // 天空分阶渐变，朝霞和晚霞在地平线附近最浓。
  const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const top=blend(blend([81,170,204],[108,100,157],dusk),[15,25,58],night);
  const low=blend(blend([255,242,188],[255,166,92],dusk),[67,100,135],night);
  for(let y=0;y<45;y+=1.5)b(0,y,w,1.5,'rgb('+blend(top,low,y/42).map(Math.round).join(',')+')');
  if(night>.05)for(const [x,y,k] of stars){
   g.globalAlpha=night*(.68+.29*Math.sin(k+t*1.5));b(x,y,k>5?1:.5,.5,'#fff9d4');if(k>5.8)b(x,y-.5,.5,1.5,'#fffce5');
  }
  const moon=day>=.5,p=(day% .5)*2,x=w*(.1+p*.8),y=29-19*Math.sin(p*Math.PI);
  g.globalAlpha=Math.min(1,p*18,(1-p)*18);const glow=moon?'#c2efff':'#ffe086';
  disc(x,y,15,glow+'20');disc(x,y,11,glow+'38');disc(x,y,moon?6:7.5,moon?'#e6f5ff':'#fff8cf');
  if(moon){disc(x+2,y-1,1.5,'#bfd6e9');disc(x-2,y+2,1,'#bfd6e9')}
  for(const cloud of clouds){
   const x=(cloud.x+t*cloud.v)%(w+95)-52,y=cloud.y;
   g.globalAlpha=(.55+.15*cloud.v)*(1-.75*night);
   b(x-5,y+1,47,1.5,'#e6f0e6');b(x+6,y+3,23,.5,'#edf6ea');
   cloud.lobes.forEach(([h,d],i)=>{b(x+i*5,y-h,d,h+1,'#fff4de');b(x+i*5+1,y-h-1,d-3,1,'#fffde9')});
  }
  // 山脊上空的归鸟。
  g.globalAlpha=1-night;
  for(let i=0;i<5;i++){
   const x=(t*5+w*.3)%(w+50)-i*6,y=10+Math.sin(t*.35)*2+Math.abs(i-2)*2,dy=Math.sin(t*4+i);
   line(x-2,y-dy,x,y,'#425660');line(x,y,x+2,y-dy,'#425660');
  }
  g.globalAlpha=1;
 }
 function industry(t,night,dusk){
  zoom=scale;
  if(town.mine){
   const shift=Math.min(232,w/(2*scale)-24)*Math.sin(t*.19+.35);
   for(let i=-1;i<=1;i++){
    const x=mid+shift+15*i-7;
    b(x,65,14,6,ink);b(x+1,66,12,3,'#93603b');b(x+2,70,3,3,ink);b(x+10,70,3,3,ink);
    for(let j=0;j<5;j++)b(x+1+j*2,63+(j*i+4)%3,4,2,i?'#465654':'#cb7844');
   }
  }
  for(const [x,y] of smokestacks)for(let i=0;i<7;i++){
   const p=((t*.22+i/7+x)%1+1)%1,a=x+p*p*14+Math.sin(p*7+x)*p*2,d=1.5+6*p;
   g.globalAlpha=.72*(1-p);b(a-d,y-p*20,d*2,d,'#f3f2de');b(a-d*.6,y-p*20-d*.35,d,d*.5,'#ffffff');
  }
  g.globalAlpha=1;
  for(const [x,y,r] of wheels){
   for(let j=0;j<4;j++){const a=t*.73+j*Math.PI/2;line(x,y,x+Math.cos(a)*(r-2),y+Math.sin(a)*(r-2),ink)}
   b(x-1,y-1,2.5,2.5,lit);
  }
  zoom=1;
  // 只给地表和厂房染色，保留月亮、星星与窗灯的自发光。
  g.globalCompositeOperation='source-atop';
  if(dusk>0){g.globalAlpha=.17*dusk;b(0,0,w,86,'#ff8753')}
  if(night>0){g.globalAlpha=.58*night;b(0,0,w,86,'#0b163c')}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;zoom=scale;
  for(const [x,y] of windows){
   g.globalAlpha=night*.9;b(x,y,2,4,lit);b(x+2.5,y,1.5,4,lit);b(x-1,y-1,6,6,'#ffbb462e');
  }
  g.globalAlpha=1;
  function flame(x,y,s){
   const h=2+Math.sin(8*t+x)*.6;
   b(x-s*.5,y-3,s,3,'#ff7926');b(x-1,y-h-1.5,2,h+1.5,'#ffdf65');
   b(x-s,y-s,s*2,s*1.4,'#ff993321');
  }
  if(!town.steam)flame(mid-18,63,6);
  if(town.kiln)flame(mid+32,66,6);
  if(town.brick)flame(mid-132,65,14);
  if(town.circuit)b(mid+67,8,2,2,Math.sin(t*3)>0?'#ff7044':'#9d4339');
  if(town.sheet)for(let i=-3;i<=3;i++){const x=mid+i*64+16;b(x-1,50,4,2,lit);b(x-3,49,8,7,'#ffdf7833')}
  zoom=1;
 }
 g=screen;
 return function paint(){
  const day=S.day||0,t=quietValley.matches?0:performance.now()/1000;
  const sun=Math.sin(day*2*Math.PI),night=Math.min(1,Math.max(0,.26-sun*2.6)),dusk=Math.max(0,1-Math.abs(sun)*2.5);
  const minute=(Math.floor(day*1440)+360)%1440,clock=$('valleyTime'),period=$('valleyPeriod');
  const text=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
  if(clock.textContent!==text){clock.textContent=text;period.textContent=minute>=300&&minute<480?'清晨':minute>=480&&minute<1020?'白昼':minute>=1020&&minute<1140?'黄昏':'夜晚'}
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
