installAdvancedStructures();
// 自动采矿只复采玩家已经到过并实际采过的矿种，不代替航天首飞。
const mineSpots=n=>Object.hasOwn(map,n)&&hist(n)?routes(n).filter(s=>s.type==='镐'&&!gate(s.area)).map(s=>s.area+' · '+s.name):[];
const mineable=n=>mineSpots(n).length>0;
const mineKey=n=>'矿仓·'+n,mineName=k=>k.startsWith('矿仓·')?k.slice(3):'';
const mineQty=n=>S.me.mineStock[n]||0,mineCap=n=>extraCap(mineKey(n));
const drillCount=(n,site)=>S.me.drills.reduce((v,d)=>v+((!n||d.n===n)&&(!site||d.site===site)?d.q:0),0);
const idleDrills=()=>have('矿石钻机')-drillCount();
const validSite=(n,site)=>n==='跟单'?!!have('自动调度台')&&site==='':mineSpots(n).includes(site);
function assignDrills(n,site,delta){
 if(!meAccess()||!validSite(n,site))return '请检查访问权限、矿种和矿点';
 const list=S.me.drills,d=list.find(x=>x.n===n&&x.site===site);
 if(!Number.isSafeInteger(delta)||!delta||delta>idleDrills()||delta<-(d?.q||0))return '请检查空闲或已分配的台数';
 if(!d)list.push({n,site,q:delta});
 else if(!(d.q+=delta))list.splice(list.indexOf(d),1);
 record((site?site+' · ':'')+n+' · '+(delta>0?'部署':'收回')+Math.abs(delta)+' 台钻机');return ''
}
function readDrills(m,ok,whole){
 ok(Array.isArray(m.drills)&&whole(m.mineTurn)&&m.mineStock&&typeof m.mineStock==='object'&&!Array.isArray(m.mineStock));
 // 旧版的全局目标一次性转为对应台数，后续新建的钻机留在空闲池。
 if(m.ore!==undefined){
  const n=m.ore;ok(!m.drills.length&&typeof n==='string'&&(!n||mineable(n)||n==='跟单'&&have('自动调度台')));
  if(n&&have('矿石钻机'))m.drills.push({n,site:mineSpots(n)[0]||'',q:have('矿石钻机')});delete m.ore
 }
 const seen=new Set();for(const d of m.drills){
  ok(typeof d.n==='string'&&validSite(d.n,d.site)&&whole(d.q)&&d.q>0);
  const id=d.n+'@'+d.site;ok(!seen.has(id));seen.add(id)
 }
 ok(idleDrills()>=0)
}
// 矿仓不占背包、箱子或磁盘。基地投料可直取，野外随身制作不能调用。
function useMine(n,q){const v=Math.min(q,mineQty(n));if(v)S.me.mineStock[n]-=v;return q-v}
function mineTake(n,q){const left=useMine(n,q);if(left)take(n,left)}
function withdrawMine(n){
 if(!here())return '请先回基地';
 const q=Math.min(mineQty(n),room(n)+capacity().free);
 if(!q||!receive(n,q))return '矿仓为空或没有空位';
 useMine(n,q);record('取出矿物 · '+n+' ×'+q);return ''
}
function gridBuffer(){return (have('蓄电柜')?32768:0)+(have('能量接收器')?65536:0)+have('矿石钻机')*8192+4096*have('水车发电机')+8192*have('屋顶光伏板')+262144*have('无线输电节点')+industryBuffer()}
function drillOutput(n,limit){
 if(S.eu<2048||!limit)return false;
 const cap=mineCap(n),q=Math.min(limit,Math.floor(S.eu/2048),cap?cap-mineQty(n):(here()?room(n):0)+capacity().free);
 if(q<=0)return false;
 if(cap)S.me.mineStock[n]=mineQty(n)+q;else if(!receive(n,q,true))return false;
 S.eu-=2048*q;credit(book[n][0],q);transferRevision++;return true
}
function drillCycle(){
 const m=S.me,list=m.drills;if(S.eu<2048||!list.length)return false;
 // 按上轮首个出矿点轮换，缺电或公共仓位紧张时不让排在末尾的矿点一直等待。
 const start=m.mineTurn%list.length;let moved=false;
 for(let i=0;i<list.length&&S.eu>=2048;i++){
  const j=(start+i)%list.length,d=list[j];
  if(d.n==='跟单'||!drillOutput(d.n,4*d.q))continue;
  if(!moved)m.mineTurn=(j+1)%list.length;moved=true
 }
 return moved
}
function meTransfer(f){
 if(!here()||!liquids.includes(f)||!have('ME 流体接口'))return '请先检查基地与流体接口';
 const q=Math.min(meCap(true)-meWater(),available(f)-(S.me.fluid[f]||0));
 if(q<=0)return '流体单元已满或没有可转入的流体';
 drainFluid(f,q);S.me.fluid[f]=(S.me.fluid[f]||0)+q;return '已存入 '+fluidName(f)+' ×'+q
}
partNotes.矿石钻机='在「我的工厂 → 矿场管理」按矿种和矿点分配台数。每台每游戏秒最多 4 件，每件 2,048 EU。固定矿点不依赖 ME，外出和离线也工作。同矿共用专属抽屉，满仓只停该矿。自动调度台可让部分钻机跟单补矿。';
partNotes.火星航线='首飞后解锁火星与两颗卫星。可找到戴斯矿、火星岩和独居石。';
partNotes['EV 激光雕刻机']='刻写处理器晶圆，提供更省硅片的纳米电路工艺。';
machineStep('EV','纳米CPU晶圆',16,{中央处理器芯片:4,石墨烯:4,量子眼:1},'EV 激光雕刻机',4,1536,'精密刻写','洁净室');
add('空氧气罐',2,{铝板:2,塑料板:1},'HV 组装机');machineStep('HV','氧气罐',2,{空氧气罐:2,氧气:4},'HV 组装机',4,160,'重新充氧');
partNotes.空氧气罐='每只占 1 格。两只空罐与四份氧气在高压组装机重新充氧。';
for(const [t,k,prev,metal] of [['EV',512,'HV','钛板'],['IV',1024,'EV','钨钢板']]){
 const n=t+' 储罐';tanks[n]=k;tankNames.push(n);add(n,1,{[prev+' 储罐']:1,[metal]:4,[t+' 电动马达']:1},t+' 组装机')
}
bySize.splice(0,bySize.length,...tankNames.slice().sort((a,b)=>tanks[b]-tanks[a]));

