()=>{
 let checks=0;
 function ok(v,m){if(!v)throw Error(m+' '+JSON.stringify(S.me.orders).slice(0,600));checks++}
 function fresh(extra={}){S=empty();Object.assign(S.inv,{'能量接收器':1,'ME 终端':1,'ME 样板终端':1,'ME 合成终端':1,'ME 接口':1,'ME 控制器':1,'ME 合成 CPU':1,'分子装配器':1,'ME 驱动器':1,'1k 物品存储单元':1,'1k 流体存储单元':1,工作台:1,空白样板:20,...extra});S.eu=65536;tab=0}
 const round=()=>S=readSave(JSON.stringify(S));
 fresh({空白样板:0});mePattern('木棍',true);ok(!meWritten(),'缺样板');put('空白样板',1);mePattern('木棍',true);ok(!meWritten()&&have('空白样板')===1,'整链事务');mePattern('木棍',true,false,true);ok(meWritten()===1&&!have('空白样板'),'部分部署');meErase('木棍');ok(have('空白样板')===1,'退还');
 fresh({原木:8});mePattern('木棍',true);mePattern('木棍',true);ok(meWritten()===2&&have('空白样板')===18,'重复编码');meRequest('木棍',16);ok(meFree('原木')===0&&!can(book.木板[0],1),'预留');meRequest('木棍',16);ok(S.me.orders[1].plan.materials.find(a=>a.n==='原木').miss===8,'多单预留');meCancel(S.me.orders[1].uid);round();advance(2);ok(have('木棍')===16&&meUsed()===0&&S.eu===65472&&!have('原木'),'新增数量与能耗');
 fresh({原木:20,'ME 等级发射器':1});mePattern('木棍',true);meRequest('木棍',16,true,8);advance(4);take('木棍',8);advance(4);ok(have('木棍')===8,'等于下限');take('木棍',2);advance(4);ok(have('木棍')===16,'低于下限补货');
 fresh({铁锭:100,钳锉套件:1,铁锤:1});const chain=mePattern('基础电子电路_0',true,true);ok(chain>7,'深层展开 '+chain);
 fresh({'MV 电路组装机':1,'MV 蒸汽涡轮':1,塑料板:128,集成逻辑芯片:128,内存芯片:128,晶体管:256,优良电子电路:64});const id=book.高级集成电路.find(r=>r.req[0]==='MV 电路组装机').id;
 mePattern(id);for(const [q,b] of [[4,114],[16,192],[64,504],[128,920],[144,1024],[256,1752]])ok(mePreview('高级集成电路',q).bytes===b,'内存 '+q);ok(meMax('高级集成电路',1024)===144,'精确最大');meRequest('高级集成电路',256);ok(!S.me.orders.length,'大单不能拆分');put('4K 合成存储器',2);put('ME 合成 CPU',1);ok(meMemory()===10240&&meWorkers()===1,'扩容不加并行');put('合成协处理器',1);ok(meWorkers()===2,'并行');mePattern('木棍',true);ok(!S.me.patterns.木棍,'机器不能共享一座接口');
 fresh({水桶:1,岩浆桶:1});mePattern('黑曜石');meRequest('黑曜石',1);advance(5);ok(!have('黑曜石')&&have('水桶')===1&&S.me.orders.length,'不能借桶');Object.assign(S.me.fluid,{水桶:1,岩浆桶:1});round();advance(2);ok(have('黑曜石')===1&&!meWater()&&have('水桶')===1&&have('岩浆桶')===1&&!have('空桶'),'纯流体不返桶');act(book.黑曜石[0].id,1);ok(have('空桶')===2,'手动仍返桶');
 fresh({无限水:1,'ME 流体接口':1,原木:16});mePattern('木棍',true);meRequest('木棍',16);S.place='森林';advance(10);ok(!have('木棍')&&bag('原木')===16,'不动随身');S.chest.原木=8;S.me.pump=true;advance(100);ok(stored('木棍')===16&&bag('原木')===8&&meWater()===110,'外出调度和持续引水');round();
 fresh({熔炉:2,'ME 接口':2,铁矿:8,煤炭:1,'合成协处理器':1});const iron=book.铁锭.find(r=>r.fire);mePattern(iron.id);meRequest('铁锭',4);meRequest('铁锭',4);advance(1);ok(S.jobs.length===1,'未接入的机器不得并行');S.me.ports.I1={t:'熔炉',n:2};put('P2P 隧道',1);advance(1);ok(S.jobs.length===2&&new Set(S.jobs.map(j=>j.station)).size===2,'P2P按机号');round();advance(60);ok(have('铁锭')===8&&!meUsed()&&!have('煤炭'),'余热及重载');
 fresh({原木:16,'ME 接口':1});delete S.me.schema;S.me.patterns={木棍:'木棍_0',木板:'木板_0'};S.me.orders=[{n:'木棍',keep:false,q:16}];S.inv['1k 存储组件']=3;S.inv.合成存储器=1;round();ok(meWritten()===2&&have('1K ME 存储组件')===3&&have('1K 合成存储器')===1,'旧档迁移');advance(4);ok(have('木棍')===16,'旧单续制');
 fresh({原木:8});mePattern('木棍',true);meRequest('木棍',16);advance(1);meCancel(S.me.orders[0].uid);ok(!meUsed()&&have('木板')===16&&meFree('木板')===16,'撤单保留加工成果');
 fresh({原木:8});mePattern('木棍',true);meRequest('木棍',16);S.eu=32;advance(2*86400);ok(have('木板')===16&&!have('木棍')&&S.me.orders.length,'离线断电');S.eu=32;advance(1);ok(have('木棍')===16,'恢复供电');
 fresh({熔炉:2,'ME 接口':2,'P2P 隧道':1,'合成协处理器':1,铁矿:8,煤炭:1});mePattern(iron.id);mePortGroupBind('I1','熔炉|2');meRequest('铁锭',8);advance(1);ok(S.jobs.length===2&&S.jobs.every(j=>j.left===4),'单个订单分配到两个接入工位');advance(4*iron.time);ok(have('铁锭')===8&&!meUsed(),'并行实际耗时');
 fresh({空白样板:10});const hand=Object.values(by).filter(r=>meEligible(r.out)&&!r.time).slice(0,10);for(const r of hand)mePattern(r.id);ok(meWritten()===9&&have('空白样板')===1,'第十张不得挤进九格接口');put('ME 接口',1);mePattern(hand[9].id);ok(meWritten()===10&&!have('空白样板'),'同机加装第二座接口');
 fresh({原木:8});mePattern('木棍',true);S.chest.原木=8;meRequest('木棍',16);S.place='森林';advance(3);ok(stored('木棍')===16&&!have('原木')&&!meUsed(),'离开基地完成整链');
 fresh({空白样板:1,水桶:2,研钵:1,方解石粉:1,圆石:2,黏土球:4});mePattern('混凝土桶');S.me.fluid.水桶=1;meRequest('混凝土桶',1);advance(2);ok(S.me.fluid.混凝土桶===1&&!have('混凝土桶')&&have('水桶')===2&&!have('空桶'),'纯流体入网不产生容器');round();
 fresh({原木:1});mePattern('木板');meRequest('木板',2);S.me.run=false;advance(90000);ok(!have('木板')&&meUsed()>0,'暂停不跳过工序');S.me.run=true;advance(1);ok(have('木板')===2&&!meUsed(),'恢复调度');
 return checks
}
