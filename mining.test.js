()=>{
 const ok=(v,label)=>{if(!v)throw Error(label)},start=()=>{S=empty();S.place='河流'},end=()=>settle(S.action.end);
 S=empty();put('工作台',1);put('铁铲',1);wear('铁铲',130);put('铁锭',3);put('木棍',6);
 ok(act('铁铲_0',3)&&durability('铁铲')===870,'新制工具总耐久');
 put('木箱',1);carry('铁铲',2,true);
 ok(durability('铁铲','随身')===370&&durability('铁铲','箱内')===500,'随身与木箱分池');
 wear('铁铲',120);ok(bag('铁铲')===1&&durability('铁铲')===750,'跨单件损耗');
 start();put('铁铲',1);wear('铁铲',248);put('石铲',1);gather(1,false,10);
 end();end();ok(!have('铁铲')&&S.action.tool==='石铲'&&S.action.sec===1.6/1.45,'替换低级备用工具并重算速度');
 settle(S.action.end+30000);ok(!S.action&&durability('石铲')===88,'次数达标');
 start();put('铁铲',2);wear('铁铲',249);gather(1,false,100);settle(S.action.end+100000);
 ok(!S.action&&durability('铁铲')===151&&capacity().load===101,'跨多把工具连续一百次');
 start();put('燧石镐',1);wear('燧石镐',30);gather(2,false,0);settle(S.action.end+60000);
 ok(!S.action&&!have('燧石镐')&&capacity().load===2,'持久工具耗尽');
 start();put('原木',2302);gather(0,false,10);settle(S.action.end+60000);
 ok(!S.action&&capacity().load===2304&&S.last.includes('满'),'背包满');
 start();put('空桶',20);gather(3,false,10);end();ok(S.action.q===1&&have('水桶')===1,'一轮一桶');settle(S.action.end+30000);ok(!S.action&&have('水桶')===10&&have('空桶')===10,'十轮十桶');
 start();S.place='森林';put('铁斧',1);gather(0,true,10);settle(S.action.end+30000);
 ok(!S.action&&durability('铁斧')===250&&capacity().load===11,'徒手不切斧');
 start();gather(0);delete S.mode;delete S.action.limit;delete S.action.done;S=readSave(JSON.stringify(S),true);end();
 ok(!S.action&&S.mode===1&&capacity().load===1,'旧存档未完成的单次采集');
 for(let i=0;i<100;i++)record('圆石 +1');S=readSave(JSON.stringify(S),true);ok(logLines()[0].n===100,'连续日志不受 35 条上限截断');
 start();gather(0,false,0);settle(S.action.end+10000000);ok(!S.action&&capacity().load===2304,'持久离线结算不溢出');
 S=empty();scene();let frames=new Set([$('valley').toDataURL()]);
 for(const n of ['工作台','燧石镐','熔炉','铁锤','小型燃煤锅炉','蒸汽合金炉','蒸汽锻造锤','蒸汽提取机','砖高炉','钢锭','基础电子电路','LV 蒸汽涡轮','LV 线材轧机','轧线铜线','LV 卷板机','卷板钢板']){
  S.made[n]=1;if(fixtures.has(n))put(n,1);scene();const frame=$('valley').toDataURL();ok(!frames.has(frame),'地标没有出现：'+n);frames.add(frame)
 }
 return '耐久、连采、存档、日志与 '+frames.size+' 幅阶段画面通过'
}
