// 地形采样点：工具、最低等级、基础秒数、产物权重。一次只能执行一个动作。
const land={
 基地:[0,'工坊与仓库','#256452','营地'],平原:[3,'草甸与牧场','#799549','草原'],森林:[4,'白桦林与橡胶林','#326c46','森林'],河流:[4,'浅滩与黏土层','#398ca2','水域'],峡谷:[7,'露天岩壁与熔岩','#b66a40','山地'],矿洞:[9,'地下金属矿脉','#61687a','矿区'],海洋:[8,'海滩与沉积岩','#32668d','水域'],沙漠:[8,'沙丘与绿洲','#d1a34e','荒漠'],沼泽:[10,'泥炭湿地与芦苇荡','#66845b','湿地'],深层矿洞:[15,'深岩层与稀有矿脉','#544d69','深层矿区'],下界:[14,'灼热的硫磺地带','#a63123','异界'],末地:[20,'虚空群岛','#6a5588','异界']};
const sites={};
function spot(area,name,type,level,sec,loot){sites[area]??=[];sites[area].push({area,name,type,level,sec,loot})}
spot('平原','搜寻林缘','斧',0,2.8,{原木:3,棉花:4,树脂:1});spot('平原','牧场搜集','手',0,1.8,{皮革:3,棉花:5});spot('平原','挖草甸','铲',1,1.3,{泥土:9,黏土球:1});
spot('森林','采伐林木','斧',0,2.35,{原木:9,树脂:1});spot('森林','采橡胶树','斧',0,3.1,{树脂:7,原木:3});spot('森林','翻挖林地','铲',1,1.5,{泥土:4,黏土球:1});
spot('河流','捡拾燧石','手',0,1.25,{燧石:4,棉花:1});spot('河流','挖河床','铲',1,1.6,{黏土球:8,沙子:1,泥土:1});spot('河流','凿河岸','镐',1,1.95,{圆石:2,燧石:1});spot('河流','汲取淡水','桶',0,1.7,{水桶:1});
spot('峡谷','凿岩壁','镐',1,1.6,{圆石:9,燧石:1});spot('峡谷','采露天矿','镐',2,2.9,{铜矿:5,铁矿:3,锡矿:1,煤炭:1});spot('峡谷','挖石灰层','镐',2,2.4,{方解石粉:7,石膏粉:2,圆石:1});spot('峡谷','舀熔岩','桶',0,3.8,{岩浆桶:1});
spot('矿洞','挖煤层','镐',1,2.1,{煤炭:9,圆石:1});spot('矿洞','开采铁脉','镐',2,3.3,{铁矿:7,铜矿:2,煤炭:1});spot('矿洞','开采锡脉','镐',2,3.6,{锡矿:6,铜矿:3,铁矿:1});spot('矿洞','开采深层','镐',3,4.2,{红石粉:8,铁矿:1,煤炭:1});
spot('沙漠','挖取沙丘','铲',1,1.35,{沙子:12,砂砾:2});spot('沙漠','采集仙人掌','手',0,2.4,{仙人掌:7,沙子:2});spot('沙漠','收割甘蔗','手',0,2.1,{甘蔗:6,仙人掌:1});spot('沙漠','淘洗绿洲边','铲',1,2.8,{黏土球:3,沙子:5,甘蔗:2});
spot('沼泽','采集芦苇','手',0,1.9,{甘蔗:7,树脂:1});spot('沼泽','挖掘泥炭','铲',1,2.2,{泥土:5,泥炭:4,黏土球:2});spot('沼泽','淘洗沼泽砂','铲',1,2.8,{沙子:4,铁矿:2,锡矿:1});
spot('深层矿洞','开采金脉','镐',3,4.8,{金矿:6,铁矿:2,圆石:2});spot('深层矿洞','开采青金石层','镐',3,4.6,{青金石:7,红石粉:2,圆石:1});spot('深层矿洞','开采钻石层','镐',4,6.4,{钻石:2,青金石:2,圆石:6});spot('深层矿洞','抽取岩浆泉','桶',0,4.1,{岩浆桶:1});
spot('海洋','拾取漂流物','手',0,1.8,{燧石:1,原木:2,棉花:7});spot('海洋','挖海滩','铲',1,1.45,{沙子:7,黏土球:3});spot('海洋','敲沉积岩','镐',2,2.6,{石膏粉:7,方解石粉:3});
spot('下界','开采硫脉','镐',3,3.9,{硫粉:8,红石粉:2});spot('下界','舀熔岩','桶',0,2.8,{岩浆桶:1});
const tools={},packs=['挖掘背包','矿工背包'],liquids=['水桶','岩浆桶','混凝土桶'],unit=n=>liquids.includes(n)||n==='氧气罐'?64:1;
const category=n=>wildMinerals.has(n)?1:['泥土','沙子','砂砾','黏土球','圆石','燧石','泥炭'].includes(n)?0:['铁矿','锡矿','铜矿','金矿','煤炭','红石粉','青金石','钻石','硫粉','方解石粉','石膏粉'].includes(n)?1:-1;
function routes(n){return Object.values(sites).flat().filter(a=>a.loot[n]).sort((a,b)=>Number(!!a.mode)-Number(!!b.mode)||prob(b,n,true)-prob(a,n,true))}
function prob(a,n,base=false){
 const focus=!base&&a.type==='镐'&&a.area!=='月球'&&!planetData[a.area]&&S.probe&&bag('探矿棒')&&bag(S.probe)?S.probe:'';
 return (a.loot[n]||0)*(focus===n?3:1)/(Object.values(a.loot).reduce((x,y)=>x+y,0)+2*(a.loot[focus]||0))
}
function installField(){
 group=0;for(let n of new Set(Object.values(sites).flatMap(z=>z.flatMap(a=>Object.keys(a.loot))))){let list=routes(n);map[n]=list.map(a=>a.area).filter((x,i,l)=>l.indexOf(x)===i).join(' / ');let r=add(n,1,{},'',0,0,'','采集');Object.defineProperty(r,'req',{get(){return requirementsForSite(list,n)}})}
 group=groups.push('行装')-1;
 for(let [mat,ing,l,max,speed] of [['燧石','燧石',1,32,1],['石','圆石',2,96,1.45],['铁','铁锭',3,250,2.3],['青铜','青铜锭',4,400,2.9],['钢','钢锭',5,640,3.8]])for(let type of ['镐','铲','斧']){
 let n=mat+type;tools[n]={type,level:l,max,speed};if(n==='燧石镐')continue;add(n,1,{[ing]:type==='铲'?1:3,木棍:2},'工作台')}
 for(let [n,max] of [['铁锤',256],['钳锉套件',320],['研钵',128],['打火石',64]])tools[n]={type:'制作',max};
 add('空桶',1,{铁锭:3},'工作台');installTanks();build('木箱',{木板:8},'工作台');add('棉布',1,{棉花:4},'工作台');add('鞣制皮革',1,{皮革:4,棉布:1},'工作台');
 for(let i=0;i<2;i++)build(packs[i],{皮革:4,鞣制皮革:1,棉布:2,[i?'铁锭':'圆石']:2},'工作台');
 add('黑曜石',1,{岩浆桶:1,水桶:1},'工作台',0,0,'','浇筑');add('打火石',1,{钢锭:1,燧石:1},'工作台');build('下界门框',{黑曜石:10},'工作台');build('下界传送门',{},'下界门框|打火石').label='点火';
 group=1;
}
const here=()=>S.place==='基地'&&!S.action, installed=n=>fixtures.has(n)&&!tools[n], stored=n=>S.chest[n]||0, bag=n=>have(n)-stored(n), chestMax=()=>crateCost(S.inv)+meCap();
function capacity(){let normal=0,aux=[0,0],store=0;for(let n in S.inv){if(installed(n))continue;let i=category(n),v=bag(n)*unit(n);store+=stored(n)*unit(n);if(i<0)normal+=v;else aux[i]+=v}
 for(const t of S.tanks)if(t.box)store+=64;else normal+=64;
 let used=aux.map((v,i)=>Math.min(v,have(packs[i])?960:0));return {used,store,free:chestMax()-store,load:normal+aux[0]+aux[1]-used[0]-used[1]}}
