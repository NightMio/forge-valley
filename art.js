// 界面符号与山谷均为程序绘制，不依赖贴图、字体文件或网络。
const $=id=>document.getElementById(id),sprites={};
// 材料名从具体到一般匹配，保留钛铁矿、铬铁矿各自的矿色。
const mineralColors={铝土:'#c66a46',镍:'#b1b379',锌:'#77a1ac',锑:'#838bb5',锂云母:'#c186b9',岩盐:'#e6a98a',石英:'#e1d5b7',方铅:'#75658e',银:'#c5d7e4',原油:'#413746',铬铁:'#843e59',锰:'#83677b',萤石:'#91c75b',磷灰石:'#519fbd',烈焰:'#ec8725',末影:'#197c77',铂:'#f2c880',末地石:'#d5ce87',月岩:'#9698ac',钛铁:'#614770',戴斯:'#aa4437',陨铁:'#5e7482',铝:'#9dcfdf',不锈钢:'#91a1b4',钛:'#a780be',铬:'#d97684',硅:'#646089',聚乙烯:'#bdd9d3',塑料:'#8cb8ac',橡胶片:'#515466',汽油:'#deb53c',柴油:'#bf842c',硫酸:'#b2ba50',盐酸:'#60b297',氧气:'#5299d4',氢气:'#9ecce3',氮气:'#7f82be',燃料:'#db7439'};
function icon(n,size=28){if(!sprites[n]){
 const c=document.createElement('canvas');c.width=c.height=20;const ctx=c.getContext('2d'),box=(x,y,w,h,col)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)},ink='#273b3d',cream='#fff2ca';
 let main=/铜|火|砖|炉|合金|树脂/.test(n)?'#d67942':/锡|水|玻璃|钢|铁|石膏/.test(n)?'#9bb8c8':/木|棍|黏土/.test(n)?'#b77b47':/硫|青铜|橡胶/.test(n)?'#dfb34d':/红/.test(n)?'#dc5541':/LV|电路|工作台/.test(n)?'#349682':'#68767e';
 if(n.includes('青铜'))main='#c7984e';if(n.includes('红合金'))main='#c44c43';if(n.includes('煤'))main='#425358';
 if(/^金[矿锭板]/.test(n))main='#dfaa38';if(n.includes('钻石'))main='#40cfca';if(n==='青金石')main='#3867bb';if(/甘蔗|仙人掌|橡胶林/.test(n))main='#62a253';
 for(const k in mineralColors)if(n.includes(k)){main=mineralColors[k];break}
 if(/电路|处理器|芯片|晶圆/.test(n))main=/主机|中央/.test(n)?'#bd5946':/工作站|集群/.test(n)?'#be893b':/HV|高级|掺磷/.test(n)?'#8759af':/MV|集成|优良/.test(n)?'#397fc0':/晶圆|芯片/.test(n)?'#605ac1':'#329774';
 if(/冷却|淡水|冷冻/.test(n))main='#63c7dc';if(/坎塔尔|热钛/.test(n))main='#e15e35';if(/活力合金/.test(n))main='#87c844';
 if(/暮色/.test(n))main='#674794';if(/末地传送门/.test(n))main='#298d85';if(n==='金电缆')main='#dfa338';
 if(/^MV /.test(n))main='#4688b4';if(/^HV /.test(n))main='#925cae';
 if(/航天|火箭|发射台|月球航线/.test(n)&&n!=='火箭燃料')main='#bbcfd6';
 function tone(f){return '#'+main.slice(1).match(/../g).map(t=>Math.min(255,Math.round(parseInt(t,16)*f)).toString(16).padStart(2,'0')).join('')}
 if(fauna[n])main=fauna[n][1];if(n==='牛奶桶')main='#fffcec';
 let dark=tone(.68),hi=tone(1.33);
 function frame(x,y,w,h,color=main){box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,color);box(x+1,y+1,w-2,1,hi);box(x+w-2,y+2,1,h-3,dark);box(x+1,y+h-2,w-2,1,dark)}
 if(boxes[n]||n==='储物抽屉'){if(n==='金箱')main='#e6b43a';frame(1,4,18,14);frame(1,3,18,6);frame(8,7,4,6,cream);if(n==='储物抽屉'){frame(2,9,16,8,'#bb7348');box(8,11,4,2,cream)}}
 else if(/仓$|总线$|控制器$/.test(n)){frame(2,2,16,16);frame(5,5,10,10,ink);const col=n.includes('输入')?'#83e5a6':n.includes('输出')?'#ffda69':n.includes('能源')?'#ff9db8':cream;box(7,7,6,2,col);box(7,11,n.endsWith('仓')?3:6,2,col)}
 else if(/转子$|风机$/.test(n)){for(let i=0;i<4;i++){frame(9,2,6,7);ctx.translate(20,0);ctx.rotate(Math.PI/2)}frame(7,7,6,6,cream)}
 else if(/线圈(组)?$/.test(n)){frame(4,2,12,16);for(let y=3;y<18;y+=4)frame(2,y,16,4,'#ee9647')}
 else if(/机器外壳$|管道外壳$|火箱外壳$|散热格栅|换热管束|固体燃料火箱|高压锅炉水箱/.test(n)){frame(2,2,16,16);frame(5,5,10,10,dark);for(let y=6;y<15;y+=3)box(6,y,8,1,hi)}
 else if(n.endsWith('盾')){frame(3,2,14,12);frame(5,11,10,5);frame(8,15,4,4);box(9,4,2,11,cream);box(5,7,10,2,cream)}
 else if(n.endsWith('靴')){for(const x of [1,10]){frame(x,3,6,13,'#934d30');frame(x,12,9,5);box(x+1,6,4,2,cream)}}
 else if(n==='旅行锚'||n.includes('转运器')){frame(2,2,16,16);frame(5,5,10,10,'#27505a');box(7,7,6,6,n==='流体转运器'?'#6ab7fc':n==='旅行锚'?'#55e1c5':'#e79355')}
 else if(n==='滑翔翼'){for(let j=0;j<8;j++){box(1+j,5+j,18-2*j,3,ink);box(2+j,6+j,16-2*j,1,'#e9ae67')}box(9,5,2,13,ink)}
 else if(n==='鱼陷阱'){frame(1,4,18,12,'#4e9aa6');for(let i=3;i<18;i+=4)box(i,4,2,12,'#bf854a');box(1,9,18,2,ink)}
 else if(n==='探矿棒'||n==='管道疏通器'||n==='铁镰刀'){for(let i=0;i<13;i++)box(2+i,16-i,2,2,'#985729');frame(9,2,9,6,n==='探矿棒'?'#76cfc0':'#da6942');if(n==='铁镰刀')box(5,2,6,3,ink)}
 else if(n==='睡袋'){frame(5,1,10,18,'#bd5641');frame(5,1,10,6,cream);box(7,9,2,8,'#f58d5b')}
 else if(n==='搬运车'){frame(3,2,4,15);frame(3,11,15,5);frame(5,14,5,5,ink);frame(8,4,9,8,'#a56b45')}
 else if(/镐|铁锤|大锤|钳锉|铲|斧/.test(n)){for(let i=0;i<12;i++){box(i+2,14-i,4,4,ink);box(i+3,15-i,2,2,'#ba7440')}if(n.endsWith('镐')){for(let i=0;i<=4;i++){box(5+i*2,1+i*2,5,5,ink);box(6+i*2,2+i*2,3,3,hi)}box(3,1,5,1,ink);box(17,11,1,5,ink)}else if(n.endsWith('铲')){frame(9,2,9,9);box(10,9,3,2,main);box(14,3,3,2,cream)}else if(n.endsWith('斧')){frame(6,2,10,7);frame(11,5,7,8);box(10,5,5,3,main)}else{frame(4,2,8,7);frame(10,7,8,7);box(9,5,4,5,main)}}
 else if(tanks[n]){frame(4,2,12,16,'#b8e4e0');frame(3,1,14,4);frame(3,15,14,4);box(6,9,8,6,'#388d9b');box(6,5,2,8,cream);for(let y=6;y<15;y+=3)box(12,y,2,1,ink);if(tanks[n]>256)box(8,1,4,3,'#ffd257')}
 else if(fauna[n]){
  if(n==='裂隙行者'||n==='熔火灵'||n==='爆裂苞兽'){
   for(let j=0;j<3;j++)frame(3+j*5,Math.abs(j-1)*4+1,5,11);
   frame(3,7,15,10,dark);box(6,9,9,4,ink);box(9,9,3,4,'#ffdb78');box(7,17,2,2,ink);box(12,17,2,2,ink)
  }else{
   if(n==='牛'||n==='羊'){frame(1,1,4,7,cream);frame(15,1,4,7,cream)}
   if(n==='猪'||n==='牛'){frame(1,4,6,5);frame(13,4,6,5)}
   frame(3,5,14,12);box(6,9,2,3,ink);box(12,9,2,3,ink);
   if(n==='牛'||n==='猪'){frame(6,12,8,6,'#ecaba1');box(8,14,1,2,ink);box(11,14,1,2,ink)}
   if(n==='羊'){frame(5,2,10,5,cream);box(6,12,8,3,'#836856')}
   if(n==='鸡'){box(8,2,5,4,'#d54032');box(8,11,4,3,'#ed9c32')}
   if(n==='骷髅'||n==='僵尸'){box(6,13,8,2,ink);if(n==='骷髅')for(let j=0;j<3;j++)box(7+2*j,14,1,2,cream);else box(4,4,11,3,'#425741')}
   if(n==='盐壳蟹'||n==='月壳虫')for(let x of [0,16])for(let j=0;j<3;j++)box(x,7+4*j,4,2,dark)
  }
 }
 else if(n.endsWith('剑')||n==='燧石投刀'){for(let i=0;i<14;i++){box(2+i,15-i,4,4,ink);box(3+i,16-i,2,2,i<4?'#ae683c':hi)}for(let i=0;i<7;i++)box(3+i,10+i,2,2,'#b07c31')}
 else if(n==='钓鱼竿'||n==='猎弓'){for(let i=0;i<15;i++)box(2+Math.floor(i*.65),16-i,2,2,'#975c2f');box(13,2,1,13,ink);box(12,13,3,4,'#c95134')}
 else if(/鱼$/.test(n)){frame(5,6,13,8,n.startsWith('烤')?'#dc8853':'#59a2be');frame(1,5,5,10);box(14,8,2,2,ink);box(9,4,4,2,dark)}
 else if(/肉$|奶酪/.test(n)){frame(2,7,15,10,n==='奶酪'?'#f6be5a':n.startsWith('烤')?'#ad643b':'#ea8875');box(5,10,6,2,cream);box(13,4,5,4,ink);box(14,5,3,3,cream)}
 else if(n==='无限水'){frame(1,9,18,9);box(2,10,16,4,'#439ac9');box(4,10,6,1,cream);box(8,3,4,9,'#44bce8');box(9,1,2,6,'#9ceaff');box(14,6,2,2,'#439ac9')}
 else if(n==='刷石机'){frame(1,7,18,11);box(2,8,6,6,'#569fc1');box(12,8,6,6,'#e06026');box(14,9,3,3,'#ffc94d');frame(6,3,8,9);frame(5,10,10,7)}
 else if(n==='漏斗'){frame(1,3,18,6);frame(4,8,12,5);frame(8,12,5,6)}
 else if(n==='青金石'||n==='钻石'){for(let i=0;i<7;i++){const w=3+Math.min(4,i*2,6-i);box(9-w,3+i*2,w*2+2,3,ink);box(10-w,4+i*2,w*2,2,main)}box(6,6,7,2,hi);box(6,8,2,3,cream);box(12,10,2,3,dark)}
 else if(n==='橡胶林'){frame(8,7,5,11,'#a45d2b');frame(2,5,16,7);frame(5,1,10,7);box(11,13,3,3,'#ffba47')}
 else if(/仙人掌|甘蔗/.test(n)){const cactus=n.startsWith('仙人掌');for(let i=0;i<3;i++){const x=2+i*6,y=[6,1,4][i];frame(x,y,5,cactus&&i!==1?13-y:17-y);if(!cactus)box(x,y+5,5,1,ink)}if(cactus)box(5,10,10,3,main);if(n.endsWith('园')||n.endsWith('田'))frame(1,14,18,5,'#b27b40')}
 else if(n.endsWith('桶')){frame(4,5,12,13,'#b0c6c8');box(3,4,14,5,ink);box(4,5,12,3,n==='水桶'?'#4ea6e0':n==='岩浆桶'?'#ff6b24':n==='空桶'?'#62797e':main);box(6,10,2,5,cream);box(6,6,5,1,hi);if(n==='原油桶'){box(10,7,3,4,main);box(11,11,2,2,main)}}
 else if(/电动钻|钻机|钻头/.test(n)){
  frame(3,10,6,9,'#dc813a');frame(1,5,12,8,'#f3ad40');box(3,7,4,1,cream);box(3,9,4,1,ink);frame(9,4,5,10);
  for(let i=0;i<3;i++){box(14+i*2,6+i,2,6-2*i,ink);box(14+i*2,7+i,1,4-2*i,hi)}
 }
 else if(/航天服|宇航服|太空服/.test(n)){
  frame(1,9,18,7);frame(4,8,12,10);frame(4,1,12,10);box(6,4,8,5,ink);box(7,4,5,2,'#f6b348');box(8,4,2,1,cream);box(6,12,3,2,'#e66134');box(11,12,3,2,'#4384b7');box(5,17,4,2,ink);box(11,17,4,2,ink);
 }
 else if(/发射台/.test(n)){
  frame(3,1,7,15,'#d85432');for(let y=4;y<15;y+=4)box(4,y,5,2,cream);box(10,4,6,2,ink);box(10,9,4,2,ink);frame(1,14,18,5);
 }
 else if(/月球航线|火箭$/.test(n)){
  if(n==='月球航线'){box(1,3,8,4,'#6976a6');box(2,2,6,6,'#a9b1c5');box(3,4,2,2,'#85859f')}
  for(let j=0;j<4;j++){box(9-j,1+j*2,2+j*2,3,ink);box(10-j,2+j*2,2*j,2,'#f16540')}
  frame(6,7,8,9);box(8,8,4,4,ink);box(9,8,2,2,'#54c8ed');box(4,12,3,5,'#bc4535');box(13,12,3,5,'#bc4535');box(8,16,4,3,'#f67324');box(9,16,2,2,'#ffe682');
 }
 else if(/晶圆/.test(n)){
  for(let i=0;i<16;i++){const a=i<3||i>12?4:7;box(9-a,i+2,2*a+2,1,ink);if(i&&i<15)box(10-a,i+2,2*a,1,i%4?main:hi)}
  for(let i=5;i<16;i+=4)box(i,5,1,10,'#80ecd7');box(7,4,5,1,cream);box(4,8,3,1,cream);
 }
 else if(/芯片|处理器|晶体管|集成电路|CPU|RAM|NAND|NOR/.test(n)){
  for(let i=5;i<16;i+=3){box(i,1,1,18,'#d79326');box(1,i,18,1,'#d79326')}
  frame(3,3,14,14,dark);frame(6,6,8,8);box(7,7,3,2,'#aadfd9');box(4,4,2,2,cream);
 }
 else if(/石英晶体|末影珍珠|末影之眼|锂云母|岩盐|磷灰石$/.test(n)){
  for(let i=-7;i<=7;i++){const a=Math.round(Math.sqrt(50-i*i));box(9-a,10+i,2*a+2,1,ink);if(a>1)box(10-a,10+i,2*a,1,i>3?dark:main)}
  box(5,8,2,3,hi);box(7,6,4,2,cream);box(13,10,2,3,dark);if(n==='末影珍珠')box(8,10,4,4,'#40c9a7');if(n==='末影之眼'){box(5,7,10,7,'#cfdf5c');box(9,6,3,9,ink)}
 }
 else if(n.endsWith('传送门')){frame(1,2,18,17);box(4,5,12,11,'#241c43');box(7,8,5,5,main);box(9,9,4,3,ink);box(12,6,2,1,cream);box(5,13,1,2,hi)}
 else if(n==='月面观测站'){frame(3,11,14,8);frame(7,6,6,6);for(let i=0;i<5;i++){box(2+i*3,7-i,4,3,ink);box(3+i*3,7-i,3,1,cream)}box(8,1,2,5,'#ce7436');box(5,13,10,2,'#69e4de')}
 else if(/电池$|能源仓|蓄电柜/.test(n)){frame(7,1,6,5);frame(4,4,12,15);for(let i=0;i<3;i++)box(6,7+3*i,8,2,i?'#8dff84':ink);box(9,5,2,4,ink)}
 else if(/二极管/.test(n)){box(1,9,18,2,'#617680');frame(5,6,10,8,ink);box(7,7,2,5,n.startsWith('贴片')?'#e29154':cream)}
 else if(/火箭发动机/.test(n)){frame(3,1,14,6);frame(5,6,10,5);frame(3,10,14,6);box(5,15,10,3,'#ef703a');box(8,15,4,4,'#ffcb60')}
 else if(n==='氧气面罩'){frame(1,4,18,9);box(3,6,14,5,ink);box(4,6,5,2,cream);frame(6,11,8,7);box(8,13,4,2,ink)}
 else if(/反应器|反应釜|化工厂|蒸馏|电解机|离心机|炼油|冷却塔/.test(n)){
  frame(1,5,18,13);frame(2,2,7,14);frame(11,4,7,12);box(4,7,3,7,'#8bdd68');box(13,10,3,4,'#ef9628');box(5,9,1,3,cream);box(8,5,4,2,ink);
 }
 else if(/氢气|氧气|乙烯|燃料|石脑油|氯气|原油|煤油|四氯化钛|冷却液|淡水|氟化物/.test(n)){
  frame(6,1,8,8,'#b7cfda');frame(3,7,14,11,'#b7cfda');box(5,10,10,6,main);box(5,10,10,1,hi);box(6,11,2,3,cream);box(7,2,6,2,'#9e673a');
 }
 else if(n.endsWith('背包')||n==='木箱'){frame(7,1,6,5,'#b78952');frame(3,4,14,14,'#986338');frame(2,9,16,8,n==='矿工背包'?'#758790':'#d39b54');box(9,8,3,5,ink);box(10,9,1,3,cream)}
 else if(/炉|机器|工作台|蒸汽|轧机|卷板|马达|机壳|仓库|组装机|研磨机|搅拌机|切割机|雕刻机|冷冻机|产线/.test(n)){frame(2,4,16,14);box(3,17,3,2,ink);box(14,17,3,2,ink);frame(1,2,18,5);box(4,3,7,1,cream);frame(5,8,10,8,dark);box(7,10,6,4,ink);if(/炉/.test(n)){box(7,12,6,2,'#ee6434');box(9,10,2,4,'#ffcb50');box(8,13,4,1,cream)}else if(n==='工作台'||n==='仓库'){box(4,8,12,7,'#a8754b');box(5,9,10,2,'#e2b56c');box(9,9,2,6,ink)}else if(n.includes('激光')){box(9,8,2,5,'#ff4f50');box(7,13,6,1,cream)}else{box(8,10,4,4,hi);box(9,11,2,2,ink);box(3,9,1,2,cream)}}
 else if(/线|缆|环|转子/.test(n)){for(let i=0;i<3;i++){let x=1+i*3;frame(x,5-i,12,12);box(x+3,8-i,6,6,ink);box(x+4,9-i,4,4,'#efe6d0')}box(3,16,6,2,dark)}
 else if(/电路|控制器/.test(n)){frame(2,3,16,14);box(4,6,11,1,'#ffd26b');box(5,6,1,8,'#ffda70');box(9,12,7,1,'#ffd26b');box(7,7,6,6,ink);box(8,8,4,4,'#658580')}
 else if(/锭|板|箔|片|红砖|耐火砖/.test(n)){let h=/锭|砖/.test(n)?5:2;for(let i=0;i<6;i++){box(6-i,5+i,13,h+2,ink);box(7-i,6+i,11,h,dark)}box(2,10,11,h,main);for(let i=0;i<5;i++)box(7-i,6+i,11,1,hi);box(3,10,8,1,cream);box(8,6,6,1,cream)}
 else if(/粉|煤|燧石|沙子|矿|圆石|树脂|黏土|石英砂|月岩|末地石|陨铁$/.test(n)){for(let [x,y,w,h] of [[4,8,13,9],[7,4,8,8],[2,11,16,5]]){box(x,y,w,h,ink);box(x+1,y+1,w-2,h-2,main)}box(7,6,6,5,main);box(5,9,11,5,main);box(8,5,4,2,hi);box(5,9,3,2,hi);box(12,10,3,3,dark);box(4,14,11,2,dark);if(n.endsWith('矿')){box(4,12,3,2,'#c3c8be');box(11,7,3,3,'#65716d');box(8,10,2,2,cream)}}
 else if(n==='原木'){frame(3,2,14,16);box(5,3,10,5,'#e7b474');box(7,4,6,3,'#9a5c38');box(8,5,4,1,cream);box(6,9,2,7,dark);box(12,9,1,8,dark)}
 else{frame(4,4,12,13);frame(3,2,14,5);box(6,9,8,2,hi);box(6,12,5,1,cream)}sprites[n]=c.toDataURL()}
 return `<img class="icon" data-wiki="${n}" alt="" width="${size}" height="${size}" src="${sprites[n]}">`}
