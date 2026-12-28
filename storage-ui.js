function tankRows(inside,edit){
 return S.tanks.map((t,i)=>{
  if(t.box!==inside)return '';
  const label=`${icon(t.n,25)}<span>${t.n}<small>${fluidName(t.f)} · ${fmt(t.q)} / ${fmt(tanks[t.n])} 桶</small></span>`;
  return edit?`<div class="between wrap miniline"><div class="row stock">${label}</div><div class="row options">${button('tankMove',inside?'取出':'存入','',i,!here()||!chestMax())}${inside?'':button('tankPour','倒空','rust',i,!!S.action)}</div></div>`:button('item',label,'stock',t.n)
 }).join('')
}
function tankHint(f){const x=fillTarget(f,true);return x?x.n+(tanks[x.n]?' · '+(x.t?.q||0)+' / '+tanks[x.n]:''):containerReady(f)?'请腾出空间':'需空桶或储罐'}
function storageButton(k){return button('rack','扩容'+(rack(k).length?' · '+rack(k).length:''),'line mini',k)}
function storedOutput(k){
 const stock={...S.bins[k]};for(const a of rack(k))if(a.q)stock[a.f]=(stock[a.f]||0)+a.q;
 return Object.entries(stock).map(([n,q])=>button('withdraw','取 '+n+' ×'+fmt(q),'mini primary',k+'@'+n,!here())+(processFluids.has(n)&&have('管道疏通器')?button('purge','排掉 1 份','mini rust',k+'@'+n,!here()):'')).join('')
}
function rackPanel(k,err=''){
 if(mineName(k))return mineStorage(mineName(k),err);
 const types=fitTypes(k),water=gens[k]?.out==='水',steam=vaporPlants.includes(k),extra=extraCap(k),solid=binCap(k);
 const info=gens[k]?`${fmt(have(k))} 座自带 ${fmt(genBase(k))} + 外接 ${fmt(extra)} = ${fmt(genCap(k))} ${water?'桶':'件'}`:steam?`总管 ${fmt(S.steam)} / ${fmt(boiler().cap)} L · 本机外接 ${fmt(extra*1000)} L`:`固体 ${fmt(binUsed(k))} / ${fmt(solid)} 件 · 流体 ${fmt(rack(k).reduce((s,a)=>s+a.q,0))} / ${fmt(extra-solid)} 份`;
 dialog(k+' · 扩容',`<h3>${info}</h3><p class="note smallgap">${gens[k]?'同类设施共享仓位，外接容量只计一次。满仓停产。拆卸前请先取走超出剩余容量的产物。':steam?'每桶增加 1,000 L 公共储汽，不改变产速。':'常规仓储放不下的出料存入本机。每罐限一种流体，每桶容量可放 1 份工艺流体。'}${types.includes('木箱')?'箱子接入后，等量基地仓位改为该设施专用。':''}</p><div class="row wrap">${storedOutput(k)}</div>${linkPanel(k)}${err?`<p class="notice gap">${err}</p>`:''}`+types.map(n=>{
  const count=rack(k).filter(a=>a.n===n).length,addError=rackError(k,n,false);
  return `<div class="miniline between wrap"><div class="row">${icon(n,31)}<div><b>${n} ×${count}</b><br><small>+${fmt(rackSize(n)*(steam?1000:1))} ${!tanks[n]?'件':steam?'L':water?'桶':'份'} · 可用 ${have(n)}</small></div></div><div class="row options">${button('item','配方','',n)}${button('detach','− 拆下','',k+'@'+n,!here()||!count)}${button('attach','＋ 接入','primary',k+'@'+n,!!addError)}</div></div>${have(n)&&addError&&here()?`<small class="rust">${addError}</small>`:''}`
 }).join('')+drawerList(k)+(!here()?'<p>回基地后可操作。</p>':''),'rack')
}
function drawerList(k){
 if(!fitTypes(k).includes('储物抽屉'))return '';
 let num=0;
 const rows=rack(k).map((a,i)=>{
  if(a.n!=='储物抽屉')return '';
  return `<div class="miniline between wrap"><div><b>抽屉 ${++num} · ${fmt(rackSize(a.n,a.mods))} 件</b><br><small>升级槽 ${a.mods?.length||0} / 5 · ×${drawerMult(a.mods)}</small></div>${button('drawer','升级 ›','mini line',k+'@'+i)}</div>`
 }).join('');
 return `<h3 class="gap">抽屉升级</h3>`+(rows||`<p>接入抽屉后，每个可装 5 枚升级，单个最高 2,621,440 件。${button('item','先做升级模板','tool','抽屉升级模板')}</p>`)
}
function drawerPanel(k,i,err=''){
 const list=rack(k),a=list[i];if(a?.n!=='储物抽屉')return rackPanel(k);
 const mods=a.mods||[],mult=drawerMult(mods),size=drawerBase*mult,num=list.slice(0,i+1).filter(x=>x.n===a.n).length;
 const slots=Array.from({length:drawerSlots},(_,j)=>mods[j]?`<span title="${mods[j]}">${icon(mods[j],28)} ×${drawerMods[mods[j]]}</span>`:'<span>空槽</span>').join('');
 const rows=Object.entries(drawerMods).map(([n,m])=>{
  const q=mods.filter(x=>x===n).length,v=k+'@'+i+'@'+n,free=meFree(n);
  return `<div class="miniline between wrap"><div class="row">${icon(n,30)}<div><b>${n} · ×${m}</b><br><small>可用 ${fmt(free)} · 已装 ${q}${mods.length<drawerSlots?' · 装后 '+fmt(drawerBase*((mods.length?mult:0)+m))+' 件':''}</small></div></div><div class="row options">${button('item','配方','',n)}${q?button('drawerOut','拆回','',v,!here()):''}${button('drawerIn','装入','primary',v,!here()||!free||mods.length>=drawerSlots)}</div></div>`
 }).join('');
 dialog(k+' · 抽屉 '+num,`<div class="between wrap">${button('rack','‹ 返回扩容','line mini',k)}<b>${fmt(size)} 件 · ×${mult}</b></div><div class="row wrap gap">${slots}</div><p class="note">已装 ${mods.length} / 5。倍率相加，可重复或混装。所有槽为空时按 ×1 计算。拆回前请确保剩余容量足够。</p>${err?`<p class="notice">${err}</p>`:''}${rows}`,'drawer')
}
function mineStatus(n){
 const cap=mineCap(n),q=mineQty(n),count=drillCount(n);
 const full=cap?q>=cap:!(capacity().free||(here()&&room(n)));
 const state=!count?'未派机':full?'已满 · 停采':S.eu<2048?'等待供电':'采矿中';
 return `<div class="between wrap"><small>${state} · ${count} 台</small><b>${cap?fmt(q)+' / '+fmt(cap):'普通库存 '+fmt(have(n))}</b></div>`+(cap?bar(q,cap):'')
}
function mineLive(){
 if(!$('modal').open||!['mines','mineStore'].includes(openDlg))return;
 for(const el of $('modal').querySelectorAll('[data-mine]')){
  const n=el.dataset.mine;liveHTML(el,mineStatus(n));
  const take=el.parentElement.querySelector('[data-a=mineTake]');if(take)take.disabled=!here()||!mineQty(n)
 }
}
function mineStorage(n,err){
 const k=mineKey(n),list=rack(k),d='储物抽屉';
 dialog(n+' · 专属矿仓',`<div class="between wrap">${button('mines','‹ 矿场管理','line mini',n)}${button('item','制作抽屉 ›','line mini',d)}</div>
 <div class="site"><div data-mine="${n}">${mineStatus(n)}</div>
 <div class="between wrap gap"><small>已接 ${list.length} 个 · 可用 ${meFree(d)} 个</small>${button('mineTake','取至背包 / 箱子','mini',n,!here()||!mineQty(n))}</div>
 <div class="row wrap gap">${button('attach','＋ 接入抽屉','primary mini',k+'@'+d,!here()||!meFree(d))}${button('detach','− 拆下空槽抽屉','line mini',k+'@'+d,!here()||!list.length)}</div></div>
 <p class="note">${here()?'':'回基地后可操作。'}同矿所有矿点及跟单共用。接入后新产物只进矿仓，不占普通仓位。基地制作、ME 订单和锅炉可直接取用。拆最后一个前先停采并取空。</p>
 ${err?`<p class="notice">${err}</p>`:''}${drawerList(k)}`,'mineStore')
}
function minesPanel(selected='',site='',err=''){
 const list=S.me.drills,free=idleDrills(),access=meAccess(),ores=items.filter(mineable);
 if(have('自动调度台'))ores.push('跟单');
 const n=ores.includes(selected)?selected:list[0]?.n||ores[0],spots=n?mineSpots(n):[],auto=n==='跟单';
 const names=new Set([...list.map(d=>d.n),...Object.keys(S.racks).filter(k=>mineName(k)&&rack(k).length).map(mineName)]);
 const controls=d=>{
  const v=d.n+'@'+d.site+'@';return `<div class="between wrap miniline"><span>${d.site||'按订单补缺'} <b>×${d.q}</b></span><div class="row wrap">${button('mineAdjust','− 1','line mini',v+'-1',!access)}${button('mineAdjust','＋ 1','line mini',v+'1',!access||!free)}${button('mineAdjust','全撤','line mini',v+(-d.q),!access)}</div></div>`
 };
 const rows=[...names].map(x=>{
  const follow=x==='跟单';return `<div class="site"><div class="between wrap"><div class="row">${icon(follow?'自动调度台':x,28)}<b>${x} · ≤ ${fmt(4*drillCount(x))} 件/秒</b></div>${follow?'':button('rack',mineCap(x)?'管理抽屉':'接入抽屉','line mini',mineKey(x))}</div>
  ${follow?'':`<div class="smallgap" data-mine="${x}">${mineStatus(x)}</div>`}${list.filter(d=>d.n===x).map(controls).join('')}</div>`
 }).join('');
 dialog('矿场管理',`<div class="between wrap"><b>空闲 ${free} / ${have('矿石钻机')} 台</b>${button('item','增建钻机 ›','line mini','矿石钻机')}</div>
 <p class="desc">每台每游戏秒最多 4 件，每件 2,048 EU。固定矿点无需 ME，外出、离线照常开采。${access?'':'远程调配需无线终端，异界与太空还需量子网络桥。'}</p>
 ${n?`<div class="mineEdit"><select id="mineOre" aria-label="矿种">${ores.map(x=>`<option value="${x}" ${x===n?'selected':''}>${x==='跟单'?'跟单补矿':x}</option>`).join('')}</select>
 ${auto?'<small>仅按运行中的 ME 订单补矿，够用即停。</small>':`<select id="mineSpot" aria-label="矿点">${spots.map(x=>`<option ${site===x?'selected':''}>${x}</option>`).join('')}</select>`}</div>
 <div class="row wrap gap"><input type="number" aria-label="派驻台数" id="mineAmount" min="1" max="${free}" value="1" style="width:5em">${button('mineAdd','派驻','primary mini','',!free||!access)}${button('mineAdd','派出全部空闲','line mini','all',!free||!access)}${auto?'':button('rack',n+'抽屉 ›','line mini',mineKey(n))}</div>`:'<p class="notice">先用镐采到一种矿物，即可选择已解锁的矿点。</p>'}
 ${err?`<p class="notice gap">${err}</p>`:''}${rows||'<p class="note gap">暂无派驻。可将多台钻机派往同一个矿点。</p>'}
 <p class="note gap">撤回后矿物和升级留在原矿仓。没接抽屉时用普通库存，接入后满仓只暂停该矿。缺电时固定矿点轮流开采。</p>${have('自动调度台')?'':button('item','解锁跟单 · 自动调度台 ›','line mini','自动调度台')}`,'mines')
}
document.addEventListener('change',e=>{if(e.target.id==='mineOre')minesPanel(e.target.value)});
function storageEvent(a,v){
 if(a==='mines'){minesPanel(v);return true}
 if(a==='mineTake'){const err=withdrawMine(v);if(!err){persist();render()}mineStorage(v,err);return true}
 if(a==='mineAdjust'||a==='mineAdd'){
  const [n,site,q]=a==='mineAdjust'?v.split('@'):[$('mineOre').value,$('mineSpot')?.value||'',v==='all'?idleDrills():$('mineAmount').value];
  const top=$('modal').scrollTop,err=assignDrills(n,site,+q);
  if(!err){persist();render()}minesPanel(n,site,err);$('modal').scrollTop=top;return true
 }
 if(['drawer','drawerIn','drawerOut'].includes(a)){
  const [k,i,n]=v.split('@');let err='';
  if(a!=='drawer'){err=changeDrawer(k,+i,n,a==='drawerOut');if(!err){persist();render()}}
  drawerPanel(k,+i,err);return true
 }
 if(a==='tankMove'||a==='tankPour'){
  if(a==='tankPour'&&!confirm('倒掉此罐内的全部流体？空罐会保留。')){manage();return true}
  if(!tankControl(+v,a==='tankMove'))flash('请检查空间和所在位置');persist();render();manage();return true
 }
 if(a==='rack'){rackPanel(v);return true}
 if(['attach','detach','withdraw'].includes(a)){
  const [k,n]=v.split('@');const err=a==='withdraw'?(withdraw(k,n)?'':'请先腾出空间'):modifyRack(k,n,a==='detach');
  persist();render();if(a!=='withdraw'||err)rackPanel(k,err);return true
 }
 return false
}
