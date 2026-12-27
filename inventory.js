// 背包与仓储增强：即时搜索、正逆排序、流体容器选择倒空、保留空容器与焦点。
// inventory.js 在 expedition.js 之后加载，覆盖全局 stockView / manage。
// 只读取既有 S 与接口，不新增存档字段；所有检索、排序状态仅存于本页内存。
// 注意：脚本与 expedition.js 拼接在同一 <script> 中，expedition.js 末尾的
// resetView() 会在本文件顶层语句执行前调用被提升的 stockView()，因此状态延迟创建。
var invState;
function invEnsure(){
  if(!invState)invState={
    stock:{q:'',key:'default',dir:1},
    manage:{q:'',key:'default',dir:1},
    lastStockTab:null
  };
  return invState;
}
function invEsc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
const invFilled=n=>liquids.includes(n)||n==='氧气罐';
function invIsContainer(n){return n==='空桶'||n==='空氧气罐'||!!tanks[n]||n==='氧气罐';}

function invSortControls(which){
  invEnsure();
  const st=invState[which];
  return `<select id="${which}SortKey" aria-label="排序方式" style="width:auto;flex:0 0 auto;padding:6px 8px">`+
    `<option value="default"${st.key==='default'?' selected':''}>默认顺序</option>`+
    `<option value="name"${st.key==='name'?' selected':''}>按名称</option>`+
    `<option value="count"${st.key==='count'?' selected':''}>按数量</option>`+
    `</select>`+
    `<button id="${which}Dir" data-inv="${which}Dir" class="line" title="切换正序或倒序" aria-label="切换正序或倒序">${st.dir>0?'正序 ↑':'倒序 ↓'}</button>`+
    `<small id="${which}Count" class="note"></small>`;
}

function invStockShell(){
  invEnsure();
  return `<div id="invStockRoot">`+
    `<div id="invStockPack">${packInfo()}</div>`+
    `<div class="row options pack" id="invStockTabs">${['随身','箱内','设施'].map((t,i)=>`<button class="${i===stockTab?'on':''}" data-a="stock" data-v="${i}" data-inv-tab="${i}">${t}</button>`).join('')}</div>`+
    `<div class="row" style="padding:2px 12px 4px"><input id="stockSearch" type="search" placeholder="搜索物品或流体…" autocomplete="off" aria-label="搜索随身与仓储" value="${invEsc(invState.stock.q)}" style="padding:7px 9px"></div>`+
    `<div class="row wrap" style="padding:0 12px 6px;gap:5px">${invSortControls('stock')}</div>`+
    `<div id="invStockList" class="inventory"></div>`+
    `</div>`;
}

function invManageShell(){
  invEnsure();
  return `<div id="invManageRoot">`+
    `<div id="invManagePack">${packInfo()}</div>`+
    `<div id="invManageBar" class="options row wrap gap">`+
    `<button data-inv="storage" data-v="随身" data-inv-storage="随身" class="${storageMode==='随身'?'on':''}">随身</button>`+
    `<button data-inv="storage" data-v="箱内" data-inv-storage="箱内" class="${storageMode==='箱内'?'on':''}">箱内</button>`+
    `<button data-inv="stash" class="">存入材料</button>`+
    `<button data-a="item" data-v="木箱">造木箱</button>`+
    `<button data-a="gear" data-v="">制作行装</button>`+
    `</div>`+
    `<p id="invManageNote" class="note smallgap">${invManageNote()}</p>`+
    `<div class="row" style="padding:6px 0 4px"><input id="manageSearch" type="search" placeholder="搜索物品或流体…" autocomplete="off" aria-label="搜索整理列表" value="${invEsc(invState.manage.q)}" style="padding:7px 9px"></div>`+
    `<div class="row wrap" style="padding:0 0 6px;gap:5px">${invSortControls('manage')}</div>`+
    `<div id="invManageList"></div>`+
    `</div>`;
}

function invManageNote(){
  return `${here()?'制作优先用随身物品，再取基地箱。存入材料会留下工具和流体容器。':'外出不能取放箱内物品。'} 空容器占 1，装液后每件占 64，倒空保留容器。${S.action?'行动期间无法整理。':''}`;
}

