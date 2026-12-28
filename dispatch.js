// 合成存储和物品磁盘彼此独立。CPU 共享内存，只有首台提供基础并行。
function meMemory(){return have('ME 合成 CPU')?1024*(have('ME 合成 CPU')+4*have('工坊算力中心')+meSizes.slice(1).reduce((s,k)=>s+k*have(k+'K 合成存储器'),0)):0}
function meWorkers(){return meMemory()?1+have('合成协处理器')+64*have('64 倍合成协处理器'):0}
const meUsed=()=>S.me.orders.reduce((v,t)=>v+(t.plan?.bytes||0),0);
const meActive=()=>S.jobs.filter(j=>j.ae).length;
const meFee=()=>have('ME 合成卡')?16:32;
const meStock=n=>liquids.includes(n)?S.me.fluid[n]||0:mineQty(n)+(here()||installed(n)?have(n):stored(n));
function meLocked(n,except){let v=0;for(const t of S.me.orders)if(t!==except)v+=t.held?.[n]||0;return v}
function meFree(n,t){return jigs.has(n)?reuseFree(n):Math.max(0,meStock(n)-meLocked(n,t))}
const meFluidLabel=n=>liquids.includes(n)?fluidName(n)+'（千升）':n;
const meAutoMine=n=>drillCount('跟单')&&have('自动调度台')&&mineable(n);
const meAutoSupply=n=>!!(drillCount(n)||meAutoMine(n)||n==='水桶'&&S.me.pump&&have('无限水')&&have('ME 流体接口')||S.me.import&&have('ME 输入总线')&&Object.keys(gens).some(k=>have(k)&&gens[k].out===n));
function meBatchLimit(id){const s=S.me.samples?.find(a=>a.id===id);return s?.t==='大型分子装配器'?256:have('ME 加速卡')?64:16}
// 先拓扑排序再汇总共享需求，库存只分配一次；根节点是新增数量，不减成品库存。
function mePreview(n,q){
 const m=S.me,route={},order=[],visiting=new Set(),need={[n]:q},steps=[],materials=[],reusable=[];
 const failed=error=>({bytes:0,seconds:0,steps:[],materials:[],reusable:[],error});
 if(!Number.isSafeInteger(q)||q<1||q>1e7)return failed('数量应在 1 到 1000 万之间');
 if(!m.patterns[n])return failed('尚未编码 '+n);
 let cycle='';
 function visit(x){if(visiting.has(x)){cycle=x;return}if(Object.hasOwn(route,x))return;
  const r=by[m.patterns[x]];route[x]=r;visiting.add(x);
  if(r){for(const y in r.cost)visit(y);for(const y in r.reuse)visit(y);if(r.fire)visit('煤炭')}
  visiting.delete(x);order.push(x)
 }
 visit(n);if(cycle)return failed('配方循环：'+cycle+'，请切换工艺');
 let bytes=0,seconds=0,heat=S.heat;
 for(const x of order.reverse()){
  if(!need[x])continue;
  // 在用不等于缺货。缺少工装且有已安装样板才安排一次制模，否则等待玩家补齐。
  const root=x===n,jig=!root&&jigs.has(x),stock=root?0:jig?have(x):meFree(x);
  const r=jig&&!m.samples.some(s=>s.id===route[x]?.id)?null:route[x];
  const use=Math.min(stock,need[x]),lack=need[x]-use,k=r?Math.ceil(lack/r.qty):0;
  if(!Number.isSafeInteger(need[x])||need[x]>=1e12)return failed('计划过大，请减少数量');
  if(jig){reusable.push({n:x,need:need[x],stock,free:reuseFree(x),make:k});bytes+=8+need[x]}
  else if(!root){const miss=r?0:lack;materials.push({n:x,need:need[x],stock,make:r?k*r.qty:0,miss,auto:!!miss&&meAutoSupply(x)});
   bytes+=8+need[x];if(use||miss)bytes+=8+use+miss
  }
  if(!k)continue;
  if(!m.samples?.some(s=>s.id===r.id))return failed('请先在接口中安装 '+x+' 的样板');
  const cost=costs(r,k,heat);if(r.fire)heat+=(cost.煤炭||0)*8-k;
  for(const y in cost)need[y]=(need[y]||0)+cost[y];
  for(const y in r.reuse)need[y]=Math.max(need[y]||0,r.reuse[y]);
  bytes+=8+(root?q:k*r.qty);seconds+=r.time?k*r.time:Math.ceil(k/meBatchLimit(r.id));
  steps.push({id:r.id,k,left:k,...(jig?{until:need[x]}:{})})
 }
 return {bytes,seconds,steps:steps.reverse(),materials,reusable,error:''}
}
function meMax(n,q){let lo=0,hi=Math.min(1e7,Math.floor(q)),free=meMemory()-meUsed();while(lo<hi){const v=Math.ceil((lo+hi)/2),p=mePreview(n,v);if(!p.error&&p.bytes<=free)lo=v;else hi=v-1}return lo}
// 预约留在原仓位，取消只解锁；投料时才真实扣除。中间产物出料即归其订单。
function meReserve(t){for(const [n,v] of Object.entries(t.want)){const add=Math.min(v,meFree(n,t))-(t.held[n]||0);if(add>0)t.held[n]=(t.held[n]||0)+add}}
function meBegin(t,q){
 const p=mePreview(t.n,q);if(p.error)return p.error;
 const budget=meMemory()-meUsed();if(p.bytes>budget)return '合成内存不足：需要 '+fmt(p.bytes)+' B，可用 '+fmt(budget)+' B';
 if(t.keep&&!t.urgent&&p.bytes>Math.floor(meMemory()*.8)-S.me.orders.reduce((s,a)=>s+(a.keep&&!a.urgent?a.plan?.bytes||0:0),0))return '补货为手动订单保留 20% 内存，请降低补货量或置顶';
 t.plan=p;t.held={};t.want={};t.done=0;
 for(const a of p.materials)t.want[a.n]=Math.max(0,a.need-a.make);
 meReserve(t);return ''
}
function meRequest(n,q,keep=false,low=q){
 if(!meAccess()||!have('ME 终端')||!S.me.patterns[n]||!meMemory()||keep&&!have('ME 等级发射器'))return '需要可用终端、CPU 和对应样板，补货另需等级发射器';
 if(!Number.isSafeInteger(q)||q<1||q>1e7||!Number.isSafeInteger(low)||low<1||low>q)return '请检查数量和补货上下限';
 const old=keep&&S.me.orders.find(t=>t.keep&&t.n===n);
 if(old){old.low=low;old.q=q;return '已更新补货规则，当前批次完成后生效'}
 const t={n,q,low,keep,urgent:false,done:0,why:'等待调度'};
 if(!keep){const error=meBegin(t,q);if(error)return error}
 t.uid=++S.seq;S.me.orders.push(t);return keep?'已设置自动补货':'已预约 '+fmt(t.plan.bytes)+' B · '+n+' ×'+q
}
function mePriority(uid){const t=S.me.orders.find(x=>x.uid===+uid);if(!meAccess()||!t)return '订单不可用';if(!have('ME 控制器'))return '需要 ME 控制器';t.urgent=!t.urgent;return t.urgent?'已置顶':'恢复普通优先级'}
function meCancel(uid){if(!meAccess())return '需要远程访问权限';const i=S.me.orders.findIndex(x=>x.uid===+uid);if(i<0)return '订单已结束';S.me.orders.splice(i,1);for(const j of S.jobs)if(j.ae===+uid)delete j.ae;return '已释放预约，已投料的工序仍将出料'}
function mePut(n,q){
 if(jigs.has(n)){put(n,q);assign();return true}
 if(liquids.includes(n)){if(meWater()+q>meCap(true))return false;S.me.fluid[n]=(S.me.fluid[n]||0)+q;return true}
 if(installed(n))return false;
 const store=Math.min(q,Math.floor(capacity().free/unit(n)));if(q-store>(here()?room(n):0))return false;
 put(n,q);S.chest[n]=stored(n)+store;return true
}
function meTake(n,q){if(liquids.includes(n)){S.me.fluid[n]-=q;return}q=useMine(n,q);if(!q)return;if(here())take(n,q);else{S.chest[n]-=q;put(n,-q)}}
function meProduced(uid,r,q){
 const t=S.me.orders.find(a=>a.uid===uid);if(!t)return;
 if(t.n===r.out){t.done+=q;const f=S.me.finished;f[t.n]=(f[t.n]||0)+q}
 else if(!jigs.has(r.out)){t.want[r.out]=(t.want[r.out]||0)+q;t.held[r.out]=(t.held[r.out]||0)+q}
}
function meFinish(t){
 if(!t.plan||t.plan.steps.some(s=>s.left)||S.jobs.some(j=>j.ae===t.uid&&j.left))return;
 delete t.plan;delete t.want;delete t.held;t.why='已完成';record('AE 完成 · '+t.n+' ×'+t.done);S.me.completed=(S.me.completed||0)+1;
 if(!t.keep)S.me.orders.splice(S.me.orders.indexOf(t),1)
}
// 自动投料不借用手动合成的容器流程。先检查工位、耐久、原料和输出空间，再原子提交。
function meDispatch(t,s,busy,limit){
 const r=by[s.id],sample=S.me.samples.find(a=>a.id===s.id);if(!sample)return '等待安装样板 · '+r.out;
 const missing=r.req.find(n=>!have(n));if(missing)return '缺设备 · '+missing;
 const waiting=reuseWait(r);if(waiting)return waiting;
 const machine=sample.t,slots=meMachines(s.id).filter(i=>!busy.has(machine+'#'+i)&&(!r.time||meMachineReady(r,i)));
 const slot=slots[0];if(!slot)return '等待空闲 · '+machine;
 let k=Math.min(s.left,r.time?Math.min(64,Math.ceil(s.left/Math.min(limit,slots.length))):meBatchLimit(s.id));
 for(const [n,v] of Object.entries(r.cost))k=Math.min(k,Math.floor(meFree(n,t)/v));
 if(r.fire)k=Math.min(k,S.heat+8*meFree('煤炭',t));
 for(const x of r.req)if(tools[x])k=Math.min(k,durability(x,here()?'全部':'箱内'));
 if(k<1)return '等待材料或工具耐久 · '+r.out;
 if(S.eu<meFee())return '等待 '+meFee()+' EU 派单电力';
 const c=costs(r,k);
 if(crateCost(c)>capacity().free)return '请先腾出箱内空间';
 if(Object.entries(c).some(([n,v])=>meFree(n,t)<v))return '等待原料';
 if(!r.time){const inv=S.inv,chest=S.chest,fluid=S.me.fluid,stock=S.me.mineStock;S.inv={...inv};S.chest={...chest};S.me.fluid={...fluid};S.me.mineStock={...stock};
  for(const [n,v] of Object.entries(c))meTake(n,v);
  if(!mePut(r.out,r.qty*k)){S.inv=inv;S.chest=chest;S.me.fluid=fluid;S.me.mineStock=stock;return '等待仓位 · '+r.out}
  credit(r,k);meProduced(t.uid,r,r.qty*k)
 }else{
  for(const [n,v] of Object.entries(c))meTake(n,v);
  S.jobs.push({id:r.id,uid:++S.seq,ae:t.uid,station:slot,left:k,start:k,p:0,slots:[]});assign();if(r.fire)S.heat+=(c.煤炭||0)*8-k
 }
 for(const [n,v] of Object.entries(c)){t.want[n]=Math.max(0,(t.want[n]||0)-v);t.held[n]=Math.max(0,(t.held[n]||0)-v)}
 for(const x of r.req)if(tools[x])wear(x,k,!here());
 s.left-=k;busy.add(machine+'#'+slot);S.eu-=meFee();S.me.issued++;return ''
}
function meMachineReady(r,i){
 if(i>machineCap(r))return false;
 const jobs=S.jobs.filter(j=>j.left&&by[j.id].req[0]===r.req[0]);
 if(!jobs.some(j=>j.station===i||j.assigned?.includes(i)))return true;
 // 不重复占用同一配方的接口。不空扣材料、派单电力或协处理器，先试排一次。
 if(jobs.some(j=>j.station===i&&j.id===r.id))return false;
 const probe={id:r.id,left:1,station:i},plan=stationPlan([...jobs,probe]);
 if(!plan.get(probe).length)return false;
 const kept=new Set(),running=new Set();let gain=1;
 for(const j of jobs){
  const count=plan.get(j).length;
  if(j.id===r.id)gain+=count-j.active;
  else{if(j.active)running.add(j.id);if(count)kept.add(j.id)}
 }
 return gain>0&&[...running].every(id=>kept.has(id))
}
function meBuses(){
 const m=S.me;let used=false;
 if(m.pump&&have('ME 流体接口')){const v=Math.min(S.gen.无限水||0,meCap(true)-meWater());if(v>0){m.fluid.水桶=(m.fluid.水桶||0)+v;S.gen.无限水-=v;used=true}}
 if(m.import&&have('ME 输入总线')){
  for(const k of Object.keys(S.gen))if(k!=='无限水'&&S.gen[k]){const n=gens[k].out,v=Math.min(S.gen[k],Math.floor(capacity().free/unit(n))+(here()?room(n):0));if(v>0&&mePut(n,v)){S.gen[k]-=v;used=true}}
  for(const bin of Object.values(S.bins))for(const [n,q] of Object.entries(bin))if(q&&mePut(n,q)){delete bin[n];used=true}
  for(const rack of Object.values(S.racks))for(const a of rack)if(a.q&&mePut(a.f,a.q)){a.q=0;a.f='';used=true}
 }
 if(m.fuel&&have('ME 输出总线')&&have('小型燃煤锅炉')&&S.reserve<boiler().rate&&S.steam<boiler().cap*.8&&(S.jobs.length||m.orders.length||m.drills.length)){
  const q=Math.min(32,meFree('煤炭'));if(q&&(springReady()||meFree('水桶'))){meTake('煤炭',q);if(springReady())S.gen.无限水--;else meTake('水桶',1);S.reserve+=q*boiler().yield;used=true}
 }
 return used
}
function meCycle(){
 const m=S.me;if(!m.run||!have('ME 终端'))return false;
 let used=meBuses(),limit=meWorkers()-meActive(),busy=new Set(),drilled=false;
 const priority=t=>t.urgent?0:t.keep?2:1;
 for(const t of m.orders.slice().sort((a,b)=>priority(a)-priority(b))){
  meFinish(t);if(!m.orders.includes(t))continue;
  if(!t.plan){const stock=t.keep?meStock(t.n)+pending(t.n)+m.orders.reduce((q,o)=>q+(!o.keep&&o.n===t.n&&o.plan?o.plan.steps.at(-1).left*by[o.plan.steps.at(-1).id].qty:0),0):0;if(t.keep&&stock>=t.low){t.why='库存充足';continue}
   const err=meBegin(t,t.q-stock);if(err){t.why=err;continue}
  }
  meReserve(t);let why='',sent=false;
  for(const [n,v] of Object.entries(t.want)){
   const miss=v-meFree(n,t);if(miss<=0)continue;
   if(!drilled&&meAutoMine(n)&&drillOutput(n,Math.min(miss,4*drillCount('跟单')))){m.mined=(m.mined||0)+1;used=drilled=true;meReserve(t)}
   if(meFree(n,t)<v)why||='缺 '+meFluidLabel(n)+' ×'+(v-meFree(n,t))
  }
  for(const s of t.plan.steps){if(!s.left||limit<=0)continue;
   // 其他订单或玩家已补齐时跳过制模，释放这一步预留的原料。直接下单增制不跳过。
   const r=by[s.id];if(s.until&&have(r.out)>=s.until){
    for(const [n,v] of Object.entries(r.cost)){t.want[n]=Math.max(0,(t.want[n]||0)-v*s.left);t.held[n]=Math.min(t.held[n]||0,t.want[n])}
    s.left=0;continue
   }
   do{const err=meDispatch(t,s,busy,limit);if(err){why||=err;break}sent=used=true;limit--}while(limit&&s.left)
  }
  const job=S.jobs.find(j=>j.ae===t.uid);
  t.why=sent?'已派单':job?.block?'待入库 · '+by[job.id].out:job&&by[job.id].rate<0&&S.eu<1&&S.steam<1?'等待供电':job&&by[job.id].rate>0&&S.steam<1?'等待蒸汽':why||'等待加工或并行位';meFinish(t)
 }
 if(used)transferRevision++;return used
}
// v0.2.2 的合成存储器就是 1K；连同历史产量、首选配方和未交付订单一起迁移。
function meRename(t){
 const rename=x=>x.replace(/(\d+)k 存储组件/g,'$1K ME 存储组件').replace(/^合成存储器/,'1K 合成存储器');
 for(const dict of [t.inv,t.made,t.chest,t.me?.patterns])if(dict)for(const key of Object.keys(dict)){
  const k=rename(key);if(k!==key){dict[k]=dict[key];delete dict[key]}
  if(dict===t.me?.patterns)dict[k]=rename(dict[k])
 }
 if(t.me?.orders)for(const o of t.me.orders)o.n=rename(o.n)
}
function meRead(t,ok,whole){
 // 老压印器自带整套印模。一次拆出到基地，不占随身或箱位，不增加历史产量。
 if(t.jigRev==null){
  const presses=have('压印器');
  if(t.chest)delete t.chest.陨石压印模具;
  if(presses)for(const n of ['陨石压印模具','硅压印模板','逻辑压印模板','运算压印模板','工程压印模板'])put(n,presses);
  t.jigRev=1
 }
 ok(t.jigRev===1);
 const legacy=!t.me?.schema,m=t.me={...meEmpty(),...t.me};
 ok(['run','import','pump','fuel'].every(k=>typeof m[k]==='boolean')&&whole(m.issued)&&Number.isFinite(m.clock)&&m.clock>=0&&m.clock<=1);
 ok(!Array.isArray(m.fluid)&&Object.entries(m.fluid).every(([n,q])=>liquids.includes(n)&&whole(q))&&meWater()<=meCap(true)&&meSlots()>=0);
 readDrills(m,ok,whole);
 ok(Array.isArray(m.favorites)&&m.favorites.every(n=>items.includes(n))&&Array.isArray(m.awards)&&m.awards.every(whole));
 const validCounts=d=>d&&!Array.isArray(d)&&typeof d==='object'&&Object.entries(d).every(([n,v])=>items.includes(n)&&whole(v));
 ok(validCounts(m.finished)&&Array.isArray(m.orders));
 if(legacy){delete m.samples;delete m.pending}
 meReadPorts(m,ok,whole);
 if(legacy){for(const o of m.orders){if(!o.keep)o.q=Math.max(0,o.q-have(o.n)-pending(o.n));Object.assign(o,{uid:++t.seq,low:o.q,done:0,urgent:false,why:'旧单待排程'})}m.orders=m.orders.filter(o=>o.q>0)}
 const ids=new Set();
 for(const o of m.orders){
  ok(Object.hasOwn(m.patterns,o.n)&&whole(o.uid)&&o.uid<=t.seq&&!ids.has(o.uid)&&whole(o.q)&&o.q>0&&whole(o.low)&&o.low>0&&o.low<=o.q&&whole(o.done)&&typeof o.keep==='boolean'&&(!o.keep||have('ME 等级发射器')));ids.add(o.uid);
  if(o.plan){const p=o.plan;ok(whole(p.bytes)&&p.bytes>0&&Number.isFinite(p.seconds)&&p.seconds>=0&&Array.isArray(p.steps)&&p.steps.length&&by[p.steps.at(-1).id]?.out===o.n&&p.steps.every(s=>by[s.id]&&meEligible(by[s.id].out)&&whole(s.k)&&whole(s.left)&&s.left<=s.k)&&validCounts(o.want)&&validCounts(o.held))}
 }
 for(const j of t.jobs)if(j.station!==undefined)ok(whole(j.station)&&j.station>0&&j.station<=have(by[j.id].req[0])&&(!j.ae||ids.has(j.ae)));
 for(const j of t.jobs){const r=by[j.id];for(const n in r.reuse)ok(have(n)>=r.reuse[n])}
 ok(meUsed()<=meMemory());assign()
}
function meLessonList(){const m=S.me,f=m.finished;return [
 ['第一颗福鲁伊克斯水晶',hist('福鲁伊克斯水晶')],['接入 ME 终端',have('ME 终端')],['安装存储单元',meDrives()>meSlots()],['编码第一张样板',meWritten()],['建成合成 CPU',meMemory()],
 ['自动合成 64 根木棍',f.木棍>=64],['自动合成 128 根铜线',f.铜线>=128],['自动合成 64 个基础电子电路',f.基础电子电路>=64],['建立补货规则',m.orders.some(t=>t.keep)],['部署 50 种工艺',m.samples.length>=50],['跟单补矿',m.mined],['自动合成量子处理器',f.量子处理器]
]}
function meLessons(){return '<h3>自动化委托</h3>'+meLessonList().map(([name,done],i)=>`<div class="between"><span>${i+1} · ${name}</span><button class="line mini" data-lesson="${i}" ${!done||S.me.awards.includes(i)||!here()?'disabled':''}>${S.me.awards.includes(i)?'已领':'空白样板 ×'+(i<5?4:8)}</button></div>`).join('')}
if(typeof document!=='undefined')document.addEventListener('click',e=>{
 const b=e.target.closest('[data-lesson]');if(!b||!here())return;const i=+b.dataset.lesson;
 if(meLessonList()[i]?.[1]&&!S.me.awards.includes(i)){if(!receive('空白样板',i<5?4:8))return flash('请先腾出仓位');S.me.awards.push(i);persist();render()}
});
