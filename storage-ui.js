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
function storageEvent(a,v){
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