function invCollect(kind,tab){
  invEnsure();
  const inside=storageMode==='箱内';
  const st=invState[kind];
  const q=st.q.trim().toLowerCase();
  const terms=q?q.split(/\s+/):[];
  const all=[];
  let order=0;
  const tanksOn=kind==='stock'?(tab===0||tab===1):true;
  if(tanksOn){
    S.tanks.forEach((t,i)=>{
      const box=!!t.box;
      const show=kind==='stock'?(tab===0?!box:box):(inside?box:!box);
      if(!show)return;
      const label=t.n+' '+fluidName(t.f);
      // 整理面板里储罐按"一只容器"计数（显示 ×1），侧栏按罐内流体桶数显示，排序口径与显示一致。
      all.push({type:'tank',i,t,count:kind==='manage'?1:t.q,order:order++,sortName:label,hay:label.toLowerCase()});
    });
  }
  items.forEach(n=>{
    let count=0,where='随身';
    if(kind==='stock'){
      if(tab===0){count=bag(n)&&!installed(n)?bag(n):0;where='随身';}
      else if(tab===1){count=stored(n);where='箱内';}
      else{count=installed(n)&&have(n)?have(n):0;where='随身';}
    }else{
      const v=inside?stored(n):bag(n);
      count=!installed(n)&&v?v:0;
      where=inside?'箱内':'随身';
    }
    if(count>0)all.push({type:'item',n,count,order:order++,sortName:n,hay:n.toLowerCase(),where});
  });
  const rows=terms.length?all.filter(r=>terms.every(w=>r.hay.includes(w))):all;
  return {rows,total:all.length};
}

function invSorted(rows,st){
  invEnsure();
  const arr=rows.slice();
  arr.sort((a,b)=>{
    let r=0;
    if(st.key==='name')r=a.sortName.localeCompare(b.sortName,'zh');
    else if(st.key==='count')r=a.count-b.count;
    else r=a.order-b.order;
    if(!r)return a.order-b.order;
    return st.dir>0?r:-r;
  });
  return arr;
}

function invEmptyText(kind,total){
  invEnsure();
  const q=invState[kind].q.trim();
  if(q)return `没有匹配「${invEsc(q)}」的${kind==='stock'?'物品':'条目'}`;
  if(kind==='stock')return ['出发前，记得带工具和容器。','在基地造木箱后可存放物品。','已放置的机器不占背包。'][stockTab]||'没有物品';
  return '没有物品';
}

// 只在内容真变化时替换列表；并在内容变化时把焦点还给同一操作按钮，避免每次 tick 打断键盘操作。
function invSetListHtml(list,html){
  if(list._invHtml===html)return false;
  const active=document.activeElement;
  const key=active&&list.contains(active)&&active.tagName==='BUTTON'
    ?{inv:active.dataset.inv||'',a:active.dataset.a||'',v:active.dataset.v||''}:null;
  list._invHtml=html;
  list.innerHTML=html;
  if(key){
    const same=[...list.querySelectorAll('button')].find(b=>(b.dataset.inv||'')===key.inv&&(b.dataset.a||'')===key.a&&(b.dataset.v||'')===key.v);
    if(same&&document.activeElement!==same)same.focus({preventScroll:true});
  }
  return true;
}

function invSyncControls(which,total,shown){
  invEnsure();
  const st=invState[which];
  const btn=$(which==='stock'?'stockDir':'manageDir');
  if(btn){
    btn.textContent=st.dir>0?'正序 ↑':'倒序 ↓';
    btn.title=st.dir>0?'当前正序，点击改为倒序':'当前倒序，点击改为正序';
  }
  const sel=$(which+'SortKey');
  if(sel&&sel.value!==st.key)sel.value=st.key;
  const cnt=$(which==='stock'?'stockCount':'manageCount');
  if(cnt)cnt.textContent=st.q.trim()?`显示 ${shown} / ${total} 项`:`共 ${total} 项`;
}

