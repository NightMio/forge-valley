()=>{
 let checks=0;
 const assert=(ok,msg)=>{if(!ok)throw Error(msg+' '+JSON.stringify([S.jobs,S.me.orders]).slice(0,1100));checks++};
 const mold='陨石压印模具',die='逻辑压印模板',out='逻辑电路印板',press='压印器';
 const start=(n,k=1)=>act(best(n).id,k),round=()=>S=readSave(JSON.stringify(S));
 function fresh(stock={}){
  S=empty();Object.assign(S.inv,{压印器:2,'EV 组装机':1,'EV 蒸汽涡轮':1,小型燃煤锅炉:1,能量接收器:1,'ME 终端':1,'ME 控制器':1,'ME 合成 CPU':1,'ME 合成终端':1,'ME 样板终端':1,'ME 接口':3,分子装配器:1,合成协处理器:2,'P2P 隧道':1,'ME 驱动器':1,'4k 物品存储单元':1,空白样板:18,...stock});S.eu=50000000
 }
 function encode(...names){for(const n of names){mePattern(n);assert(S.me.patterns[n]===best(n).id,'不能编码 '+n)}}
 const both=()=>{encode(out);mePortGroupBind('I1','压印器|2');assert(meMachines(best(out).id).length===2,'双机接入')};
 const all=Object.values(by);
 for(const r of all){
  assert(Object.keys(r.cost).every(n=>!jigs.has(n)&&(!tools[n]||({神性壁垒:'星砂护盾',血契壁垒:'神性壁垒',终焰壁垒:'血契壁垒'})[r.out]===n)),r.out+' 工装误扣');
  for(const n in r.reuse)assert(jigs.has(n)&&r.reuse[n]>0&&!r.req.includes(n)&&!costs(r,1000)[n],r.out+' 非消耗项');
 }
 fresh({压印器:0,活塞:4,福鲁伊克斯水晶:4,陨石核心:2,钛板:1,铁板:4,金锭:1,硅晶圆:1,赛特斯石英:1,钻石:1});
 assert(!start(press)&&start(mold)&&start(press,2)&&have(mold)===1,'母模复用');
 for(const n of ['硅','逻辑','运算','工程'])assert(start(n+'压印模板')&&have(mold)===1,'复用制模 '+n);
 assert([...jigs].every(n=>installed(n)&&have(n)===1&&!carry(n,1,true)),'工装常驻');
 fresh({金锭:2000,工程压印模板:1});assert(!start(out)&&have('金锭')===2000,'不可混用');
 const req=plan(best(out),1000);assert(req.need[die]===1&&req.need[mold]===1&&req.need.金锭>=2001,'备料千批');
 put(die,1);assert(start(out,1000)&&S.jobs[0].active===1&&reuseBusy(die)===1&&!have('金锭'),'单模千批');
 advance(3);assert(have(out)===16&&have(die)===1,'串行产出');round();advance(2997);assert(have(out)===16000&&have(die)===1&&!reuseBusy(die),'千批出料');
 fresh({金锭:8,逻辑压印模板:1,铁板:1,陨石压印模具:1});assert(start(out,2)&&!start(out)&&have('金锭')===4,'手动互斥');
 S.eu=0;advance(90);round();assert(!reuseFree(die)&&!have(out),'断电占用');
 assert(start(die)&&S.jobs[0].active===2&&reuseBusy(die)===2,'增模开工');assert(cancel(S.jobs[0].uid)&&reuseFree(die)===2&&have('金锭')===7,'撤回只退耗材');
 fresh({逻辑电路印板:8,压印硅片:8,红石粉:4});assert(start('逻辑处理器'),'组合不借模');advance(3);assert(have('逻辑处理器')===16&&!have(out),'组合完成');
 fresh({下界门框:1,打火石:1});assert(start('下界传送门')&&durability('打火石')===63&&have('打火石')===1,'点火耐久');
 fresh({金锭:8});both();meRequest(out,32);advance(3);assert(!S.jobs.length&&S.me.orders[0].why.includes(die)&&have('金锭')===8,'缺模板等待');
 put(die,1);advance(1);assert(S.jobs.length===1&&!start(out)&&have('金锭')===6,'自动与手动互斥');
 const p=mePreview(out,16000);assert(p.reusable.length===1&&p.reusable[0].free===0&&!p.reusable[0].make&&!p.materials.some(a=>a.n===die),'忙碌不补做');
 meCancel(S.me.orders[0].uid);assert(reuseBusy(die)===1&&!meUsed(),'取消订单不抢模');advance(3);assert(have(out)===16&&reuseFree(die)===1,'已投料出料释模');
 fresh({金锭:8,逻辑压印模板:2});both();meRequest(out,64);advance(1);round();assert(S.jobs.length===2&&reuseBusy(die)===2,'自动双模并行');advance(6);assert(have(out)===64&&!meUsed()&&reuseFree(die)===2,'双模出料');
 fresh({金锭:4,逻辑压印模板:1});both();assert(start(out),'手动先借');meRequest(out,16);advance(2);assert(S.jobs.length===1&&!S.jobs[0].ae&&have('金锭')===2,'自动等手动释放');advance(4);assert(have(out)===32&&!meUsed()&&reuseFree(die)===1,'接续');
 fresh({金锭:5,陨石核心:2,钛板:1,铁板:1});encode(out,die,mold);meRequest(out,16);meRequest(out,16);round();advance(120);assert(have(out)===32&&have(die)===1&&have(mold)===1&&!have('金锭')&&!meUsed(),'跨订单制模去重');
 fresh({金锭:7,逻辑压印模板:1,陨石压印模具:1,铁板:1});both();encode(die);start(out,2);meRequest(die,1);meRequest(out,16);advance(1);assert(reuseBusy(die)===2&&S.jobs.length===1&&have('金锭')===2,'自动增模先分配在制工位');advance(8);assert(have(out)===48&&!meUsed()&&reuseFree(die)===2,'增模后队列完成');
 fresh({金锭:4,逻辑压印模板:1});both();S.chest.金锭=4;meRequest(out,32);S.place='森林';S.stamp=Date.now()-7200000;localStorage.setItem(SAVE,JSON.stringify(S));restore();assert(stored(out)===32&&have(die)===1&&reuseFree(die)===1&&!meUsed(),'外出离线串行');
 fresh({金锭:2,逻辑压印模板:1});start(out);put('原木',room('原木'));S.inv.原木+=capacity().free;S.chest.原木=capacity().free;advance(3);assert(S.jobs[0]?.block&&!reuseFree(die),'堵仓保留');take('原木',32);advance(1);assert(have(out)===16&&reuseFree(die)===1,'腾空释放');
 fresh({金锭:4,逻辑压印模板:2,陨石压印模具:1});both();meRequest(out,32);advance(2);delete S.jigRev;delete S.inv[die];S.chest[mold]=1;delete S.me.orders[0].plan.reusable;round();round();
 assert(have(mold)===3&&!stored(mold)&&have(die)===2&&reuseBusy(die)===2&&!hist(die),'旧档仅迁移一次');advance(2);assert(have(out)===32&&!meUsed(),'旧订单续作');
 fresh({金锭:4,逻辑压印模板:1});encode(out);meQ=32;assert(mePlanBox(out).includes('不消耗')&&requirements(best(out),2).includes(die)&&wikiFacts(die).includes(out),'界面标记');
 return {checks,recipes:all.length,tooling:all.filter(r=>r.reuse).length}
}
