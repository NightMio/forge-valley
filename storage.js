// 空罐是可叠放的物品；有液体的罐单独记账，余量不影响负重。容量单位为桶。
const tanks={'基础储罐':16,'ULV 储罐':32,'LV 储罐':64,'MV 储罐':128,'HV 储罐':256,'超级储罐 I':4000};
const tankNames=Object.keys(tanks),bySize=[...tankNames].reverse();
function installTanks(){
 add('基础储罐',1,{玻璃:6,铁板:2},'工作台');
 add('ULV 储罐',1,{钢板:2,铁板:2,锡板:2,小型青铜管:1},'工作台');
 add('LV 储罐',1,{'ULV 储罐':1,'LV 电动马达':1,锡转子:1,基础电子电路:1},'LV 卷板机');
 add('MV 储罐',1,{'LV 储罐':1,铝板:4,'MV 电动马达':1,优良电子电路:1},'LV 组装机');
 add('HV 储罐',1,{'MV 储罐':1,不锈钢板:4,'HV 电动马达':1,高级集成电路:1},'MV 卷板机');
 add('超级储罐 I',1,{'HV 储罐':2,不锈钢板:8,塑料板:6,基础电子电路:8},'MV 蒸汽涡轮');
}
const fluidName=f=>f.slice(0,-1);
function available(n){return have(n)+mineQty(n)+(S.me.fluid[n]||0)+(liquids.includes(n)?S.tanks.reduce((q,t)=>q+(t.f===n?t.q:0),0):0)}
function fillTarget(f,base=false){
 const t=S.tanks.find(t=>t.f===f&&(!t.box||base)&&t.q<tanks[t.n]);
 if(t)return {t,n:t.n};
 const c=capacity(),back=bagMax()-c.load;
 for(const n of [...bySize,'空桶']){
  if(have(n)>meLocked(n)&&bag(n)&&(back>=63||base&&c.free>=64))return {n,fromBox:false,box:back<63};
  if(base&&have(n)>meLocked(n)&&stored(n)&&(c.free>=63||back>=64))return {n,fromBox:true,box:c.free>=63};
 }
}
function fillFluid(f,base=false,qty=1){
 while(qty){
  const x=fillTarget(f,base);if(!x)return false;
  let {t,n,box,fromBox}=x;
  if(!t){
   put(n,-1);if(fromBox)S.chest[n]--;
   if(n==='空桶'){put(f,1);if(box)S.chest[f]=stored(f)+1;qty--;continue}
   t={n,f,q:0,box};S.tanks.push(t)
  }
  const q=Math.min(qty,tanks[n]-t.q);t.q+=q;qty-=q
 }
 return true
}
function releaseTank(t){S.tanks.splice(S.tanks.indexOf(t),1);put(t.n,1);if(t.box)S.chest[t.n]=stored(t.n)+1}
function drainFluid(f,q){
 // 优先用普通桶、再用余量少的罐，避免一个批次拆散多个罐。
 const b=Math.min(q,have(f));if(b){take(f,b);receive('空桶',b);q-=b}
 if(q)for(const t of S.tanks.filter(t=>t.f===f).sort((a,b)=>a.q-b.q)){
  const d=Math.min(t.q,q);t.q-=d;q-=d;if(!t.q)releaseTank(t);if(!q)break
 }
 if(q){const d=Math.min(q,S.me.fluid[f]||0);if(d){S.me.fluid[f]-=d;q-=d}}
 return !q
}
function containerReady(f){return S.tanks.some(t=>t.f===f&&t.q<tanks[t.n])||tankNames.some(n=>have(n))||have('空桶')}
function tankControl(i,move){
 const t=S.tanks[i];if(!t||S.action||dragonLock())return false;
 if(move){if(!here()||(t.box?bagMax()-capacity().load:capacity().free)<64)return false;t.box=!t.box}
 else{if(t.box)return false;record('倒空 · '+fluidName(t.f)+' ×'+t.q);releaseTank(t)}return true
}
// 设施扩容。自动设施只记录总产量；工单设备另存溢出物，流体按罐隔离。
const vaporPlants=['小型燃煤锅炉','高压蒸汽锅炉','大型钢锅炉'];
const processFluids=new Set(['氢气','氧气','氯气','石脑油','乙烯','精炼煤油','火箭燃料','四氯化钛','冷却液']);
// 2.9.3 的抽屉升级为五槽加法；空抽屉按一倍算，装入第一枚后不额外加一。
const drawerBase=4096,drawerSlots=5,drawerMods={};
function installDrawers(){
 // 对照 StorageDrawers 2.2.31 的 GTNH 注册。矿点、工具及板杆加工沿用本作简化工艺。
 add('钢螺丝',4,{钢杆:1},'钳锉套件');add('金杆',1,{金锭:1},'钳锉套件');
 add('抽屉升级模板',1,{储物抽屉:1,活塞:1,钢螺丝:4},'工作台|钳锉套件');
 machineStep('LV','抽屉升级模板',1,{储物抽屉:1,活塞:1},'LV 组装机',60,16,'装配');
 utilityNotes.抽屉升级模板='升级件的空白框架，每枚升级消耗 3 个模板。不是可复用的压印工装。用 LV 组装机可省去钢螺丝。';
 machineStep('MV','钽板',2,{钽铁矿:4},'MV 卷板机',8,96,'精炼轧板');
 const cores=['铁板','青铜板','钢板','铝板','钽板','不锈钢板','钛板'];
 for(const [i,m] of ['铁','金','黑曜石','钻石','绿宝石','红宝石','坦桑石'].entries()){
  const n=m+'抽屉升级',mult=2**(i+1),plate=m+'板',rod=m+'杆';
  if(i>=2){
   if(i===2)add(plate,1,{黑曜石:2},'铁锤');
   else machineStep('MV',plate,2,{[m]:2,淡水:1},'MV 切割机',5,64,'切板');
   add(rod,1,{[m]:1},'钳锉套件')
  }
  const c={抽屉升级模板:3,[plate]:4,[rod]:1};c[cores[i]]=(c[cores[i]]||0)+1;
  add(n,1,c,'工作台');drawerMods[n]=mult;
  utilityNotes[n]=`装入储物抽屉的一个升级槽，倍率 ×${mult}。单枚容量 ${(mult*drawerBase).toLocaleString('en-US')} 件，最多装 5 枚，可混装、可拆回。无需前一级升级。`
 }
}
const drawerMult=(mods=[])=>mods.reduce((s,n)=>s+drawerMods[n],0)||1;
const rack=k=>S.racks[k]||[],rackSize=(n,mods)=>boxes[n]||tanks[n]||(n==='储物抽屉'?drawerBase*drawerMult(mods):0);
const extraCap=k=>rack(k).reduce((q,a)=>q+rackSize(a.n,a.mods),0),genBase=k=>gens[k].cap*Math.max(1,have(k)),genCap=k=>genBase(k)+extraCap(k);
const rackReady=k=>mineName(k)?have('矿石钻机')&&mineable(mineName(k)):have(k);
function changeDrawer(k,i,n,remove=false){
 const a=rack(k)[i];if(!here()||!rackReady(k)||a?.n!=='储物抽屉'||!Object.hasOwn(drawerMods,n))return '请回基地并检查抽屉';
 const mods=[...(a.mods||[])];
 if(remove){
  const pos=mods.indexOf(n);if(pos<0)return '尚未安装';mods.splice(pos,1);
  const ore=mineName(k),stock=ore?mineQty(ore):S.gen[k];
  const remaining=(ore?mineCap(ore):genCap(k))-drawerBase*(drawerMult(a.mods)-drawerMult(mods));
  if(stock>remaining)return '请先取出 '+fmt(stock-remaining)+' 件产物再拆卸';
  if(!receive(n,1))return '请腾出空间存放拆下的升级'
 }else{
  if(mods.length>=drawerSlots)return '五个升级槽已满';if(!meFree(n))return '需要可用的'+n;
  take(n,1);mods.push(n)
 }
 a.mods=mods;record(k+' · '+(remove?'拆回':'安装')+n);return ''
}
const steamExtra=()=>vaporPlants.reduce((s,k)=>s+1000*extraCap(k),0);
const binUsed=k=>Object.entries(S.bins[k]||{}).reduce((s,[n,q])=>s+unit(n)*q,0);
const binCap=k=>rack(k).reduce((q,a)=>q+(boxes[a.n]||0),0);
function outputs(k){return Object.values(by).filter(r=>r.time&&r.req[0]===k).map(r=>r.out)}
function fitTypes(k){
 if(mineName(k))return ['储物抽屉'];
 if(gens[k])return gens[k].out==='水'?tankNames:[...boxNames,'储物抽屉'];
 if(vaporPlants.includes(k))return tankNames;
 const list=outputs(k);return [...(list.some(x=>!processFluids.has(x))?boxNames:[]),...(list.some(x=>processFluids.has(x))?tankNames:[])]
}
function rackError(k,n,detach){
 if(!here()||!rackReady(k)||!fitTypes(k).includes(n))return '请回基地并检查设施';
 if(!detach)return !meFree(n)?'需要'+n:boxes[n]&&capacity().free<boxes[n]?'先腾出一个基地'+n+'的空间':'';
 if(!rack(k).some(a=>a.n===n&&!a.q&&!a.mods?.length))return n==='储物抽屉'?'请先拆回抽屉中的升级':'请先收取罐中产物';
 if(mineName(k)&&mineQty(mineName(k))>extraCap(k)-drawerBase)return '请先取出超出剩余容量的矿物';
 if(gens[k]&&(S.gen[k]||0)>genCap(k)-rackSize(n)||vaporPlants.includes(k)&&S.steam>boiler().cap-1000*tanks[n]||!gens[k]&&boxes[n]&&binUsed(k)>binCap(k)-boxes[n])return '余量超过拆卸后的容量，请先取用';
 return ''
}
function modifyRack(k,n,detach=false){
 const error=rackError(k,n,detach);if(error)return error;
 if(detach){
  if(!receive(n,1))return '需要腾出空间存放容器';
  const list=rack(k);list.splice(list.findIndex(a=>a.n===n&&!a.q&&!a.mods?.length),1)
 }else{take(n,1);(S.racks[k]??=[]).push({n,q:0,f:''})}
 record(k+(detach?' · 拆下':' · 接入')+n);return ''
}
function machineOutput(r){
 const k=r.req[0],n=r.out,q=r.qty;
 if(!rack(k).length||installed(n))return receive(n,q,true);
 const free=(here()?room(n):0)+Math.floor(capacity().free/unit(n)),spill=Math.max(0,q-free);
 if(!spill)return receive(n,q,true);
 const fluid=processFluids.has(n),slots=fluid?rack(k).filter(a=>tanks[a.n]&&(!a.f||a.f===n)).sort((a,b)=>b.q-a.q):[];
 if(fluid?slots.reduce((v,a)=>v+tanks[a.n]-a.q,0)<spill:binCap(k)-binUsed(k)<spill*unit(n))return false;
 if(q>spill&&!receive(n,q-spill,true))return false;
 if(fluid){let left=spill;for(const a of slots){const d=Math.min(left,tanks[a.n]-a.q);a.f=n;a.q+=d;left-=d;if(!left)break}}
 else{const bin=S.bins[k]??={};bin[n]=(bin[n]||0)+spill}
 return true
}
function withdraw(k,n){
 if(!here()||!outputs(k).includes(n))return 0;
 const bin=S.bins[k],fluid=processFluids.has(n),q=fluid?rack(k).reduce((s,a)=>s+(a.f===n?a.q:0),0):bin?.[n]||0;
 const count=Math.min(q,room(n)+Math.floor(capacity().free/unit(n)));if(!count||!receive(n,count))return 0;
 if(fluid){let left=count;for(const a of rack(k))if(a.f===n){const d=Math.min(a.q,left);left-=d;a.q-=d;if(!a.q)a.f='';if(!left)break}}
 else{bin[n]-=count;if(!bin[n])delete bin[n]}
 record('收取 · '+n+' ×'+count);return count
}
function readStorage(t,whole,ok){
 readUtility(t,whole,ok);t.tanks??=[];t.racks??={};t.bins??={};
 ok(Array.isArray(t.tanks)&&t.tanks.every(a=>tankNames.includes(a.n)&&liquids.includes(a.f)&&whole(a.q)&&a.q>0&&a.q<=tanks[a.n]&&typeof a.box==='boolean'));
 for(const obj of [t.racks,t.bins])ok(typeof obj==='object'&&!Array.isArray(obj));
 for(const [k,list] of Object.entries(t.racks)){
  ok((mineName(k)||items.includes(k))&&rackReady(k)&&Array.isArray(list));const types=fitTypes(k),out=outputs(k);
  for(const a of list)if(a.mods!==undefined)ok(a.n==='储物抽屉'&&Array.isArray(a.mods)&&a.mods.length<=drawerSlots&&a.mods.every(n=>typeof n==='string'&&Object.hasOwn(drawerMods,n)));
  ok(list.every(a=>types.includes(a.n)&&whole(a.q)&&(a.q?tanks[a.n]&&a.q<=tanks[a.n]&&out.includes(a.f)&&processFluids.has(a.f):a.f==='')))
 }
 for(const [n,q] of Object.entries(t.me.mineStock))ok(mineable(n)&&whole(q)&&q<=mineCap(n));
 for(const [k,bin] of Object.entries(t.bins))ok(items.includes(k)&&have(k)&&typeof bin==='object'&&!Array.isArray(bin)&&Object.entries(bin).every(([n,q])=>outputs(k).includes(n)&&!processFluids.has(n)&&whole(q))&&binUsed(k)<=binCap(k));
}
