// 炉谷沿河工区。先选每条生产线的最高形态，再给实际出现的厂房分配位置。
// 纵坐标均从地面向上量；屋檐、管线和动画共用所在工区的局部坐标。
function valleyPlan(a,w){
 const power=a.iv?5:a.ev?4:a.hv?3:a.mv?2:a.grid?1:0;
 const lots=[],small=w<460;
 function lot(id,name,size,draw){if(name)lots.push({id,name,size,draw})}
 lot('航天',a.ship?['','一级火箭','二级火箭','三级火箭','四级火箭'][a.ship]:a.pad?'火箭发射台':'',50,'launch');
 lot('矿务',a.drill?'矿石钻机':'',37,'derrick');
 lot('供能',power?'LV MV HV EV IV'.split(' ')[power-1]+' 蒸汽涡轮':a.sboiler?'大型钢锅炉':a.pboiler?'高压蒸汽锅炉':a.steam?'小型燃煤锅炉':'',power?65:45,'station');
 lot('冶炼',a.ebf?'电力高炉':a.brick?'砖高炉':a.alloy?'蒸汽合金炉':a.kiln?'熔炉':'',a.ebf?52:a.brick?44:36,'forge');
 lot('精工',a.clean?'洁净室':a.circ?'电路组装车间':a.circuit?'电子工坊':a.village?'木工坊':'',a.clean?61:51,'studio');
 lot('制造',a.assembly?'装配线':a.mvmill?'MV 卷板机':a.mill?'LV 卷板机':a.wire?'线材轧机':a.hammer?'蒸汽锻造锤':a.smith?'铁匠铺':'',a.assembly?73:a.wire||a.mill||a.mvmill?56:40,'works');
 lot('化工',a.lcr?'大型化学反应釜':a.still?'蒸馏塔':a.extract?'蒸汽提取机':'',a.lcr?49:39,'refine');
 lot('冷却',a.cool?'循环冷却塔':a.freeze?'真空冷冻机':'',a.cool&&a.freeze?51:34,'chill');
 lot('网络',a.molec?'大型分子装配器':a.mecpu?'ME 合成 CPU':a.me?'ME 机房':'',a.molec?57:42,'network');
 if(!lots.length)lot('营地','营火与帐篷',82,'camp');
 const gap=small?3:7,core=lots.findIndex(l=>l.id==='精工'),total=lots.reduce((s,l)=>s+l.size+gap,0)-gap;
 let x=0;for(const l of lots){l.x=x;x+=l.size+gap}
 // 主车间锚定在中轴，只有靠近画面边缘才向短边借地。小屏保留纵向高度。
 const span=Math.max(total+22,Math.min(w,210)),sx=Math.min(1,w/span);
 const sy=Math.max(.76,Math.min(small&&a.still?.84:1,sx));
 const anchor=core<0?total/2:lots[core].x+lots[core].size/2,space=w/sx/2-10;
 const pivot=Math.max(total-space,Math.min(space,anchor));
 for(const l of lots)l.x-=pivot;
 return {lots,power,sx,sy,left:-pivot,right:total-pivot,small};
}
function valleyTown(town,plan,mid,w,{b,line,move,smoke,light,fire}){
 const {lots,power,sx,left,right}=plan;
 const ink='#192f37',deep='#284650',steel='#537485',edge='#93b1b4',white='#e4ebd9',sun='#fff0ac',gold='#efa747',rust='#ac4e32',red='#e26938',wood='#80503a',mint='#66e3d5';
 const tiers=[gold,mint,'#64bbff','#c69aff','#ff8953','#ffd466'],base=67;
 let origin=mid,W=0;
 function box(x,h,d,k,c){b(origin+x,base-h-k,d,k,c)}
 function seg(x,h,u,v,c){line(origin+x,base-h,origin+u,base-v,c)}
 function lit(x,h,d,k,c=sun,rate=0){light.push([origin+x,base-h-k,d,k,c,rate])}
 function body(x,h,d,k,c,shade=deep,cap=edge){
  box(x,h,d,k,ink);box(x+1,h+1,d-2,k-2,c);const side=Math.min(4,Math.floor(d/4));
  box(x+d-1-side,h+1,side,k-2,shade);box(x+1,h+k-2,d-2,1,cap);box(x+1,h+1,d-2,1,'#132e3e50');
 }
 function rim(x,h,d,color=edge){box(x,h,d,2,ink);box(x+.5,h+1,d-1,1,color)}
 function grille(x,h,d,k){box(x,h,d,k,ink);for(let i=1;i<k;i+=2)box(x+1,h+i,d-2,.6,steel)}
 function panes(x,h,num,c=sun,k=5){
  box(x-.5,h-1,num*5+.5,k+2,ink);
  for(let i=0;i<num;i++){const X=x+i*5;box(X,h,4,k,deep);box(X,h+1,4,k-1,c);box(X,h+k-1,4,1,white);box(X,h,1,k,'#22495855');lit(X,h+1,4,k-1,c)}
 }
 function tube(x,h,u,v,c=gold){
  for(const [s,tone] of [[3,ink],[1.5,c],[.5,sun]]){box(x-s/2,Math.min(h,v),s,Math.abs(h-v)+1,tone);box(Math.min(x,u)-s/2,v,Math.abs(x-u)+s,s,tone)}
 }
 function stack(x,h,d,c=rust){
  body(x,1,d,h-1,c,'#653939',red);box(x+1,1,1,h-2,'#ffda8b88');
  for(let j=6;j<h-2;j+=6){box(x,j,d,1,ink);box(x+1,j+1,d-2,.5,'#fbd59a80')}
  rim(x-1,h,d+2);box(x,h+2,d,1,ink);smoke.push([origin+x+d/2,base-h-3]);
 }
 function beacon(x,h){box(x,h,1,4,ink);box(x-.5,h+3,2,2,rust);lit(x-.5,h+3,2,2,'#ff6743',3)}
 function tank(x,h,d,k,col){
  body(x+2,h,d-4,k,steel);body(x,h+3,d,k-6,col,deep,white);box(x+2,h+4,1.5,k-9,'#faffda88');
  for(const j of [h+4,h+k-7])rim(x-1,j,d+2);box(x+d-5,h+8,2,k-16,ink);box(x+d-4.5,h+9,1,k-19,mint);
 }
 function fan(x,h,r,c){
  for(let j=-r;j<=r;j+=.5){const a=Math.sqrt(r*r-j*j);box(x-a,h+j,a*2+.5,.5,ink);if(a>1)box(x-a+1,h+j,a*2-1.5,.5,Math.abs(j)>r-2?edge:deep)}
  const X=origin+x,Y=base-h;
  move.push(t=>{for(let k=0;k<6;k++){
   const a=t*1.2+k*Math.PI/3;for(let j=1;j<r-1;j+=.5)b(X+Math.cos(a+j*.06)*j-.5,Y+Math.sin(a+j*.06)*j-.5,j>r*.5?1.5:1,1.5,c)
  }b(X-1.5,Y-1.5,3,3,ink);b(X-1,Y-1,2,2,sun)});
 }
 function furnace(x,h,d){box(x,h,d,8,ink);box(x+1,h+1,d-2,5,'#932f21');box(x+1,h+1,d-2,2,red);fire.push([origin+x+d/2,base-h-1,d-2]);rim(x-1,h-1,d+2,wood)}
 function roof(x,h,d,c){
  for(let i=0;i<9;i++){box(x+i,h+i,d-i*2,1.5,ink);box(x+i+1,h+i,d-i*2-2,1,i===8?sun:i%3===0?wood:c);for(let j=3+i%2*2;j<d-i*2-2;j+=5)box(x+i+j,h+i,.6,1,'#ffd98077')}
  rim(x,h-1,d,wood);
 }
 function shed(x,d,h,c=steel,glass='#a6dadc'){
  body(x+1,1,d-2,h,c);rim(x,h,d);
  const n=Math.floor(d/12),q=(d-3)/n;
  for(let i=0;i<n;i++){
   const X=x+1+i*q;for(let j=0;j<q-1;j++){const k=1+Math.floor(j*.56);box(X+j,h+2,1,k,ink);if(k>2)box(X+j,h+2,1,k-2,steel)}
   seg(X,h+2,X+q-2,h+2+(q-2)*.56,white);panes(X+1,h-7,2,glass,4);box(X,2,1,h-3,deep)
  }
 }
 function truss(x,h,d,k,c){
  for(const X of [x,x+d-2]){box(X,h,2,k,ink);box(X,h,1,k,c)}
  for(let y=h;y<h+k-2;y+=7){const j=Math.min(h+k,y+7);seg(x+1,y,x+d-1,j,c);seg(x+d-1,y,x+1,j,deep);rim(x-1,y,d+2,c)}
 }
 const draw={
  camp(){
   for(let i=0;i<21;i++){
    box(1+i,1+i,43-i*2,1.5,ink);box(3+i,1+i,39-i*2,1,'#df7c37');box(4+i,1+i,Math.max(1,18-i),1,'#ffd787');
    if(i<13)box(14+i*.65,1+i,17-i*1.3,1,deep)
   }
   seg(22,24,46,0,wood);seg(24,24,0,0,wood);box(22,23,1,6,wood);box(23,26,7,3,red);
   for(const x of [46,49,52,55])box(x,0,3,2,deep);fire.push([origin+52,base-2,7]);smoke.push([origin+52,base-7]);
   for(const [x,y] of [[61,1],[71,1],[66,11]]){body(x,y,10,10,'#bf783e',wood,gold);seg(x+1,y+1,x+8,y+8,wood)}
  },
  studio(){
   if(!town.circuit&&!town.circ&&!town.clean){
    body(4,1,43,16,'#e3b275',wood);for(let x=6;x<47;x+=9)box(x,1,1.5,15,wood);
    body(35,13,5,12,wood);rim(34,24,7);roof(1,17,49,rust);panes(8,6,3);panes(34,6,2);body(25,1,7,11,wood);box(26,5,1,1,sun);return
   }
   const c=tiers[town.circ],clean=town.clean,wall=clean?white:'#638b88',h=clean?32:town.circ?26:19;
   body(5,h-3,W-17,9,wall);grille(8,h+1,12,4);grille(22,h+1,8,4);
   if(town.circ){body(W-23,h+3,11,7,steel);box(W-21,h+5,7,3,c);beacon(W-15,h+10)}
   body(2,1,W-4,h,wall,steel,white);rim(1,h-1,W-2,white);panes(5,h-9,Math.floor((W-11)/5),clean?'#83dce7':c);
   box(3,h-12,W-7,2,deep);box(3,h-11,W-8,1,c);body(5,1,14,h-14,steel);grille(7,2,10,h-17);
   for(let j=22;j<W-9;j+=8){box(j,3,6,h-17,deep);box(j+1,4,4,h-19,c);lit(j+1,4,1,h-19,c,1)}
   if(clean){for(let x of [3,W-7])body(x,1,5,h+1,white);rim(1,1,W-2,edge)}
  },
  forge(){
   if(!town.ebf&&!town.brick){stack(22,town.alloy?35:29,7);body(3,1,30,14,town.alloy?rust:steel);roof(1,15,34,town.alloy?red:steel);furnace(9,2,14);if(town.alloy)tube(30,3,21,12);return}
   const hot=town.ebf,level=town.furn,c=['#f29548','#ff7134','#ff5650','#f173ec','#6aeaff'][level],h=hot?41+2*level:32;
   stack(4,h+5,7,hot?steel:rust);tube(W-5,3,W-14,h-6,hot?edge:gold);
   body(11,2,W-19,h-2,hot?steel:rust);body(15,h-2,W-27,6,deep);rim(13,h+3,W-23,hot?edge:gold);
   for(let j=15;j<h-2;j+=4){
    if(hot){rim(10,j,W-17,deep);box(12,j+2,W-21,2,c);lit(13,j+2,W-23,1,c,2)}
    else{box(12,j,W-21,.7,'#723737');for(let i=13+j%8;i<W-10;i+=7)box(i,j,.6,4,wood)}
   }
   if(hot){smoke.push([origin+W/2,base-h-5]);beacon(W-11,h)}
   body(6,1,W-10,13,hot?deep:rust);rim(4,13,W-6,edge);furnace(12,2,W-27);grille(W-13,3,7,7);
   for(const x of [9,W-10]){box(x,1,2,h,ink);box(x,1,.7,h,edge)}
   if(town.steel){body(W-11,0,11,5,steel);rim(W-11,4,11,white);box(W-11,2,10,.5,white)}
  },
  station(){
   const big=town.sboiler,steam=big||town.pboiler||town.steam,c=tiers[power],h=big?43:town.pboiler?37:31;
   if(steam){stack(4,h,6,big?steel:rust);if(big)stack(12,h-5,5,steel);tank(big?19:12,2,14,h-6,big?edge:'#cc7844');tube(8,4,24,19);
    body(2,1,power?26:39,12,big?steel:wood);furnace(6,2,10);grille(18,3,7,7);if(!power)fan(32,8,6,gold)}
   if(power){
    const x=steam?28:10,d=W-x-1,k=19+power*2;body(x+4,k,d-12,5,steel);grille(x+6,k+1,d-17,3);
    for(let i=0;i<power;i++){box(x+4+i*5,k+4,2,5,ink);box(x+3+i*5,k+7,4,1,c)}
    body(x,1,d,k,steel);rim(x-1,k,d+2,white);panes(x+3,k-6,Math.floor((d-6)/5),c,3);fan(x+11,9,8,c);grille(x+21,3,d-24,10);
    box(x+1,k-9,d-2,1,c);if(power>2)beacon(x+d-5,k+2)
   }
  },
  works(){
   if(town.assembly){
    shed(1,W-2,20,steel,mint);truss(5,20,6,16,gold);truss(W-12,20,6,16,gold);rim(3,36,W-6,gold);rim(4,33,W-8,rust);
    box(5,4,W-10,9,ink);for(let j=6;j<W-7;j+=5)box(j,5,3,2,edge);
    const x=origin;move.push(t=>{const u=x+W/2+Math.sin(t*.75)*20;b(u-4,base-36,8,4,ink);b(u-3,base-35,6,2,gold);b(u,base-32,1,6,ink);b(u-1,base-27,3,2,red);
     for(let j=0;j<4;j++){const a=x+7+(t*5+j*14)%56;b(a,base-11,5,4,j%2?gold:mint);b(a,base-11,5,1,white)}});return
   }
   if(town.mvmill||town.mill||town.wire){
    const c=town.mvmill?tiers[2]:mint;shed(1,W-2,town.mvmill?26:21,steel,c);
    if(town.wire){body(3,1,18,12,wood);for(let i=0;i<3;i++){box(5+i*5,3,4,8,town.coil?'#ec8746':edge);box(5+i*5,3,1,8,sun)}}
    if(town.mill||town.mvmill){fan(30,8,7,c);fan(45,8,7,edge);if(town.sheet)for(let j=0;j<3;j++)rim(37,j*2,17,white)}else grille(25,3,25,8);return
   }
   if(!town.hammer){body(3,1,33,13,wood);roof(1,14,38,'#b7763e');furnace(6,2,9);box(21,5,12,3,ink);box(24,1,5,4,ink);return}
   shed(1,W-2,20,'#a96140');fan(11,8,7,gold);body(20,1,16,16,deep);rim(19,16,18,gold);box(22,3,12,2,red);
   const X=origin+24;move.push(t=>{const y=base-6-Math.abs(Math.sin(t*2))*6;b(X+2,base-16,4,y-base+16,edge);b(X,y-2,8,3,gold)})
  },
  refine(){
   if(town.still){for(let i=0;i<2;i++){
    const x=4+i*14,k=51-i*11;tank(x,0,11,k,steel);for(let y=10;y<k-4;y+=6)rim(x-1,y,13,edge);tube(x+9,4,x+4,k-3);beacon(x+4,k)
   }tube(9,23,24,34)}
   if(town.lcr||!town.still){const x=town.still?19:3;tank(x,0,13,31,'#369b8d');tank(x+14,0,12,24,'#438a97');tube(x+4,13,x+21,20);lit(x+6,9,2,10,mint,2)}
   body(2,1,W-4,9,deep);panes(4,3,3,mint,3);grille(22,2,W-27,6)
  },
  chill(){
   if(town.cool){
    for(let i=0;i<34;i++){const r=8+Math.pow((i-24)/9,2);box(16-r,i+6,2*r,1.2,ink);box(17-r,i+6,2*r-2,1,edge);box(16-r*.62,i+6,4,1,white);box(16+r*.42,i+6,r*.45,1,steel)}
    rim(5,39,22,white);rim(6,34,20,red);smoke.push([origin+16,base-42]);body(2,1,28,7,deep);grille(4,2,22,4)
   }
   if(town.freeze){const x=W-25;body(x,1,23,22,edge);rim(x-1,22,25,white);fan(x+10,11,8,mint);box(x+19,4,1,15,mint);lit(x+19,4,1,15,mint)}
  },
  network(){
   const m=town.molec,h=m?37:town.mecpu?31:22,c=m?'#c898ff':'#5de5ff';body(6,h-1,W-14,6,steel);body(2,1,W-4,h,deep);rim(1,h,W-2,c);
   for(let j=5;j<W-9;j+=8){box(j,4,6,h-6,ink);for(let i=6;i<h-2;i+=4){box(j+.5,i,5,1,steel);lit(j+1,i,3,1,c,1+j*.04)}}
   if(town.mecpu||m){const x=W/2;body(x-9,2,18,h,steel);box(x-7,3,14,h-4,ink);for(let j=-6;j<=6;j++){const d=7-Math.abs(j);box(x-d,h-11+j,d*2,1,c);lit(x-d/2,h-11+j,d,1,white,2)}panes(x-5,5,2,c,3)}
   if(m){rim(5,h+5,W-10,white);beacon(9,h+6)}
  },
  launch(){
   truss(4,6,10,47,red);rim(2,53,15,white);beacon(7,55);for(let y of [21,38,48])rim(12,y,17,edge);
   const k=town.ship,c=[white,red,'#e7a432','#5fa5dc','#b489f2'][k];
   if(k){
    const h=39+k*2;body(23,8,13,h-8,white,edge,white);
    for(let j=0;j<11;j++){const d=6-j/2;box(29-d,h+j,2*d+1,1,ink);if(d>1)box(30-d,h+j,2*d-1,1,c)}
    for(const x of [17,36]){body(x,8,6,15+k*2,white,steel);rim(x,17,6,c);rim(x,7,6,deep)}
    box(24,h-9,11,3,c);box(26,h-5,7,4,deep);box(27,h-4,4,2,mint);rim(23,12,13,c);rim(24,7,11,steel)
   }
   body(1,0,48,7,steel);for(let x=3;x<47;x+=5)box(x,4,3,2,gold);grille(17,0,15,4)
  },
  derrick(){truss(12,3,13,39,gold);body(9,41,19,5,steel);beacon(15,46);body(1,0,35,11,steel);grille(3,2,12,6);fan(28,6,5,gold);
   const x=origin+17;move.push(t=>{b(x,base-41,3,30,edge);b(x-2,base-27+Math.sin(t)*8,7,5,gold)})}
 };
 // 仅相邻厂区间铺设地面管廊，不画横穿天空的悬空母线。
 if(power)for(let j=1;j<lots.length;j++){
  const l=lots[j],x=l.x-4;box(x-9,6,21,4,deep);rim(x-9,8,21,edge);box(x-8,6,18,1,gold);box(x,0,1,7,ink)
 }
 for(const lot of lots){
  origin=mid+lot.x;W=lot.size;
  if(lot.draw!=='camp'){box(0,-2,W,3,deep);box(0,0,W,1,edge);box(1,-2,W-2,.5,wood)}
  draw[lot.draw]();
 }
 origin=mid;
 if(town.mine){
  const l=Math.max(-w/(2*sx)+5,left-28),r=Math.min(w/(2*sx)-5,right+28);
  box(l,-11,r-l,4,'#473e37');for(let x=l;x<r-2;x+=4)box(x,-11,2,4,'#986746');box(l,-8,r-l,1,edge);box(l,-10,r-l,.5,ink);
  move.push(t=>{
   const p=mid+l+18+(r-l-36)*(.5+.5*Math.sin(t*.18));
   for(let i=-1;i<=1;i++){const x=p+i*11-5;b(x,base+2,10,5,ink);b(x+1,base+3,8,3,i?wood:rust);b(x+1,base+2,8,1,edge);for(const j of [1,7])b(x+j,base+6,2,2,ink);
    if(i===0&&power){b(x+2,base-1,6,4,ink);b(x+3,base,4,2,sun)}else b(x+2,base+1,6,1,deep)
   }
  })
 }
}
