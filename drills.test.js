()=>{
 let checks=0;
 function ok(v,msg){if(!v)throw Error(msg+' '+JSON.stringify([S.me.drills,S.me.mineStock,S.eu]));checks++}
 const c='煤炭',f='铁矿',d='储物抽屉',u='坦桑石抽屉升级',kc=mineKey(c),kf=mineKey(f);
 function fresh(extra={}){S=empty();Object.assign(S.inv,{矿石钻机:4,储物抽屉:4,[u]:6,...extra});Object.assign(S.made,{煤炭:1,铁矿:1,熔炉:1,燧石镐:1})}
 const putAt=(n,q,i=0)=>ok(!assignDrills(n,mineSpots(n)[i]||'',q),'派机 '+n);
 const attach=k=>ok(!modifyRack(k,d),'挂接 '+k),round=()=>S=readSave(JSON.stringify(S));
 function reject(fn){const s=structuredClone(S);fn(s);let bad=false;try{readSave(JSON.stringify(s))}catch{bad=true}ok(bad,'错误存档应拒绝')}
 fresh();ok(!uniqueBuilds.has('矿石钻机')&&mineSpots(f).length>1,'允许扩建与同矿多点');
 ok(assignDrills('金矿','深层矿洞 · 开采金脉',1)&&assignDrills(f,'月球 · 假矿点',1)&&assignDrills('跟单','',1),'未发现、无效矿点、无调度台');
 putAt(c,1);putAt(f,2);putAt(f,1,1);ok(!idleDrills()&&assignDrills(c,mineSpots(c)[0],1)&&assignDrills(f,mineSpots(f)[1],-2),'防止超配或超撤');
 attach(kc);attach(kf);const load=capacity().load;S.me.run=false;S.eu=32768;S.place='森林';advance(.5);round();advance(.5);
 ok(!S.eu&&mineQty(c)===4&&mineQty(f)===12&&!have(c)&&!have(f)&&capacity().load===load,'无终端、外出、同矿汇总、分仓');
 S.me.mineStock[c]=4095;S.eu=32768;advance(1);ok(mineQty(c)===4096&&mineQty(f)===24&&S.eu===6144,'只扣实际产出');
 advance(1);ok(mineQty(f)===27&&mineQty(c)===4096&&!S.eu,'只停满仓');S.place='基地';
 ok(modifyRack(kc,d,true)&&!withdrawMine(c)&&mineQty(c)===1792+load&&have(c)===2304-load,'不能拆有余量的抽屉，按空位收取');
 S.eu=32768;advance(1);ok(mineQty(c)===1796+load&&mineQty(f)===39,'背包满仍可续采');take(c,have(c));
 for(let i=0;i<5;i++)ok(!changeDrawer(kf,0,u),'装升级');
 ok(mineCap(f)===2621440&&mineCap(c)===4096&&changeDrawer(kf,0,u)&&have(u)===1,'每屉独立五槽');
 S.me.mineStock[f]=2621440;round();ok(changeDrawer(kf,0,u,true)&&modifyRack(kf,d,true)&&mineQty(f)===2621440,'防止缩容丢矿');
 S.me.mineStock[f]=120;attach(kf);ok(mineCap(f)===2625536&&!changeDrawer(kf,0,u,true)&&have(u)===2,'追加抽屉与拆回');
 putAt(f,-2);putAt(f,-1,1);round();ok(idleDrills()===3&&mineQty(f)===120&&mineCap(f)===2101248,'停机保留库存和升级');
 reject(t=>t.me.drills[0].q=5);reject(t=>t.me.drills[0].site='错误矿点');reject(t=>t.me.mineStock[c]=4097);reject(t=>t.me.drills.push(t.me.drills[0]));reject(t=>t.racks[kf][0].mods.push(u,u));
 fresh();putAt(c,1);putAt(f,1);attach(kc);attach(kf);
 for(let i=0;i<8;i++){S.eu=2048;advance(1);round()}ok(mineQty(c)===4&&mineQty(f)===4,'缺电轮转跨存档');
 fresh({熔炉:1,小型燃煤锅炉:1,无限水:1});attach(kc);attach(kf);S.me.mineStock={[f]:5,[c]:42};S.gen.无限水=2;
 const iron=book.铁锭.find(r=>r.fire);ok(can(iron,5)&&mineQty(f)===5&&mineQty(c)===42,'预览不得扣料');
 ok(act(iron.id,5)&&!mineQty(f)&&mineQty(c)===41&&loadFuel()&&mineQty(c)===9&&S.gen.无限水===1,'手动工单与装炉直取');round();
 fresh({小型燃煤锅炉:1,高压蒸汽锅炉:1,'HV 蒸汽涡轮':1,无限水:1,'ME 终端':1,'ME 输出总线':1});
 putAt(c,1);putAt(f,1);attach(kc);attach(kf);S.me.fuel=true;S.gen.无限水=2;S.me.mineStock[c]=2;S.place='森林';advance(120);
 ok(S.total>300000&&mineQty(c)>0&&mineQty(f)>0&&!have(c)&&!have(f),'外出矿仓供煤、自动补水、发电、双矿闭环');round();
 fresh({'ME 终端':1,'ME 样板终端':1,'ME 合成终端':1,'ME 接口':1,'ME 合成 CPU':1,工作台:1,空白样板:4,熔炉:1,自动调度台:1,木箱:1,能量接收器:1});
 putAt('跟单',1);putAt(c,1);attach(kc);attach(kf);S.me.mineStock[c]=1;S.eu=65536;mePattern(iron.id);meRequest('铁锭',7);S.place='森林';advance(1);
 ok(mineQty(f)===0&&S.jobs[0]?.left===4&&mineQty(c)===4,'跟单仅用自身台数，固定矿点照常生产');advance(7*iron.time+2);round();ok(stored('铁锭')===7&&!mineQty(f)&&mineQty(c)>4,'跟单矿入抽屉直供 ME，够用即停');
 fresh();S.me.ore=c;delete S.me.drills;delete S.me.mineStock;delete S.me.mineTurn;round();put('矿石钻机',1);round();ok(drillCount(c)===4&&idleDrills()===1,'旧档全部继承、新建空闲');
 fresh({矿石钻机:100,储物抽屉:100});for(const lock of Object.values(locks))put(lock,1);S.made.钢锭=1;
 const ores=[...new Set(Object.values(sites).flat().filter(s=>s.type==='镐').flatMap(s=>Object.keys(s.loot)))];
 for(const n of ores){S.made[n]=1;putAt(n,1);attach(mineKey(n))}S.eu=gridBuffer();advance(1);round();ok(ores.every(n=>mineQty(n)===4),'全矿种注册、并发与重载');
 fresh({星辉热井:1});putAt(c,1);putAt(f,1);attach(kc);attach(kf);S.stamp=Date.now()-7200000;localStorage.setItem(SAVE,JSON.stringify(S));restore();ok(mineQty(c)===4096&&mineQty(f)===4096&&!have(c)&&!have(f),'真实两小时离线结算');
 return {checks,ores:ores.length}
}
