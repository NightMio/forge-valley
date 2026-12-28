function fieldKit(){
 const z=S.place,local=S.anchors.includes(z),btn=(a,t)=>button(a,t,'line mini','',!!S.action);
 return `<div class="row wrap smallgap">${workPack()&&z!=='基地'?btn('outdoor','随身工作台'):''}${terrestrial(z)&&(local||bag('旅行锚'))?btn('anchor',local?'拆回旅行锚':'放置旅行锚'):''}${bag('电动喷气背包')?(z==='基地'?btn('charge','充电 · '+S.jet+'/16'):`<small>飞行 ${S.jet}/16</small>`):''}${bag('睡袋')||have('冒险背包')?btn('sleep','休息至天亮'):''}${S.probe?btn('probe','停止探测 · '+S.probe):''}${bag('探矿棒')&&z!=='月球'?'<small>携带矿样，点矿点下的矿名探测</small>':''}</div>`
}
function wideButtons(a,i){const t=wideTool(a),probe=a.area!=='月球'&&a.type==='镐'&&bag('探矿棒');
 return !t&&!probe?'':`<div class="row wrap smallgap">${t?button('wide',`${t} · 范围采集 ×${Math.min(9,durability(t,'随身'))}`,'line mini',i,!!S.action):''}${probe?Object.keys(a.loot).filter(n=>category(n)===1).map(n=>button('probe',S.probe===n?'探测中 · '+n:bag(n)?'探测 '+n:'缺样 · '+n,S.probe===n?'primary mini':'mini',n,!!S.action||!bag(n))).join(''):''}</div>`
}
function portableTable(){dialog('随身工作台','<p class="note">每次制作一批，只使用随身材料和工具，不调用基地库存。配方册里的手工配方现在都可在野外制作；这里保留常用快捷项。</p>'+outdoor.map(n=>{const r=book[n][0];return `<div class="miniline between wrap"><div><b>${icon(n,22)} ${n} ×${r.qty}</b><br><small>${lootText(r.cost)}</small></div>${button('makeOutside','制作','mini primary',n,!canOutdoor(r))}</div>`}).join('')+`<div class="row gap">${button('tab','打开配方册 · 全部手工配方 ›','line gap',4)}</div>`,'outdoor')}
function linkPanel(k){if(!gens[k])return '';
 const n=transport(k);return `<div class="miniline between wrap"><div><b>${n}</b><br><small>${k==='无限水'?'只续装基地箱里的水罐':'自动送入基地箱'} · ${S.links[k]?'已接通':'可用 '+have(n)}</small></div><div class="row">${button('item','配方','mini',n)}${button('link',S.links[k]?'断开':'接通','mini primary',k,!here()||!S.links[k]&&!have(n))}</div></div>`
}
function utilityEvent(a,v){
 if(a==='outdoor'){portableTable();return true}
 if(a==='makeOutside'){const r=book[v][0];if(change(r,1,true)){persist();render()}portableTable();return true}
 if(a==='wide'){if(!startWide(+v))flash('请检查空间、工具与地点')}
 else if(a==='probe'){if(!S.action&&(!v||bag('探矿棒')&&bag(v)&&category(v)===1))S.probe=S.probe===v?'':v}
 else if(a==='anchor'&&!S.action&&terrestrial(S.place)){
  const i=S.anchors.indexOf(S.place);if(i>=0){if(!room('旅行锚')){flash('请腾出随身空间');return true}S.anchors.splice(i,1);put('旅行锚',1)}else if(bag('旅行锚')){put('旅行锚',-1);S.anchors.push(S.place)}
 }else if(a==='charge'&&here()&&bag('电动喷气背包')){
  const amount=Math.min(16-S.jet,Math.floor(S.eu/256));if(amount){S.eu-=256*amount;S.jet+=amount;flash('充电完成 · 剩余 '+S.jet+' 次')}else flash(S.jet===16?'已经充满':'蓄电柜至少需要 256 EU')
 }else if(a==='sleep'&&!S.action&&(bag('睡袋')||have('冒险背包'))){S.day=.27;flash('天亮了 · 工厂按真实时间运行')}
 else if(a==='feed'&&here()&&have('鱼陷阱')){const q=Math.min(64,have('鱼饵'));if(q){take('鱼饵',q);S.bait+=q;record('投饵 ×'+q)}else return choose('鱼饵')||true}
 else if(a==='haul'&&here()&&have('搬运车')){let q=0;for(const k in gens)if(k!=='无限水')q+=collectGen(k);for(const [k,bin] of Object.entries(S.bins))for(const n in bin)q+=withdraw(k,n);flash('搬运入库 ×'+fmt(q))}
 else if(a==='link'&&here()&&gens[v]&&have(v)){
  const n=transport(v);let err='';if(S.links[v]){if(receive(n,1))delete S.links[v];else err='请先腾出空间'}else if(have(n)){take(n,1);S.links[v]=true}persist();render();rackPanel(v,err);return true
 }else if(a==='purge'&&here()&&have('管道疏通器')){
  const [k,n]=v.split('@'),slot=rack(k).find(t=>t.f===n&&t.q);if(slot&&confirm('排掉 1 份'+n+'？该份流体会消失。')){if(!--slot.q)slot.f='';record('疏通 · 排出 '+n+' ×1');persist();render()}rackPanel(k);return true
 }else return false;
 persist();render();return true
}
