// 统一光源在左上。外缘约 3 像素，功能符号占面板一半以上，缩到库存尺寸也保留主形。
function paintSprite(n,spec){
 const {type,color,mark,i}=spec,c=document.createElement('canvas');c.width=c.height=64;
 const g=c.getContext('2d'),ink='#192c3c',base='#'+color,ivory='#fff8d7',brass='#ffb838',wood='#a66132',silver='#acc6d0',sea='#50efde',slate='#425f74',red='#ef5633',leaf='#77af42';
 g.lineJoin='round';g.lineCap='round';
 const mix=(a,b,p)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-p)+parseInt(b.slice(k,k+2),16)*p).toString(16).padStart(2,'0')).join('');
 const hi=mix(base,'#ffffff',.48),lo=mix(base,ink,.46),dark=mix(base,ink,.72);
 function shade(a,y=9,h=45){const v=g.createLinearGradient(0,y,6,y+h);v.addColorStop(0,mix(a,'#ffffff',.34));v.addColorStop(.4,a);v.addColorStop(1,mix(a,ink,.36));return v}
 function fill(a,k=0,b=ink){g.fillStyle=a;g.fill();if(k){g.strokeStyle=b;g.lineWidth=k;g.stroke()}}
 function rect(x,y,w,h,a=base,k=0,r=0){g.beginPath();g.roundRect(x,y,w,h,r);fill(a,k)}
 function dot(x,y,r,a=base,k=0,ry=r){g.beginPath();g.ellipse(x,y,r,ry,0,0,Math.PI*2);fill(a,k)}
 function path(v){g.beginPath();for(let j=0;j<v.length;j+=2)g.lineTo(v[j],v[j+1])}
 function poly(v,a=base,k=0){path(v);g.closePath();fill(a,k)}
 function line(v,a=ink,k=3){path(v);g.lineWidth=k;g.strokeStyle=a;g.stroke()}
 function spin(x,y,a,fn){g.save();g.translate(x,y);g.rotate(a);fn();g.restore()}
 function ring(x,y,r,a=base,k=4){dot(x,y,r,ink,2);dot(x,y,r-1,a);dot(x,y,r-k,ink)}
 function panel(x,y,w,h,a=base){rect(x,y,w,h,shade(a,y,h),3,3);line([x+3,y+h-5,x+3,y+3,x+w-5,y+3],mix(a,ivory,.57),2);line([x+w-3,y+5,x+w-3,y+h-3,x+4,y+h-3],mix(a,ink,.44),2)}
 function bolt(x,y){dot(x,y,2,ink);rect(x-1,y-1,2,1,ivory)}
 function gleam(x,y,r=6,a=ivory){poly([x,y-r,x+2,y-2,x+r,y,x+2,y+2,x,y+r,x-2,y+2,x-r,y,x-2,y-2],a)}
 function gem(x,y,r,a=base){const l=mix(a,ivory,.58);poly([x-r,y-2,x-r*.5,y-r*.8,x+r*.54,y-r*.8,x+r,y-2,x,y+r],a,3);poly([x-r+2,y-2,x+r-2,y-2,x,y+r-2],mix(a,ink,.35));poly([x-r*.45,y-2,x+r*.47,y-2,x,y+r-2],a);poly([x-r*.45,y-3,x,y-r*.76,x+r*.45,y-3],l);line([x-r*.68,y-r*.25,x-r*.4,y-r*.61,x+r*.13,y-r*.61],ivory,2)}
 function wheel(x,y,r,a=base){ring(x,y,r,silver,4);for(let j=0;j<6;j++)spin(x,y,j*Math.PI/3,()=>poly([0,-1,1,3,r-6,6,r-4,0,r-6,-3],a));dot(x,y,r*.21,ivory,2)}
 function arrow(x,y,dir,a){spin(x,y,dir,()=>poly([-13,-4,1,-4,1,-11,14,0,1,11,1,4,-13,4],a,2))}
 function drop(x,y,r,a){poly([x,y-r*1.4,x+r*.86,y-r*.2,x+r,y+r*.39,x+r*.60,y+r*.93,x,y+r*1.1,x-r*.65,y+r*.88,x-r,y+r*.3,x-r*.9,y-r*.22],a,2);line([x-r*.61,y+r*.2,x-r*.46,y-r*.16],ivory,2)}
 function cross(x,y,a){rect(x-3,y-10,6,20,a);rect(x-10,y-3,20,6,a)}
 function zap(x,y,a=brass){poly([x-1,y-14,x+11,y-14,x+3,y-3,x+11,y-3,x-8,y+15,x-3,y+3,x-11,y+3],a,2)}
 function flame(x,y){poly([x-11,y,x-15,y-9,x-10,y-21,x-6,y-13,x,y-29,x+6,y-19,x+11,y-22,x+15,y-8,x+10,y],red,2);poly([x-7,y,x-9,y-8,x-4,y-5,x,y-17,x+8,y-5,x+5,y],brass);poly([x-3,y,x,y-9,x+4,y],ivory)}
 function sprig(x,y,a){line([x,y,x+2,y-18],ink,4);poly([x+1,y-9,x-9,y-10,x-13,y-20,x-4,y-18],a,2);poly([x+1,y-13,x+4,y-23,x+14,y-25,x+11,y-16],a,2)}
 function star(x,y,r,a,k=2){const v=[];for(let j=0;j<10;j++){const rad=j%2?r*.5:r;v.push(x+rad*Math.sin(j*.6283),y-rad*Math.cos(j*.6283))}poly(v,a,k)}
 function chip(x,y,r,a){for(let j=-r+2;j<r;j+=5){rect(x+j,y-r-3,2,2*r+6,brass);rect(x-r-3,y+j,2*r+6,2,brass)}rect(x-r,y-r,r*2,r*2,ink,1,2);rect(x-r+3,y-r+3,2*r-6,2*r-6,a);rect(x-r+3,y-r+3,r*.7,2,ivory)}
 function brick(x,y,w,h,a){poly([x,y,x+11,y-10,x+w+11,y-10,x+w,y],mix(a,ivory,.4),3);poly([x+w,y,x+w+11,y-10,x+w+11,y+h-10,x+w,y+h],mix(a,ink,.36),3);rect(x,y,w,h,a,3);line([x+3,y+3,x+w-3,y+3],mix(a,ivory,.39),2)}
 function rifle(){line([10,54,48,16],ink,10);line([10,54,48,16],wood,5);line([15,47,39,23],'#ebb26a',2);line([10,49,15,54],ink,4)}
 function rack(){for(let j=0;j<3;j++){const y=21+j*10;rect(15,y,34,8,ink,0,1);rect(18,y+2,17,3,silver);rect(41,y+2,5,4,j===1?brass:sea)}}
 function grid(x,y,d,a){rect(x,y,d,d,a,2,2);for(let j=1;j<3;j++){rect(x+j*d/3-1,y,2,d,ink);rect(x,y+j*d/3-1,d,2,ink)}}
 // 专用剪影优先于同类模板，避免物件只靠近似色区分。
 if(special())return c;
 switch(type){
 case 'stamp':{
  panel(5,11,54,43,silver);rect(11,17,42,30,ink,0,3);
  for(const x of [11,53])for(const y of [16,49])bolt(x,y);
  if(i===0){ring(32,32,12,base,6);dot(32,32,3,ivory)}
  if(i===1){line([17,24,27,24,37,40,47,40],base,5);dot(43,24,4,base);dot(21,40,4,base)}
  if(i===2){chip(32,32,10,base);cross(32,32,ivory)}
  if(i===3)gem(32,31,14);
  rect(21,51,22,5,base,2,1);break}
 case 'ore':case 'rock':{
  const ore=type==='ore',a=ore?'#7e8694':base;
  poly([5,38,14,19,28,10,45,13,57,27,59,45,43,54,19,55,6,49],shade(a),4);
  poly([7,38,16,20,28,12,43,15,28,31],mix(a,ivory,.27));poly([28,31,44,15,55,28,44,39],a);poly([44,39,57,29,57,44,42,52,19,53,30,45],mix(a,ink,.45));
  line([12,30,17,20,27,14],mix(a,ivory,.68),3);line([14,48,23,42,24,34,30,31],mix(a,ink,.33),2);
  if(ore){for(const [x,y,d] of [[19,33,9],[34,22,8],[43,38,10],[27,47,5]]){poly([x-d,y,x-2,y-d,x+d,y-d*.43,x+d-1,y+3,x,y+d,x-d,y+4],base,2);poly([x-d+2,y,x-1,y-d+2,x+d-1,y-d*.38,x+3,y+1],hi);rect(x-3,y-4,4,3,ivory)}}
  else{for(let j=0;j<4;j++)rect(24+j*6,18+((i*5+j*9)%24),4,3,j%2?hi:lo);if(/冰|夜幕|黑曜|星砂/.test(n))gleam(45,18,8)}break}
 case 'dust':case 'crush':{
  poly([4,47,10,39,15,38,26,21,34,17,44,29,49,31,58,44,59,49,38,54,18,53],shade(base),3);
  poly([8,46,16,40,28,22,34,20,29,35,22,37,20,44],hi);poly([37,27,43,35,47,35,57,47,31,51,45,44],lo);
  for(let j=0;j<19;j++){const x=15+j*11%33,y=33+j*7%16;rect(x,y,j%3+2,2,j%3?hi:lo)}
  for(const [x,y] of [[13,27],[21,13],[45,21],[52,54],[8,53]])dot(x,y,2.2,base,1);
  if(type==='crush')for(const [x,y] of [[17,40],[33,27],[42,44]])gem(x,y,6,silver);break}
 case 'crystal':
  if(/透镜/.test(n)){ring(32,32,26,brass,6);dot(32,32,18,shade(base),2);dot(26,24,5,hi);gleam(39,28,8);break}
  if(/钻石|棱镜|核心|星核|精华/.test(n)){gem(32,31,27);gleam(21,14,8);break}
  for(const [x,y,a,r] of [[17,41,-.58,11],[45,39,.59,12],[30,33,.1,15]])spin(x,y,a,()=>{poly([-r*.67,15,-r*.8,-10,0,-r*1.75,r*.7,-10,r*.52,16,0,21],base,3);poly([-r*.6,-10,0,-r*1.6,-2,17,-r*.5,13],hi);poly([3,-8,r*.58,-10,r*.42,15,1,18],lo);line([-r*.45,-9,-r*.46,2],ivory,2)});
  if(n.includes('充能'))zap(39,40);else gleam(21,20);break;
 case 'pearl':dot(32,32,25,shade(base),3);dot(32,34,20,lo);dot(30,30,19,base);dot(23,23,9,hi);dot(19,20,4,ivory);
  if(n.endsWith('眼')){dot(32,32,14,sea,3,19);dot(32,32,5,ink,0,15);dot(28,25,3,ivory)}
  if(n.endsWith('核'))star(32,32,17,ivory);if(n==='形成核心'||n==='破坏核心'){ring(32,32,17,hi);if(n==='形成核心')cross(32,32,base);else rect(23,29,18,6,base)}break;
 case 'bar':{
  const hot=n.startsWith('热');poly([4,36,16,17,48,11,59,24,56,40,39,52,8,51],lo,4);
  poly([5,36,17,18,47,12,40,30],hi,2);poly([40,30,47,13,58,24,55,40,39,50],lo,2);poly([5,36,40,30,39,51,9,50],shade(base,32,21),2);
  line([10,34,19,21,43,16],ivory,2.5);line([10,38,36,34],hi,2);line([13,47,33,47],lo,2);line([45,32,50,24,54,27],base,2);
  if(hot){flame(45,45);gleam(19,15)}else if(/合金|高速|镀|基焊料/.test(n))poly([22,28,29,19,37,18,30,26],lo);break}
 case 'plate':case 'brick':{
  if(n==='原木'){panel(11,14,42,38,wood);for(let j=0;j<5;j++)line([16+j*8,23,15+j*8,37,17+j*8,49],j%2?'#e6a15e':'#633e2c',3);dot(32,16,21,'#edbe79',3,10);dot(32,16,13,wood,2,6);dot(32,16,8,brass,0,3);break}
  if(n==='铁砧'){panel(15,44,36,10);panel(22,24,20,23);poly([3,12,57,12,57,27,20,27,9,22],shade(base),3);rect(7,14,48,4,hi);break}
  if(type==='brick'){if(n.endsWith('砖块')||n==='砖块'){brick(5,38,42,14,base);brick(5,24,42,14,base);line([19,24,19,37]);line([34,38,34,52])}else brick(6,30,40,17,base);if(n==='木板')for(let j=0;j<3;j++)line([8,33+j*5,41,33+j*5],wood,2);break}
  const heavy=/重型|冰板/.test(n),glass=/玻璃/.test(n);
  for(let j=heavy?2:0;j>=0;j--){const y=32+j*5;poly([4,y,33,y-20,60,y-7,60,y-1,30,y+18,4,y+6],lo,3);poly([4,y,33,y-20,60,y-7,30,y+13],glass?'#adf1f6bb':shade(base),2);line([10,y,33,y-16,53,y-7],hi,2);line([21,y+5,43,y-12],hi,3);if(glass)line([27,y+7,48,y-9],ivory,3)}
  if(heavy)for(let j=0;j<i-3;j++)bolt(16+j*6,31-j*3);break}
 case 'wire':case 'cable':case 'ring':case 'coil':{
  if(type==='ring'){if(n.includes('齿轮'))for(let j=0;j<10;j++)spin(32,32,j*Math.PI/5,()=>rect(-5,-28,10,11,base,2));ring(32,32,23,base,9);dot(32,32,12,'#fffdf4');line([14,28,20,18,29,14],hi,3);if(i>1)gem(46,18,8);break}
  if(type==='coil'){
   panel(15,6,34,52,slate);for(let j=0;j<5;j++){const y=9+j*9;panel(7,y,50,10);line([15,y+3,23,y+3],ivory,2)}if(n.endsWith('改装')||n.endsWith('组'))arrow(47,44,-Math.PI/2,brass);break
  }
  for(let j=0;j<3;j++)spin(26+j*6,35-j*3,.45,()=>{dot(0,0,17,base,3,22);dot(0,0,10,type==='wire'?dark:ink,2,14);line([-14,-7,-10,-15,-4,-18],hi,3)});
  line([43,44,47,50,57,47],ink,10);line([43,44,47,50,57,47],type==='cable'?slate:base,6);if(type==='cable')dot(56,47,5,base,2);break}
 case 'rod':case 'tube':{
  const t=type==='tube',d=t?n.startsWith('小型')?12:18:10;
  spin(32,32,.76,()=>{panel(-d/2,-26,d,52);rect(-d/2+2,-20,2,40,hi);if(t){for(let j of [-24,15])panel(-d/2-3,j,d+6,9);dot(0,-24,d*.58,ink,2,5);dot(0,-24,d*.4,dark,0,3)}else if(/螺/.test(n)){panel(-10,-26,20,9);for(let y=0;y<=18;y+=5)line([-5,y+3,5,y],ink,2)}else if(/探|磁/.test(n)){panel(-8,-23,16,13,red);rect(-6,-20,12,3,ivory)}});break}
 case 'fan':wheel(32,32,27);if(n==='石磨'){dot(32,32,20,shade(base),2);rect(27,27,10,10,ink);dot(42,18,4,wood,2)}break;
 case 'bucket':{
  line([10,30,11,16,22,7,42,7,53,16,54,30],ink,5);line([13,18,22,9,35,9],silver,2);poly([8,22,56,22,50,54,35,59,16,55],shade(silver),4);poly([41,27,54,25,49,52,38,56],slate);line([16,30,20,49],ivory,4);dot(32,22,25,ink,2,10);dot(32,22,21,base,0,7);line([17,22,22,19,31,18],hi,2);if(i)drop(34,41,8,base);break}
 case 'tank':case 'gas':{
  const gas=type==='gas',d=gas?14:20;panel(22,4,20,10,slate);panel(32-d,10,2*d,46,gas?base:silver);panel(30-d,49,d*2+4,10);panel(30-d,7,d*2+4,10);
  if(gas){if(!i)ring(32,33,9,silver,3);else drop(32,32,9,ivory)}else{rect(18,18,28,30,ink,1,2);rect(20,28,24,18,base);rect(20,27,24,3,hi);rect(23,21,4,22,'#ffffff96');for(let y=21;y<47;y+=5)rect(38,y,6,2,ivory);for(let j=0;j<=i;j++)rect(16+j*4,52,2,4,ink)}break}
 case 'flask':case 'jar':{
  const jar=type==='jar'||/蜜|蜂|浆|树脂|墨/.test(n),r=jar?15:8;
  poly([32-r,14,32+r,14,32+r,23,53,35,53,51,46,58,17,58,10,51,10,35,32-r,23],shade('#c5e3e4'),3);
  poly([13,35,50,35,50,50,44,55,19,55,13,50],shade(base,35,19));rect(13,34,37,4,hi);panel(29-r,6,2*r+6,12,jar?wood:slate);rect(34-r,20,5,8,ivory);line([17,41,17,48,20,51],ivory,3);
  if(n.includes('膏')||n.includes('绷带'))cross(32,40,red);else if(/星|源质|影/.test(n))star(33,38,11,brass);else if(/油|燃料/.test(n))drop(34,39,9,base);else for(let j=0;j<3;j++)dot(26+7*j,40+(i+5*j)%10,2.2,hi);break}
 case 'pick':case 'spade':case 'hammer':case 'axe':case 'blade':case 'wand':{
  rifle();spin(32,32,.785,()=>{
   if(type==='pick'){poly([-30,2,-24,-11,-11,-18,12,-18,24,-11,30,2,15,-6,0,-8,-15,-6],shade(base,-18,22),3);line([-24,-7,-10,-15,10,-15,20,-10],hi,2);panel(-5,-21,10,16,wood)}
   if(type==='axe'){poly([-12,-24,6,-24,13,-19,24,-18,25,-3,15,6,3,7,2,-8,-12,-9],shade(base,-24,31),3);line([5,3,14,2,21,-5,22,-15],hi,4);bolt(-3,-16)}
   if(type==='hammer'){panel(-20,-24,40,18);for(const x of [-23,13])panel(x,-26,10,22);bolt(0,-15)}
   if(type==='spade'){poly([-6,0,-14,-8,-14,-24,0,-32,14,-24,14,-8,6,0],base,3);poly([0,-28,11,-22,11,-10,0,-3],lo);line([-10,-12,-10,-22,-1,-27],hi,3)}
   if(type==='blade'){poly([-7,13,-7,-21,0,-35,7,-21,7,13],base,3);poly([0,-31,0,10,5,10,5,-19],lo);line([-4,6,-4,-19,0,-28],hi,2);panel(-15,8,30,7,brass);gem(0,11,6,base)}
   if(type==='wand'){ring(0,-17,14,brass,4);gem(0,-17,11);gleam(-8,-27,6);panel(-6,-4,12,9)}
  });break}
 case 'shield':poly([7,12,32,5,57,12,54,39,44,51,32,59,20,51,10,39],shade(base),4);poly([32,10,52,16,49,37,41,48,32,54],lo);line([14,35,12,16,31,10],hi,3);if(/壁垒|护盾/.test(n))star(32,30,17,brass);else{cross(32,29,ivory);for(let x of [16,48])bolt(x,21)}break;
 case 'bow':if(i<3){line([9,10,34,9,51,24,54,54],ink,8);line([9,10,34,9,51,24,54,54],base,4);line([9,10,54,54],ink,2);if(i===2){line([9,10,9,48,16,51,18,44],slate,3);dot(9,35,4,red,2);break}}rifle();poly([30,13,58,5,50,33,42,21],base,3);if(i===1)line([14,15,49,48],slate,6);break;
 case 'pack':panel(20,5,24,19,wood);panel(10,14,44,43);panel(5,28,10,23);panel(49,28,10,23);panel(17,34,30,19,lo);line([13,21,32,32,51,21],ink,4);if(i===7)cross(32,36,red);else if(i===5){for(const x of [10,44])panel(x,16,10,38,silver);zap(32,33)}else{panel(26,25,12,13,brass);rect(21,45,21,3,hi)}break;
 case 'wear':
  if(i<2){for(let x of [6,33]){panel(x,10,18,42);panel(x,39,25,15);rect(x+1,49,23,5,ink);for(let j=0;j<3;j++)rect(x+3,17+j*6,12,3,brass)}}
  else if(i<4){poly([3,11,31,20,60,11,54,33,32,55,9,33],shade(base),3);line([6,14,31,48,58,14],hi,3);line([32,19,32,55],ink,5)}
  else if(i===8||i===9){panel(13,6,38,52);panel(15,8,34,14,ivory);line([22,24,22,54],hi,4)}
  else{if(i===6){panel(9,26,46,22);panel(17,30,30,27);rect(20,47,7,5,red);rect(36,47,6,5,sea)}if(i!==4)panel(13,7,38,34);panel(8,17,48,20,slate);for(let x of [13,35]){rect(x,21,16,12,i===6?brass:base,2,3);rect(x+3,23,7,3,ivory)}if(i===5)panel(21,34,22,16);if(i===7)panel(4,10,56,9)}break;
 case 'chest':panel(6,17,52,37);panel(5,10,54,19);for(const x of [10,47]){rect(x,13,6,38,lo);bolt(x+3,18);bolt(x+3,45)}if(i===5){for(const y of [17,34])panel(18,y,28,11,wood)}else{rect(6,27,52,5,ink);panel(25,22,14,18,brass);rect(30,29,4,7,ink)}break;
 case 'cloth':if(i>=7){line([13,51,48,14],ink,12);line([13,51,48,14],base,7);for(const [x,y] of [[10,47],[17,54],[45,10],[53,17]])dot(x,y,6,base,2);if(i===7||i===9)for(let j=0;j<4;j++)poly([15+j*7,43-j*7,14+j*7,28-j*7,32+j*7,24-j*7],hi,2)}
  else if(i===5||i===6){for(const [x,y] of [[19,37],[23,23],[40,23],[46,40],[30,45]])dot(x,y,14,shade(base),2);dot(32,31,16,base);if(i===6)sprig(34,58,leaf)}
  else{poly([8,10,50,6,55,22,51,42,57,54,13,58,6,48,13,36],shade(base),3);for(let j=0;j<4;j++)line([17,18+j*9,43,15+j*9],lo,2);if(i===4)star(34,32,15,red)}break;
 case 'plant':if(i===0||i===1){for(const x of [7,25,43]){const y=x===25?5:20;panel(x,y,14,54-y);for(let j=y+9;j<51;j+=10)rect(x+1,j,12,2,lo)}}else if(i<6){for(const x of [17,33,47]){line([x,55,x-4,21],ink,4);sprig(x,45,leaf);for(let j=0;j<3;j++)dot(x-4+j*2,24-j*6,6,base,2,5)}}else{dot(31,37,22,shade(base),3,20);if(!n.includes('土豆'))sprig(33,22,leaf);dot(22,29,5,hi);if(i===6){dot(41,29,11,base,2);dot(23,43,12,lo,2)}}break;
 case 'fish':poly([3,16,19,26,31,12,41,22,54,26,61,35,52,44,28,49,17,40,4,49,8,32],shade(base),3);dot(49,32,4,ink);dot(48,31,1.4,ivory);line([42,25,39,34,43,43],lo,3);for(let j=0;j<3;j++)line([23+j*6,29,19+j*6,37],i<3?hi:ink,3);break;
 case 'meal':if(i===11){poly([6,23,36,9,57,30,56,49,7,52],brass,3);poly([6,23,36,9,57,30],hi,2);for(const x of [17,28,42])dot(x,33+x%11,4,lo)}else{if(i<11){line([37,28,51,13],ink,14);line([37,28,51,13],ivory,9);dot(49,10,6,ivory,2);dot(55,16,6,ivory,2)}dot(28,37,24,shade(base),3,18);dot(27,34,18,base,2,14);for(let j=0;j<3;j++)line([19+j*9,27,12+j*9,39],i<6?hi:lo,4);if(i>=12)line([13,46,28,50,44,45],brass,4)}break;
 case 'farm':brick(5,42,43,14,wood);for(let x of [15,32,49]){const y=x===32?32:42;sprig(x,y,leaf);dot(x,y-19,9,base,2);dot(x-2,y-22,3,hi)}break;
 case 'bee':{
  if(n==='蜂脾'){for(const [x,y] of [[22,20],[42,20],[32,37],[13,39],[51,39]])poly([x-10,y,x-5,y-9,x+5,y-9,x+10,y,x+5,y+9,x-5,y+9],brass,3);break}
  for(let j of [-1,1]){spin(32+j*12,21,j*.6,()=>dot(0,0,10,'#c1edff',3,16));line([20+j*9,32,15+j*8,19],ink,3)}
  poly([47,32,61,39,45,43],ink);dot(35,37,21,shade(base),3,15);for(const x of [31,42])rect(x,24,5,26,ink);dot(17,35,12,base,3);dot(12,34,4,ink);dot(11,32,1.6,ivory);line([25,47,19,54],ink);line([39,50,36,56],ink);if(n==='蜂王')star(17,18,11,brass);else if(n.endsWith('蜂种'))gem(49,49,10);break}
 case 'hive':panel(10,18,44,38,wood);for(let j=0;j<3;j++)panel(8,20+j*11,48,12,j===1?wood:base);poly([4,19,15,7,48,7,60,19],base,3);rect(23,45,18,6,ink);if(n!=='蜂箱')gem(32,30,12,base);break;
 case 'chart':if(i<4){panel(7,9,50,46,ivory);line([22,12,22,52,41,52,41,12],wood,2);line([13,40,23,27,35,38,49,19],base,5);star(46,22,8,red)}else{ring(32,32,26,brass,6);dot(32,32,17,base);if(i===4)poly([18,47,26,26,47,15,37,38],red,2);else star(32,32,17,ivory);dot(32,32,4,base,2)}break;
 case 'rocket':if(i===5){panel(7,49,50,9);panel(10,5,12,44,red);for(let y=10;y<=40;y+=9)rect(12,y,8,4,ivory);for(let y of [12,28])panel(21,y,26,6)}else if(i===4){panel(10,6,44,12);panel(17,19,30,13,slate);poly([18,31,46,31,55,50,9,50],slate,3);rect(13,51,38,5,red)}else spin(32,32,.58,()=>{poly([-10,5,-21,17,-21,30,0,22,21,30,21,17,10,5],base,3);poly([0,-32,8,-21,11,-11,11,19,-11,19,-11,-11,-8,-21],shade(silver,-24,49),3);poly([0,-32,-9,-16,9,-16],base,2);ring(0,-4,8,base,3);dot(-1,-5,3,sea);for(let j=0;j<=i;j++)rect(-8,6+j*3,16,2,base);rect(-7,21,14,5,brass,2)});break;
 case 'planet':case 'orbit':{dot(32,32,23,shade(base),3);g.save();g.clip();for(let j=0;j<7;j++){const x=11+(i*5+j*13)%42,y=14+j*6;dot(x,y,j%3+4,j%2?lo:hi,0,4);if(i>5)line([x,y+2,x+14,y-2],hi,2)}g.restore();if(type==='orbit'){line([9,32,3,44,13,48,36,40,55,27,61,15,51,13],ink,5);line([9,32,3,44,13,48,36,40,55,27,61,15,51,13],brass,2);star(53,16,9,ivory)}break}
 case 'place':{
  poly([4,46,14,25,24,32,38,9,59,44,59,54,4,54],shade(base),3);poly([39,13,40,31,56,44],lo);poly([25,32,38,10,49,28,40,24,34,28],hi);rect(5,45,53,8,base,2);
  if([1,2,8,17].includes(i))for(let x of [14,28]){rect(x-2,29,5,19,wood);poly([x-11,36,x,10,x+11,36],leaf,2)}else if([3,6,13].includes(i))for(let y of [39,48])line([8,y,21,y+3,35,y-1,54,y],ivory,3);else if([5,9,10,11,16].includes(i)){dot(29,39,13,ink,0,15);rect(16,39,26,12,ink);gem(29,40,10,base)}else if(i===0){panel(11,29,35,25,wood);poly([6,31,28,12,50,31],red,3);rect(23,37,11,17,ink)}else dot(13,14,7,brass,2);break}
 case 'beast':{
  if(i===13||i===15){for(let s of [-1,1])spin(32,31,s*.4,()=>poly([0,0,s*22,-16,s*26,4,s*15,20,0,11],base,3))}
  if([0,1,2,11].includes(i))for(let x of [12,52]){line([x,29,x-5,9,x+4,15],ink,7);line([x,29,x-5,9,x+4,15],ivory,3)}
  if(i===3||i>5)for(let j=-1;j<=1;j++)poly([23+j*11,23,32+j*12,5+Math.abs(j)*6,41+j*11,24],i===3?red:hi,2);
  panel(10,18,44,36);for(let x of [20,44]){rect(x-4,27,8,11,i===7?sea:ink);rect(x-3,27,3,4,ivory)}
  if(i<3){panel(20,37,24,16,i===2?wood:'#ee9b8d');for(let x of [28,37])rect(x-2,42,4,6,ink)}else if(i===3||i===14)poly([22,38,42,38,32,51],brass,2);else{rect(23,41,18,7,ink);for(let x of [25,36])poly([x,41,x+4,41,x+2,48],ivory)}break}
 case 'portal':panel(6,7,52,51,slate);rect(14,14,36,37,ink);if(i!==0){rect(17,17,30,31,shade(base));for(let j=0;j<4;j++)rect(21+j*6,21+j*11%22,4,4,hi);gleam(30,32,10)}for(let x of [11,53])for(let y of [13,31,51])bolt(x,y);break;
 case 'manual':manual();break;
 case 'component':component();break;
 case 'wafer':dot(32,32,26,shade(base),3);g.save();g.clip();for(let j=0;j<6;j++){line([9+9*j,4,9+9*j,60],lo,2);line([4,9+9*j,60,9+9*j],hi,2)}line([9,43,42,10],'#ffffff5e',8);g.restore();rect(25,54,14,4,ink);gleam(20,18,7);break;
 case 'board':panel(6,11,52,42);for(let j=0;j<6;j++){let x=13+j*7;rect(x,48,4,7,brass);line([x,46,x,39,x+(j%2?4:-4),35,x,21],brass,2)}if(i!==12){chip(32,30,10,lo);if(i>1){rect(12,15,13,5,ivory);rect(41,15,10,5,ink)}}if(i===13)cross(32,30,sea);if(i===14)zap(32,30);break;
 case 'chip':{
  if(/集群|超级计算机|主机|总成/.test(n)){panel(7,7,50,50,lo);for(let x of [21,43])for(let y of [21,43])chip(x,y,8,base);if(n.includes('主机'))panel(23,6,18,51,base)}
  else{chip(32,32,22,lo);panel(18,18,28,28);if(n.includes('量子'))ring(32,32,10,sea);else if(n.includes('纳米'))gem(32,32,10,hi);else{rect(23,23,18,18,dark);for(let j=0;j<=i%4;j++)rect(25+j*4,26,2,12,hi)}}break}
 case 'cpuDisk':panel(6,5,52,54,lo);panel(11,10,42,36,ink);chip(32,28,13,base);rect(25,23,14,10,hi);for(let j=0;j<=i;j++)rect(16+j*5.5,49,4,5,base);break;
 case 'disk':if(mark==='存储组件'){chip(32,32,22,lo);gem(32,30,16)}else{panel(9,5,46,54,silver);panel(14,10,36,35,ink);if(mark==='物品存储单元')brick(18,27,17,12,base);else drop(32,27,12,base);rect(14,47,36,8,ink)}for(let j=0;j<=i;j++)rect(16+j*5.5,49,4,5,base);break;
 case 'machine':machine();break;
 default:throw Error('未绘制图标：'+n);
 }
 return c;
 function special(){
  switch(n){
   case '铁镰刀':rifle();poly([27,24,19,11,36,5,50,9,58,21,56,35,46,45,48,26,39,17],shade(base),3);line([33,9,47,13,54,25],ivory,2);break;
   case '管道疏通器':line([34,6,34,44],ink,9);line([34,6,34,44],wood,5);dot(34,47,19,red,3,14);panel(10,48,48,9,red);break;
   case '钳锉套件':line([13,54,35,24,29,10],ink,9);line([49,53,25,26,12,18],ink,9);line([13,54,35,24,29,10],silver,5);line([49,53,25,26,12,18],silver,5);line([13,54,25,38],red,7);line([49,53,36,38],red,7);dot(30,30,6,brass,2);break;
   case '羽毛':poly([7,54,13,30,32,11,56,5,53,23,38,29,48,28,35,44,23,44,28,47],shade(base),3);line([5,58,45,15],slate,3);line([22,39,24,26],slate,2);break;
   case '苔角':line([11,12,14,31,33,53,48,29,54,11],ink,10);line([11,12,14,31,33,53,48,29,54,11],wood,5);for(let x of [17,47])sprig(x,32,leaf);break;
   case '缚影巫偶':line([13,32,51,32],ink,13);line([20,53,32,34,44,53],ink,12);line([13,32,51,32],base,8);line([20,53,32,34,44,53],base,7);panel(18,7,28,22);for(let x of [25,38]){line([x-3,15,x+3,21],ivory,2);line([x+3,15,x-3,21],ivory,2)}dot(32,33,5,red,2);break;
   case '鱼骨吊坠':case '旅行者护符':case '花语护符':line([9,8,15,23,32,39,49,23,55,8],ink,6);line([9,8,15,23,32,39,49,23,55,8],brass,3);ring(32,41,16,brass,5);if(n==='鱼骨吊坠'){line([23,41,41,41],ivory);for(let x of [28,34])line([x-2,36,x+2,46],ivory,2)}else star(32,41,11,base);break;
   case '蜂王':case '蜜蜂幼体':if(n==='蜂王')return false;for(let j=0;j<5;j++)dot(13+j*9,37-Math.sin(j*.78)*13,10,shade(base),2);dot(50,36,10,brass,2);dot(53,34,2,ink);break;
   case '烤牛肉串':line([6,58,55,6],ink,6);line([6,58,55,6],wood,3);for(let k=0;k<5;k++)spin(15+k*8,48-k*8,.72,()=>panel(-11,-5,22,11,k%2?leaf:base));break;
   case '烤面包':case '烤花语餐包':spin(32,32,-.5,()=>{dot(0,0,28,shade(base,-19,36),3,17);for(let x of [-12,0,12])line([x-3,-9,x+3,3],hi,5)});if(i===12)star(46,17,9,'#ff92ae');break;
   case '皮革':case '鞣制皮革':poly([8,12,19,6,28,15,37,15,45,6,57,13,50,28,55,46,45,57,33,50,18,57,7,46,14,30],shade(base),3);line([14,16,20,30,15,44],hi,3);if(n==='鞣制皮革')for(let y=20;y<46;y+=6)rect(41,y,4,3,ivory);break;
   case '急救绷带':panel(11,20,42,33,silver);dot(32,19,21,ivory,3,11);dot(32,19,10,wood,2,5);cross(32,39,red);break;
   case '熏烟器':case '暮影香炉':panel(12,26,40,27);panel(8,20,48,9,brass);for(let x of [18,30,42]){rect(x,33,5,14,ink);line([x,18,x-3,12,x+2,6],slate,3)}break;
   case '金属作物试验田':case '甘蔗田':case '仙人掌园':case '麦田':brick(5,42,43,14,wood);for(let x of [15,31,47]){const y=x===31?6:15;panel(x-5,y,10,43-y);if(n==='麦田')for(let j=0;j<3;j++)line([x-6,y+j*6,x,y+5+j*6,x+6,y+j*6],brass,4);else if(n==='金属作物试验田')gem(x,y+8,9);else if(n==='仙人掌园')line([x+3,32,x+8,32,x+8,23],leaf,5);else rect(x-5,24,10,3,lo)}break;
   case '烤蟹肉':case '蟹肉':for(let s of [-1,1])spin(32,37,s*.34,()=>{line([0,0,s*20,-3,s*20,-14],ink,7);dot(s*20,-16,8,base,2,10);poly([s*20,-16,s*14,-28,s*26,-28],ivory)});dot(32,38,16,base,3,13);line([23,39,31,44,41,39],hi,4);break;
   case '牛肉':case '烤牛肉':poly([5,27,18,13,37,9,55,17,58,33,50,47,26,55,10,46],shade(base),3);line([12,28,22,18,39,15,50,21],ivory,4);for(let j=0;j<3;j++)line([24+9*j,26,16+9*j,41],lo,3);break;
   case '水车发电机':ring(32,32,24,wood,5);for(let j=0;j<8;j++)spin(32,32,j*Math.PI/4,()=>{line([0,0,0,-22],wood,4);rect(-5,-27,10,7,base,2)});dot(32,32,7,brass,3);line([4,52,17,56,32,51,46,56,59,52],sea,5);break;
   case 'ME 合成 CPU':panel(6,7,52,50,slate);chip(32,32,19,base);gem(32,32,12,sea);break;
   case '工坊备料仓':case '溢流缓冲仓':panel(8,7,48,40);poly([8,40,56,40,39,56,25,56],slate,3);arrow(32,24,n==='工坊备料仓'?Math.PI/2:0,ivory);break;
   case '装配线':panel(5,35,54,20,slate);for(let x of [11,25,39]){panel(x,23,13,14,x===25?brass:sea);ring(x+6,45,6,silver,3)}panel(8,7,48,9);rect(29,16,6,9,ink);break;
   case '大型分子装配器':panel(6,6,52,52,lo);for(let x of [12,38])for(let y of [12,38])panel(x,y,14,14,hi);gem(32,32,16,base);break;
   case '洁净室':panel(5,12,54,42,silver);panel(9,5,46,13,ivory);for(let x of [11,26,41])panel(x,21,12,27,sea);gleam(45,22,10);break;
   case '钻机框架':for(let y of [9,31]){line([12,y,51,y+23],ink,5);line([51,y,12,y+23],base,4)}for(let x of [8,47])panel(x,6,9,52);for(let y of [7,29,51])rect(9,y,46,6,silver,2);break;
   default:return false;
  }
  return true;
 }
 function manual(){
  if(i===0){line([15,16,8,42,24,53,34,47],ink,10);line([15,16,8,42,24,53,34,47],silver,5);flame(42,43);return}
  if(i===1){panel(10,21,44,35,wood);panel(5,8,54,23);for(let x of [22,39])line([x,11,x,27]);line([7,19,56,19]);rect(20,37,24,19,ink);return}
  if(i===2||i===3){poly([5,23,59,23,48,41,39,44,39,56,25,56,25,44,15,41],shade(base),3);dot(32,24,27,ink,2,8);if(i===2){line([24,30,46,8],ink,12);line([24,30,46,8],silver,6);panel(16,44,32,11)}return}
  if(i<6){panel(6,29,52,25,slate);rect(10,33,44,11,'#379cd5');if(i===4)drop(31,22,14,base);else{rect(36,33,18,11,red);brick(13,24,25,13,silver)}return}
  if(i<10){for(let j=0;j<5;j++)panel(6,7+j*10,52,8,wood);for(let x of [16,43])panel(x,4,7,56);if(i===9)for(let x of [12,31,49])poly([x-6,25,x,4,x+6,25],silver,2);if(i===8)arrow(32,32,-Math.PI/2,brass);return}
  if(i<13){for(let x of [9,46])panel(x,10,8,47,wood);panel(5,10,54,8,wood);for(let x of [18,31,44]){line([x,17,x,45],ink,2);panel(x-5,22,10,22,i===11?red:base)}if(i===10)for(let y of [32,43,52])rect(7,y,50,3,wood);return}
  if(i<16){panel(27,7,10,51,wood);panel(5,12,54,23);if(i===15){line([13,19,49,19],ink,3);line([13,27,35,27],ink,3)}else arrow(31,24,i===13?0:Math.PI,ivory);return}
  if(i<20){poly([4,20,60,20,50,45,17,45],shade(base),4);rect(11,24,42,5,hi);if(i<18){for(let x of [20,45])ring(x,49,8,slate);if(i===17)line([10,26,5,7,17,7],ink,5)}else{line([12,49,24,53,38,49,52,53],sea,4);line([20,40,48,11],wood,5)}return}
  if(i<23){ring(32,14,9,slate,3);panel(13,18,38,36,slate);rect(19,23,26,24,base);if(i===21)zap(32,34,ivory);else flame(32,47);for(let x of [18,44])rect(x,21,3,30,ink);panel(10,48,44,9,wood);return}
  if(i===23){panel(11,31,15,26,slate);panel(5,12,34,27);for(let j=0;j<3;j++)rect(11,18+j*6,14,3,ink);panel(31,9,10,33,slate)}
  poly(i===23?[41,16,61,25,41,34]:[6,13,58,13,32,57],shade(silver),3);for(let j=0;j<3;j++)if(i===23)line([43+j*5,18+2*j,45+j*5,31-2*j],ink,2);else line([12+j*6,17+j*10,48-j*5,24+j*10],ink,4);
 }
 function component(){
  if(i===1||i===4){for(let x of [20,32,44])rect(x-2,36,4,22,slate);panel(13,10,38,34);if(i===1){for(let x of [22,32,42])rect(x,17,3,20,brass);panel(12,36,40,9,ink)}else{rect(17,16,30,22,ink);dot(32,25,6,silver)}return}
  if(i===0||i===2||i===3){line([4,32,60,32],ink,7);line([4,32,60,32],silver,3);panel(14,20,36,24);for(let j=0;j<(i===0?4:1);j++)rect(21+j*6,20,4,24,[ivory,red,slate,brass][j]);if(i===3)for(let x of [7,46])panel(x,18,10,28,silver);return}
  if(i===5){panel(24,4,16,12,silver);panel(14,11,36,47,slate);for(let y=18;y<=43;y+=9)rect(19,y,26,7,base);zap(32,35);return}
  if(i<8){panel(25,12,14,32,silver);panel(8,7,48,13);panel(12,35,40,22);rect(16,42,32,5,ink);return}
  if(i===8){panel(6,31,52,17,silver);panel(26,11,12,43,slate);ring(32,17,13,base);cross(32,17,base);return}
  if(i===9){for(let y of [42,29,16]){dot(32,y+5,24,lo,3,8);dot(32,y,24,hi,3,8)}return}
  panel(7,7,50,50);if(i===10){rect(13,13,38,38,dark);gem(32,32,15)}else for(let y=14;y<53;y+=7){rect(13,y,38,4,ink);if(i!==12)for(let x=18;x<51;x+=8)rect(x,y,3,4,hi)}
 }
 function machine(){
  const tier=/^(LV|MV|HV|EV|IV) /.test(n),metal=tier?silver:base;
  // 不同外轮廓：塔器、机架、手持终端、控制面板和整机不共用同一箱体。
  if(mark==='tower'||mark==='drill'){
   if(n==='循环冷却塔'){poly([14,8,50,8,44,23,46,34,57,55,7,55,18,34,20,23],shade(base),3);line([22,11,25,27,17,52],hi,5);panel(12,6,40,8);panel(6,52,52,6,slate);return}
   if(mark==='drill'){for(let j=0;j<4;j++){line([16,12+j*9,46,21+j*9],ink,4);line([46,12+j*9,16,21+j*9],base,3)}for(let x of [14,44])panel(x,7,7,46);panel(9,5,46,9);panel(6,43,52,14,slate);poly([26,43,38,43,32,59],brass,2);return}
   panel(14,7,25,48);panel(39,25,15,30,slate);for(let j=0;j<5;j++)panel(11,11+j*8,31,5,j%2?base:silver);line([46,32,46,17,40,17],brass,4);if(i>=3)star(27,15,12,brass);panel(7,50,50,8,slate);return
  }
  if(mark==='boiler'||mark==='furnace'){
   if(mark==='boiler'){panel(6,5,14,45,slate);panel(20,15,37,42);panel(17,11,42,9,silver);for(let y of [27,40])rect(19,y,37,4,ink);dot(36,29,8,ivory,2);line([36,29,40,25],red,3);panel(6,41,21,16,ink);rect(10,46,12,6,red);return}
   if(i>=3)panel(39,4,13,22,slate);panel(7,15,50,42);panel(5,11,54,10);rect(14,27,36,24,ink,2,4);flame(32,49);rect(11,52,42,4,lo);if(i===4||i===7)for(let x of [15,30,45])rect(x,12,3,8,ink);return
  }
  if(mark==='motor'){panel(4,27,56,11,silver);panel(12,14,38,36,slate);panel(16,17,29,30,wood);for(let x=18;x<=40;x+=6)rect(x,18,4,28,brass);for(let x of [10,44])panel(x,12,10,40);return}
  if(mark==='screen'){
   const mobile=n==='无线终端';if(!mobile){panel(24,36,16,17,slate);panel(15,51,34,7,silver)}
   panel(mobile?11:4,7,mobile?42:56,mobile?51:39,slate);rect(mobile?15:9,12,mobile?34:46,mobile?39:29,dark,2,2);
   if(i===1)grid(20,14,25,base);else if(i===2){panel(21,15,22,23,base);rect(25,21,13,3,ivory);rect(25,28,8,3,ivory)}else if(i===3){ring(32,24,9,silver,4);panel(19,23,26,17,base);dot(32,31,3,ink)}else{for(let y=17;y<36;y+=8)rect(18,y,12+(y+i)%14,4,base);rect(18,17,5,4,ivory);if(i>3)bolt(45,39)}return
  }
  if(mark==='shrine'){panel(7,43,50,14,slate);for(let x of [10,45])panel(x,23,9,24);panel(5,39,54,10);gem(32,20,16);gleam(15,12,6);gleam(50,20,5);return}
  if(mark==='dish'){panel(11,43,42,13);panel(26,28,12,17,slate);spin(31,25,-.5,()=>{poly([-24,-4,24,-4,17,10,0,16,-17,10],shade(base),3);line([0,3,0,-16],ink,4);dot(0,-15,5,brass,2)});return}
  if(mark==='solar'){panel(25,34,14,19,slate);panel(13,49,38,9);panel(5,8,54,33);for(let x=17;x<56;x+=11)rect(x,11,2,27,ivory);rect(7,23,50,2,ivory);gleam(49,14,8);return}
  if(mark==='arm'&&!tier){panel(6,35,52,20,slate);panel(9,39,46,11,ink);for(let x=14;x<52;x+=10)dot(x,45,3,base);panel(9,8,8,31);panel(9,6,38,9);panel(34,12,11,10,silver);gem(39,28,9);return}
  if(mark==='control'){
   panel(6,7,52,50,slate);panel(10,12,44,32,ink);rect(15,17,34,22,base,0,2);
   if([0,1,13,16].includes(i))flame(32,39);else if([4,5,6].includes(i))drop(32,29,8,sea);else if([11,12,17].includes(i))star(32,28,11,ivory);else if([3,14,15].includes(i))zap(32,28);else if([2,9].includes(i))for(let y of [20,27,34])rect(22,y,20,3,ink);else if(i>=18)arrow(32,28,(i%4)*Math.PI/2,ivory);else chip(32,28,9,hi);
   for(let j=0;j<4;j++)dot(14+j*7,50,2,j===i%4?brass:ink);rect(40,48,11,4,base);return
  }
  if(mark==='shell'||mark==='block'){
   poly([6,15,18,5,58,5,47,16],hi,3);poly([47,16,58,5,58,45,47,57],lo,3);panel(6,15,42,42,metal);panel(14,23,26,26,lo);if(mark==='block')panel(19,28,16,16);else if(/管道|火箱|框架/.test(n))ring(27,36,11,base);else for(let y of [29,36,43])rect(18,y,18,2,hi);for(let x of [11,43])for(let y of [20,52])bolt(x,y);return
  }
  panel(7,10,50,46,metal);panel(5,7,54,11);rect(12,19,40,33,dark,2,3);for(let x of [10,48])rect(x,56,8,4,ink);
  if(tier)for(let j=0;j<=i;j++)rect(11+j*6,10,4,5,ivory);else rect(11,10,15,4,hi);rect(46,10,8,4,ink);
  switch(mark){
   case 'fan':wheel(32,35,16);break;
   case 'roll':case 'sheet':for(let x of [23,41])ring(x,35,9,mark==='roll'?brass:base,5);if(mark==='sheet')rect(15,39,34,5,silver);break;
   case 'arm':line([19,45,19,29,35,23,43,35],brass,6);dot(19,29,5,base,2);line([37,42,42,34,48,42],ivory,3);break;
   case 'grind':case 'saw':case 'mix':case 'swirl':for(let j=0;j<8;j++)spin(32,35,j*Math.PI/4,()=>poly([0,-14,8,-10,0,-6],silver,1));dot(32,35,11,mark==='saw'?silver:base,2);if(mark==='mix'||mark==='swirl')line([20,29,40,27,40,41,25,41,25,34,33,34],ivory,3);else dot(32,35,4,ink);break;
   case 'bolt':case 'power':if(mark==='power')for(let x of [16,43])rect(x,24,4,22,sea);zap(32,35,mark==='power'?brass:base);break;
   case 'chip':chip(32,35,12,base);break;
   case 'flask':poly([26,23,38,23,37,31,47,47,17,47,27,31],sea,2);rect(24,22,16,4,ivory);dot(30,39,3,ivory);break;
   case 'laser':rect(23,21,18,8,silver);line([32,29,32,45],red,4);rect(18,44,28,4,base);gleam(32,43,8);break;
   case 'in':case 'out':case 'fill':case 'drain':if(mark==='fill'||mark==='drain')drop(32,35,13,'#419ee4');else rect(17,23,30,25,slate);arrow(32,35,mark==='in'||mark==='fill'?Math.PI/2:-Math.PI/2,mark==='in'||mark==='fill'?sea:brass);break;
   case 'press':rect(28,20,8,16,silver);panel(19,29,26,9);rect(17,43,30,5,brass);break;
   case 'drop':drop(32,35,12,base);break;
   case 'snow':for(let j=0;j<3;j++)spin(32,35,j*Math.PI/3,()=>{line([0,-14,0,14],ivory,3);line([-5,-11,0,-6,5,-11],sea,2)});break;
   case 'rack':rack();break;
   case 'vent':for(let y=24;y<49;y+=6)rect(17,y,30,3,silver);break;
   case 'core':if(i===2)chip(32,35,12,base);else if(i===3)ring(32,35,14,base,6);else gem(32,35,15);break;
   default:throw Error('机器未绘制：'+n);
  }
 }
}
function icon(n,size=28){
 if(!sprites[n]){
  const spec=spriteBook.get(n);
  if(!spec){console.warn('图谱缺项',n);return ''}
  sprites[n]=paintSprite(n,spec).toDataURL();
 }
 return `<img class="icon" data-wiki="${n}" alt="" width="${size}" height="${size}" src="${sprites[n]}">`;
}
