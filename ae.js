// ME 存储挂在同一个基地仓库上，不再另存一份物品。配方、工单和转运共用事务。
const meSizes=[1,4,16,64,256,1024],meDrives=()=>10*have('ME 驱动器')+have('ME 箱');
const meName=(k,f)=>k+'k '+(f?'流体':'物品')+'存储单元';
function meSlots(){let used=0;for(const k of meSizes)for(const f of [true,false])used+=have(meName(k,f));return meDrives()-used}
function meCap(fluid=false){return meSizes.reduce((s,k)=>s+have(meName(k,fluid))*k*(fluid?128:8192),0)}
function meEmpty(){return {patterns:{},orders:[],fluid:{},run:true,fuel:false,import:false,pump:false,clock:0,ore:'',progress:0,issued:0}}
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
 device('能量接收器',{'ME 玻璃线缆':2,福鲁伊克斯水晶:4,铝电缆:2},e,'接入 EV 后提供 8 条基础通道和 65,536 EU 调度缓冲。每次自动投料另付 32 EU。');
 device('ME 控制器',{工程处理器:4,福鲁伊克斯水晶:8,钛板:4},'能量接收器','将 8 通道网络升级到 32 通道。安装致密线缆与隧道可继续扩展。');
 device('ME 箱',{'ME 玻璃线缆':1,木箱:1,逻辑处理器:2},'能量接收器','单槽网络存储。安装单元后，物品直接进入基地共享库存。',false);
 device(d,{'ME 玻璃线缆':4,工程处理器:2,钛板:2},'能量接收器','每台可安装十张物品或流体单元。单元建成自动接入，无须再挪动物品。',false);
 device(m,{照明面板:1,形成核心:1,破坏核心:1,逻辑处理器:2},'能量接收器','检索全部库存、查看网络、调度样板与流体。');
 device('ME 充能器',{福鲁伊克斯水晶:2,铁板:4},'能量接收器','将石英粉批量充能，作为福鲁伊克斯的另一条原料线。',false);
 machineStep('EV','纯净充能晶体',16,{充能赛特斯石英粉:4},'ME 充能器',3,400,'充能');machineStep('EV','福鲁伊克斯水晶',32,{纯净充能晶体:4,石英晶体:4,红石粉:4,淡水:1},'EV 混合机',3,512,'结晶','ME 充能器');
 for(const [j,k] of meSizes.entries()){
  const core=k+'k 存储组件',req=k>64?i:e;
  add(core,1,j?{[meSizes[j-1]+'k 存储组件']:2,运算处理器:2,[k>64?'量子处理器':'萤石粉']:2}:{赛特斯石英:4,红石粉:4,逻辑处理器:1},req);
  for(const f of [false,true]){const n=meName(k,f);device(n,{[core]:1,[f?'玻璃':'铁板']:2,逻辑处理器:1},req+'|能量接收器',f?'增加 '+k*128+' 桶独立 ME 流体容量。可自动取水，配方先用库存再取网络。':'基地共享容量增加 '+k*8192+' 件。工坊按总容量计，不限制种类。',false).cell=true}
 }
 sectionTab('AE · 自动化');
 device('ME 合成终端',{运算处理器:2,木板:4,照明面板:1},m+'|工作台','管理自动合成任务。按库存缺口下单，已在制数量不会重复下单。');
 device(a,{工程处理器:2,照明面板:1,数据存储器:1},'ME 合成终端','消耗空白样板记录指定工艺，也可一键写入整条依赖链。擦除后退回空白样板。');
 add('空白样板',16,{石英光纤:2,赛特斯石英:2,红石粉:2,铁板:1},e);
 device('ME 接口',{形成核心:1,破坏核心:1,'ME 玻璃线缆':2,玻璃:1},m,'每台提供 9 个样板位。加工样板调用真实工厂，缺设备会等待。',false);
 device('分子装配器',{形成核心:2,破坏核心:2,木板:4,工程处理器:2},m+'|工作台','自动执行手工样板。每台每轮支持 16 批，仍需对应工具。',false);
 add('合成处理单元',1,{工程处理器:2,运算处理器:2,逻辑处理器:2},e);add('合成存储器',1,{'1k 存储组件':1,工程处理器:1},e);
 blueprint('ME 合成 CPU',{C:'合成处理单元',S:'合成存储器'},['CS'],'并列安装处理单元与合成存储器。协处理器为可选扩展。','AE · 工坊双块配置');assemble('ME 合成 CPU',m);partNotes['ME 合成 CPU']='每台每秒派发一道工序，最多登记 8 个目标。每次投料另耗 32 EU。';
 device('合成协处理器',{合成处理单元:1,纳米处理器:2},'ME 合成 CPU','每轮增加 1 条并行派单通路。',false);
 device('64 倍合成协处理器',{合成处理单元:8,量子主机:2},i+'|ME 合成 CPU','每轮增加 64 条派单通路，仍受原有机器台数和能源限制。',false);
 device('ME 输入总线',{破坏核心:2,漏斗:1},m,'可开启自动收取固体设施产物，满仓停止。');device('ME 输出总线',{形成核心:2,漏斗:1},m,'可开启自动装炉：缺燃料时从基地取煤和水。');
 device('ME 流体接口',{形成核心:1,破坏核心:1,'LV 储罐':1},m,'开启自动引水，并允许将已装桶或储罐内的流体转入网络。');
 device('ME 等级发射器',{红石粉:4,运算处理器:2},m,'解锁维持库存。成品被消耗后按缺口重新安排工序。');
 device('致密智能线缆',{'ME 玻璃线缆':8,羊毛:2,红石粉:2},'ME 控制器','新增 32 个通道。',false);device('P2P 隧道',{工程处理器:4,福鲁伊克斯水晶:8},'ME 控制器','新增 32 个通道，每个接口多容纳 9 张样板。');
 device('ME 安全终端',{工程处理器:4,照明面板:1},m,'无线终端的配对基站。');device('无线访问点',{末影珍珠:2,福鲁伊克斯水晶:4},'ME 安全终端','为无线终端提供主世界授权。');device('无线终端',{照明面板:1,锂电池:1,工程处理器:1},'无线访问点','允许外出时向主世界基地提交订单。回到基地才自动动用随身材料。');
 device('量子网络桥',{量子眼:2,末地合金:2,纳米处理器:4},'无线终端','允许在异界与太空发送远程订单。龙战仍会锁定操作。');
 for(const [n,q,r] of [['福鲁伊克斯水晶',8,{赛特斯石英:16}],['ME 终端',1,{逻辑处理器:8}],['ME 驱动器',1,{'1k 存储组件':1}],['ME 样板终端',1,{空白样板:32}],['ME 合成 CPU',1,{工程处理器:8}],['ME 等级发射器',1,{空白样板:32}],['256k 物品存储单元',1,{量子处理器:8}],['64 倍合成协处理器',1,{空白样板:128}]])optional(n.startsWith('256')||n.startsWith('64')?'IV':'EV',n,partNotes[n]||'连接晶洞、陨石与超高压工业。',r,q);
}
installAE();
const meAccess=()=>here()||!!(have('无线终端')&&(terrestrial(S.place)||have('量子网络桥')));
const meChannels=()=>have('能量接收器')?(have('ME 控制器')?32:8)+8*have('无线输电节点')+32*(have('致密智能线缆')+have('P2P 隧道')):0;
const meUsed=()=>['ME 驱动器','ME 箱','ME 接口','ME 合成 CPU','ME 输入总线','ME 输出总线','ME 流体接口','ME 等级发射器','ME 终端','ME 源质总线','无线访问点'].reduce((s,n)=>s+have(n),0);
const mePages=()=>have('ME 接口')*(have('P2P 隧道')?18:9)+have('大型分子装配器')*256+have('工坊物流枢纽')*54;
const meWorkers=()=>have('ME 合成 CPU')+have('工坊算力中心')*4+have('自动调度台')*2+have('合成协处理器')+64*have('64 倍合成协处理器');
const meWater=()=>Object.values(S.me.fluid).reduce((a,b)=>a+b,0);
function meEligible(n){return !!book[n]&&!map[n]&&!installed(n)&&!liquids.includes(n)}
function meRecipe(n){return by[S.me.patterns[n]]||best(n)}
function mePattern(id,chain=false,preview=false){
 const r=by[id],set={};if(!r||!meEligible(r.out))return '不能编码';
 function addOne(a){if(!meEligible(a.out)||set[a.out])return;set[a.out]=a.id;if(chain)for(const n in a.cost)if(meEligible(n))addOne(meRecipe(n))}
 addOne(r);const used=Object.keys(S.me.patterns).length,need=Object.keys(set).filter(n=>!S.me.patterns[n]).length;
 if(preview)return need;
 if(!here()||!have('ME 样板终端'))return '需在基地建好 ME 样板终端';
 if(mePages()<need+used)return '还差 '+(need+used-mePages())+' 个样板位，增建 ME 接口';if(have('空白样板')<need)return '还需 '+(need-have('空白样板'))+' 张空白样板';
 if(need)take('空白样板',need);Object.assign(S.me.patterns,set);return '已编码 '+need+' 张 · '+r.out
}
function meLimit(){return (have('ME 合成卡')?16:8)*have('ME 合成 CPU')}
function meRequest(n,q,keep){
 if(!meAccess()||!S.me.patterns[n]||!have('ME 合成 CPU')||!mePages()||keep&&!have('ME 等级发射器'))return '需要可用终端、接口、CPU 和对应样板';
 if(!Number.isSafeInteger(q)||q<1||q>1e7)return '请输入 1 到 1000 万之间的整数';
 const old=S.me.orders.find(t=>t.n===n);if(!old&&S.me.orders.length>=meLimit())return '任务已满，请增加 CPU';
 const target={n,q:keep?q:available(n)+pending(n)+q,keep};if(old)Object.assign(old,target);else S.me.orders.push(target);return keep?'已设置保有量':'订单已登记'
}
// 从需求向下累计，先做最底层；同名材料只扣一次库存。每次真正投料后重新计算需求。
function meWork(t,shortages){
 const me=S.me,need={[t.n]:t.q},order=[],seen=new Set();let why='',heat=S.heat;
 function visit(n){if(seen.has(n))return;seen.add(n);const r=by[me.patterns[n]];if(r)for(const k in r.cost)visit(k);order.unshift(n)}visit(t.n);
 // 熔炉煤炭为动态成本，不在配方的静态输入中。汇总余热之后再算缺煤。
 if(!seen.has('煤炭')&&order.some(n=>by[me.patterns[n]]?.fire))order.push('煤炭');
 const ready=[];
 for(const n of order){let q=(need[n]||0)-available(n);if(q<=0)continue;q-=pending(n);if(q<=0){why||='等待 '+n+' 出料';continue}
  const r=by[me.patterns[n]];if(!r){if(shortages&&mineable(n))shortages.set(n,Math.max(q,shortages.get(n)||0));why=(map[n]?'缺原料 ':'缺样板或库存 ')+n+' ×'+q;continue}
  const k=Math.ceil(q/r.qty),c=costs(r,k,heat);if(r.fire)heat+=(c.煤炭||0)*8-k;
  for(const z in c)need[z]=(need[z]||0)+c[z];
  const miss=r.req.find(x=>!have(x));if(miss){why='需要 '+miss;continue}
  if(!r.time&&!have('分子装配器')&&!have('大型分子装配器')){why='需分子装配器';continue}
  let v=Math.min(k,4096,r.time?64:(have('ME 加速卡')?64:16)*have('分子装配器')+256*have('大型分子装配器'));
  for(const [z,x] of Object.entries(r.cost))v=Math.min(v,Math.floor(available(z)/x));if(r.fire)v=Math.min(v,S.heat+8*have('煤炭'));
  for(const z of r.req)if(tools[z])v=Math.min(v,durability(z));if(v>0)ready.push([r,v]);
 }
 for(const [r,k] of ready.reverse()){if(act(r.id,k)||k>1&&act(r.id,1)){me.issued++;return ''}}
 return why||'等待原料、工具耐久或仓位'
}
const meReasons=new Map();
function meCycle(){
 const m=S.me;if(!here()||!m.run||meUsed()>meChannels()||!have('ME 终端'))return false;let used=false;
 if(m.pump&&have('ME 流体接口')){const v=Math.min(S.gen.无限水||0,meCap(true)-meWater());if(v>0){m.fluid.水桶=(m.fluid.水桶||0)+v;S.gen.无限水-=v;used=true}}
 if(m.import&&have('ME 输入总线'))for(const k in gens)if(k!=='无限水'&&S.gen[k]&&collectGen(k))used=true;
 if(m.fuel&&have('ME 输出总线')&&S.reserve<boiler().rate&&S.steam<boiler().cap*.8&&(S.jobs.length||m.orders.length||m.ore)&&loadFuel())used=true;
 m.orders=m.orders.filter(t=>t.keep||available(t.n)<t.q);
 const shortages=m.ore==='跟单'&&have('自动调度台')&&have('矿石钻机')?new Map():null;
 let limit=meWorkers(),issued=false;for(let j=0;j<m.orders.length&&limit>0;j++){
  const t=m.orders[j];if(available(t.n)>=t.q){meReasons.set(t.n,'库存充足');continue}
  if(S.eu<32){meReasons.set(t.n,'等待 32 EU');continue}
  let why=meWork(t,shortages);meReasons.set(t.n,why||'已派单');if(!why){S.eu-=32;limit--;used=issued=true;if(j===m.orders.length-1&&limit>0)j=-1}
 }
 // 本轮有新投料时，旧缺口可能已变化。下一轮重新按实际库存计算，避免重复开采。
 if(shortages&&!issued&&shortages.size){for(const [n,q] of shortages)if(drillCycle(n,q)){used=true;break}}
 if(m.orders.length>1)m.orders.push(m.orders.shift());if(used)transferRevision++;return used
}
function meRead(t,ok,whole){
 const m=t.me={...meEmpty(),...t.me};ok(['run','import','pump','fuel'].every(k=>typeof m[k]==='boolean')&&whole(m.issued)&&Number.isFinite(m.clock)&&m.clock>=0&&m.clock<=1&&Number.isFinite(m.progress)&&m.progress>=0&&m.progress<1);
 ok(!Array.isArray(m.patterns)&&Object.entries(m.patterns).every(([n,id])=>meEligible(n)&&by[id]?.out===n)&&Object.keys(m.patterns).length<=mePages());
 ok(Array.isArray(m.orders)&&m.orders.length<=meLimit()&&m.orders.every(o=>Object.hasOwn(m.patterns,o.n)&&whole(o.q)&&o.q>0&&typeof o.keep==='boolean'&&(!o.keep||have('ME 等级发射器'))));
 ok(!Array.isArray(m.fluid)&&Object.entries(m.fluid).every(([n,q])=>liquids.includes(n)&&whole(q))&&meWater()<=meCap(true)&&meSlots()>=0);ok(m.ore===''||mineable(m.ore)||m.ore==='跟单'&&have('矿石钻机')&&have('自动调度台'));
}
