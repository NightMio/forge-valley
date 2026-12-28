// ME 存储挂在同一个基地仓库上，不再另存一份物品。配方、工单和转运共用事务。
const meSizes=[1,4,16,64,256,1024],meDrives=()=>10*have('ME 驱动器')+have('ME 箱');
const meName=(k,f)=>k+'k '+(f?'流体':'物品')+'存储单元';
function meSlots(){let used=0;for(const k of meSizes)for(const f of [true,false])used+=have(meName(k,f));return meDrives()-used}
function meCap(fluid=false){return meSizes.reduce((s,k)=>s+have(meName(k,fluid))*k*(fluid?128:8192),0)}
function meEmpty(){return {schema:3,patterns:{},samples:[],pending:[],ports:{},favorites:[],finished:{},awards:[],orders:[],fluid:{},run:true,fuel:false,import:false,pump:false,clock:0,ore:'',progress:0,issued:0}}
function installAE(){
 sectionTab('AE · 晶体');const e='EV 组装机',i='IV 组装机',p='压印器',d='ME 驱动器',m='ME 终端',a='ME 样板终端';
 const device=(n,c,req,txt,once=true)=>{partNotes[n]=txt;if(once)uniqueBuilds.add(n);return build(n,c,req)};
 add('充能赛特斯石英粉',8,{赛特斯石英:4,红石粉:4},'HV 搅拌机');
 machineStep('HV','福鲁伊克斯水晶',8,{充能赛特斯石英:2,石英晶体:2,红石粉:2,淡水:1},'HV 搅拌机',4,256,'浸润');
 add('石英光纤',16,{玻璃:4,赛特斯石英:2},e);add('ME 玻璃线缆',16,{石英光纤:8,福鲁伊克斯水晶:4},e);
 add('陨石压印模具',1,{陨石核心:2,钛板:1},e);device(p,{陨石压印模具:1,活塞:2,福鲁伊克斯水晶:2},e,'把陨石模具装入压印器，生产硅片及三种处理器。',false);
 const stamp=(n,c)=>machineStep('EV',n,16,c,p,3,512,'压印');stamp('压印硅片',{硅晶圆:2});
 for(const [n,b] of [['逻辑','金锭'],['运算','赛特斯石英'],['工程','钻石']]){stamp(n+'电路印板',{[b]:2});stamp(n+'处理器',{[n+'电路印板']:8,压印硅片:8,红石粉:4})}
 add('照明面板',8,{玻璃:4,萤石粉:2,红石粉:2},e);add('形成核心',8,{赛特斯石英:2,逻辑处理器:2},e);add('破坏核心',8,{石英晶体:2,逻辑处理器:2},e);
 sectionTab('AE · 存储');
 device('能量接收器',{'ME 玻璃线缆':2,福鲁伊克斯水晶:4,铝电缆:2},e,'接入 EV 后提供 65,536 EU 调度缓冲。每次自动投料另付 32 EU。');
 device('ME 控制器',{工程处理器:4,福鲁伊克斯水晶:8,钛板:4},'能量接收器','集中控制订单优先级，并解锁高级线缆和 P2P 机器共享。');
 device('ME 箱',{'ME 玻璃线缆':1,木箱:1,逻辑处理器:2},'能量接收器','单槽网络存储。安装单元后，物品直接进入基地共享库存。',false);
 device(d,{'ME 玻璃线缆':4,工程处理器:2,钛板:2},'能量接收器','每台可安装十张物品或流体单元。单元建成自动接入，无须再挪动物品。',false);
 device(m,{照明面板:1,形成核心:1,破坏核心:1,逻辑处理器:2},'能量接收器','检索全部库存、查看网络、调度样板与流体。');
 device('ME 充能器',{福鲁伊克斯水晶:2,铁板:4},'能量接收器','将石英粉批量充能，作为福鲁伊克斯的另一条原料线。',false);
 machineStep('EV','纯净充能晶体',16,{充能赛特斯石英粉:4},'ME 充能器',3,400,'充能');machineStep('EV','福鲁伊克斯水晶',32,{纯净充能晶体:4,石英晶体:4,红石粉:4,淡水:1},'EV 混合机',3,512,'结晶','ME 充能器');
 for(const [j,k] of meSizes.entries()){
  const core=k+'K ME 存储组件',req=k>64?i:e;
  add(core,1,j?{[meSizes[j-1]+'K ME 存储组件']:2,运算处理器:2,[k>64?'量子处理器':'萤石粉']:2}:{赛特斯石英:4,红石粉:4,逻辑处理器:1},req);
  partNotes[core]=`用于制造 ${k}k 物品、流体存储单元或 ${k}K 合成存储器。三种用途不能互相替代。`;
  if(j)device(k+'K 合成存储器',{[core]:1,合成处理单元:1,工程处理器:1},req+'|ME 合成 CPU','安装后增加 '+k*1024+' B 共享合成内存，不增加并行。',false);
  for(const f of [false,true]){const n=meName(k,f);device(n,{[core]:1,[f?'玻璃':'铁板']:2,逻辑处理器:1},req+'|能量接收器',f?'增加 '+k*128+' 桶独立 ME 流体容量。可自动取水，AE 只抽取网络中的纯流体。':'基地共享容量增加 '+k*8192+' 件。工坊按总容量计，不限制种类。',false).cell=true}
 }
 sectionTab('AE · 自动化');
 device('ME 合成终端',{运算处理器:2,木板:4,照明面板:1},m+'|工作台','管理自动合成任务。普通订单按新增件数执行，补货按上下限执行。');
 device(a,{工程处理器:2,照明面板:1,数据存储器:1},'ME 合成终端','消耗空白样板记录指定工艺，也可一键写入整条依赖链。擦除后退回空白样板。');
 add('空白样板',16,{石英光纤:2,赛特斯石英:2,红石粉:2,铁板:1},e);
 device('ME 接口',{形成核心:1,破坏核心:1,'ME 玻璃线缆':2,玻璃:1},m,'每座绑定一台具体机器，提供 9 个样板位。加工样板调用真实工厂，缺设备会等待。',false);
 device('分子装配器',{形成核心:2,破坏核心:2,木板:4,工程处理器:2},m+'|工作台','自动执行手工样板。每台每轮支持 16 批，仍需对应工具。',false);
 add('合成处理单元',1,{工程处理器:2,运算处理器:2,逻辑处理器:2},e);add('1K 合成存储器',1,{'1K ME 存储组件':1,工程处理器:1},e);
 partNotes['1K 合成存储器']='装入合成 CPU 后提供 1,024 B，不占物品驱动器槽位。';
 blueprint('ME 合成 CPU',{C:'合成处理单元',S:'1K 合成存储器'},['CS'],'并列安装处理单元与 1K 合成存储器。协处理器为可选扩展。','AE · 工坊双块配置');assemble('ME 合成 CPU',m);partNotes['ME 合成 CPU']='每台提供 1,024 B 合成内存，首台另提供一路并行。每次投料另耗 32 EU。';
 device('合成协处理器',{合成处理单元:1,纳米处理器:2},'ME 合成 CPU','每轮增加 1 条并行派单通路。',false);
 device('64 倍合成协处理器',{合成处理单元:8,量子主机:2},i+'|ME 合成 CPU','每轮增加 64 条派单通路，仍受原有机器台数和能源限制。',false);
 device('ME 输入总线',{破坏核心:2,漏斗:1},m,'可开启自动收取固体设施产物，满仓停止。');device('ME 输出总线',{形成核心:2,漏斗:1},m,'可开启自动装炉：缺燃料时从基地取煤和水。');
 device('ME 流体接口',{形成核心:1,破坏核心:1,'LV 储罐':1},m,'开启自动引水，并允许将已装桶或储罐内的流体转入网络。');
 device('ME 等级发射器',{红石粉:4,运算处理器:2},m,'解锁维持库存。成品被消耗后按缺口重新安排工序。');
 device('致密智能线缆',{'ME 玻璃线缆':8,羊毛:2,红石粉:2},'ME 控制器','高级网络器件，用于制造 P2P 隧道。',false);device('P2P 隧道',{工程处理器:4,福鲁伊克斯水晶:8,致密智能线缆:1},'ME 控制器','已接入接口的同型号机器可以共用加工样板，每个接口仍为九位。');
 device('ME 安全终端',{工程处理器:4,照明面板:1},m,'无线终端的配对基站。');device('无线访问点',{末影珍珠:2,福鲁伊克斯水晶:4},'ME 安全终端','为无线终端提供主世界授权。');device('无线终端',{照明面板:1,锂电池:1,工程处理器:1},'无线访问点','允许外出时向主世界基地提交订单。回到基地才自动动用随身材料。');
 device('量子网络桥',{量子眼:2,末地合金:2,纳米处理器:4},'无线终端','允许在异界与太空发送远程订单。龙战仍会锁定操作。');
 for(const [n,q,r] of [['福鲁伊克斯水晶',8,{赛特斯石英:16}],['ME 终端',1,{逻辑处理器:8}],['ME 驱动器',1,{'1K ME 存储组件':1}],['ME 样板终端',1,{空白样板:32}],['ME 合成 CPU',1,{工程处理器:8}],['ME 等级发射器',1,{空白样板:32}],['256k 物品存储单元',1,{量子处理器:8}],['64 倍合成协处理器',1,{空白样板:128}]])optional(n.startsWith('256')||n.startsWith('64')?'IV':'EV',n,partNotes[n]||'连接晶洞、陨石与超高压工业。',r,q);
}
installAE();
const meAccess=()=>here()||!!(have('无线终端')&&(terrestrial(S.place)||have('量子网络桥')));
const meWater=()=>Object.values(S.me.fluid).reduce((a,b)=>a+b,0);
function meEligible(n){return !!book[n]&&!map[n]&&!installed(n)}
function meRecipe(n){return by[S.me.patterns[n]]||best(n)}