function room(n){let c=capacity(),i=category(n);return Math.floor((bagMax()-c.load+(i>=0&&have(packs[i])?960-c.used[i]:0))/unit(n))}
function fits(){let c=capacity();return c.load<=bagMax()&&c.free>=0}
function carry(n,q,toChest){if(!here()||!book[n]||installed(n))return 0;let amount=Math.min(q,toChest?bag(n):Math.min(stored(n),Math.max(0,have(n)-(liquids.includes(n)?0:meLocked(n)))),toChest?Math.floor(capacity().free/unit(n)):room(n));if(amount>0)S.chest[n]=stored(n)+(toChest?amount:-amount);return amount}
function discard(n,q,pour=false){if(dragonLock()||S.action||installed(n)||!bag(n))return;let v=Math.min(bag(n),q,Math.max(0,have(n)-(liquids.includes(n)?0:meLocked(n))));put(n,-v);if(pour&&liquids.includes(n))put('空桶',v);if(tools[n])delete S.wear[n];record((pour?'倒空':'丢弃')+' · '+n+' ×'+v)}
// 同名工具共享耐久池。整把优先入箱，零头留在随身池；全部入箱时零头也随之转移。
function durability(n,where='全部'){
 const total=have(n)*tools[n].max-(S.wear[n]||0);
 const carried=Math.max(0,bag(n)*tools[n].max-(S.wear[n]||0));
 return where==='随身'?carried:where==='箱内'?total-carried:total
}
function wear(n,q,box=false){let total=(S.wear[n]||0)+q,max=tools[n].max,broken=Math.floor(total/max);S.wear[n]=total%max;if(broken){put(n,-broken);S.chest[n]=box?stored(n)-broken:Math.min(stored(n),have(n));record(n+' 损坏 ×'+broken)}return broken}
function equip(a,all=false){if(a.type==='手'||a.type==='桶')return '';let valid=Object.keys(tools).filter(t=>(all?have(t):bag(t))&&!tools[t].wide&&tools[t].type===a.type&&tools[t].level>=a.level);return valid.sort((x,y)=>tools[y].level-tools[x].level)[0]||''}
function gate(z){if(!Object.hasOwn(land,z))return '未知目的地';if(locks[z]&&!have(locks[z]))return '需先建造'+locks[z];if(z==='下界'&&!have('下界传送门'))return '先建下界门框，用打火石点火';if(z==='矿洞'&&!hist('熔炉'))return '先建造熔炉';if(z==='深层矿洞'&&!hist('钢锭'))return '先在砖高炉炼出钢锭';if(z==='峡谷'&&!hist('燧石镐'))return '先做一把燧石镐';if(z==='海洋'&&!have('工作台'))return '先搭工作台';return ''}
function travelTime(z){return travelPlan(z).time}
function arrive(z,instant=false){
 S.hunt={};S.place=z;S.action=null;S.last=(instant?'末影珍珠 −1 · 瞬移至':'抵达')+z;record(S.last);return S.last
}
function pearlTravel(z){
 if(dragonLock()||gate(z)||S.place===z||S.action?.dest||S.action&&z!=='基地'||!bag('末影珍珠'))return false;
 if(S.action)stopGather('瞬移返程');
 put('末影珍珠',-1);arrive(z,true);return true
}
function travel(z){if(dragonLock()||gate(z)||S.action||S.place===z)return false;let {time:sec,name}=travelPlan(z);if(name==='电动喷气背包')S.jet--;S.action={dest:z,sec,end:Date.now()+sec*1000};return true}
function fieldInfo(a,bare=false){let tool=bare&&a.type==='斧'?'':equip(a),bucket=a.type==='桶',sec=a.sec/(tool?tools[tool].speed:1),n=Object.keys(a.loot)[0],target=bucket?fillTarget(n):null;
 let error=gate(a.area)||(a.level&&!tool?`需 ${a.level} 级${a.type}`:bucket?(target?'':bag('空桶')||tankNames.some(n=>bag(n))?'背包已满':'需随身空桶或储罐'):!Object.keys(a.loot).some(x=>room(x)>0)?'背包已满':'');return {tool,sec,q:1,error,target}}
