()=>{
 const ok=(cond,msg)=>{if(!cond)throw Error(msg)};
 const addAll=inv=>Object.entries(inv).forEach(([n,q])=>put(n,q));
 const make=n=>ok(act(best(n).id,1),'建造失败：'+n);
 const buckets=()=>have('空桶')+liquids.reduce((s,n)=>s+have(n),0);
 S=empty();advance(8000,1200);ok(S.day===0&&!Object.keys(S.gen).length,'未建设施不得积存');
 addAll({工作台:1,水桶:2,圆石:12});make('无限水');
 ok(!have('圆石')&&have('空桶')===2&&buckets()===2,'建造并退还原容器');
 advance(594,.99);ok(!genMax('无限水'),'倍率不能提前产水');advance(6,.01);
 ok(S.gen.无限水===1&&have('空桶')===2&&!have('水桶'),'产物不是水桶');
 accrue(1000.5);ok(S.gen.无限水===64&&!S.genT.无限水,'储水封顶');
 ok(collectGen('无限水',1)===1&&have('水桶')===1&&buckets()===2,'主动装水');
 accrue(.99);ok(S.gen.无限水===63,'满仓后无隐藏积存');accrue(.01);
 ok(collectGen('无限水')===1&&!collectGen('无限水')&&buckets()===2,'无空桶不可装水');
 addAll({小型燃煤锅炉:1,煤炭:32});ok(loadFuel()&&S.gen.无限水===62&&have('水桶')===2&&buckets()===2,'锅炉优先直取，不退桶');
 addAll({圆石:12,水桶:2});ok(act('无限水_0',1)&&have('无限水')===2&&genCap('无限水')===128,'增建水源并合计仓容');
 S=empty();addAll({无限水:1,原木:2303,空桶:1});accrue(2);ok(!collectGen('无限水')&&buckets()===1,'满包不损失空桶');
 put('原木',-63);ok(collectGen('无限水')===1&&capacity().load===2304,'装水恰好放下');
 S=empty();addAll({工作台:1,木箱:2,铁锭:5,圆石:13,水桶:1,岩浆桶:1});make('漏斗');
 carry('圆石',1,true);ok(!can(best('刷石机'),1),'不可消耗仍有库存的最后一箱');carry('圆石',1,false);make('刷石机');
 ok(!have('木箱')&&!have('圆石')&&!have('漏斗')&&have('空桶')===2&&buckets()===2,'刷石机材料与容器');
 accrue(2.99);ok(!genMax('刷石机'),'未到周期');accrue(.01);ok(genMax('刷石机')===1,'三秒一石');
 S.place='森林';accrue(6000);ok(!collectGen('刷石机')&&S.gen.刷石机===1728,'外出生产与储量上限');
 S.place='基地';ok(collectGen('刷石机')===1728&&fits(),'回基地收取');accrue(2);S=readSave(JSON.stringify(S));accrue(1);ok(genMax('刷石机')===1,'保存不足一周期的进度');
 for(let k of ['甘蔗田','橡胶林','仙人掌园']){addAll(best(k).cost);make(k);accrue(gens[k].period);ok(collectGen(k)===1,'收成：'+k)}
 let old=empty();old.version=2;delete old.gen;delete old.genT;delete old.day;old.inv={铁锭:12};S=readSave(JSON.stringify(old));
 ok(S.version===4&&have('铁锭')===12&&S.day===0,'v2 存档迁移');
 ok(new Set(Object.values(zones).flat()).size===Object.keys(land).length&&gate('深层矿洞'),'地图完整与深层门槛');
 S.made.钢锭=1;put('铁镐',1);ok(!gate('深层矿洞')&&fieldInfo(sites.深层矿洞[2]).error,'钻石采掘等级');
 put('青铜镐',1);ok(!fieldInfo(sites.深层矿洞[2]).error,'四级镐采钻石');
 for(const k of Object.keys(gens))plan(best(k),1);
 const times=[];for(let i=0;i<5;i++){scene();times.push($('valleyTime').textContent);advance(180000,300)}
 ok(times.join()==='06:00,12:00,18:00,00:00,06:00','昼夜周期');
 S=empty();addAll({工作台:1,圆石:12,水桶:2});resetView();return '设施、容器守恒、地图、存档、昼夜通过'
}
