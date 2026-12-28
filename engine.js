// 工单计时与物料规划；野外动作使用独立时钟。
const book={},by={},items=[],fixtures=new Set(),map={},groups=['野外','营地','冶金','蒸汽','高炉','电路','低压','基础设施'];
const gens={};
function addGen(name,out,qty,period,cap){gens[name]={name,out,qty,period,cap}}
let group=0;
function add(out,qty,cost={},req='',time=0,rate=0,source='',label=''){
 let id=out+'_'+(book[out]?.length||0),r={id,out,qty,cost,req:req?req.split('|'):[],time,rate,source,label,group};
 if(!book[out]){book[out]=[];items.push(out)}book[out].push(r);by[id]=r;return r;
}
function build(out,cost,req='',src=''){fixtures.add(out);return add(out,1,cost,req,0,0,src,'建造')}
// 工装留在基地；只按实际开工的工位占用，不进入消耗、退料和耐久账本。
const jigs=new Set();
function tooling(n,c,req,note){
 jigs.add(n);fixtures.add(n);partNotes[n]=note;
 return add(n,1,c,req,0,0,'','制模')
}
function reuseBusy(n){return S.jobs.reduce((sum,j)=>sum+(by[j.id].reuse?.[n]||0)*(j.active||0),0)}
function reuseFree(n){return Math.max(0,have(n)-reuseBusy(n))}
function reuseWait(r){
 for(const n in r.reuse)if(reuseFree(n)<r.reuse[n])return (have(n)<r.reuse[n]?'缺工装 · ':'等待工装释放 · ')+n;
 return ''
}
const M='机器注册表',C='手工配方表',Q='任务书配料',P='金属加工表',A='合金配方表';
installField();
group=1;
add('木板',2,{原木:1});add('木棍',2,{木板:2});build('工作台',{木板:4});build('燧石镐',{燧石:3,木棍:2},'工作台');build('熔炉',{圆石:6,燧石:3},'工作台',Q);build('研钵',{燧石:5,圆石:2},'工作台');build('铁锤',{铁锭:6,木棍:1},'工作台');build('钳锉套件',{铁锭:3,铁板:3,木棍:2},'铁锤');
group=groups.indexOf('基础设施');
add('漏斗',1,{铁锭:5,木箱:1},'工作台');
function facility(name,cost,out,period,cap){build(name,cost,'工作台');addGen(name,out,1,period,cap)}
facility('无限水',{水桶:2,圆石:12},'水',1,64);
facility('刷石机',{圆石:13,水桶:1,岩浆桶:1,木箱:1,漏斗:1},'圆石',3,27*64);
facility('甘蔗田',{甘蔗:6,泥土:12,水桶:1,木板:4},'甘蔗',15,128);
facility('橡胶林',{树脂:6,原木:8,泥土:16,铁锭:2},'树脂',30,64);
facility('仙人掌园',{仙人掌:4,沙子:12,木板:6},'仙人掌',20,128);
add('纸',3,{甘蔗:3},'工作台');add('植物纤维',2,{仙人掌:3},'工作台');
group=1;
// 未安装的熔炉用于装配；营地已安装的熔炉不参与消耗。
add('熔炉组件',1,{圆石:6,燧石:3},'工作台',0,0,Q);book['熔炉'][0].cost={熔炉组件:1};book['熔炉'][0].source='';
// 普通熔炉燃料按剩余可烧次数记账。
function fire(out,input){let r=add(out,1,{[input]:1},'熔炉',10,0,'','烧制');r.fire=true}
for(let n of ['铁','铜','锡'])fire(n+'锭',n+'矿');fire('红砖','黏土球');fire('玻璃','沙子');add('砖块',1,{红砖:4},'工作台');
group=2;
fire('金锭','金矿');add('金板',1,{金锭:2},'铁锤');add('蓝色颜料',2,{青金石:1},'研钵');
add('钻石镐',1,{钻石:3,木棍:2},'工作台');tools.钻石镐={type:'镐',level:6,max:1561,speed:5};
for(let n of ['铜','锡'])add(n+'粉',1,{[n+'锭']:1},'研钵');add('青铜粉',3,{铜粉:3,锡粉:1},'工作台',0,0,C);fire('青铜锭','青铜粉');
const masses={铁:56,铜:63,锡:118,青铜:76,钢:56,红合金:53,锻铁:56};
for(let [n,mass] of Object.entries(masses)){
 let plate=n+'板',ing=n+'锭';add(plate,1,{[ing]:2},'铁锤',0,0,P,'手锤');add(plate,2,{[ing]:3},'蒸汽锻造锤|小型燃煤锅炉',mass/10,16,P,'锻造');add(plate,1,{[ing]:1},'LV 卷板机|LV 蒸汽涡轮|小型燃煤锅炉',mass/20,-24,P,'卷板');
}
add('小型青铜管',6,{青铜板:6},'钳锉套件',0,0,P);add('青铜管',2,{青铜板:6},'钳锉套件',0,0,P);
group=3;
add('高炉芯',1,{铁板:7,熔炉组件:1},'工作台',0,0,Q);build('小型燃煤锅炉',{青铜板:5,高炉芯:1,砖块:2},'钳锉套件',M);
add('青铜机壳',1,{青铜板:8},'铁锤',0,0,M);add('青铜砖机壳',1,{青铜板:5,砖块:3},'铁锤',0,0,M);add('活塞',1,{木板:3,圆石:4,铁锭:1,红石粉:1},'工作台');add('铁砧',1,{铁锭:31},'工作台');
build('蒸汽合金炉',{小型青铜管:6,青铜砖机壳:1,熔炉组件:2},'工作台',M);
build('蒸汽锻造锤',{小型青铜管:6,青铜机壳:1,活塞:1,铁砧:1},'工作台',M);
build('蒸汽提取机',{小型青铜管:6,青铜机壳:1,活塞:1,玻璃:1},'工作台',M);
const sm='蒸汽合金炉|小型燃煤锅炉';add('青铜锭',4,{铜锭:3,锡锭:1},sm,20,15,A,'合金');add('红合金锭',1,{铜锭:1,红石粉:4},sm,5,15,A,'合金');add('生橡胶粉',3,{树脂:1},'蒸汽提取机|小型燃煤锅炉',30,2,'','提取');add('橡胶锭',1,{生橡胶粉:3,硫粉:1},sm,20,7,A,'硫化');
group=4;
add('混凝土桶',1,{方解石粉:1,圆石:2,黏土球:4,水桶:1},'研钵');add('耐火砖',2,{红砖:4,方解石粉:1,圆石:1},'熔炉',10,0,'','烧制').fire=true;
add('耐火砖块',1,{耐火砖:6,石膏粉:2,混凝土桶:1},'工作台',0,0,C);add('砖高炉控制器',1,{耐火砖块:4,高炉芯:4},'钳锉套件',0,0,M);
assemble('砖高炉','工作台');
add('钢锭',1,{铁锭:1,煤炭:4},'砖高炉',360,0,'原始高炉 · 7200 t','炼钢');fire('锻铁锭','铁锭');
group=5;
for(let n of ['铜','锡','红合金']){add(n+'线',1,{[n+'板']:1},'钳锉套件',0,0,P,'剪线');add(n+'线',2,{[n+'锭']:1},'LV 线材轧机|LV 蒸汽涡轮|小型燃煤锅炉',5,-8,'','轧线')}
add('铜箔',2,{铜板:1},'铁锤',0,0,P);add('细铜线',1,{铜箔:1},'钳锉套件',0,0,P);add('细铜线',4,{铜线:1},'LV 线材轧机|LV 蒸汽涡轮|小型燃煤锅炉',10,-8,P,'轧线');
add('橡胶片',1,{橡胶锭:2},'铁锤');for(let n of ['锡','红合金'])add(n+'电缆',1,{[n+'线']:1,橡胶片:1},'钳锉套件');
add('木片',1,{木板:1},'钳锉套件');add('覆膜电路板',3,{木片:3,树脂:6},'工作台',0,0,C);add('基础电路板',1,{覆膜电路板:1,铜线:8},'工作台',0,0,C);add('煤粉',1,{煤炭:1},'研钵');add('电阻',1,{树脂:2,铜线:2,细铜线:2,煤粉:1},'工作台',0,0,C);add('玻璃管',1,{玻璃:1},'蒸汽合金炉|小型燃煤锅炉',10,7,'','成型');add('钢杆',1,{钢锭:1},'钳锉套件');add('红合金螺栓',2,{红合金锭:1},'钳锉套件');add('真空管',1,{铜线:3,细铜线:2,玻璃管:1,钢杆:2,红合金螺栓:1},'工作台',0,0,C);add('钢制外壳',2,{钢板:1},'铁锤');add('基础电子电路',1,{电阻:2,真空管:2,基础电路板:1,钢制外壳:1,红合金电缆:3},'工作台',0,0,C);
group=6;
add('铁杆',1,{铁锭:1},'钳锉套件');add('磁化铁杆',1,{铁杆:1,红石粉:4},'工作台');add('锡环',1,{锡锭:1},'钳锉套件');add('锡螺丝',2,{锡锭:1},'钳锉套件');add('锡转子',1,{锡板:4,锡环:1,锡螺丝:1},'钳锉套件',0,0,P);add('LV 电动马达',1,{锡电缆:2,铜线:4,铁杆:2,磁化铁杆:1},'工作台');add('LV 机器外壳',1,{钢板:8},'钳锉套件',0,0,M);add('LV 机器方块',1,{'LV 机器外壳':1,锻铁板:2,钢板:1,锡电缆:2},'工作台',0,0,M);
build('LV 蒸汽涡轮',{青铜管:2,基础电子电路:1,锡转子:2,'LV 机器方块':1,'LV 电动马达':2,锡电缆:1},'工作台',M);add('双股锡线',1,{锡线:2},'工作台',0,0,P);add('小型钢齿轮',1,{钢板:1,钢杆:2},'钳锉套件');add('LV 电力活塞',1,{钢板:3,钢杆:2,锡电缆:2,'LV 电动马达':1,小型钢齿轮:1},'工作台');
build('LV 线材轧机',{'LV 电动马达':4,双股锡线:2,基础电子电路:2,'LV 机器方块':1},'工作台',M);
build('LV 卷板机',{'LV 电力活塞':2,'LV 电动马达':2,双股锡线:1,基础电子电路:2,'LV 机器方块':1},'工作台',M);
const goals=[['燧石镐','在河床和树林备料，搭起工作台。'],['熔炉','圆石和燧石组成第一座熔炉。'],['铁锤','烧出铁锭。手锤用两锭换一板。'],['小型燃煤锅炉','研磨铜锡，烧青铜，造出蒸汽源。'],['蒸汽合金炉','这台炉子能让铜锡直接变成青铜。'],['蒸汽锻造锤','用合金炉做青铜，造出更省料的锻造锤。'],['蒸汽提取机','用锻造锤造板，准备从树脂提取生橡胶。'],['砖高炉控制器','先做控制器，再砌出独立的炉体。'],['砖高炉','32 块耐火砖块围出中空炉膛。'],['钢锭','第一炉钢，铁锭与煤在炉膛内反应。',8],['基础电子电路','红合金、真空管和电阻汇合在电路板上。'],['LV 蒸汽涡轮','把蒸汽变为 32 V 低压电。不重置生产线。'],['LV 线材轧机','四台马达带动轧辊，告别手工剪线。'],['铜线','用电轧出首批铜线，留给下一台机器。',16,'轧线'],['LV 卷板机','把轧出的铜线用在马达和电路里。'],['钢板','用电把钢锭一对一压成板。',4,'卷板']];
const SAVE='valley.workshop.v2';
function empty(){return {me:meEmpty(),version:4,structureRev:1,jigRev:1,anchors:[],links:{},jet:0,bait:0,probe:'',tanks:[],racks:{},bins:{},claimed:[],hunt:{},dragon:0,fed:0,mode:1,place:'基地',action:null,last:'',chest:{},wear:{},inv:{},made:{},jobs:[],gen:{},genT:{},genPhase:{},day:0,speed:1,admin:false,heat:0,steam:0,eu:0,reserve:0,total:0,log:[],stamp:Date.now(),seq:0}}
let S=empty();const have=n=>S.inv[n]||0, put=(n,v)=>S.inv[n]=have(n)+v, hist=(n,l='')=>S.made[l+n]||0, done=([n,_,q=1,l=''])=>hist(n,l)>=q, milestone=()=>goals.findIndex(g=>!done(g));
function record(txt){
 const last=S.log[0];
 if(last===txt||last?.t===txt)S.log[0]={t:txt,n:(last.n||1)+1};
 else S.log.unshift(txt);
 S.log.length=Math.min(S.log.length,35)
}
function give(r,num){put(r.out,num*r.qty);credit(r,num)}
function credit(r,num){let q=num*r.qty;S.made[r.out]=hist(r.out)+q;if(r.label)S.made[r.label+r.out]=hist(r.out,r.label)+q}
const hasTools=r=>r.req.every(n=>have(n)>0), pending=n=>S.jobs.reduce((a,j)=>a+(by[j.id].out===n?j.left*by[j.id].qty:0),0);
function best(n){if(S.place!=='基地'&&workPack())return book[n].find(portableShape)||book[n].filter(hasTools).at(-1)||book[n][0];return book[n].filter(hasTools).at(-1)||book[n][0]}
function costs(r,k,heat=S.heat){let c={};for(let [n,m] of Object.entries(r.cost))c[n]=m*k;if(r.fire&&heat<k)c.煤炭=Math.ceil((k-heat)/8);return c}
function can(r,k){return change(r,k,false)}
function maxRuns(r){let lo=0,hi=4096;while(lo<hi){let m=Math.ceil((lo+hi)/2);if(can(r,m))lo=m;else hi=m-1}return lo}
function act(id,k){return !!by[id]&&change(by[id],k,true)}
// 编号小的高炉先改装；普通工单从满足等级的最低档开始用。
function machineCap(r){return r.req[0]==='电力高炉'?have(furnaceSteps[furnaceSteps.findLastIndex(n=>r.req.includes(n))]):have(r.req[0])}
// 只算排班，不修改存档。相同配方共用一个轮次，拆单不能多抢工位。
function stationPlan(queue){
 const plan=new Map(),lines=new Map(),pools=new Map(),inUse={};
 for(const j of queue){
  plan.set(j,[]);
  const r=by[j.id],m=r.req[0];
  if(!pools.has(m))pools.set(m,{taken:new Map(),next:new Map(),pins:new Map()});
  const pool=pools.get(m);
  if(!lines.has(j.id))lines.set(j.id,{r,pool,cap:machineCap(r),turn:0,list:[],pos:0});
  const line=lines.get(j.id);line.turn=Math.max(line.turn,j.turn||0);line.list.push(j);
  if(j.station)pool.pins.set(j.station,(pool.pins.get(j.station)||0)+1)
 }
 function free(pool,cap){
  let i=pool.next.get(cap)??cap;
  while(i>0&&pool.taken.has(i))i--;
  pool.next.set(cap,i);return i
 }
 function giveOne(line){
  const {list,r,pool,cap}=line;
  for(const n in r.reuse)if((inUse[n]||0)+r.reuse[n]>have(n))return false;
  while(line.pos<list.length){
   const j=list[line.pos],ids=plan.get(j),i=j.station||free(pool,cap);
   if(!i||i>cap){line.pos++;continue}
   const other=pool.taken.get(i);
   if(other){
    // 接口只能用指定机号，允许手动工单平移到另一台合格的空机。
    const spare=!other.station&&free(pool,lines.get(other.id).cap);
    if(!spare){line.pos++;continue}
    const old=plan.get(other);old[old.indexOf(i)]=spare;pool.taken.set(spare,other)
   }
   ids.push(i);pool.taken.set(i,j);
   if(j.station||ids.length===j.left)line.pos++;
   for(const n in r.reuse)inUse[n]=(inUse[n]||0)+r.reuse[n];
   return true
  }
  return false
 }
 // 先排绑定工位中冲突少的，再按投料顺序分给手动单。每轮每条线至多再拿一台。
 const waiting=[...lines.values()].sort((a,b)=>a.turn-b.turn);
 for(const {pool,list} of waiting)if(list.length>1){
  const priority=j=>j.station?pool.pins.get(j.station):Infinity;
  list.sort((a,b)=>priority(a)-priority(b))
 }
 let moved;do{moved=false;for(const line of waiting)if(giveOne(line))moved=true}while(moved);
 return plan
}
function assign(){
 if(!S.jobs.length)return;
 for(const [j,ids] of stationPlan(S.jobs)){
  j.assigned=ids;j.active=ids.length;j.slots??=[];
  // 让出的批次保留在尾部；只推进前 active 份，出料移除一份后自然续接。
  while(j.slots.length<j.active)j.slots.push(0)
 }
}
// 被动设施和时钟按现实秒推进，工厂倍速仅用于工单与供能。
function accrue(seconds){
 if(!Number.isFinite(seconds)||seconds<=0)return;
 S.day=(S.day+seconds/1200)%1;
 for(const [k,g] of Object.entries(gens)){
  if(!have(k))continue;
  accrueGen(k,g,seconds);
 }
}
function advance(seconds,realSeconds=seconds){
 if(!Number.isFinite(seconds)||seconds<=0){accrue(realSeconds);return}
 const m=S.me,ratio=realSeconds/seconds,network=()=>have('ME 终端')&&m.run&&(m.orders.length||m.import||m.pump||m.fuel);
 const active=Object.entries(gens).filter(([k])=>have(k));
 function step(dt){if(ratio){const elapsed=dt*ratio;S.day=(S.day+elapsed/1200)%1;for(const [k,g] of active)accrueGen(k,g,elapsed)}return processJobs(dt)}
 while(seconds>1e-7){
  if(!network()&&!m.drills.some(d=>d.n!=='跟单')){step(seconds);return}
  const dt=Math.min(1-m.clock,seconds),progress=step(dt);seconds-=dt;m.clock+=dt;
  if(m.clock<1-1e-7)continue;
  m.clock=0;const busy=network()&&meCycle(),drilled=drillCycle();
  if(!busy&&!drilled&&!progress&&seconds>1){
   // 不会再有可用资源时一次跳过空转时间；有产能时等下一次设施出料。
   const charging=S.eu<gridBuffer()&&(industryPower()||(S.reserve||industrySteam()||S.steam)&&Object.keys(grids).some(t=>have(turbine(t))));
   if(!charging){let wait=Infinity;
    if(ratio)for(const [k,g] of active)if((S.gen[k]||0)<genCap(k)&&(k!=='鱼陷阱'||S.bait))wait=Math.min(wait,nextGen(k,g)/ratio);
    const skip=Math.min(Math.floor(seconds),Math.ceil(wait-1e-7)-1);
    if(skip>0){step(skip);seconds-=skip}
   }
  }
 }
}
function processJobs(seconds){
 let progress=false;
 let turn=S.jobs.reduce((max,j)=>Math.max(max,j.turn||0),0);
 assign();
 const b=boiler(),eff=have('循环冷却塔')?.5:.425,buffer=gridBuffer(),base=industryPower(),steam=industrySteam();
 const power=Object.fromEntries(Object.entries(grids).map(([t,v])=>[t,v*20*have(turbine(t))]));
while(seconds>1e-7&&(S.jobs.length||(S.reserve>0||steam)&&S.steam<b.cap||(base||S.steam>0)&&S.eu<buffer)){
 let dt=Math.min(.5,seconds);for(let j of S.jobs)for(let p of j.slots.slice(0,j.active))if(p<by[j.id].time-1e-7)dt=Math.min(dt,by[j.id].time-p);seconds-=dt;
 const passive=Math.min(Math.max(0,buffer-S.eu),base*dt);S.eu+=passive;S.total+=passive;
 const vapor=Math.min(Math.max(0,b.cap-S.steam),steam*dt);S.steam+=vapor;
 let prod=Math.max(0,Math.min(S.reserve,b.rate*dt,b.cap-S.steam));S.steam+=prod;S.reserve-=prod;
 let current=Object.fromEntries(Object.keys(grids).map(k=>[k,0])), moved=false,finished;for(let j of S.jobs){let r=by[j.id],count=j.active;j.block=false;if(!count)continue;
 let work=j.slots.slice(0,count).reduce((s,p)=>s+Math.max(0,Math.min(dt,r.time-p)),0);
 if(r.rate>0){work=Math.min(work,S.steam/(20*r.rate));S.steam=Math.max(0,S.steam-work*r.rate*20)}
 if(r.rate<0){
  const t=r.req.find(n=>n.endsWith(' 蒸汽涡轮')).slice(0,2),draw=-r.rate*20;
  const need=Math.min(work*draw,Math.max(0,power[t]*dt-current[t]));
  const gen=Math.min(Math.max(0,need-S.eu),S.steam*eff);
  S.steam=Math.max(0,S.steam-gen/eff);S.total+=gen;S.eu+=gen;
  const spent=Math.min(need,S.eu);S.eu-=spent;current[t]+=spent;work=spent/draw
 }
 if(work>0)moved=true;let running=j.slots.slice(0,count).filter(p=>p<r.time-1e-7).length;
 const before=j.left;
 for(let i=count-1;i>=0;i--){if(j.slots[i]<r.time-1e-7)j.slots[i]+=work/running;if(j.slots[i]>=r.time-1e-7){j.slots[i]=r.time;if(!(j.station?mePut(r.out,r.qty):machineOutput(r))){j.block=true;continue}credit(r,1);if(j.ae)meProduced(j.ae,r,r.qty);moved=true;j.slots.splice(i,1);j.left--;if(!j.left)record('出料 · '+r.out+' +'+j.start*r.qty)}}
 if(before>j.left){
  finished??=new Map();
  if(!finished.has(j.id))finished.set(j.id,{count:0,turn:j.turn||0});
  finished.get(j.id).count+=before-j.left
 }
 }
 // 只有真正出料才轮换。先照顾等得久的配方，同时出料时让少分到机器的优先。
 if(finished){
  for(const line of [...finished.values()].sort((a,b)=>a.count-b.count||a.turn-b.turn))line.turn=++turn;
  for(const j of S.jobs)if(finished.has(j.id))j.turn=finished.get(j.id).turn;
  S.jobs=S.jobs.filter(j=>j.left);assign()
 }
 if(buffer&&S.eu<buffer&&S.steam>0){
  const spare=Object.keys(power).reduce((sum,t)=>sum+Math.max(0,power[t]*dt-current[t]),0);
  const charge=Math.min(buffer-S.eu,S.steam*eff,spare);S.steam=Math.max(0,S.steam-charge/eff);S.total+=charge;S.eu+=charge;if(charge>0)moved=true
 }
 if(moved||prod||passive||vapor)progress=true;if(!moved&&!prod&&!passive&&!vapor)break;
 }return progress}