const miningModes=[1,10,100,0]; // 0 表示持久，存档无需特殊数值。
function gather(i,bare=false,limit=S.mode??1){
 const a=sites[S.place]?.[i];if(dragonLock()||S.action||!a||a.mode||!miningModes.includes(limit))return false;
 const {error,sec,tool,q}=fieldInfo(a,bare);if(error)return false;
 S.action={i,tool,q,sec,limit,done:0,end:Date.now()+sec*1000};return true
}
function stopGather(reason){
 const t=S.action;if(!t||t.dest)return '';
 S.action=null;S.last=`${reason} · 已采 ${t.done} 次`;record(S.last);return S.last
}
function settle(now=Date.now()){
 const t=S.action;if(!t||now<t.end)return '';
 if(t.dest)return arrive(t.dest)
 const a=sites[S.place][t.i],names=Object.keys(a.loot);
 // 从上次截止点续算；后台限频或重开页面也只按真实经过时间逐次结算。
 while(t.end<=now){
  let roll=Math.random();const n=names.find(n=>(roll-=prob(a,n))<0)||names.at(-1);
  if(a.type!=='桶'&&room(n)<t.q)return stopGather(n+' 放不下');
  if(a.type==='桶'){if(!fillFluid(n))return stopGather('缺容器或空间');credit(book[n][0],1)}else give(book[n][0],t.q);
  const broken=t.tool&&wear(t.tool,1);
  t.done++;S.last=n+' +'+t.q;record(S.last);
  if(t.limit&&t.done>=t.limit){
   S.action=null;
   if(t.limit>1){S.last=`采集完成 · ${t.done} 次`;record(S.last)}
   else if(broken)S.last+=' · '+t.tool+' 已损坏';
   return S.last
  }
  if(t.wide)continue;
  const f=fieldInfo(a,!t.tool);
  if(t.tool&&!f.tool)return stopGather(t.tool+' 已耗尽，无可用替补');
  if(f.error)return stopGather(f.error);
  t.tool=f.tool;t.q=f.q;t.sec=f.sec;t.end+=f.sec*1000
 }
 return S.last
}
// 入库采用事务：先尝试随身放置，放不下的才存箱。外出时机器只能向箱内出货。
function receive(n,q,machine=false){if(installed(n)){put(n,q);return true}let toBag=machine&&!here()?0:Math.min(room(n),q);if((q-toBag)*unit(n)>capacity().free)return false;put(n,q);S.chest[n]=stored(n)+q-toBag;return true}
function take(n,q){let fromBag=Math.min(q,bag(n));S.chest[n]=stored(n)-(q-fromBag);put(n,-q)}
// 随身工作台：只用手上的材料与工具，制作与基地相同的手工配方（不调用箱子和 ME）。
const portableShape=r=>!r.time&&!r.fire&&!r.cell&&!map[r.out]&&!liquids.includes(r.out)&&!installed(r.out)&&!plans[r.out]&&!retrofit[r.out]&&!gens[r.out];
const portableContext=r=>S.place!=='基地'&&!S.action&&!dragonLock()&&workPack()&&portableShape(r);
const portableCraft=r=>portableContext(r)&&r.req.every(n=>n==='工作台'||(tools[n]&&bag(n)>0));
function change(r,k,commit){
 const portable=portableCraft(r);
 if(r.reuse&&(portable||reuseWait(r)))return false;
 if(!here()&&!portable||map[r.out]||!Number.isInteger(k)||k<1||k>4096||r.cell&&k>meSlots()||k>upgradeRoom(r.out)||(uniqueBuilds.has(r.out)&&(have(r.out)||k>1))||!portable&&!hasTools(r))return false;
 const c=costs(r,k);
 if(portable){
  const freed=Object.entries(c).reduce((s,[n,v])=>s+unit(n)*v,0);
  if(Object.entries(c).some(([n,v])=>bag(n)<v||!liquids.includes(n)&&have(n)-meLocked(n)<v)||capacity().load-freed+unit(r.out)*r.qty*k>bagMax()||r.req.some(n=>tools[n]&&durability(n,'随身')<k))return false
 }else if(crateCost(c)>capacity().free+(boxes[r.out]||0)*k||r.out==='小背包'&&packCount()+k>4||Object.entries(c).some(([n,v])=>available(n)-meLocked(n)<v)||r.req.some(n=>tools[n]&&durability(n)<k))return false;
 const inv=S.inv,chest=S.chest,oldTanks=S.tanks,oldFluid=S.me.fluid,stock=S.me.mineStock;S.me.fluid={...oldFluid};S.me.mineStock={...stock};
 S.inv={...inv};S.chest={...chest};if(oldTanks.length)S.tanks=oldTanks.map(t=>({...t}));
 for(const [n,v] of Object.entries(c))if(liquids.includes(n))drainFluid(n,v);else if(portable)take(n,v);else mineTake(n,v);
 if(r.out==='冒险背包')receive('ULV 储罐',2*k);
 const ok=r.time||(liquids.includes(r.out)?fillFluid(r.out,true,k*r.qty):receive(r.out,k*r.qty));
 if(!commit||!ok){S.inv=inv;S.chest=chest;S.tanks=oldTanks;S.me.fluid=oldFluid;S.me.mineStock=stock;return !!ok}
 for(let n of r.req)if(tools[n])wear(n,k);if(r.fire)S.heat+=(c.煤炭||0)*8-k;
 if(c['ME 接口']||c.分子装配器){mePortEnsure(S.me);mePortAutoInstall(S.me)}
 if(r.time){S.jobs.push({id:r.id,left:k,start:k,p:0,uid:++S.seq});assign();record('投料 · '+r.out+' ×'+k*r.qty)}else{credit(r,k);if(jigs.has(r.out)||S.jobs.some(j=>by[j.id].req.includes(r.out)))assign();record((r.label||'制作')+' · '+r.out+' +'+k*r.qty)}return true}