function invStockRow(r){
  if(r.type==='tank'){
    const t=r.t;
    return `<button class="stock" data-inv="tank" data-v="${r.i}" title="点击选择倒空此储罐">${icon(t.n,23)}<span>${invEsc(t.n)}<span class="num">${fmt(t.q)}</span><small>${invEsc(fluidName(t.f))} · ${fmt(t.q)} / ${fmt(tanks[t.n])} 桶 · ${t.box?'基地箱内':'随身'}</small></span></button>`;
  }
  const n=r.n,count=r.count;
  const dur=tools[n]?`<small>总耐久 ${fmt(durability(n,r.where))}</small>`:'';
  if(invFilled(n)){
    return `<button class="stock" data-inv="fluid" data-v="${invEsc(n)}@${r.where}" title="点击选择倒空，空桶会保留">${icon(n,23)}<span>${invEsc(n)}<span class="num">${fmt(count)}</span>${dur}<small>点击倒空 · 保留空桶</small></span></button>`;
  }
  return button('item',`${icon(n,23)}<span>${invEsc(n)}<span class="num">${fmt(count)}</span>${dur}</span>`,'stock',n);
}

function invRenderStockList(resetTop){
  invEnsure();
  const list=$('invStockList');
  if(!list)return;
  const res=invCollect('stock',stockTab);
  const rows=invSorted(res.rows,invState.stock);
  const old=resetTop?0:list.scrollTop;
  const html=rows.length?rows.map(invStockRow).join(''):`<div class="empty" style="grid-column:1/-1">${invEmptyText('stock',res.total)}</div>`;
  invSetListHtml(list,html);
  list.scrollTop=old;
  invSyncControls('stock',res.total,rows.length);
}

function invRenderStock(){
  invEnsure();
  const host=$('stock');
  if(!host)return;
  set('stockTabs',button('manage','整理 ›','accent'));
  if(!host.querySelector('#invStockRoot'))host.innerHTML=invStockShell();
  set('invStockPack',packInfo());
  host.querySelectorAll('[data-inv-tab]').forEach(b=>b.classList.toggle('on',+b.dataset.invTab===stockTab));
  const inp=$('stockSearch');
  if(inp&&inp.value!==invState.stock.q)inp.value=invState.stock.q;
  const tabChanged=invState.lastStockTab!==stockTab;
  invState.lastStockTab=stockTab;
  invRenderStockList(tabChanged);
}

function invManageItemRow(r){
  const n=r.n,count=r.count,inside=storageMode==='箱内';
  const moveOff=!here()||!chestMax();
  const actOff=!!S.action||dragonLock();
  const detail=tools[n]?'总耐久 '+fmt(durability(n,inside?'箱内':'随身'))+' · 每件 +'+tools[n].max:'占用 '+unit(n)*count;
  let moves=[1,64,Infinity].map(q=>`<button data-inv="move" data-v="${invEsc(n)}@${q===Infinity?'all':String(q)}" ${moveOff?'disabled':''} title="${moveOff?'需回基地且基地有木箱，或空间不足':''}">${inside?'取':'存'}${q===Infinity?'全部':q}</button>`).join('');
  let drops='';
  if(!inside){
    if(invFilled(n)){
      drops=`<button class="rust" data-inv="fluidDrain" data-v="${invEsc(n)}@随身@1" ${actOff?'disabled':''}>倒空 1</button>`+
        `<button class="rust" data-inv="fluidDrain" data-v="${invEsc(n)}@随身@all" ${actOff?'disabled':''}>倒空全部</button>`;
    }else if(!invIsContainer(n)){
      drops=`<button class="rust" data-inv="drop" data-v="${invEsc(n)}@1" ${actOff?'disabled':''}>丢 1</button>`+
        `<button class="rust" data-inv="drop" data-v="${invEsc(n)}@all" ${actOff?'disabled':''}>丢全部</button>`;
    }
  }
  return `<div class="between wrap miniline"><div class="row">${icon(n,28)}<div><b>${invEsc(n)} ×${fmt(count)}</b><br><small>${detail}</small></div></div><div class="row wrap options">${moves}${drops}</div></div>`;
}

