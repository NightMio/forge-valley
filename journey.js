()=>{S=empty();goal=-1;let count=0,trips=0,report=[],seed=99;const rng=Math.random;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
 function end(){S.action.end=0;settle()}
 function go(z){if(S.place!==z){if(!travel(z))throw Error('无法前往 '+z+' '+gate(z));trips++;end();if(dragonLock()){tab=1;render();for(let i=0;i<300;i++)strike();if(dragonLock())throw Error('龙战未解锁')}}}
 function collect(n,k){let a=routes(n).find(x=>!fieldInfo(x).error);if(!a)throw Error('无法采集 '+n+' '+routes(n).map(x=>fieldInfo(x).error));go(a.area);let want=have(n)+k;for(let j=0;j<500&&have(n)<want;j++){if(a.mode){if(!hunt(a.name,a.mode))throw Error('遭遇失败 '+n);count++;continue}if(!gather(sites[a.area].indexOf(a)))break;count++;end()}go('基地')}
 function make(n,k=1){let r=best(n);if(!act(r.id,k))throw Error('制作失败 '+n)}
 try{for(let i=0;i<36000;i++){
 if(here()&&capacity().free>500&&capacity().load>1650)for(const n of Object.keys(S.inv))if(!installed(n)&&!tools[n]&&!liquids.includes(n)&&n!=='空桶'&&n!=='煤炭')carry(n,bag(n),true);
 let m=milestone();if(m<0){if(!window.testBranches)break;let side=sides.findIndex(g=>!done(g));if(side<0)break;m=goal=goals.length+side}let o=current();if(!report[m])report[m]=[o.r.out,count];
 let s=o.k?nextStep(plan(o.r,o.k)):null;
 if(lack()){
 if(!have('水桶')){if(!have('空桶')){s=nextStep(plan(best('空桶'),1))}else{collect('水桶',1);continue}}
 else if(have('煤炭')>=1){loadFuel();continue}
 else if(equip(sites.矿洞[0])){collect('煤炭',32);continue}else s=nextStep(plan(best('燧石镐'),1))}
 if(s){let n=s.r.out;if(map[n])collect(n,Math.max(s.k,n==='原木'?14:n==='燧石'?8:n==='煤炭'?32:1));else if(!act(s.r.id,s.k))throw Error('无法制作 '+n)}
 else if(!S.jobs.length)throw Error('中断 '+JSON.stringify(plan(o.r,o.k).steps.map(s=>[s.r.out,s.k])));
 advance(600);if(!fits())throw Error('超容');if(S.jobs.some(j=>j.block))throw Error('空间不足');
 }return {report,count,trips,total:S.total,steel:hist('钢板','卷板'),done:milestone()}}
 catch(e){return [e.message,report,S.log.slice(0,8),S.inv]}
 finally{Math.random=rng}}
