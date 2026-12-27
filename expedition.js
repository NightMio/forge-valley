let pin='',region='',storageMode='随身';
function bar(used,max){return `<div class="bar smallgap"><i style="width:${Math.min(100,100*used/(max||1))}%;background:${used>=max?'#ba5a32':'#268578'}"></i></div>`}
function packInfo(){let c=capacity();return `<div class="pack"><div class="between"><b>${S.place} · 随身</b><em>${fmt(c.load)} / ${fmt(bagMax())}</em></div>${bar(c.load,bagMax())}${packs.map((n,i)=>have(n)?`<div class="between smallgap"><small>${n}</small><em>${c.used[i]} / 960</em></div>`:'').join('')}<div class="between smallgap"><small>基地仓储 · ${boxNames.reduce((s,n)=>s+have(n),0)} 箱</small><em>${fmt(c.store)} / ${fmt(chestMax())}</em></div></div>`}
function stockView(){set('stockTabs',button('manage','整理 ›','accent'));let ns=items.filter(n=>[bag(n)&&!installed(n),stored(n),installed(n)&&have(n)][stockTab]);let old=$('stock').querySelector('.inventory')?.scrollTop||0;set('stock',packInfo()+`<div class="row options pack">${['随身','箱内','设施'].map((t,i)=>button('stock',t,i===stockTab?'on':'',i)).join('')}</div>`+(ns.length||stockTab!==2&&tankRows(stockTab===1,false)?`<div class="inventory">${stockTab===2?'':tankRows(stockTab===1,false)}${ns.map(n=>button('item',`${icon(n,23)}<span>${n}<span class="num">${stockTab===0?bag(n):stockTab===1?stored(n):have(n)}</span>${tools[n]?`<small>总耐久 ${fmt(durability(n,stockTab===1?'箱内':'随身'))}</small>`:''}</span>`,'stock',n)).join('')}</div>`:`<div class="empty">${['出发前，记得带工具和容器。','在基地造木箱后可存放物品。','已放置的机器不占背包。'][stockTab]}</div>`));let l=$('stock').querySelector('.inventory');if(l)l.scrollTop=old}
function manage(){let pos=$('modal').scrollTop,inside=storageMode==='箱内',ns=items.filter(n=>!installed(n)&&(inside?stored(n):bag(n)));dialog('行装与仓储',packInfo()+`<div class="options row wrap gap">${['随身','箱内'].map(n=>button('storage',n,n===storageMode?'on':'',n)).join('')}${button('stash','存入材料','', '',!here()||!chestMax())}${button('item','造木箱','','木箱')}${button('gear','制作行装')}</div><p class="note smallgap">${here()?'制作优先用随身物品，再取基地箱。存入材料会留下工具和容器。':'外出不能取放箱内物品。'} 空容器占 1，装液后每件占 64，倒空保留容器。${S.action?'行动期间无法整理。':''}</p>`+tankRows(inside,true)+ns.map(n=>`<div class="between wrap miniline"><div class="row">${icon(n,28)}<div><b>${n} ×${inside?stored(n):bag(n)}</b><br><small>${tools[n]?'总耐久 '+fmt(durability(n,storageMode))+' · 每件 +'+tools[n].max:'占用 '+unit(n)*(inside?stored(n):bag(n))}</small></div></div><div class="row wrap options">${[1,64,Infinity].map(q=>button('move',(inside?'取':'存')+(q===Infinity?'全部':q),'',n+'@'+q,!here()||!chestMax())).join('')}${!inside?button('drop',liquids.includes(n)?'倒空 1':'丢 1','rust',n+'@1',!!S.action)+button('drop','丢全部','rust',n+'@all',!!S.action):''}</div></div>`).join('')+(!ns.length&&!tankRows(inside,true)?'<div class="empty">没有物品</div>':''),'bag');$('modal').scrollTop=pos}
function fieldCard(a,i){if(a.mode)return '';let f=fieldInfo(a),label=f.tool|| (a.type==='桶'?f.target?.n+(f.target?.t?' '+f.target.t.q+'/'+tanks[f.target.n]:''):'徒手'),gear=f.tool?` · 总耐久 ${fmt(durability(f.tool,'随身'))}`:'',bare=f.tool&&a.type==='斧';return `<div class="site ${pin&&a.loot[pin]?'match':''}"><div class="between"><h3>${a.name}</h3><small>${f.error||label+gear}</small></div><div class="row wrap smallgap">${Object.keys(a.loot).map(n=>`<span class="flex ${pin===n?'accent':''}">${icon(n,22)}${n} ${a.mode?'×'+a.loot[n]:+(100*prob(a,n)).toFixed(1)+'%'}</span>`).join('')}</div><div class="between smallgap"><small>${a.type==='钓竿'?'需钓鱼竿':a.level?'最低 '+a.level+' 级'+a.type:a.type==='斧'?'手或斧':a.type==='桶'?'每轮 1 桶':'徒手'}</small><div class="row">${a.type==='钓竿'&&!f.tool?button('item','制作钓竿','mini line','钓鱼竿'):''}${bare?button('bare','徒手 · '+tm(a.sec),'mini line',i,!!S.action||!!f.error):''}${button('gather',f.error?'不可采集':(a.type==='桶'?S.mode===1?'装 1 桶':'连续装液':S.mode===1?'采集一次':'开始采集')+' · '+tm(f.sec),'primary',i,!!S.action||!!f.error)}</div></div>${wideButtons(a,i)}</div>`}
const zones={'营地与原野':['基地','平原','森林'],'水域与湿地':['河流','海洋','沼泽'],'荒漠与矿区':['沙漠','峡谷','矿洞','深层矿洞'],'工业勘探':['赤土高地','盐湖','油田','雪山','晶洞'],'异界与航天':['下界','暮色森林','末地','月球']};
function atlas(){
 const card=z=>{let [,desc,color]=land[z],lock=gate(z),local=z===S.place,hit=pin&&routes(pin).some(a=>a.area===z);
 return button('region',`<div class="between"><b>${z}</b><small>${local?'所在':lock?'锁定':travelTime(z)+' 秒'+(S.anchors.includes(z)?' ⚓':'')}</small></div><small>${hit?'可找到 '+pin:desc}</small>`,(region===z?'picked ':'')+(lock?'locked ':hit?'match ':'')+(local?'local':''),z).replace('class=',`style="--zone:${color}" class=`)};
 return `<div class="between gap"><h3>选择目的地</h3><small>旅行按现实秒数计算</small></div>`+Object.entries(zones).map(([name,areas])=>`<div class="smallgap"><small class="accent"><b>${name}</b></small><div class="mapgrid">${areas.map(card).join('')}</div>${areas.includes(region)?destination(region):''}</div>`).join('')
}
function travelChoices(z){
 const normal=button('travel',travelPlan(z).name+' · '+travelTime(z)+' 秒','gold',z,!!S.action);
 const q=bag('末影珍珠');return `<div class="row wrap">${normal}${button('pearl','珍珠瞬移 · −1（随身 '+fmt(q)+'）','line mini',z,!!S.action||!q)}</div>`
}
function destination(z){let lock=gate(z),req=locks[z]||({下界:'下界传送门',矿洞:'熔炉',峡谷:'燧石镐',海洋:'工作台',深层矿洞:'钢锭'})[z];return `<div class="site"><div class="between wrap"><b>${z} · ${land[z][3]} · ${land[z][1]}</b>${z===S.place?tag('当前位置'):lock?(req?button('item','查看解锁配方','line mini',req):tag('尚未开放','test')):travelChoices(z)}</div>${lock?`<p class="rust smallgap">${lock}</p>`:''}${(sites[z]||[]).map(a=>`<div class="smallgap"><small>${a.name} · ${a.mode? (a.mode==='milk'?'挤奶需容器':'击败掉落'):a.level?a.level+' 级'+a.type:a.type==='桶'?'桶或储罐':'可徒手'}　</small>${Object.keys(a.loot).map(n=>`<span class="${n===pin?'accent':''}">${n} ${a.mode?'×'+a.loot[n]:+(prob(a,n)*100).toFixed(1)+'%'}</span>`).join('、')}</div>`).join('')}</div>`}
function progressText(){
 const t=S.action;return sites[S.place][t.i].name+' · '+(t.limit?`${t.done}/${t.limit} 次`:`持久 · ${t.done} 次`)
}
function locationView(){
 const t=S.action,home=$('location').querySelector('[data-a=home]'),stop=$('location').querySelector('[data-a=stop]');
 set('place',S.place);home.hidden=S.place==='基地'||!!t?.dest;stop.hidden=!t||!!t.dest;
 const pearl=$('location').querySelector('[data-a=pearl]');pearl.hidden=home.hidden||!bag('末影珍珠');
 const text=(t?'停采瞬回':'瞬回基地')+' · 珍珠 −1';if(pearl.textContent!==text)pearl.textContent=text;
 const label=(t?'停采并回到基地':'回到基地')+' · '+travelTime('基地')+' 秒';
 if(home.textContent!==label)home.textContent=label;
 const detail=!t?'':t.dest?'→ '+t.dest+' · '+Math.max(0,Math.ceil((t.end-Date.now())/1000))+' 秒':progressText();
 if($('activity').textContent!==detail)$('activity').textContent=detail
}
function world(){
 const c=capacity(),at=S.place,t=S.action,active=t&&!t.dest;
 const controls=`<div class="between wrap mining"><h3>连续采集</h3><div class="row options" role="group" aria-label="采集次数">${miningModes.map(q=>button('mode',q?'×'+q:'持久',S.mode===q?'on':'',q,!!t)).join('')}</div></div>`;
 return `<div class="between wrap"><h2>${at}　<small>背包 ${c.load} / ${bagMax()}</small></h2><div class="row wrap">${button('gear','制作行装','line mini')}${button('manage','整理背包','line mini')}${at!=='基地'&&!t?.dest?button('home','回到基地 '+travelTime('基地')+' 秒','line mini'):''}</div></div>
 ${pin?`<div class="between smallgap">${tag('寻找 '+pin+' · 随身 '+(bag(pin)+S.tanks.reduce((s,t)=>s+(!t.box&&t.f===pin?t.q:0),0))+' / 箱内 '+(stored(pin)+S.tanks.reduce((s,t)=>s+(t.box&&t.f===pin?t.q:0),0)),'test')}${button('unpin','取消追踪','mini')}</div>`:''}
 <div class="fieldstatus"><div class="between"><b>${t?t.dest?'前往'+t.dest:progressText():S.last||'基地不产出资源，请先外出。'}</b><em id="timer"></em>${active?button('stop','停止采集'):''}</div>
 ${active?`<small>${t.tool?t.tool+' · 随身总耐久 '+fmt(durability(t.tool,'随身')):t.q>1?'本轮装 '+t.q+' 桶':'每次独立结算'}${t.done?'　最近：'+S.last:''}</small>`:''}
 <div class="bar"><i id="timerbar" style="width:0"></i></div></div>
  ${fieldKit()}${at==='基地'?atlas():controls+`<div class="between"><h3>当地采集点</h3>${button('map','切换地区 ↓','mini accent')}</div>`+(sites[at]||[]).map(fieldCard).join('')+faunaView()+`<div id="atlas">${atlas()}</div>`}
 <p class="note gap">每轮随机获得一件，液体每轮只装 1 桶，优先续装同种液体，其次用大罐，最后用空桶。持久模式会一直采到没有空间、合适的工具或容器，也可随时停止。</p>`
}
function findItem(n){pin=n;let opts=routes(n);region=opts.find(a=>a.area===S.place&&!fieldInfo(a).error)?.area||opts.find(a=>!fieldInfo(a).error)?.area||opts.find(a=>!gate(a.area))?.area||opts[0]?.area||'';tab=1;center();$('center').querySelector('.mapgrid + .site')?.scrollIntoView({block:'nearest'})}
function rawDetail(n){return `<div class="between">${button('back','‹ 返回','line mini')}${tag('野外 · 随机掉落','test')}</div><div class="row gap">${icon(n,48)}<h2>${n} · 已有 ${available(n)}</h2></div><p class="desc">${wikiSummary(n)} <button class="wbookbtn" data-book="${n}">查百科 ›</button><br>只能抵达地点后动手。普通采集显示单次概率，野外遭遇显示实际掉落数量。</p>`+routes(n).map(a=>`<div class="site"><div class="between"><b>${a.area} · ${a.name}${a.mode?(a.mode==='hunt'?' · 击败':' · 挤奶'):''}</b><em>${a.mode?'×'+a.loot[n]:+(100*prob(a,n)).toFixed(1)+'%'}</em></div><div class="between smallgap"><small>${gate(a.area)||(a.mode?'野外遭遇':fieldInfo(a).error||'可采集')} ${a.mode?'':tm(fieldInfo(a).sec)}</small>${button('locate','查看地点','line mini',a.area+'@'+n)}</div></div>`).join('')+`<div class="row wrap gap">${book[n][0].req.map(x=>mat(x,1,true)).join('')}${button('gear','工具与背包 ›','line mini')}</div>`}
function timer(){if(!$('timer')||!S.action)return;let left=Math.max(0,S.action.end-Date.now());$('timer').textContent=(left/1000).toFixed(1)+' 秒';$('timerbar').style.width=(100-100*left/1000/S.action.sec)+'%'}
function fieldEvent(a,v){
 if(utilityEvent(a,v)||storageEvent(a,v))return true;
 if((a==='travel'||a==='pearl')&&v==='末地'&&S.dragon<300&&!confirm('首次进入末地后不能离开、采集或操作工厂，须手动攻击翼龙 300 次。进度会自动保存。确认进入？'))return true;
 if(a==='pearl'){
  if(!pearlTravel(v)){flash('请检查目的地、当前行程和随身末影珍珠');return true}
  region='';trail=[];tab=here()?0:1;if(here())pin='';if(dragonLock())wiki.close();
  persist();render();flash(S.last);$('tabs').scrollIntoView({block:'nearest'});return true
 }
 if(wildEvent(a,v))return true;
 if(a==='mode'){if(!S.action&&miningModes.includes(+v)){S.mode=+v;persist();center()}return true}
 if(a==='home'||a==='stop'){
  if(S.action?.dest)return true;
  const msg=stopGather('手动停止');if(msg)flash(msg);
  if(a==='home'&&travel('基地')){region='';pin='';tab=0;trail=[]}
  persist();render();return true
 }
 if(a==='manage'){storageMode='随身';manage();return true}if(a==='storage'){storageMode=v;manage();return true}
 if(a==='gen'||a==='genOne'){let n=collectGen(v,a==='genOne'?1:Infinity);flash(n?(v==='无限水'?'装水 ×':'收取 · '+gens[v].out+' ×')+n:'请检查余量、容器和空间');persist();render();return true}
 if(['move','drop','stash'].includes(a)){let [n,m]=v.split('@');if(a==='stash'){for(let x of items)if(!tools[x]&&x!=='空桶'&&!tanks[x]&&!utilityNotes[x])carry(x,Infinity,true)}else if(a==='move'){if(!carry(n,+m,storageMode==='随身'))flash('空间不足，或需先回基地')}else if(m!=='all'||confirm('确定丢弃随身的全部'+n+'？'))discard(n,m==='all'?Infinity:1,liquids.includes(n)&&m!=='all');persist();render();manage();return true}
 if(a==='gear'){tab=2;cat=groups.indexOf('行装');query='';center();return true}
 if(a==='find'){findItem(v);return true}if(a==='locate'){[region,pin]=v.split('@');tab=1;center();if(S.place!=='基地'&&S.place!==region)$('atlas')?.scrollIntoView({block:'center'});return true}
 if(a==='region'){region=v;center();if(v!==S.place)$('center').querySelector('.mapgrid + .site')?.scrollIntoView({block:'nearest'});return true}if(a==='unpin'){pin='';center();return true}if(a==='map'){$('atlas').scrollIntoView({block:'center'});return true}
 if(['travel','bare','gather'].includes(a)){if(a==='travel'?travel(v):gather(+v,a==='bare')){region='';tab=1;persist();render();timer();if(a==='travel')$('tabs').scrollIntoView({block:'nearest'})}else flash('请检查地点、工具和背包余量');return true}return false}