function invManageTankRow(r){
  const t=r.t,i=r.i;
  const toggleOff=!here()||!chestMax()||!!S.action||dragonLock()||(t.box?(bagMax()-capacity().load)<64:capacity().free<64);
  const drainOff=!!S.action||dragonLock()||(t.box&&!here());
  const label=t.q>0?'倒空':'收空罐';
  return `<div class="between wrap miniline"><div class="row">${icon(t.n,28)}<div><b>${invEsc(t.n)} ×1</b><br><small>${invEsc(fluidName(t.f))} · ${fmt(t.q)} / ${fmt(tanks[t.n])} 桶 · ${t.box?'基地箱内':'随身'} · 空罐占 1</small></div></div><div class="row wrap options">`+
    `<button data-inv="tankMove" data-v="${i}" ${toggleOff?'disabled':''} title="${toggleOff?'空间不足，或需先回基地':''}">${t.box?'取出':'存入'}</button>`+
    `<button class="rust" data-inv="tankPour" data-v="${i}" ${drainOff?'disabled':''} title="${drainOff?'回基地后才能操作箱内储罐，行动期间无法整理':''}">${label}</button>`+
    `</div></div>`;
}

function invRenderManageList(){
  const list=$('invManageList');
  if(!list)return;
  const modal=$('modal');
  const old=modal.open?modal.scrollTop:0;
  const res=invCollect('manage');
  const rows=invSorted(res.rows,invState.manage);
  const html=rows.length?rows.map(r=>r.type==='tank'?invManageTankRow(r):invManageItemRow(r)).join(''):`<div class="empty">${invEmptyText('manage',res.total)}</div>`;
  invSetListHtml(list,html);
  invSyncControls('manage',res.total,rows.length);
  if(modal.open)modal.scrollTop=old;
}

function invRefreshManage(){
  invEnsure();
  if(!$('invManageRoot'))return;
  set('invManagePack',packInfo());
  set('invManageNote',invManageNote());
  $('invManageRoot').querySelectorAll('[data-inv-storage]').forEach(b=>b.classList.toggle('on',b.dataset.invStorage===storageMode));
  const stash=$('invManageRoot').querySelector('[data-inv="stash"]');
  if(stash)stash.disabled=!here()||!chestMax();
  const inp=$('manageSearch');
  if(inp&&inp.value!==invState.manage.q)inp.value=invState.manage.q;
  invRenderManageList();
}

function invManage(){
  invEnsure();
  const modal=$('modal'),root=modal.querySelector('#invManageRoot');
  if(!modal.open||!root||openDlg!=='bag'){
    const pos=modal.open?modal.scrollTop:0;
    dialog('行装与仓储',invManageShell(),'bag');
    modal.scrollTop=pos;
  }
  invRefreshManage();
}

function invSetQuery(which,value){
  invEnsure();
  const st=invState[which];
  if(st.q===value)return;
  st.q=value;
  if(which==='stock')invRenderStockList(true);
  else invRenderManageList();
}

function invStash(){
  if(!here()||!chestMax()){flash('回基地后才能存入材料');return;}
  let moved=0;
  for(const x of items){
    if(tools[x]||invIsContainer(x)||liquids.includes(x)||utilityNotes[x])continue;
    const before=stored(x);
    carry(x,Infinity,true);
    moved+=stored(x)-before;
  }
  flash(moved?'已存入基地箱 · '+fmt(moved)+' 件':'没有可存入的材料，或基地箱已满');
  persist();render();
  invRefreshManage();
}

function invMove(n,q){
  const got=carry(n,q==='all'?Infinity:+q,storageMode==='随身');
  if(!got){flash('空间不足，或需先回基地');return;}
  persist();render();
  invRefreshManage();
}

function invDrop(n,q){
  if(S.action||dragonLock()){flash('行动期间无法丢弃。');return;}
  if(invFilled(n)||invIsContainer(n))return;
  const amount=q==='all'?Infinity:+q;
  if(amount===Infinity&&!confirm('确定丢弃随身的全部'+n+'？'))return;
  const before=bag(n);
  discard(n,amount,false);
  const lost=before-bag(n);
  if(!lost)return;
  flash('已丢弃 · '+n+' ×'+fmt(lost));
  persist();render();
  invRefreshManage();
}