installArcane();
installLiving();installIndustry();
partNotes.自动调度台+='可在 AE 网络选择「跟单补矿」，按样板订单缺口自动更换矿种，够用即停。';
partNotes.工坊物流枢纽+='为 ME 网络增加 54 个样板位。';
partNotes.工坊算力中心+='为 ME 网络增加 4,096 B 合成内存。';
partNotes.空白样板='ME 样板终端用它记录一道物品工艺。每个配方消耗一张，重复选择不扣，擦除时归还。';
sectionTab('远行补给');
for(const [n,c,desc] of [
 ['蜂场工具架',{熏烟器:1,养蜂帽:1,蜂王笼:1,蜂种图鉴:1},'所有蜂箱和采粉箱生产速度加倍。'],
 ['照明工棚',{建筑杖:1,弧光灯:2,提灯:2,标签牌:2,玻璃窗:2,混凝土砖:4},'露天农林设施全天照明，作物与林场增产一半。'],
 ['行军药箱',{药膏:2,急救绷带:2,防火膏:1,防寒披肩:1,护目镜:1},'普通遭遇的饱餐伤害加成再增加 2。'],
 ['营地防线',{拒马:4,驱兽灯:2,弩箭:16},'普通遭遇第一次近战额外造成 3 点伤害。'],
 ['干线铁路',{铁轨:8,加速轨:2,矿车:1,驿站路牌:2,路标:4},'主世界基地与矿洞、深层矿洞、峡谷之间只需原来 1/3 的时间。']]){permanent(n,c,'工作台',desc);optional('',n,desc,{铁锭:4})}
for(const [n,b] of Object.entries({木船:.65,橡胶艇:.35,旅行者护符:.8}))partNotes[n]='随身携带，主世界'+(n==='旅行者护符'?'旅行':'涉及河流、海洋或沼泽的旅行')+'用时降至 '+Math.round(100*b)+'%，与其他交通方式取最快。';
function yieldFactor(k){if(have('ME 源质总线')&&S.me.run&&S.me.import&&['源质萃取器','星源井','星海灯塔'].includes(k))return 2;return have('蜂场工具架')&&/蜂箱|采粉箱/.test(k)?2:have('照明工棚')&&/田|园|苗圃|树场|菜圃|林$/.test(k)?1.5:1}
const fuels={煤炭:1,木炭:1,沼气:2,生物柴油:4,工坊柴油:8,高能燃料浆:16};
for(const [n,x] of Object.entries(fuels))if(n!=='煤炭')partNotes[n]=(partNotes[n]||'')+'可从锅炉房装入，折合 '+x+' 份煤炭。';
for(const n of ['聚光塔','地热井','液流储能柜','超导储能环','工坊分馏塔','辉光凝华腔','工坊备料仓','溢流缓冲仓','自动调度台','卫星缓冲柜'])optional('IV',n,partNotes[n],{空白样板:8});