// 每个地标绑定自己的建设记录，跳过某台机器也不会错画别的建筑。
function landmarks(){return {
 village:!!have('工作台'),mine:!!hist('燧石镐'),kiln:!!have('熔炉'),smith:!!hist('铁锤'),
 steam:!!have('小型燃煤锅炉'),alloy:!!have('蒸汽合金炉'),hammer:!!have('蒸汽锻造锤'),extract:!!have('蒸汽提取机'),
 brick:!!have('砖高炉'),steel:!!hist('钢锭'),circuit:!!hist('基础电子电路'),
 grid:!!have('LV 蒸汽涡轮'),wire:!!have('LV 线材轧机'),coil:!!hist('铜线','轧线'),mill:!!have('LV 卷板机'),sheet:!!hist('钢板','卷板'),
 ebf:!!have('电力高炉'),mv:!!have('MV 蒸汽涡轮'),still:!!have('MV 蒸馏塔'),cool:!!have('循环冷却塔'),hv:!!have('HV 蒸汽涡轮'),
 pad:!!have('火箭发射台'),rocket:!!have('一级火箭'),route:!!have('月球航线'),freeze:!!have('真空冷冻机')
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
 const industryTier=town.ebf||town.mv||town.hv||town.pad||town.rocket||town.route||town.still||town.cool||town.freeze;
 const mid=Math.floor(w*.5),span=town.moon?300:industryTier?632:town.grid||town.wire||town.mill||town.sheet?540:town.steel?400:town.brick?325:278;
 const scale=Math.min(1,w/span),screen=c.getContext('2d'),smokestacks=[],wheels=[],windows=[];
 function layer(){const a=document.createElement('canvas');a.width=c.width;a.height=c.height;return a}
 const hills=layer();
 let g=hills.getContext('2d'),seed=37,zoom=1;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function b(x,y,W,H,col){
  const X=2*(mid+(x-mid)*zoom),Y=2*(68+(y-68)*zoom),l=Math.round(X),t=Math.round(Y);
  g.fillStyle=col;g.fillRect(l,t,Math.max(1,Math.round(X+W*zoom*2)-l),Math.max(1,Math.round(Y+H*zoom*2)-t));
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
 const ink='#243c3a',wood='#995435',light='#d68a49';
 for(let x=0;x<w;x+=8+rand()*10)if(Math.abs(x-mid)>(industryTier?285*scale:Math.min(130,w*.33)))pine(x,69,20+rand()*28,'#214f44','#367255');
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
 // 高压塔在低压线的背后，跨谷干线留出中间的发射走廊。
 if(town.hv){
  for(const side of [-1,1]){
   const x=mid+side*192;
   for(const dir of [-1,1])line(x+dir*7,64,x+dir*2,6,ink);
   for(let i=0;i<6;i++){const y=9+i*8;line(x-2-i,y,x+3+i,y+8,ink);line(x+2+i,y,x-3-i,y+8,ink)}
   for(const y of [5,11]){
    b(x-12,y,25,2,ink);b(x-10,y-1,3,2,cyan);b(x+8,y-1,3,2,cyan);
    for(let j=0;j<=92;j++)b(x+j*side,y+1+Math.sin(j*Math.PI/184)*14,1,1,ink);
   }
  }
  for(let j=-192;j<=192;j++)b(mid+j,6+10*Math.cos(j*Math.PI/384),1,1,ink);
  const x=mid-105;
  b(x,19,32,36,ink);b(x+2,21,28,33,'#544876');b(x+6,15,20,4,ink);b(x+8,16,16,2,'#b591ef');
  for(let i=0;i<4;i++)b(x+4,23+i*5,24,3,i%2?'#9182cb':cyan);
 }
 if(town.cool){
  const x=mid+153;
  for(let j=0;j<30;j++){
   const r=10+(j-9)**2/50;b(x-r,11+j,2*r,1,ink);b(x-r+1,11+j,2*r-2,1,'#92a7bd');b(x-r+3,11+j,5,1,'#dce6da');
  }
  b(x-12,10,24,3,ink);smoke(x-6,6);smoke(x+2,6);
 }
 if(town.still){
  for(let i=0;i<2;i++){
   const x=mid+245+i*18,y=9+i*10;
   tank(x,61,61-y,'#678ea7');for(let j=y+4;j<52;j+=6)b(x-1,j,18,1,ink);
   b(x+11,y+1,2,50-y,brass);b(x+3,y-4,3,3,ink);
  }
  pipe(mid+257,26,25);
 }
 if(town.pad||town.route){
  const x=mid-42;
  b(x,7,3,41,ink);b(x+9,7,3,41,ink);
  for(let i=0;i<5;i++){const y=7+i*8;line(x+2,y,x+9,y+8,'#bc412b');line(x+9,y,x+2,y+8,'#bc412b');b(x,y,12,2,i%2?'#fff3db':'#cc502f')}
  for(const y of [12,26]){b(x+9,y,21,3,ink);b(x+10,y,18,1,brass)}
  b(x-1,40,50,7,ink);for(let i=0;i<8;i++)b(x+1+i*6,41,3,3,brass);
 }
 if(town.rocket||town.route){
  const x=mid-17;
  for(let j=0;j<12;j++){const r=Math.floor(j/2);b(x-r-1,2+j,2*r+3,1,ink);b(x-r,3+j,2*r+1,1,'#e35735')}
  b(x-6,14,13,22,ink);b(x-5,14,11,21,'#f2efe1');b(x+3,14,3,21,'#94b4c9');
  b(x-3,16,7,6,ink);b(x-2,17,5,3,'#7ed4ee');b(x-5,25,11,3,'#d44d32');
  for(const side of [-1,1]){const X=x+side*9;b(X-2,23,5,14,ink);b(X-1,24,3,11,'#e6e4d8');b(X-1,27,3,4,'#d75637');b(X-2,36,5,4,ink)}
  b(x-4,36,9,4,ink);b(x-3,38,7,2,brass);
 }
 if(town.freeze){
  const x=mid+26;b(x,23,25,31,ink);b(x+2,25,21,28,'#87b9cf');
  for(let j=0;j<4;j++)b(x+3,27+j*3,19,1,cyan);
  b(x+4,19,17,4,ink);b(x+6,20,13,2,'#e3fbff');smoke(x+9,17);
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
 if(town.ebf){
  const x=mid-271;
  b(x+6,16,28,51,ink);b(x+9,18,22,47,'#926445');b(x+12,11,16,6,ink);b(x+13,12,14,2,brass);smoke(x+17,8);
  for(let i=0;i<4;i++){const y=20+i*7;b(x+3,y,34,6,ink);b(x+4,y+1,32,4,'#bd5834');b(x+6,y+1,27,2,'#ffbb4b')}
  for(const dx of [0,35]){b(x+dx,30,5,37,ink);b(x+dx+1,31,2,35,slate)}
  b(x+5,48,30,20,ink);b(x+8,50,24,15,slate);b(x+11,54,18,12,ink);pipe(x+28,49,21);
 }
 if(town.mv){hall(mid+253,42,28);wheel(mid+272,57,10,'#80bff9');pipe(mid+235,43,22)}
 if(town.mine){
 b(mid-270,72,540,1,'#273e35');b(mid-270,74,540,1,'#a28660');for(let i=-270;i<270;i+=6)b(mid+i,73,3,2,'#473931')}
 zoom=1;seed=37;
 for(let j=0;j<10;j++){const inset=rand()*w*(w<510 ? .02 : .055);pine(j%2?inset:w-inset,87,30+rand()*43,'#183e35','#245341')}
 // 仅在尺寸或建设阶段改变时生成纹理，逐帧只合成图层和少量动态笔触。
 function disc(x,y,r,col){for(let j=-r;j<=r;j+=.5){const a=Math.sqrt(r*r-j*j);b(x-a,y+j,a*2+.5,.5,col)}}
 function sky(day,t,night,dusk){
  // 天空分阶渐变，朝霞和晚霞在地平线附近最浓。
  const blend=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  const top=blend(blend([81,170,204],[108,100,157],dusk),[15,25,58],night);
  const low=blend(blend([255,242,188],[255,166,92],dusk),[67,100,135],night);
  if(town.place)b(0,43,w,43,'rgb('+low.map(Math.round).join(',')+')');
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
  if(town.ebf){
   flame(mid-251,65,14);
   g.globalAlpha=.6+.18*Math.sin(t*3);for(let i=0;i<4;i++)b(mid-265,21+i*7,27,1,lit);g.globalAlpha=1;
  }
  if(town.hv)for(const side of [-1,1])b(mid+side*192-1,3,3,2,Math.sin(t*3)>0?'#ff7d41':'#9f3b35');
  if(town.pad||town.route)b(mid-42,5,3,2,Math.sin(t*4)>0?'#ff5c3a':lit);
  if(town.route){
   // 沿天际线运行的通信卫星，保持火箭和地面设施可见。
   const x=mid+Math.sin(t*.09+1)*Math.min(275,w/(2*scale)-15),y=5+2*Math.cos(t*.18);
   b(x-11,y,23,1,ink);for(const i of [-11,4]){b(x+i,y-2,8,5,ink);b(x+i+1,y-1,6,3,'#678bdf');b(x+i+4,y-1,1,3,cyan)}
   b(x-2,y-2,5,5,lit);b(x-1,y-1,3,3,brass);
  }
  if(town.circuit)b(mid+67,8,2,2,Math.sin(t*3)>0?'#ff7044':'#9d4339');
  if(town.sheet)for(let i=-3;i<=3;i++){const x=mid+i*64+16;b(x-1,50,4,2,lit);b(x-3,49,8,7,'#ffdf7833')}
  zoom=1;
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
 if(open){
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
  if(open)sky(day,t,night,dusk);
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