function invDrainBlock(where){
  if(S.action)return '行动期间无法倒空。';
  if(dragonLock())return '当前无法操作液体。';
  if(where==='箱内'&&!here())return '外出时不能操作基地箱内的液体，回基地后才能倒空。';
  return '';
}

function invBucketDrain(n,where,q,confirmAll){
  const before=where==='箱内'?stored(n):bag(n);
  if(!invFilled(n)||!before)return {v:0,left:before};
  const why=invDrainBlock(where);
  if(why){flash(why);return {v:0,left:before};}
  const all=q==='all'||q===Infinity;
  if(all&&confirmAll&&!confirm('确定倒空'+where+'的全部 '+n+' 吗？容器会保留。'))return {v:0,left:before};
  const v=Math.min(before,all?before:(+q||1));
  if(!v)return {v:0,left:before};
  const emptyName=n==='氧气罐'?'空氧气罐':'空桶';
  put(n,-v);put(emptyName,v);
  if(where==='箱内'){S.chest[n]=stored(n)-v;S.chest[emptyName]=stored(emptyName)+v}
  record('倒空 · '+n+' ×'+v);
  const left=where==='箱内'?stored(n):bag(n);
  const got=before-left;
  if(got)flash('已倒空 · '+n+' ×'+fmt(got)+'，容器已保留');
  persist();render();
  return {v:got,left};
}

function invShowFluidChoice(n,where){
  const count=where==='箱内'?stored(n):bag(n);
  if(!invFilled(n)||!count){
    if($('modal').open)$('modal').close();
    openDlg='';
    return;
  }
  const why=invDrainBlock(where);
  const dis=why?'disabled':'';
  const html=`<p class="note">${where} · ${invEsc(n)} ×${fmt(count)}。倒空后每只变为 1 只空容器并${where==='箱内'?'存入基地箱':'留在随身'}，容器不会丢失。${why?` <span class="rust">${invEsc(why)}</span>`:''}</p>`+
    `<div class="row wrap gap">`+
    `<button class="primary" data-inv="fluidDrain" data-v="${invEsc(n)}@${where}@1" ${dis}>倒空 1</button>`+
    `<button class="rust" data-inv="fluidDrain" data-v="${invEsc(n)}@${where}@all" ${dis}>倒空全部 ×${fmt(count)}</button>`+
    `${button('item','查看配方','line',n)}`+
    `<button class="line" data-inv="closeDialog">取消</button>`+
    `</div>`;
  dialog('处理 · '+n,html,'invFluid');
}

function invTankBlock(t){
  if(S.action)return '行动期间无法整理。';
  if(dragonLock())return '当前无法操作储罐。';
  if(t.box&&!here())return '回基地后才能倒空箱内储罐。';
  return '';
}

function invShowTankChoice(i){
  const t=S.tanks[i];
  if(!t)return;
  const why=invTankBlock(t),q=t.q;
  const html=`<div class="row">${icon(t.n,48)}<div><h2>${invEsc(t.n)} ×1</h2><small>${invEsc(fluidName(t.f))} · ${fmt(q)} / ${fmt(tanks[t.n])} 桶 · ${t.box?'基地箱内':'随身'}</small></div></div>`+
    `<p class="note">${q>0?`倒空后 ${invEsc(fluidName(t.f))} ×${fmt(q)} 会消失，空罐（${invEsc(t.n)}）${t.box?'放回基地箱':'留在随身'}，容器不会丢失。`:'此罐已经没有液体，可以收取空罐。'}${why?` <span class="rust">${invEsc(why)}</span>`:''}</p>`+
    `<div class="row wrap gap">`+
    `<button class="rust" data-inv="tankDrain" data-v="${i}" ${why?'disabled':''}>${q>0?'倒空此罐':'收取空罐'}</button>`+
    `${button('item','查看配方','line',t.n)}`+
    `<button class="line" data-inv="closeDialog">取消</button>`+
    `</div>`;
  dialog('处理 · '+t.n,html,'invFluid');
}

