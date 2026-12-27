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
 const info=gens[k]?`原有 ${fmt(gens[k].cap)} + 外接 ${fmt(extra)} = ${fmt(genCap(k))} ${water?'桶':'件'}`:steam?`总管 ${fmt(S.steam)} / ${fmt(boiler().cap)} L · 本机外接 ${fmt(extra*1000)} L`:`固体 ${fmt(binUsed(k))} / ${fmt(solid)} 件 · 流体 ${fmt(rack(k).reduce((s,a)=>s+a.q,0))} / ${fmt(extra-solid)} 份`;
 dialog(k+' · 扩容',`<h3>${info}</h3><p class="note smallgap">${gens[k]?'按原速度积存，满仓停产。拆卸前请先取走超出剩余容量的产物。':steam?'每桶增加 1,000 L 公共储汽，不改变产速。':'常规仓储放不下的出料存入本机。每罐限一种流体，每桶容量可放 1 份工艺流体。'}${types.includes('木箱')?'箱子接入后，等量基地仓位改为该设施专用。':''}</p><div class="row wrap">${storedOutput(k)}</div>${linkPanel(k)}${err?`<p class="notice gap">${err}</p>`:''}`+types.map(n=>{
  const count=rack(k).filter(a=>a.n===n).length,addError=rackError(k,n,false);
  return `<div class="miniline between wrap"><div class="row">${icon(n,31)}<div><b>${n} ×${count}</b><br><small>+${fmt(rackSize(n)*(steam?1000:1))} ${!tanks[n]?'件':steam?'L':water?'桶':'份'} · 可用 ${have(n)}</small></div></div><div class="row options">${button('item','配方','',n)}${button('detach','− 拆下','',k+'@'+n,!here()||!count)}${button('attach','＋ 接入','primary',k+'@'+n,!!addError)}</div></div>${have(n)&&addError&&here()?`<small class="rust">${addError}</small>`:''}`
 }).join('')+(!here()?'<p>回基地后可操作。</p>':''),'rack')
}
function storageEvent(a,v){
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
