()=>{
 let checks=0;
 function ok(v,msg){if(!v)throw Error(msg+' '+JSON.stringify(S.jobs).slice(0,800));checks++}
 const fresh=(n=2,extra={})=>{S=empty();Object.assign(S.inv,{熔炉:n,铁矿:160,铜矿:160,锡矿:160,煤炭:60,...extra})};
 const id=n=>book[n+'锭'].find(r=>r.fire).id,start=(n,k=100)=>ok(act(id(n),k),'投料 '+n);
 const share=n=>S.jobs.filter(j=>j.id===id(n)).reduce((v,j)=>v+j.active,0);
 const round=()=>S=readSave(JSON.stringify(S));
 function split(...expected){
  const ids=S.jobs.flatMap(j=>j.assigned);
  ok(new Set(ids).size===ids.length&&ids.every(i=>i>=1&&i<=have('熔炉')),'工位重叠');
  ok(expected.every((q,i)=>share('铁铜锡'[i])===q),'分配 '+expected)
 }
 fresh();start('铁');advance(6);split(2);start('铜');split(1,1);jobs();
 ok($('queue').innerText.includes('保留 1 批进度 · 首批 60%')&&document.body.scrollWidth<=390,'窄屏保留提示');
 ok(S.jobs.every(j=>$('job'+j.uid).innerText.includes('1 / 2 台')),'工单分配可见');
 for(const j of S.jobs)delete j.turn;
 round();advance(4);ok(have('铁锭')===1&&!have('铜锭')&&S.jobs[1].slots[0]===4,'铜线立即开工');
 round();advance(4);ok(have('铁锭')===2&&S.jobs[1].slots[0]===8,'让位批次续做');
 advance(2);ok(have('铜锭')===1,'第一炉铜准时出料');advance(978);
 ok(have('铁锭')===100&&have('铜锭')===98&&S.jobs[0].slots.join()==='8,0','末两批铜矿并行');advance(10);
 ok(!S.jobs.length&&have('铁锭')===100&&have('铜锭')===100&&have('煤炭')===35&&!S.heat,'双百批总工时与耗材');
 fresh();start('铁');advance(6);start('铜',1);advance(10);split(2,0);
 ok(have('铁锭')===2&&have('铜锭')===1&&S.jobs[0].slots.join()==='2,0','短线完成立即回填');
 fresh();start('铁');advance(6);start('铜');advance(1);ok(cancel(S.jobs[1].uid)&&have('铜矿')===160,'撤单退料');split(2,0);
 advance(3);ok(have('铁锭')===1&&S.jobs[0].slots[0]===9,'暂停期间未偷跑');advance(1);ok(have('铁锭')===2,'撤单后续做');
 fresh(4);start('铁',30);start('铁',30);start('铜');split(2,2);start('锡',1);split(2,1,1);advance(10);split(2,2,0);
 fresh(3);start('铁');start('铜');split(2,1);advance(10);split(1,2);advance(10);ok(have('铁锭')===3&&have('铜锭')===3,'奇数台轮换');
 fresh(2);start('铁');start('铜');start('锡');split(1,1,0);advance(10);round();split(1,0,1);advance(10);split(0,1,1);
 advance(10);ok(['铁','铜','锡'].every(n=>have(n+'锭')===2),'三线都出料');
 fresh(1,{工作台:1,熔炉组件:1});start('铁');start('铜');advance(10);split(0,1);round();split(0,1);
 ok(act(best('熔炉').id,1),'增建熔炉');split(1,1);
 // 高等级配方只用改装过的炉号，普通配方避让，不能凭机器总数超配。
 fresh(0,{电力高炉:3,坎塔尔线圈组:1,高压炉改装:1,超高压炉改装:1});
 const low={id:book.铝锭.find(r=>r.req[0]==='电力高炉').id,left:10},high={id:book.热钨锭[0].id,left:10};
 for(const list of [[low,high],[high,low]]){const p=stationPlan(list);ok(p.get(low).join()==='3,2'&&p.get(high).join()==='1','高炉等级')}
 function network(){
  fresh(2,{能量接收器:1,'ME 终端':1,'ME 控制器':1,'ME 样板终端':1,'ME 合成终端':1,'ME 合成 CPU':1,'ME 接口':2,'ME 驱动器':1,'1k 物品存储单元':1,合成协处理器:2,'P2P 隧道':1,空白样板:4});
  S.eu=50000;mePattern(id('铁'));mePattern(id('铜'));mePortGroupBind('I1','熔炉|2')
 }
 network();start('铁',8);advance(3);meRequest('铜锭',8);advance(1);split(1,1);
 ok(S.jobs.length===2&&S.jobs[1].station===S.jobs[1].assigned[0]&&S.jobs[0].slots[1]===4,'ME 插单保留手动进度');
 round();advance(100);ok(!S.jobs.length&&!meUsed()&&have('铁锭')===8&&have('铜锭')===8,'混合派单完成');
 network();meRequest('铁锭',8);advance(5);split(2);start('铜',8);split(1,1);round();advance(100);
 ok(!S.jobs.length&&!meUsed()&&have('铁锭')===8&&have('铜锭')===8,'手动插入双机 ME');
 network();meRequest('铁锭',8);advance(5);meRequest('铜锭',8);advance(1);split(1,1);
 ok(S.jobs.every(j=>!j.active||j.station===j.assigned[0]),'自动单不越过绑定');round();advance(120);
 ok(!S.jobs.length&&!meUsed()&&have('铁锭')===8&&have('铜锭')===8,'ME 插单重载');
 // 离线大步结算与逐帧一致；中途插单时累计进度等于工位实际工作秒数。
 for(let n=1;n<=8;n++){
  fresh(n);start('铁',45);advance(2.75);start('铜',37);advance(1.5);start('锡',38);
  const text=JSON.stringify(S),snapshot=()=>JSON.stringify([S.jobs.map(j=>[j.active,j.left,j.slots]),S.made]);
  advance(63);const target=snapshot();S=readSave(text);for(let i=0;i<252;i++)advance(.25);
  ok(snapshot()===target,'离线一致 '+n);
  const work=S.jobs.reduce((a,j)=>a+(j.start-j.left)*10+j.slots.reduce((b,p)=>b+p,0),0);
  ok(work===67.25*n,'工时守恒 '+n);advance(1200);
  ok(!S.jobs.length&&have('铁锭')===45&&have('铜锭')===37&&have('锡锭')===38,'总量 '+n)
 }
 return {checks}
}