function invDrainTank(i){
  const t=S.tanks[i];
  if(!t)return false;
  const why=invTankBlock(t);
  if(why){flash(why);return false;}
  const f=fluidName(t.f),q=t.q;
  if(q>0)record('倒空 · '+f+' ×'+q);
  releaseTank(t);
  flash(q>0?'已倒空 · '+f+' ×'+fmt(q)+'，空罐已保留':'已收取空罐 · '+t.n);
  persist();render();
  return true;
}

function invClick(e){
  invEnsure();
  const target=e.target;
  if(!target||!target.closest)return;
  const el=target.closest('[data-inv]');
  if(!el||el.disabled)return;
  const act=el.dataset.inv,v=el.dataset.v||'';
  if(act==='stockDir'){invState.stock.dir*=-1;invRenderStockList(true);return;}
  if(act==='manageDir'){invState.manage.dir*=-1;invRenderManageList();return;}
  if(act==='storage'){storageMode=v==='箱内'?'箱内':'随身';invRefreshManage();return;}
  if(act==='stash'){invStash();return;}
  if(act==='tank'){invShowTankChoice(+v);return;}
  if(act==='tankDrain'){
    const choice=$('modal').open&&openDlg==='invFluid';
    const ok=invDrainTank(+v);
    if(ok){
      if(choice&&$('modal').open){$('modal').close();openDlg='';}
      else invRefreshManage();
    }
    return;
  }
  if(act==='tankPour'){
    const t=S.tanks[+v];
    if(!t)return;
    const why=invTankBlock(t);
    if(why){flash(why);return;}
    if(!confirm(t.q>0?'倒掉此罐内的全部流体？空罐会保留。':'收取这只空罐？'))return;
    if(invDrainTank(+v))invRefreshManage();
    return;
  }
  if(act==='tankMove'){
    const ok=tankControl(+v,true);
    if(!ok){flash('空间不足，或需先回基地');return;}
    persist();render();invRefreshManage();
    return;
  }
  if(act==='fluid'){
    const at=v.lastIndexOf('@');
    invShowFluidChoice(v.slice(0,at),v.slice(at+1));
    return;
  }
  if(act==='fluidDrain'){
    const p=v.split('@');
    const n=p[0],where=p[1],q=p[p.length-1];
    const choice=$('modal').open&&openDlg==='invFluid';
    const res=invBucketDrain(n,where,q,!choice&&q==='all');
    if(res.v>0){
      if(choice){
        if(res.left>0)invShowFluidChoice(n,where);
        else if($('modal').open){$('modal').close();openDlg='';}
      }else invRefreshManage();
    }
    return;
  }
  if(act==='move'){
    const at=v.lastIndexOf('@');
    invMove(v.slice(0,at),v.slice(at+1));
    return;
  }
  if(act==='drop'){
    const at=v.lastIndexOf('@');
    invDrop(v.slice(0,at),v.slice(at+1));
    return;
  }
  if(act==='closeDialog'){
    if($('modal').open)$('modal').close();
    openDlg='';
    return;
  }
}

function invInput(e){
  invEnsure();
  const id=e.target&&e.target.id;
  if(id==='stockSearch')invSetQuery('stock',e.target.value);
  else if(id==='manageSearch')invSetQuery('manage',e.target.value);
}

function invChange(e){
  invEnsure();
  const id=e.target&&e.target.id;
  if(id==='stockSortKey'||id==='manageSortKey'){
    const which=id==='stockSortKey'?'stock':'manage';
    invState[which].key=e.target.value;
    invState[which].dir=1;
    if(which==='stock')invRenderStockList(true);
    else invRenderManageList();
  }
}

document.addEventListener('click',invClick);
document.addEventListener('input',invInput);
document.addEventListener('change',invChange);
document.addEventListener('search',invInput);

// 覆盖 expedition.js 的旧实现；旧函数若被删除，这两个入口仍然可用。
function stockView(){invRenderStock();}
function manage(){invManage();}
