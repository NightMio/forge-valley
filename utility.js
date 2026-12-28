// 便利物品与旅行装备。配料和现实秒数按本作节奏折算，不占用主线目标。
const boxes={木箱:1728,铜箱:2880,铁箱:3456,钢箱:4608,金箱:5184},boxNames=Object.keys(boxes);
const generalPacks=['小背包','工作台背包','冒险背包'],packCount=()=>generalPacks.reduce((s,n)=>s+have(n),0);
const bagMax=()=>2304*(1+packCount()),workPack=()=>bag('工作台背包')>0||bag('冒险背包')>0;
const outdoor=['木板','木棍','棉布','空桶','燧石镐','石镐','铁镐','石铲','石斧','钓鱼竿','石剑','燧石投刀','鱼饵','爆破包'];
const shields={木盾:1,皮盾:2,铁盾:3,钻石盾:5};
const wideTools={采矿大锤:'镐',挖掘铲:'铲',伐木斧:'斧',铁镰刀:'手'};
const terrestrial=z=>!planetData[z]&&!['下界','末地','暮色森林','月球'].includes(z);
const utilityNotes={
 储物抽屉:'单品专仓。在「我的工厂 → 扩容」接入固体生产设施，或在「矿场管理」按矿种接入。基础 4,096 件，点「升级」装入最多 5 枚，倍率相加，单抽屉最多 2,621,440 件。不占用基地箱子。',
 搬运车:'在基地打开「我的工厂」，可一次收取全部固体设施和机器暂存的产物。按余量收取，装不下的原地保留。',
 管道疏通器:'工单机器的外接罐可排掉 1 份指定流体，释放被占用的存储。操作不可撤销。',
 小背包:'增加 36 组（2,304）通用随身容量。与工作台背包、冒险背包合计最多 4 个。',
 工作台背包:'增加 2,304 随身容量。带在背包里时，野外可使用随身材料和工具，制作与基地相同的手工配方，不调用基地库存或机器。',
 冒险背包:'增加 2,304 随身容量，附野外工作台和睡袋。配套两只 32 桶储罐可单独使用，升级时保留这两只罐。',
 物品转运器:'在固体自动设施的扩容面板开启。每台占用一件，产物自动送入基地箱，装不下的留在设施内。',
 流体转运器:'在无限水的扩容面板开启。自动续装基地箱中已经装水的储罐，不占用空罐或随身容器。',
 活塞靴:'随身携带时，主世界行程用时减少 25%。多件旅行装备只取最快的一件。',
 滑翔翼:'由峡谷、雪山、赤土高地滑翔回基地，用时减少 65%。',
 旅行者之靴:'主世界用时减少 35%，经过河流、海洋、沼泽、盐湖时减少 60%。',
 旅行锚:'在野外采集页分别给基地和主世界目的地放置旅行锚。两个已设锚的地点往返只需 2 秒，可原地拆回。不能绕过地点解锁。',
 电动喷气背包:'在基地用 4,096 EU 蓄电充满 16 次飞行。主世界用时减少 80%，仅在最快时消耗一次。不能替代火箭或传送门。',
 睡袋:'在野外采集页休息到天亮。只改变昼夜，不会加速生产或结算采集。',
 探矿棒:'带着矿样和探矿棒，在当地矿点下点选一种矿物。该矿掉落权重变成 3 倍，其他权重不变，不消耗样本。月球无效。',
 鱼饵:'一批做 16 份。在鱼陷阱上投饵，每条河鱼消耗 1 份。',鱼陷阱:'每 120 秒用 1 份鱼饵捕 1 条河鱼，无需供电，基础存量 64。无饵或满仓时停下。',
 燧石投刀:'每批做 12 把。野外遭遇时掷出一把造成 2 点伤害，不耗剑的耐久。不能用于翼龙战。'
};
function installUtility(){
 group=groups.push('仓储物流')-1;
 for(const [n,prev,mat] of [['铜箱','木箱','铜锭'],['铁箱','铜箱','铁锭'],['钢箱','铁箱','钢锭'],['金箱','铁箱','金锭']]){
  build(n,{[prev]:1,[mat]:8},'工作台');utilityNotes[n]=`基地或设施通用箱，容量 ${boxes[n]/64} 组（${boxes[n].toLocaleString('en-US')} 件）。升级保留库存，接入设施后不再占用基地仓位。`
 }
 add('储物抽屉',1,{木板:8,木棍:4},'工作台');add('搬运车',1,{铁杆:2,铁板:2,橡胶片:2},'工作台');add('管道疏通器',1,{木棍:2,橡胶片:2},'工作台');
 installDrawers();
 add('物品转运器',1,{漏斗:1,末影珍珠:1,优良电子电路:1},'MV 蒸汽涡轮');add('流体转运器',1,{青铜管:2,末影珍珠:1,优良电子电路:1},'MV 蒸汽涡轮');
 group=groups.indexOf('行装');build('小背包',{鞣制皮革:2,棉布:4,钢杆:2},'工作台');build('工作台背包',{小背包:1,木板:4,铁板:2},'工作台');
 build('冒险背包',{工作台背包:1,睡袋:1,塑料板:4,'ULV 储罐':2},'MV 蒸汽涡轮');
 add('活塞靴',1,{活塞:2,橡胶片:2,皮革:2},'工作台');add('滑翔翼',1,{鞣制皮革:2,棉布:4,钢杆:2},'工作台');
 add('旅行者之靴',1,{活塞靴:1,塑料板:2,铝板:2},'MV 蒸汽涡轮');add('旅行锚',1,{末影珍珠:2,钢板:2,基础电子电路:2},'LV 组装机');
 add('电动喷气背包',1,{'HV 电动马达':2,锂电池:2,不锈钢板:4,高级集成电路:1},'HV 组装机');add('睡袋',1,{羊毛:3,羊毛毯:1,鞣制皮革:1},'工作台');
 add('探矿棒',1,{木棍:2,燧石:2,棉花:1},'工作台');
 for(const [n,type] of Object.entries(wideTools)){
  const simple=n==='铁镰刀';add(n,1,simple?{铁锭:3,木棍:2}:{钢锭:6,钢杆:2,铁板:2},'工作台');
  tools[n]={type,level:simple?1:5,max:simple?250:720,speed:2.4,wide:true};
  utilityNotes[n]=`在${simple?'收割甘蔗、芦苇或仙人掌':type==='斧'?'采伐时':type==='镐'?'5 级及以下矿点':'土层与河床'}点「范围采集」，一次独立掉落最多 9 件，每件扣 1 耐久。不与连采叠加。普通采集仍用常规工具。`
 }
 add('燧石投刀',12,{燧石:1,木棍:1},'工作台');
 for(const [n,mat,q,max] of [['木盾','原木',4,96],['皮盾','皮革',4,160],['铁盾','铁锭',4,320],['钻石盾','钻石',2,960]]){
  add(n,1,n==='木盾'?{原木:4,燧石:4,圆石:1}:{[mat]:q,木板:4},'工作台');tools[n]={type:'盾',max};utilityNotes[n]=`普通遭遇中满生命目标可用盾击开场，造成 ${shields[n]} 点伤害，消耗 1 耐久。自动选用最强随身盾，不影响翼龙。`
 }
 group=groups.indexOf('基础设施');add('鱼饵',16,{腐肉:1,甘蔗:2},'工作台');facility('鱼陷阱',{木板:6,铁杆:2,棉花:4},'河鱼',120,64);
}
const crateCost=c=>boxNames.reduce((s,n)=>s+(c[n]||0)*boxes[n],0);
const transport=k=>k==='无限水'?'流体转运器':'物品转运器';
// 只有实际入箱才通知界面刷新，不为每次计时重绘列表。
let transferRevision=0;
function autoStore(k,q){
 if(!S.links[k]||!q)return q;
 const before=q;
 if(k==='无限水'){
  for(const t of S.tanks)if(t.box&&t.f==='水桶'){const v=Math.min(q,tanks[t.n]-t.q);t.q+=v;q-=v;if(!q)break}
 }else{const n=gens[k].out,v=Math.min(q,Math.floor(capacity().free/unit(n)));if(v){put(n,v);S.chest[n]=stored(n)+v;q-=v}}
 if(q<before)transferRevision++;
 return q
}
// 一种设施只有一份进度。每步 20 毫秒，用百分之一秒记工，1.5 倍加成也能整算。
const genHz=50,genWork=(k,n=have(k))=>n*yieldFactor(k)*gens[k].qty;
const genRate=(k,n=have(k))=>genWork(k,n)/gens[k].period;
function nextGen(k,g){
 const ticks=Math.max(1,Math.ceil((g.period-(S.genT[k]||0))*genHz/genWork(k)-1e-9));
 return (ticks-(S.genPhase[k]||0))/genHz
}
function accrueGen(k,g,seconds){
 const phase=(S.genPhase[k]||0)+seconds*genHz,steps=Math.floor(phase+1e-9);
 S.genPhase[k]=Math.max(0,phase-steps);if(!steps)return;
 const amt=S.gen[k]||0,cap=genCap(k),fish=k==='鱼陷阱';
 // 消除秒与百分秒互转的浮点尾差，旧档仍可保留不足百分秒的原进度。
 const prev=(S.genT[k]||0)*100,base=Math.abs(prev-Math.round(prev))<1e-8?Math.round(prev):prev;
 const work=base+steps*(100/genHz)*genWork(k),cost=g.period*100;
 const units=Math.floor((work+1e-7)/cost),made=fish?Math.min(units,S.bait):units;
 const left=autoStore(k,amt+made),lost=Math.max(0,left-cap);
 S.gen[k]=Math.min(cap,left);if(fish)S.bait-=made-lost;
 if(S.gen[k]===cap||fish&&!S.bait){S.genT[k]=0;S.genPhase[k]=0}
 else S.genT[k]=Math.max(0,work-units*cost)/100
}
function travelPlan(z){
 const a=S.place,base=land[z][0]+land[a][0]-(z!=='基地'&&a!=='基地'?2:0),opts=[[base,'步行']];
 if(have('空域中继戒')&&[a,z].some(k=>['下界','暮色森林','末地'].includes(k)))opts.push([base*.5,'空域中继戒']);
 if(terrestrial(a)&&terrestrial(z)){
  if(S.anchors.includes(a)&&S.anchors.includes(z))opts.push([2,'旅行锚']);
  if(have('干线铁路')&&[a,z].includes('基地')&&[a,z].some(v=>['矿洞','深层矿洞','峡谷'].includes(v)))opts.push([base/3,'干线铁路']);
  if(bag('旅行者护符'))opts.push([base*.8,'旅行者护符']);
  if([a,z].some(v=>['河流','海洋','沼泽'].includes(v)))for(const [n,r] of [['木船',.65],['橡胶艇',.35]])if(bag(n))opts.push([base*r,n]);
  if(bag('星海罗盘'))opts.push([base*.55,'星海罗盘']);
  if(bag('活塞靴'))opts.push([base*.75,'活塞靴']);
  if(bag('滑翔翼')&&z==='基地'&&['峡谷','雪山','赤土高地'].includes(a))opts.push([base*.35,'滑翔翼']);
  if(bag('旅行者之靴'))opts.push([base*([a,z].some(v=>['河流','海洋','沼泽','盐湖'].includes(v))?.4:.65),'旅行者之靴']);
  if(bag('电动喷气背包')&&S.jet)opts.push([base*.2,'电动喷气背包'])
 }
 const [time,name]=opts.sort((x,y)=>x[0]-y[0])[0];return {time:Math.max(1,Math.ceil(time*10)/10),name}
}
function wideTool(a){return !a.mode&&Object.keys(wideTools).find(n=>wideTools[n]===a.type&&bag(n)&&tools[n].level>=a.level&&(a.type!=='手'||/甘蔗|芦苇|仙人掌/.test(a.name)))}
function startWide(i){
 const a=sites[S.place]?.[i],tool=a&&wideTool(a);if(!tool||S.action||dragonLock()||gate(S.place)||!Object.keys(a.loot).some(n=>room(n)))return false;
 const sec=a.sec/tools[tool].speed;S.action={i,tool,q:1,sec,limit:Math.min(9,durability(tool,'随身')),done:0,wide:true,end:Date.now()+sec*1000};return true
}
function canOutdoor(r){return outdoor.includes(r.out)&&portableCraft(r)&&change(r,1,false)}
function readUtility(t,whole,ok){
 t.anchors??=[];t.jet??=0;t.probe??='';t.links??={};t.bait??=0;
 ok(Array.isArray(t.anchors)&&t.anchors.every(z=>Object.hasOwn(land,z)&&terrestrial(z))&&new Set(t.anchors).size===t.anchors.length);
 ok(whole(t.jet)&&t.jet<=16&&whole(t.bait)&&packCount()<=4&&(!t.probe||items.includes(t.probe)&&category(t.probe)===1));
 ok(typeof t.links==='object'&&!Array.isArray(t.links)&&Object.entries(t.links).every(([k,v])=>Object.hasOwn(gens,k)&&have(k)&&v===true))
}