function jobs(){assign();let q=$('queue'),low=lack(),stuck=S.jobs.some(j=>j.block);set('jobsN',S.jobs.length?String(S.jobs.length):'');set('pause',stuck?'<div class="notice note">出料空间不足。请回基地腾出空间或制作木箱。</div>':low?`<div class="notice note">缺少蒸汽，工单暂停。${button('power','锅炉房 ›','mini')}</div>`:'');
 if(!S.jobs.length){set('queue',`<div class="empty">${icon('熔炉',36)}<span>暂无工单<br><small>每台设备同时处理一批。</small></span></div>`);return}
 let ids=new Set(S.jobs.map(j=>'job'+j.uid));for(let el of [...q.children])if(!ids.has(el.id))el.remove();
 for(let j of S.jobs){let r=by[j.id],el=$('job'+j.uid);if(!el){el=document.createElement('div');el.id='job'+j.uid;el.className='job';el.dataset.wiki=r.out;el.innerHTML=`<div class="between"><b></b>${button('cancel','撤单','muted',j.uid)}</div><div class="bar"><i></i></div><div class="between"><small>${r.req[0]}</small><small class="progress"></small></div>`;q.append(el)}let percent=Math.floor(100*(j.start-j.left+j.slots.reduce((a,p)=>a+p/r.time,0))/j.start);el.querySelector('b').textContent=r.out+' ×'+j.left*r.qty;el.querySelector('button').disabled=!here();el.querySelector('i').style.width=percent+'%';el.querySelector('.progress').textContent=(!j.active?'排队':j.block?'待入库':r.rate&&low?'缺汽':j.active+' / '+have(r.req[0])+' 台')+' · '+percent+'%'}
}
function readSave(text,local=false){let t=JSON.parse(text),prev=S,num=x=>Number.isFinite(x)&&x>=0&&x<1e12,whole=x=>num(x)&&Number.isInteger(x),ok=v=>{if(!v)throw Error('存档不兼容')};ok(t&&t.inv&&t.made);
 if(t.structureRev==null){
  for(const n of ['坎塔尔线圈组','HV 能源仓'])ok(t.inv[n]===undefined||whole(t.inv[n]));
  migrateFurnaces(t)
 }
 ok(Object.entries(t.inv).every(([n,v])=>items.includes(n)&&whole(v))&&Object.entries(t.made).every(([n,v])=>Object.values(by).some(r=>n===r.out||n===r.label+r.out)&&whole(v))&&[1,10,60,600].includes(t.speed)&&[t.seq,t.reserve,t.heat,t.steam,t.total,t.eu].every(num)&&Array.isArray(t.jobs)&&Number.isFinite(t.stamp));
 ok(t.structureRev===1&&(t.inv.高压炉改装||0)<=(t.inv.坎塔尔线圈组||0)&&(t.inv.坎塔尔线圈组||0)<=(t.inv.电力高炉||0));
 for(let j of t.jobs){let r=by[j.id];ok(r?.time&&whole(j.uid)&&whole(j.left)&&j.left>0&&whole(j.start)&&j.start>=j.left&&j.start<=4096&&r.req.every(n=>t.inv[n]));j.slots??=j.p?[j.p]:[];ok(Array.isArray(j.slots)&&j.slots.length<=Math.min(j.left,t.inv[r.req[0]])&&j.slots.every(v=>num(v)&&v<=r.time))}
  try{S=t;const legacy=t.tanks==null;readStorage(t,whole,ok);t.log=local&&Array.isArray(t.log)?t.log.filter(x=>typeof x==='string'?!/[<>]/.test(x):typeof x?.t==='string'&&!/[<>]/.test(x.t)&&whole(x.n)&&x.n>0).slice(0,35):[];if(!t.version){Object.assign(t,{version:3,chest:{},wear:{},action:null,place:'基地',last:'',gen:{},genT:{},day:0});let extra=capacity().load-2304;if(extra>0){t.inv.木箱=Math.ceil(extra/1728);for(let n of items)if(!installed(n)&&!tools[n])carry(n,Math.ceil(Math.max(0,capacity().load-2304)/unit(n)),true);if(!fits()){t.inv.木箱++;for(let n of items)carry(n,Math.max(0,capacity().load-2304),true)}}record('已继承旧版工坊与库存')}
  // 旧档中的航天氧气罐原先按普通物品计重，必要时补足仓位并安置超出的罐。
  if(legacy&&have('氧气罐')&&t.version===4){
   const c=capacity(),move=Math.min(bag('氧气罐'),Math.max(0,Math.ceil((c.load-2304)/64)));
   const boxes=Math.max(0,Math.ceil((move*64-c.free)/1728));if(boxes)put('木箱',boxes);
   if(move)t.chest.氧气罐=stored('氧气罐')+move
  }
  const amounts=t.gen,timers=t.genT;t.gen={};t.genT={};t.day=Number.isFinite(t.day)?((t.day%1)+1)%1:0;
  for(const [k,g] of Object.entries(gens))if(have(k)){
   let v=amounts?.[k],r=timers?.[k];t.gen[k]=whole(v)?Math.min(genCap(k),v):0;
   t.genT[k]=t.gen[k]<genCap(k)&&num(r)&&r<g.period?r:0
  }
  if([2,3].includes(t.version))Object.assign(t,{version:4,dragon:0,fed:0,hunt:{},claimed:[]});
  t.admin=t.admin===true;if(!t.admin)t.speed=1;
  ok(whole(t.dragon)&&t.dragon<=300&&whole(t.fed)&&t.fed<=12&&Array.isArray(t.claimed)&&t.claimed.every(n=>sides.some(g=>g[0]===n))&&t.hunt&&Object.entries(t.hunt).every(([n,v])=>animalsAt(t.place).includes(n)&&whole(v)&&v>0&&v<fauna[n][0]));
  ok(!dragonLock()||!t.action);
  ok(t.version===4&&!gate(t.place)&&Object.entries(t.chest).every(([n,v])=>items.includes(n)&&whole(v)&&v<=have(n)&&(!v||!installed(n)))&&Object.entries(t.wear).every(([n,v])=>Object.hasOwn(tools,n)&&whole(v)&&v<tools[n].max)&&fits());t.last=typeof t.last==='string'&&!/[<>]/.test(t.last)?t.last:'';
 t.mode??=1;ok(miningModes.includes(t.mode));
 const a=t.action;if(a){
  ok(Number.isFinite(a.end)&&num(a.sec)&&a.sec>0&&a.sec<=90);
  if(a.dest)ok(!gate(a.dest));else{
   const s=sites[t.place]?.[a.i];ok(s&&!s.mode&&whole(a.i));const f=fieldInfo(s,!a.tool);
   if(s.type==='桶'&&whole(a.q)&&a.q>=1&&a.q<=16)a.q=1;
   a.limit??=1;a.done??=0;
   if(a.wide){ok(a.tool===wideTool(s)&&whole(a.limit)&&a.limit>0&&a.limit<=9&&whole(a.done)&&a.done<a.limit&&a.limit-a.done<=durability(a.tool,'随身')&&a.q===1&&a.sec===s.sec/tools[a.tool].speed);return t}
   ok(miningModes.includes(a.limit)&&whole(a.done)&&(!a.limit||a.done<a.limit));
   ok(!f.error&&a.tool===f.tool&&a.q===f.q&&a.sec===f.sec)
  }
 }return t}finally{S=prev}}
restore();$('mark').innerHTML=icon('熔炉',39);resetView();window.addEventListener('resize',scene);setInterval(tick,100);setInterval(persist,4000);window.addEventListener('pagehide',persist);document.addEventListener('visibilitychange',()=>{tick();persist()});