function cancel(uid){if(!here())return false;let i=S.jobs.findIndex(j=>j.uid===uid);if(i<0||S.jobs[i].station)return false;let j=S.jobs[i],r=by[j.id],inv=S.inv,chest=S.chest;S.inv={...inv};S.chest={...chest};for(let [n,v] of Object.entries(r.cost))if(!receive(n,v*j.left)){S.inv=inv;S.chest=chest;return false}S.jobs.splice(i,1);assign();if(r.fire)S.heat+=j.left;record('撤单 · 退回未完成的原料');return true}
// 手动装液始终为一桶，不随所持容器数量或规格放大。
function genMax(k){
 if(!here()||!Object.hasOwn(gens,k)||!have(k))return 0;
 const q=S.gen[k]||0,n=gens[k].out;
 if(n==='水')return q&&fillTarget('水桶',true)?1:0;
 return Math.min(q,room(n)+Math.floor(capacity().free/unit(n)))
}
function collectGen(k,limit=Infinity){
 const n=Math.min(genMax(k),limit);if(!Number.isInteger(n)||n<=0)return 0;
 const out=gens[k].out;
 if(out==='水'?!fillFluid('水桶',true):!receive(out,n))return 0;
 S.gen[k]-=n;record(out==='水'?'装水 · 1 桶':'收取 · '+out+' ×'+n);return n
}
function springReady(){return have('无限水')>0&&S.gen.无限水>=1}
function loadFuel(f='煤炭'){
 if(!Object.hasOwn(fuels,f))return false;const q=Math.min(32,meFree(f)),spring=springReady();
 if(!here()||!have('小型燃煤锅炉')||!q||(!spring&&available('水桶')<=meLocked('水桶')))return false;
 mineTake(f,q);if(spring)S.gen.无限水--;else drainFluid('水桶',1);
 S.reserve+=q*fuels[f]*boiler().yield;record('装炉 · '+f+' ×'+q+(spring?' / 无限水供水':' / 用水 1 桶'));return true
}