// 从目标向下展开，合并共享零件，扣除已预留和在制库存。只给建议，不执行。
function plan(r,k){let need={},order=[],visited=new Set(),route={},tools=new Set(),heat=S.heat;
 function visit(a){if(visited.has(a.out))return;visited.add(a.out);route[a.out]=a;for(let n of [...a.req.filter(n=>!have(n)),...Object.keys(a.reuse||{}),...Object.keys(a.cost),...(a.fire?['煤炭']:[])])visit(best(n));order.unshift(a.out)}visit(r);need[r.out]=k*r.qty;let steps=[],waiting=[];
 for(let n of order){let a=route[n],num=need[n]||0;if(!num)continue;let missing=num-(n===r.out?0:available(n));if(missing<=0)continue;
 if(n!==r.out&&pending(n)){waiting.push(n);missing-=pending(n)}if(missing<=0)continue;let q=Math.ceil(missing/a.qty);steps.unshift({r:a,k:q});
 for(const t in a.reuse)need[t]=Math.max(a.reuse[t],need[t]||0);
 for(let t of a.req){tools.add(t);need[t]=Math.max(1,need[t]||0)}let c=costs(a,q,heat);if(a.fire)heat+=8*(c.煤炭||0)-q;for(let [z,v] of Object.entries(c))need[z]=(need[z]||0)+v;
 }return {steps,waiting,need}}
