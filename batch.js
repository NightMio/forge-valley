installAdvancedStructures();
// 自动采矿只复采玩家已经到过并实际采过的矿种，不代替航天首飞。
const mineable=n=>!!(map[n]&&hist(n)&&routes(n).some(s=>s.type==='镐'&&!gate(s.area)));
function gridBuffer(){return (have('蓄电柜')?32768:0)+(have('能量接收器')?65536:0)+have('矿石钻机')*8192+4096*have('水车发电机')+8192*have('屋顶光伏板')+262144*have('无线输电节点')+industryBuffer()}
function drillCycle(n=S.me.ore,limit=Infinity){
 if(!n||n==='跟单'||!have('矿石钻机')||!here())return false;
 const q=Math.min(limit,4*have('矿石钻机'),Math.floor(S.eu/2048),room(n)+capacity().free);
 if(q<=0||!receive(n,q,true))return false;
 S.eu-=2048*q;credit(book[n][0],q);transferRevision++;return true
}
function meTransfer(f){
 if(!here()||!liquids.includes(f)||!have('ME 流体接口')||meUsed()>meChannels())return '请先检查基地、通道与流体接口';
 const q=Math.min(meCap(true)-meWater(),available(f)-(S.me.fluid[f]||0));
 if(q<=0)return '流体单元已满或没有可转入的流体';
 drainFluid(f,q);S.me.fluid[f]=(S.me.fluid[f]||0)+q;return '已存入 '+fluidName(f)+' ×'+q
}
partNotes.矿石钻机='在 AE 网络面板选择已采过的矿种。每台每游戏秒钻取 4 件，每件 2,048 EU；独立运行，不要求 ME 终端，离开基地暂停。';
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
partNotes.自动调度台+='另增两路 ME 调度；可在 AE 网络选择「跟单补矿」，按样板订单缺口自动更换矿种，够用即停。';
partNotes.工坊物流枢纽+='为 ME 网络增加 54 个样板位。';
partNotes.工坊算力中心+='为 ME 网络增加 4 路调度。';
partNotes.空白样板='ME 样板终端用它记录一道物品工艺。每种物品占一个样板位，改写不再耗材，擦除时归还。';
sectionTab('远行补给');
for(const [n,c,desc] of [
 ['蜂场工具架',{熏烟器:1,养蜂帽:1,蜂王笼:1,蜂种图鉴:1},'所有蜂箱和采粉箱生产速度加倍。'],
 ['照明工棚',{建筑杖:1,弧光灯:2,提灯:2,标签牌:2,玻璃窗:2,混凝土砖:4},'露天农林设施全天照明，作物与林场增产一半。'],
 ['行军药箱',{药膏:2,急救绷带:2,防火膏:1,防寒披肩:1,护目镜:1},'普通遭遇的饱餐伤害加成再增加 2。'],
 ['营地防线',{拒马:4,驱兽灯:2,弩箭:16},'普通遭遇第一次近战额外造成 3 点伤害。'],
 ['干线铁路',{铁轨:8,加速轨:2,矿车:1,驿站路牌:2,路标:4},'主世界基地与矿洞、深层矿洞、峡谷之间只需原来 1/3 的时间。']]){permanent(n,c,'工作台',desc);optional('',n,desc,{铁锭:4})}
for(const [n,b] of Object.entries({木船:.65,橡胶艇:.35,旅行者护符:.8}))partNotes[n]='随身携带，主世界'+(n==='旅行者护符'?'旅行':'涉及河流、海洋或沼泽的旅行')+'用时降至 '+Math.round(100*b)+'%，与其他交通方式取最快。';
function yieldFactor(k){if(have('ME 源质总线')&&S.me.run&&S.me.import&&meUsed()<=meChannels()&&['源质萃取器','星源井','星海灯塔'].includes(k))return 2;return have('蜂场工具架')&&/蜂箱|采粉箱/.test(k)?2:have('照明工棚')&&/田|园|苗圃|树场|菜圃|林$/.test(k)?1.5:1}
const fuels={煤炭:1,木炭:1,沼气:2,生物柴油:4,工坊柴油:8,高能燃料浆:16};
for(const [n,x] of Object.entries(fuels))if(n!=='煤炭')partNotes[n]=(partNotes[n]||'')+'可从锅炉房装入，折合 '+x+' 份煤炭。';
for(const n of ['聚光塔','地热井','液流储能柜','超导储能环','工坊分馏塔','辉光凝华腔','工坊备料仓','溢流缓冲仓','自动调度台','卫星缓冲柜'])optional('IV',n,partNotes[n],{空白样板:8});
