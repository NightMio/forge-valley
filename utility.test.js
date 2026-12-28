()=>{
 const ok=(v,msg)=>{if(!v)throw Error(msg)},fresh=inv=>{S=empty();Object.assign(S.inv,inv)},round=()=>S=readSave(JSON.stringify(S));
 const attach=(k,n)=>ok(!modifyRack(k,n),k+' 接入 '+n),detach=(k,n)=>ok(!modifyRack(k,n,true),k+' 拆卸 '+n);
 for(const n of tankNames){
  fresh({[n]:1,空桶:2,无限水:1});S.gen.无限水=10;
  ok(capacity().load===3&&collectGen('无限水')===1&&available('水桶')===1&&S.gen.无限水===9&&capacity().load===66,'一桶 '+n);
  put('原木',2238);ok(collectGen('无限水')===1&&capacity().load===2304,'满包续装');round();
  drainFluid('水桶',2);ok(have(n)===1&&have('空桶')===2&&capacity().load===2241,'退回原罐');
 }
 fresh({基础储罐:2,工作台:1,圆石:12});S.place='河流';ok(gather(3,false,10),'河流连采');settle(S.action.end+20000);ok(S.tanks.length===1&&S.tanks[0].q===10,'每轮一桶');
 S.place='基地';ok(can(best('无限水'),1)&&available('水桶')===10&&act('无限水_0',1)&&available('水桶')===8,'预览不扣水、生产扣两桶');
 attach('无限水','基础储罐');accrue(100);ok(S.gen.无限水===80&&modifyRack('无限水','基础储罐',true),'扩容及超额保护');round();ok(S.gen.无限水===80,'保存扩容量');
 put('木箱',1);ok(tankControl(0,true),'部分罐存箱');S.links.无限水=true;accrue(1);ok(S.tanks[0].q===16&&S.gen.无限水===73,'箱内水罐自动续装');S.gen.无限水=64;detach('无限水','基础储罐');
 fresh({小型燃煤锅炉:1,'ULV 储罐':1});attach('小型燃煤锅炉','ULV 储罐');S.steam=48000;ok(boiler().cap===48000&&modifyRack('小型燃煤锅炉','ULV 储罐',true),'蒸汽罐');
 fresh({木箱:1,铜箱:1,刷石机:1,储物抽屉:1});attach('刷石机','铜箱');attach('刷石机','储物抽屉');accrue(100000);ok(S.gen.刷石机===8704&&chestMax()===1728,'箱、抽屉叠加');
 S.links.刷石机=true;accrue(3);ok(stored('圆石')===1728&&S.gen.刷石机===6977,'转运到满箱');round();ok(S.gen.刷石机===6977,'存档保留转运');
 fresh({鱼陷阱:1});accrue(9999);S.bait=80;accrue(120*80);ok(S.gen.鱼陷阱===64&&S.bait===16,'满仓不扣饵');
 for(const k in gens)ok(!uniqueBuilds.has(k)&&installed(k),'可增建 '+k);
 fresh({刷石机:3});accrue(.999);ok(!S.gen.刷石机,'三台未到一秒');round();accrue(.001);ok(S.gen.刷石机===1,'共享进度存档');
 fresh({刷石机:300});accrue(.019);ok(!S.gen.刷石机,'不提前到货');accrue(.001);ok(S.gen.刷石机===2,'单步两件');advance(588,.98);ok(S.gen.刷石机===100,'现实一秒一百件');
 fresh({刷石机:10000});const series=[];for(let i=0;i<3;i++){accrue(.02);series.push(S.gen.刷石机)}ok(series.join()==='66,133,200','万台零头结转');
 advance(3599.94);ok(S.gen.刷石机===12000000,'万台离线一小时');round();ok(S.gen.刷石机===12000000,'大数存档');
 fresh({无限水:10000});accrue(.02);ok(S.gen.无限水===200,'万座水源');
 fresh({鱼陷阱:12000});S.bait=3;accrue(1);ok(S.gen.鱼陷阱===3&&!S.bait&&!S.genT.鱼陷阱,'按饵限产');
 fresh({星海灯塔:1});delete S.genPhase;S.genT.星海灯塔=45;round();accrue(.02);ok(S.gen.星海灯塔===1,'旧灯塔进度转换');accrue(14.98);ok(S.gen.星海灯塔===2,'灯塔余量');
 fresh({刷石机:3,储物抽屉:2,铁抽屉升级:1,金抽屉升级:1,坦桑石抽屉升级:6});
 const k='刷石机',d='储物抽屉',top='坦桑石抽屉升级';attach(k,d);delete S.genPhase;S.gen[k]=4100;round();ok(genCap(k)===3*1728+4096&&S.gen[k]===4100,'旧抽屉不倍增');
 attach(k,d);ok(!changeDrawer(k,0,'铁抽屉升级')&&!changeDrawer(k,0,'金抽屉升级')&&genCap(k)===3*1728+7*4096,'混装相加');
 for(let i=0;i<5;i++)ok(!changeDrawer(k,1,top),'装入第'+(i+1)+'枚');
 ok(changeDrawer(k,1,top)&&have(top)===1&&rackSize(d,rack(k)[1].mods)===2621440,'五槽上限');
 accrue(3000000);round();ok(S.gen[k]===genCap(k)&&changeDrawer(k,1,top,true)&&modifyRack(k,d,true)&&have(top)===1,'满仓禁止拆卸');
 S.gen[k]=0;ok(!changeDrawer(k,1,top,true)&&have(top)===2,'退还升级');
 for(const n of ['金抽屉升级','铁抽屉升级'])ok(!changeDrawer(k,0,n,true)&&have(n)===1,'拆回 '+n);
 detach(k,d);round();ok(genCap(k)===3*1728+4*128*4096,'各抽屉独立');
 fresh({熔炉:1,木箱:1,原木:2304});attach('熔炉','木箱');const r=book.铁锭.find(r=>r.req[0]==='熔炉');ok(machineOutput(r)&&binUsed('熔炉')===r.qty,'固体暂存');round();put('原木',-20);ok(withdraw('熔炉','铁锭')===r.qty,'暂存取出');detach('熔炉','木箱');
 fresh({'LV 电解机':1,基础储罐:1,原木:2304});attach('LV 电解机','基础储罐');ok(machineOutput(best('氢气'))&&!machineOutput(best('氧气'))&&machineOutput(best('氢气'))&&!machineOutput(best('氢气')),'工艺流体隔离和封顶');round();put('原木',-20);ok(withdraw('LV 电解机','氢气')===16,'收回流体');detach('LV 电解机','基础储罐');
 fresh({工作台:1,木板:8,下界门框:1,打火石:2});query='下界传送门';ok(listings().includes('data-v="下界传送门"')&&!can(best('下界传送门'),2)&&act('下界传送门_0',1),'首次建造');
 for(const n of uniqueBuilds){S.inv[n]=1;query=n;ok(!listings().includes('data-v="'+n+'"')&&!can(best(n),1),'过滤 '+n);query='';cat=book[n][0].group;ok(!listings().includes('data-v="'+n+'"'),'分类隐藏 '+n)}
 for(const n of ['木箱','铁锤','熔炉','小型燃煤锅炉','LV 蒸汽涡轮','LV 电解机','小背包']){S.inv[n]=1;query=n;ok(listings().includes('data-v="'+n+'"'),'保留 '+n)}query='';cat=0;
 fresh({末影珍珠:4,木箱:1,电动喷气背包:1});S.jet=2;ok(!pearlTravel('基地')&&!pearlTravel('下界')&&have('末影珍珠')===4,'禁止绕过解锁');
 ok(pearlTravel('森林')&&!S.action&&S.jet===2&&gather(0)&&pearlTravel('基地')&&here()&&have('末影珍珠')===2,'瞬移、停采、返程');
 carry('末影珍珠',2,true);ok(!pearlTravel('森林')&&travel('森林')&&S.jet===1&&have('末影珍珠')===2,'不消耗箱中珍珠');
 fresh({伐木斧:1,探矿棒:1,铁矿:1});S.place='森林';ok(startWide(0),'范围采集');round();settle(S.action.end);ok(durability('伐木斧')===711,'九次扣耐久');S.probe='铁矿';ok(prob(sites.矿洞[1],'铁矿')===21/24,'探矿权重');
 fresh({木盾:1,燧石投刀:2,基础储罐:1});S.place='平原';ok(hunt('牛','slam')&&!hunt('牛','slam')&&hunt('牛','knife')&&hunt('牛','milk')&&S.tanks[0].q===1&&have('燧石投刀')===1,'盾击、投刀、挤奶');
 fresh({原木:2301,氧气罐:3});delete S.tanks;round();ok(fits()&&have('氧气罐')===3&&stored('氧气罐')===3,'旧档满包迁移');
 fresh({空桶:20});S.place='河流';gather(3);S.action.q=16;delete S.tanks;round();settle(S.action.end);ok(have('水桶')===1&&have('空桶')===19&&!S.action,'旧档单次装液只取一桶');
 fresh({刷石机:1,木箱:1});S.links.刷石机=true;resetView();stockTab=1;storageMode='箱内';manage();lastTime-=3100;tick();
 ok(stored('圆石')===1&&$('stock').textContent.includes('圆石')&&$('modal').textContent.includes('圆石 ×1'),'转运时更新仓储与整理面板');$('modal').close();
 fresh({工作台背包:1,燧石:3,木棍:2});S.place='森林';let pr=book['燧石镐'][0];let pc=can(pr,1);ok(pc,'野外手工可预览');let pk=act(pr.id,1);ok(pk,'野外手工可执行');ok(bag('燧石镐')===1,'野外手工产物');ok(bag('工作台背包')===1,'随身背包保留');
 fresh({工作台背包:1,铁锤:1});S.place='森林';pr=book['铁板'][0];for(const n of Object.keys(pr.cost))S.inv[n]=pr.cost[n];ok(can(pr,1)&&act(pr.id,1)&&bag('铁板')===1,'野外带工具手工');
 fresh({工作台背包:1});S.place='森林';S.chest={燧石:3,木棍:2};ok(!can(book['燧石镐'][0],1),'野外不调用基地箱');
 fresh({工作台背包:1});S.place='森林';S.inv={};S.chest={工作台背包:1,燧石:3,木棍:2};ok(!workPack()&&!can(book['燧石镐'][0],1),'工作台背包在箱中不可用');
 fresh({工作台背包:1,木板:4});S.place='森林';ok(!can(book['木箱'][0],1),'野外不做设施');
 fresh({工作台背包:1,原木:2});S.place='森林';pr=book['铁锭'].find(r=>r.req[0]==='熔炉');ok(!can(pr,1),'野外不开炉');
 fresh({});resetView();return '储罐、扩容、物流、'+uniqueBuilds.size+' 种限建、旅行、装备、随身手工及旧档通过'
}