function nextStep(p){let fallback=null,part=null;for(let s of p.steps){let r=s.r;if(!hasTools(r))continue;if(map[r.out]){fallback??=s;continue}let k=Math.min(s.k,4096);if(can(r,k))return {r,k};let partial=Math.min(k,maxRuns(r));if(partial&&!part)part={r,k:partial}}return part||fallback}
function save(){try{S.stamp=Date.now();localStorage.setItem(SAVE,JSON.stringify(S));return true}catch{return false}}
function restore(){try{let text=localStorage.getItem(SAVE)||localStorage.getItem('valley.workshop.v1');if(text){S=readSave(text,true);let elapsed=Math.max(0,(Date.now()-S.stamp)/1000);const away=elapsed,m=S.me,count=m.completed||0,before={...m.finished};if(S.action?.dest&&S.action.end<=Date.now()){const travel=Math.min(elapsed,Math.max(0,(S.action.end-S.stamp)/1000));advance(travel*S.speed,travel);settle();elapsed-=travel}
 advance(elapsed*S.speed,elapsed);settle();if(away>10){const out=Object.keys(m.finished).filter(n=>m.finished[n]> (before[n]||0)).map(n=>n+' +'+(m.finished[n]-(before[n]||0)));record('离线 '+tm(away)+' · 完成 '+((m.completed||0)-count)+' 单'+(out.length?' · '+out.slice(0,4).join('、'):'')+(m.orders.some(t=>t.plan)?' · '+m.orders.find(t=>t.plan).why:''))}}}catch(e){S=empty();console.warn(e);record('无法恢复原存档，建议导入备份')}}
