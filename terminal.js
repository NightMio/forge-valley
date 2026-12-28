// AE 网络终端：把 AE 做成好用的第二背包。
// 只负责界面状态与交互；配方、内存、样板、订单与接口全部由 ae.js 的后端接口提供。
// 过滤只更新结果区；工厂生产、样板派单不应抢走输入焦点。
const panelPrefs={},cnOrder=new Intl.Collator('zh-Hans-CN',{numeric:true,sensitivity:'base'});
function preference(id){return panelPrefs[id]??={q:'',sort:0}}
function panelSort(id,list,qty=available){
 const {q,sort}=preference(id);if(q)list=list.filter(n=>n.toLowerCase().includes(q));
 if(sort)list.sort((a,b)=>{const cmp=cnOrder.compare(a,b);return Math.sign(sort)*(Math.abs(sort)===1?cmp:qty(a)-qty(b)||cmp)});return list
}
function sortBar(id,hint){const p=preference(id);return `<div class="filterline gap">${hint?`<input type="search" data-filter="${id}" placeholder="${hint}" aria-label="${hint}" value="${invEsc(p.q)}">`:''}<select data-sort="${id}" aria-label="排序">${[0,1,-1,2,-2].map((v,i)=>`<option value="${v}" ${v===p.sort?'selected':''}>${['默认顺序','名称 ↑','名称 ↓','数量 ↑','数量 ↓'][i]}</option>`).join('')}</select></div>`}
function refreshPanel(id){
 if(id==='fab')set('fabResults',factoryRows());
 if(id==='book')set('results',listings());
 if(id==='me'){mePage=0;set('meList',meList())}
 if(id==='pat'){mePatPage=0;set('mePatList',mePatList())}
 if(id==='branch')set('branchResults',branchRows())
}
document.addEventListener('input',e=>{const id=e.target.dataset.filter;if(id){preference(id).q=e.target.value.toLowerCase().trim();refreshPanel(id)}});
document.addEventListener('change',e=>{const id=e.target.dataset.sort;if(id){preference(id).sort=Number(e.target.value);refreshPanel(id)}});

// ── 终端界面状态（只存于本页内存） ─────────────────────────────
let mePage=0,mePatPage=0,meMode='全',meSection='items',mePick='',meId='',meQ=16;
let meRestock='',meLow=0,meRestockQ=0,meDeploy=null;
const meBtn=(a,label,v='',disabled=false,style='line mini')=>`<button class="${style}" data-me="${a}" data-v="${v}" ${disabled?'disabled':''}>${label}</button>`;
const meSecs=[['items','物品'],['patterns','样板'],['ports','接口'],['monitor','监控'],['restock','补货'],['network','网络'],['guide','指南']];
const meModes=['全','已存','可合成','缺货','收藏'];
const meOnt=()=>typeof meAccess==='function'&&meAccess();
const mePats=()=>{if(!S.me.patterns||typeof S.me.patterns!=='object'||Array.isArray(S.me.patterns))S.me.patterns={};return S.me.patterns};
const meFavs=()=>Array.isArray(S.me.favorites)?S.me.favorites:(S.me.favorites=[]);
const meIsFav=n=>meFavs().includes(n);
const meOrders=()=>Array.isArray(S.me.orders)?S.me.orders:(S.me.orders=[]);
const meHas=n=>Object.prototype.hasOwnProperty.call(mePats(),n);
const meRLabel=id=>{const r=by[id];return r?(r.label||r.req[0]||'手工'):'工艺'};
const meSafeInt=(x,d=0)=>{const n=Number(x);return Number.isFinite(n)?Math.max(0,Math.floor(n)):d};
const meWrittenCount=()=>{try{if(typeof meWritten==='function'){const n=meWritten();if(Number.isFinite(n))return n}}catch(err){}return Object.keys(mePats()).length};
const mePagesCount=()=>{try{if(typeof mePages==='function'){const n=mePages();if(Number.isFinite(n))return n}}catch(err){}return 0};
const meMemBytes=()=>{try{if(typeof meMemory==='function'){const n=meMemory();if(Number.isFinite(n))return n}}catch(err){}return 0};
const meMemUsed=()=>{try{if(typeof meUsed==='function'){const n=meUsed();if(Number.isFinite(n))return n}}catch(err){}return 0};
const mePendCount=n=>{try{return typeof pending==='function'?pending(n):0}catch(err){return 0}};
const meDrivesN=()=>{try{if(typeof meDrives==='function')return meDrives()}catch(err){}return 10*have('ME 驱动器')+have('ME 箱')};
const meSlotsFree=()=>{try{if(typeof meSlots==='function')return meSlots()}catch(err){}let used=0;for(const k of [1,4,16,64,256,1024])for(const f of [true,false])used+=have(k+'k '+(f?'流体':'物品')+'存储单元');return meDrivesN()-used};
const meCapN=f=>{try{if(typeof meCap==='function')return meCap(!!f)}catch(err){}let c=0;for(const k of [1,4,16,64,256,1024])c+=have(k+'k '+(f?'流体':'物品')+'存储单元')*k*(f?128:8192);return c};

// ── 物品列表 ───────────────────────────────────────────────
function meModeFilter(list,mode){
 const pats=mePats(),favs=meFavs();
 if(mode==='已存')return list.filter(n=>meStock(n)>0&&(!installed(n)||jigs.has(n)));
 if(mode==='可合成')return list.filter(n=>pats[n]&&S.me.samples?.some(s=>s.id===pats[n]));
 if(mode==='收藏')return list.filter(n=>favs.includes(n));
 if(mode==='缺货'){
  const low={};for(const t of meOrders())if(t&&t.keep&&t.n)low[t.n]=Math.max(low[t.n]||0,meSafeInt(t.low));
  return list.filter(n=>((pats[n]||favs.includes(n))&&(jigs.has(n)?have(n):meFree(n))<=0)||(low[n]&&(jigs.has(n)?have(n):meFree(n))<low[n]));
 }
 return list;
}
function meItemRow(n){
 const pat=mePats()[n],s=meFree(n),b=installed(n)?0:Math.max(0,bag(n)),can=meOnt()&&here();
 return `<div class="mat meRow ${n===mePick?'okbg':''}">
  <button class="meRowMain" data-me="select" data-v="${invEsc(n)}" title="左键选中 · Shift 存回 · 中键看计划 · 右键图标查百科">${icon(n,22)}<span class="grow"><span class="meName">${meIsFav(n)?'<span class="meFav">★</span> ':''}${invEsc(n)}</span><span class="meMeta"><em class="${s>0?'':'zero'}">可用 ${fmt(s)}</em>${jigs.has(n)?`<span>工装 · 占用 ${reuseBusy(n)}</span>`:''}${b?`<span>随身 ${fmt(b)}</span>`:''}${pat?'<span class="meOk">已编码</span>':''}</span></span></button>
  <span class="meRowActs">${meBtn('take64','取',n,!can||stored(n)<=0,'line mini')}${meBtn('storeAll','存',n,!can||installed(n)||bag(n)<=0,'line mini')}${meBtn('plan','单',n,false,'line mini')}</span>
 </div>`;
}
function meList(){
 const ns=panelSort('me',meModeFilter(items,meMode).slice(),meFree);
 const pages=Math.max(1,Math.ceil(ns.length/24));mePage=Math.min(pages-1,Math.max(0,mePage));
 const rows=ns.slice(mePage*24,mePage*24+24).map(meItemRow).join('');
 const empty=meMode==='收藏'?'还没有收藏。选中物品后在物品卡点「收藏」。':meMode==='缺货'?'库存充足，暂无缺货物品。':meMode==='可合成'?'没有可编码样板的物品。':'没有匹配的物品，换个关键词试试。';
 return `<div class="mePager">${meBtn('page','‹ 上页','-1',!mePage)}<small>${fmt(ns.length)} 项 · ${mePage+1} / ${pages}</small>${meBtn('page','下页 ›','1',mePage+1===pages)}</div>${rows?`<div class="grid smallgap">${rows}</div>`:`<div class="empty">${empty}</div>`}`;
}
function meItemsView(){
 return `<div id="meEditor">${meEditor()}</div>
 <div class="meModeRow"><div class="row options wrap">${meModes.map(m=>`<button class="${m===meMode?'on':''}" data-me="mode" data-v="${m}">${m}</button>`).join('')}</div><span class="meCount">${meMode==='收藏'?fmt(meFavs().length)+' 项收藏':'点击行选中 · 按钮存取'}</span></div>
 ${sortBar('me','搜索物品、样板或收藏')}
 <div id="meList">${meList()}</div>`;
}

// ── 选中物品卡 / 合成计划 ───────────────────────────────────
function meEditor(compact=false){
 const n=mePick;
 if(!n)return `<div class="site meCard meHint"><div class="empty">在下方列表左键选中物品：用「取 / 存」按钮搬运随身，Shift+点击行把随身存回，中键或「单」查看合成计划，右键图标查百科。</div></div>`;
 const pat=mePats()[n],s=meFree(n),b=installed(n)?0:Math.max(0,bag(n)),can=meOnt()&&here(),fav=meIsFav(n);
 const canTake=can&&stored(n)>0,canStore=can&&b>0&&!installed(n);
 return `<div class="site meCard">
  <div class="meCardHead">
   <div class="meWho"><span class="meIcon">${icon(n,34)}</span><div><b class="meTitle">${fav?'<span class="meFav">★</span> ':''}${invEsc(n)}</b><div class="meSubLine">可用 <em>${fmt(s)}</em> · ${liquids.includes(n)?'网络 '+fmt(meStock(n)*1000)+' L':jigs.has(n)?'常驻工装 · 占用 '+reuseBusy(n):installed(n)?'已安装':'仓库 '+fmt(stored(n))}${meLocked(n)?' · 预约 '+fmt(meLocked(n)):''}${b?` · 随身 ${fmt(b)}`:''}${pat?' · <span class="meOk">已编码</span>':''}</div></div></div>
   <div class="row wrap">${meBtn('fav',fav?'取消收藏':'收藏',n,false,fav?'on mini':'line mini')}${button('item','百科 ›','line mini',n)}</div>
  </div>
  ${jigs.has(n)?'<div class="meHintLine">常驻基地，不占背包。下单会增制工装，不会取走正在使用的模板。</div>':`<div class="meTakeRow"><span class="meTakeLbl">取出</span>${meBtn('take1','取 1',n,!canTake)}${meBtn('take64','取 64',n,!canTake)}${meBtn('takeAll','取全部',n,!canTake)}</div>
  <div class="meTakeRow"><span class="meTakeLbl">存回</span>${meBtn('store1','存 1',n,!canStore)}${meBtn('store64','存 64',n,!canStore)}${meBtn('storeAll','存全部',n,!canStore)}</div>
  <div class="meHintLine">${!here()?'随身存取需回基地；远程仍可下单与查看计划。':'点击列表行选中；Shift+点击行把随身存回；中键或「单」查看下单计划；右键图标查百科。'}</div>`}
  <div class="meQtyRow"><label for="meQty">下单数量</label><input id="meQty" type="number" min="1" max="10000000" step="1" inputmode="numeric" value="${meQ}"><span class="meQtyUnit">件</span></div>
  <div id="mePlan">${compact?'':mePlanBox(n)}</div>
 </div>`;
}
function meOrderQty(n){
 const raw=Math.floor(Number(meQ)||0);if(raw<1)return {q:0,max:0};
 const q=Math.min(10000000,raw);let max=q;
 try{const m=typeof meMax==='function'?meMax(n,q):q;if(Number.isFinite(m))max=Math.max(0,Math.min(q,Math.floor(m)))}catch(err){}
 return {q,max};
}
function meMaxSafe(n,q){
 if(typeof meMax!=='function')return q;
 try{const m=meMax(n,q);if(Number.isFinite(m))return Math.max(0,Math.min(q,Math.floor(m)))}catch(err){}
 return 0;
}
function mePlanBox(n){
 if(!n||!meOnt())return '';
 const pat=mePats()[n],eligible=meEligible(n);
 if(!pat){
  if(!eligible)return `<div class="mePlanBox"><div class="mePlainHint">「${invEsc(n)}」是采集品或已安装设备，不支持样板编码；可直接在基地存取。</div></div>`;
  return `<div class="mePlanBox"><div class="mePlainHint">还没有「${invEsc(n)}」的样板。编码后即可在这里查看合成计划并下单。</div><div class="mePlanActs">${meBtn('gosection','去样板编码 ›','patterns',false,'primary mini')}</div></div>`;
 }
 const raw=Math.floor(Number(meQ)||0);
 if(raw<1)return `<div class="mePlanBox hot"><div class="mePlanTitle"><b>合成计划 · ${invEsc(n)}</b></div><div class="mePlainHint">请输入 1 到 1000 万之间的整数数量。</div></div>`;
 const {q,max}=meOrderQty(n);
 let p=null;
 try{p=typeof mePreview==='function'?mePreview(n,q):null}catch(err){p={error:'计划计算失败：'+(err&&err.message||err)}}
 if(!p)p={error:'暂时无法计算合成计划'};
 if(p.error)return `<div class="mePlanBox hot"><div class="mePlanTitle"><b>合成计划 · ${invEsc(n)} ×${fmt(q)}</b></div><div class="mePlanNotice">${invEsc(String(p.error))}</div><div class="mePlanActs">${meBtn('gosection','查看样板 ›','patterns',false,'line mini')}</div></div>`;
 const orderQ=q,blocked=max<q;
 const workers=(()=>{try{return typeof meWorkers==='function'?meWorkers():0}catch(err){return 0}})();
 const active=(()=>{try{return typeof meActive==='function'?meActive():0}catch(err){return 0}})();
 const mem=meMemBytes();
 const canOrder=meOnt()&&(mem>0||have('ME 合成 CPU'));
 const keepOk=canOrder&&have('ME 等级发射器');
 const bytes=Number(p.bytes)||0,secs=Number(p.seconds)||0;
 const mats=Array.isArray(p.materials)?p.materials:[];
 const steps=Array.isArray(p.steps)?p.steps:[];
 let missAny=0;
 const matHtml=mats.map(m=>{
  const need=Number(m.need)||0,stock=Number(m.stock)||0,make=Number(m.make)||0;
  const rawMiss=m.miss;
  const miss=typeof rawMiss==='boolean'?(rawMiss?Math.max(0,need-stock-make):0):(Number.isFinite(Number(rawMiss))?Math.max(0,Math.floor(Number(rawMiss))):0);if(miss>0)missAny++;
  return `<div class="meMatLine ${miss>0?'miss':''}">${book[m.n]?icon(m.n,18):''}<span class="meMatName">${invEsc(meFluidLabel(m.n))}</span><span class="meNeed">需 ${fmt(need)}</span><span class="meStock">· 有 ${fmt(stock)}</span>${make>0?`<span class="meMake">· 待制 ${fmt(make)}</span>`:''}${miss>0?`<span class="meMiss">· 缺 ${fmt(miss)}</span>`:'<span class="meEnough">· 足</span>'}${m.auto?'<span class="meAutoTag">自动</span>':''}</div>`;
 }).join('');
 const stepHtml=steps.map((s,i)=>{
  const r=by[s&&s.id],k=Number(s&&s.k)||0;if(!r)return '';
  return `<div class="meStep"><span class="meStepNo">${i+1}</span>${icon(r.out,18)}<span class="meStepName">${invEsc(r.out)} ×${fmt(k*(r.qty||1))}</span><small>· ${fmt(k)} 批</small><span class="meStepRecipe">${invEsc(r.label||r.req[0]||'手工')}</span></div>`;
 }).join('');
 return `<div class="mePlanBox${max<q?' hot':''}">
  <div class="mePlanTitle"><b>合成计划 · ${invEsc(n)} ×${fmt(q)}</b>${meBtn('maxq','按内存最大','',false,'line mini')}</div>
  <div class="mePlanStats">
   <span>预约内存 <em>${fmt(bytes)}</em> 字节</span>
   <span>串行用时 <em>${tm(secs)}</em></span>
   <span${max<q?' class="meStatWarn"':''}>本次可下单 <em>${fmt(max)}</em> / ${fmt(q)} 件</span>
   <span>并行 <em>${fmt(active)} / ${fmt(workers)}</em></span>
  </div>
  ${blocked?`<div class="mePlanNotice">合成内存不足：当前最多可下单 ${fmt(max)} 件。请点右上角「按内存最大」或调小数量；不会自动截断数量。</div>`:''}
  ${missAny?`<div class="mePlanNotice">有 ${fmt(missAny)} 种原料/流体存在缺口：仍可下单，订单会排队等到料后继续。</div>`:''}
  ${jigInfo(p.reusable)}
  ${matHtml?`<div class="meStepsTitle">层级原料 · 数量与缺失</div><div class="meMatList">${matHtml}</div>`:''}
  ${stepHtml?`<div class="meStepsTitle">配方树 · 叶 → 根</div><div class="meStepList">${stepHtml}</div>`:''}
  ${(!matHtml&&!stepHtml)?'<div class="mePlainHint">该物品可直接完成，无中间原料。</div>':''}
  <div class="mePlanActs">
   ${meBtn('confirm',`确认下单 ×${fmt(orderQ)}`,n,!canOrder||blocked||orderQ<1,'primary mini')}
   ${meBtn('keep','维持库存',n,!keepOk||orderQ<1,'line mini')}
   ${meBtn('gosection','补货上下限 ›','restock',false,'line mini')}
  </div>
  ${canOrder?'':`<div class="meHintLine">下单需要可用的 ME 合成 CPU（提供合成内存）。${meOnt()?'':'当前无网络权限。'}</div>`}
  <div class="meHintLine">下单为新增件数；维持库存把库存补到输入数量（下限至少为 1，可在「补货」设置）；缺原料/流体也可先下单排队。</div>
 </div>`;
}

// ── 样板管理 ───────────────────────────────────────────────
function mePatternSummary(){
 return `<div class="meSumLine"><span>已编码 <em>${fmt(meWrittenCount())}</em> 张</span><span>样板位 <em>${fmt(mePagesCount())}</em></span><span>空白样板 <em>${fmt(have('空白样板'))}</em></span><span>可编码 <em>${fmt(items.filter(n=>meEligible(n)).length)}</em> 项</span><span>${have('ME 样板终端')?'样板终端就绪':'未建 ME 样板终端'}</span></div>`;
}
function mePatternsView(){
 return `<div class="site meCard">
  <div class="meCardHead"><div><b class="meTitle">样板管理</b><div class="meSubLine">每个配方 1 张空白样板 · 每台接口 9 个样板位</div></div><div class="row wrap">${meBtn('gosection','物品终端 ›','items',false,'line mini')}</div></div>
  <p class="desc">先选物品与工艺，再编码。整链会把可自动完成的原料一并写入；编码前会展示接口与空白样板缺口，确认后才落盘。</p>
  <div id="mePatSum">${mePatternSummary()}</div>
 </div>
 <div id="mePatEditor">${mePatEditor()}</div>
 ${sortBar('pat','搜索可编码物品或已编码样板')}
 <div id="mePatList">${mePatList()}</div>`;
}
function mePatEditor(){
 const n=mePick;
 if(!n)return `<div class="site meCard meHint"><div class="empty">从下方选择物品，挑选工艺后编码样板。</div></div>`;
 const pat=mePats()[n],eligible=meEligible(n);
 const r=(meId&&by[meId]&&by[meId].out===n)?by[meId]:(pat&&by[pat]&&by[pat].out===n?by[pat]:(eligible?meRecipe(n):null));
 const canWrite=meOnt()&&here()&&have('ME 样板终端');
 const who=`<div class="meWho"><span class="meIcon">${icon(n,34)}</span><div><b class="meTitle">${meIsFav(n)?'<span class="meFav">★</span> ':''}${invEsc(n)}</b><div class="meSubLine">${pat?`已编码 · <em>${invEsc(meRLabel(pat))}</em>`:'未编码'}${eligible?'':' · 不可编码'}</div></div></div>`;
 if(!eligible&&!pat)return `<div class="site meCard"><div class="meCardHead">${who}<div class="row wrap">${button('item','百科 ›','line mini',n)}</div></div><p class="desc">采集品和已安装设备不支持样板编码。</p></div>`;
 if(!r)return `<div class="site meCard"><div class="meCardHead">${who}<div class="row wrap">${button('item','百科 ›','line mini',n)}</div></div><p class="desc">找不到该物品的可用配方。</p></div>`;
 let chainN='?';try{const c=mePattern(r.id,true,true);chainN=typeof c==='number'?c:'?'}catch(err){}
 return `<div class="site meCard">
  <div class="meCardHead">${who}<div class="row wrap">${button('item','百科 ›','line mini',n)}</div></div>
  <div class="row wrap smallgap">${(book[n]||[]).map(a=>meBtn('recipe',`${invEsc(a.label||a.req[0]||'手工')} ×${a.qty}`,a.id,false,a===r?'on mini':'line mini')).join('')}</div>
  ${recipeJigs(r)}${toolInfo(r,1)}
  <p class="desc">${r.req[0]||'徒手'} · ${Object.entries(r.cost).map(([n,q])=>liquids.includes(n)?fluidName(n)+' '+fmt(q*1000)+' L':n+' ×'+q).join('、')} → ${liquids.includes(r.out)?fluidName(r.out)+' '+fmt(r.qty*1000)+' L':r.out+' ×'+r.qty}</p>
  <div class="mePlanActs">
   ${meBtn('write',mePortEncoded(r.id)?(r.id===pat?'已设首选':'设为首选'):'编码 1 张',r.id,!canWrite,'primary mini')}
   ${meBtn('chain','编码整链 · '+chainN+' 张',r.id,!canWrite,'line mini')}
   ${pat?meBtn('erase','擦除首选',pat,!canWrite,'line mini'):''}
  </div>
  <p class="desc">${canWrite?'':(!here()?'编码与擦除需回到基地。':!meOnt()?'编码需可访问网络。':'编码需建成 ME 样板终端。')}空白样板 ${fmt(have('空白样板'))} 张。${pat&&by[pat]&&r.id!==by[pat].id?`当前样板使用「${invEsc(meRLabel(pat))}」，新工艺单独占用一张样板。`:''}</p>
 </div>`;
}
function mePatList(){
 let ns=items.filter(n=>meEligible(n)||meHas(n));
 ns=panelSort('pat',ns.slice());
 const pages=Math.max(1,Math.ceil(ns.length/24));mePatPage=Math.min(pages-1,Math.max(0,mePatPage));
 const rows=ns.slice(mePatPage*24,mePatPage*24+24).map(n=>{
  const pat=mePats()[n];
  return `<div class="mat meRow ${n===mePick?'okbg':''}">
   <button class="meRowMain" data-me="select" data-v="${invEsc(n)}">${icon(n,22)}<span class="grow"><span class="meName">${pat?'<span class="meOk">✓</span> ':''}${invEsc(n)}</span><span class="meMeta">${pat?`<span class="meOk">${invEsc(meRLabel(pat))}</span><span>${fmt(available(n))}</span>`:'<span>未编码</span>'}</span></span></button>
  </div>`;
 }).join('');
 return `<div class="mePager">${meBtn('patpage','‹ 上页','-1',!mePatPage)}<small>${fmt(ns.length)} 项 · ${mePatPage+1} / ${pages}</small>${meBtn('patpage','下页 ›','1',mePatPage+1===pages)}</div>${rows?`<div class="grid smallgap">${rows}</div>`:'<div class="empty">没有可编码的物品。</div>'}`;
}

// ── 合成监控 ───────────────────────────────────────────────
function meOrderCard(t){
 if(!t||!t.n)return '';
 const n=t.n,keep=!!t.keep,q=meSafeInt(t.q),low=Math.max(1,meSafeInt(t.low)),done=Math.max(0,meSafeInt(t.done));
 const stock=meStock(n),pend=mePendCount(n);
 const pendKnown=typeof pending==='function';
 const plan=t.plan&&typeof t.plan==='object'?t.plan:null;
 const bytes=plan?(Number(plan.bytes)||0):0,secs=plan?(Number(plan.seconds)||0):0,steps=plan&&Array.isArray(plan.steps)?plan.steps.length:0;
 const short=keep&&stock<low;
 const uid=t.uid;
 const finished=keep?(stock>=q&&pend<=0):(q>0&&done>=q);
 const why=String(t.why||'').trim();
 const warn=short||/缺|不足|无法|暂停|阻塞|等待/.test(why);
 const meta=keep
  ?`<div class="meOrderMeta"><span>库存 ${fmt(stock)} / 补至 ${fmt(q)}</span><span>下限 ${fmt(low)}</span><span>已产 ${fmt(done)}</span>${pendKnown?`<span>在制 ${fmt(pend)}</span>`:''}</div>${bar(stock,q)}`
  :`<div class="meOrderMeta"><span>已产 ${fmt(done)} / ${fmt(q)}</span><span>现有 ${fmt(stock)}</span>${pendKnown?`<span>在制 ${fmt(pend)}</span>`:''}${plan?`<span>串行 ${tm(secs)}</span>`:''}</div>${bar(done,q)}`;
 return `<div class="meOrder ${t.urgent?'urgent':''}">
  <div class="meOrderTop">
   <div class="row wrap">${book[n]?icon(n,22):''}<b>${keep?'补货':'新增'} · ${invEsc(n)} ×${fmt(q)}</b>${t.urgent?'<span class="tag test">置顶</span>':''}${short?'<span class="tag test">低于下限</span>':''}${finished?`<span class="tag okbg">${keep?'已达标':'已完成'}</span>`:''}</div>
   <div class="row wrap">${meBtn('priority',t.urgent?'取消置顶':have('ME 控制器')?'置顶':'置顶需控制器',uid,!have('ME 控制器'),'line mini')}${meBtn('cancel','取消',uid,false,'line mini')}</div>
  </div>
  ${meta}
  ${plan?.steps?.some(s=>by[s.id].reuse)?`<div class="meOrderMeta">${[...new Set(plan.steps.flatMap(s=>Object.keys(by[s.id].reuse||{})))].map(x=>`<span>${x} · 本单占用 ${S.jobs.filter(j=>j.ae===uid).reduce((v,j)=>v+(by[j.id].reuse?.[x]||0)*j.active,0)} / 基地共 ${have(x)}</span>`).join('')}</div>`:''}
  <div class="meOrderMeta"><span>预约内存 ${fmt(bytes)} 字节</span>${plan?`<span>计划 ${fmt(steps)} 步 · ${tm(secs)}</span>`:'<span>尚未生成计划</span>'}</div>
  <div class="meWhy ${warn&&!finished?'meWhyWarn':''}">${why?invEsc(why):(finished?(keep?'库存已达标，低于下限后继续补货':'已完成，等待从队列移除'):'等待调度')}</div>
 </div>`;
}
function meMonitor(){
 const list=meOrders(),active=list.filter(Boolean);
 const bytes=active.reduce((a,t)=>a+((t.plan&&Number(t.plan.bytes))||0),0);
 const workers=(()=>{try{return typeof meWorkers==='function'?meWorkers():0}catch(err){return 0}})();
 const usedActive=(()=>{try{return typeof meActive==='function'?meActive():0}catch(err){return 0}})();
 const mem=meMemBytes(),memUsed=meMemUsed();
 return `<div class="site meCard meMon">
  <div class="between wrap"><b class="meTitle">合成监控</b><small>${fmt(active.length)} 项订单 · 预约内存 ${fmt(bytes)} 字节</small></div>
  <div class="meStats">
   <span>并行<b>${fmt(usedActive)} / ${fmt(workers)}</b></span>
   <span>内存<b>${fmt(memUsed)} / ${fmt(mem)} 字节</b></span>
   <span>订单预约<b>${fmt(bytes)} 字节</b></span>
   <span>订单总数<b>${fmt(list.length)} 项</b></span>
  </div>
  ${mem>0?`<div class="meBar ${memUsed>=mem?'warn':''}"><i style="width:${Math.min(100,Math.max(0,100*memUsed/(mem||1)))}%"></i></div>`:''}
 </div>
 ${list.length?list.map(meOrderCard).join(''):'<div class="empty">尚无订单。在「物品」选中物品，查看合成计划后确认下单。</div>'}`;
}
function meRestockList(){
 const keepers=meOrders().filter(t=>t&&t.keep);
 return keepers.length?keepers.map(meOrderCard).join(''):'<div class="empty">还没有补货任务。</div>';
}

// ── 补货上下限 ─────────────────────────────────────────────
function meRestockDefaults(n){
 const t=meOrders().find(o=>o&&o.keep&&o.n===n);
 const q=t?Math.max(1,firstInt(t.q,16)):Math.max(16,Math.ceil(meStock(n)));
 const low=t?Math.max(1,Math.min(q,meSafeInt(t.low))):1;
 return {q,low};
}
function firstInt(x,d){const n=Number(x);return Number.isFinite(n)?Math.floor(n):d}
function meRestockView(){
 const pats=Object.keys(mePats());
 if(!pats.length)return `<div class="site meCard"><div class="empty">还没有可补货的样板。先在「样板」编码，再设置补货上下限。</div></div>`;
 if(!pats.includes(meRestock)){
  meRestock=(mePick&&pats.includes(mePick))?mePick:pats[0];
  const d=meRestockDefaults(meRestock);meRestockQ=d.q;meLow=d.low;
 }
 const pick=meRestock,stock=meStock(pick),cur=meOrders().find(o=>o&&o.keep&&o.n===pick);
 const mem=meMemBytes();
 const canKeep=meOnt()&&(mem>0||have('ME 合成 CPU'))&&have('ME 等级发射器');
 return `<div class="site meCard">
  <div class="meCardHead"><div><b class="meTitle">补货上下限</b><div class="meSubLine">库存低于下限时自动补至目标数量</div></div><div class="row wrap">${meBtn('gosection','样板管理 ›','patterns',false,'line mini')}</div></div>
  <p class="desc">补货需 ME 等级发射器与已编码样板，与新增下单共用内存与并行。低于下限触发，一次补到目标值；普通补货最多占用 80% 内存；有控制器可将订单置顶。</p>
  <div class="meForm">
   <label class="meField">物品<select data-me-change="restockpick">${pats.map(p=>`<option value="${invEsc(p)}" ${p===pick?'selected':''}>${invEsc(p)}</option>`).join('')}</select></label>
   <label class="meField">触发下限<input id="meLow" type="number" min="1" max="10000000" step="1" inputmode="numeric" value="${meLow}"></label>
   <label class="meField">补货目标<input id="meRestockQ" type="number" min="1" max="10000000" step="1" inputmode="numeric" value="${meRestockQ}"></label>
   ${meBtn('keeprestock','设置补货',pick,!canKeep,'primary mini')}
  </div>
  <div class="meSumLine"><span>当前库存 <em>${fmt(stock)}</em></span>${cur?`<span>现行补货：低于 <em>${fmt(Math.max(1,meSafeInt(cur.low)))}</em> → 补至 <em>${fmt(cur.q||0)}</em></span>`:'<span>尚无补货设置</span>'}</div>
  ${canKeep?'':'<p class="desc">设置补货需要：可访问网络、ME 合成 CPU（内存）与 ME 等级发射器。</p>'}
 </div>
 <div id="meRestockList">${meRestockList()}</div>`;
}

// ── 网络与自动化（保留原有：总线输入、自动装炉、无限水、纯流体、钻机） ──
function meAutomation(){
 const m=S.me,onto=meOnt();
 const bus=[['import','ME 输入总线','自动收取固体设施产物'],['fuel','ME 输出总线','自动装炉（缺燃料时补入）'],['pump','ME 流体接口','无限水入网']];
 return `<div class="site meCard">
  <div class="meSiteTitle"><h3>总线与接口</h3><small>自动运转，开关需要网络权限</small></div>
  ${bus.map(([k,n,txt])=>`<div class="meAutoRow"><div class="meAutoName">${button('item',n,'tool',n)}<small>${txt}</small></div>${meBtn('switch',(m[k]?'已开启':'已关闭'),k,!have(n)||!onto)}</div>`).join('')}
  <p class="meFluidNote">存入网络后配方直接取用；桶和储罐排空后保留容器。纯流体按 1 桶 = 1,000 L 计入网络。</p>
 </div>
  <div class="site meCard">
  <div class="meSiteTitle"><h3>网络流体</h3><small>${fmt(meWater())} / ${fmt(meCapN(true))} 桶</small></div>
  ${liquids.map(f=>{const net=m.fluid[f]||0,add=Math.max(0,available(f)-net);return `<div class="meAutoRow"><span class="meAutoName">${fluidName(f)} · 网络 ${fmt(net)} 桶</span>${meBtn('drain','转入 '+fmt(add)+' 桶',f,!here()||!have('ME 流体接口')||add<=0)}</div>`}).join('')}
  <p class="meFluidNote">转入会把随身或储罐中的纯流体搬入网络（1,000 L 记 1 桶，容器保留）；需回基地操作。</p>
 </div>`;
}
function drillPanel(){
 const on=have('矿石钻机'),access=meOnt();
 return `<div class="site meCard">
  <div class="meSiteTitle"><h3>定向采矿 · ${on} 台</h3>${button('item','矿石钻机 ›','line mini','矿石钻机')}</div>
  <p class="desc">每台每秒最多 4 件，每件 2,048 EU。只复采已采过的矿物，外出照常工作，满仓或缺电暂停。固定矿种不需要 ME；跟单模式按在线订单的缺口补矿，够用即停。</p>
  <div class="row wrap"><select id="meOre" aria-label="钻机目标" ${!on||!access?'disabled':''}><option value="">停止钻探</option><option value="跟单" ${S.me.ore==='跟单'?'selected':''} ${have('自动调度台')?'':'disabled'}>跟单补矿 · IV 调度</option>${items.filter(mineable).map(n=>`<option ${S.me.ore===n?'selected':''}>${invEsc(n)}</option>`).join('')}</select>${button('item','自动调度台 ›','line mini','自动调度台')}</div>
  ${access?'':'<p class="desc">外出需无线终端（异界与太空需量子网络桥）才能更改钻机目标。</p>'}
 </div>`;
}
function meNetworkView(){return `<div id="meBus">${meAutomation()}</div><div id="meDrill">${drillPanel()}</div>`}

// ── 指南 ───────────────────────────────────────────────────
function meGuide(open){
 const force=open||!have('ME 终端');
 const part=(...names)=>{const n=names.find(x=>items.includes(x)||have(x)||by[x]);return n?button('item',(have(n)?'✓ ':'')+n,have(n)?'okbg mini':'line mini',n):''};
 const parts=[
  ['接通网络',()=>['福鲁伊克斯水晶','陨石压印模具','压印器','硅压印模板','逻辑压印模板','运算压印模板','工程压印模板','能量接收器','ME 终端','ME 控制器'].map(n=>part(n)).join('')],
  ['扩展仓库',()=>[part('ME 驱动器','ME 驱动器'),part('1k 物品存储单元','1k 物品存储单元','1K ME 存储组件','ME 存储组件'),part('1k 流体存储单元','1k 流体存储单元','1k 流体存储组件','ME 流体存储组件')].join('')],
  ['编码与派单',()=>[part('ME 合成终端'),part('ME 样板终端'),part('空白样板'),part('ME 接口'),part('分子装配器'),part('ME 合成 CPU'),part('合成协处理器'),part('4K 合成存储器','4K 合成存储器','合成存储器')].join('')],
  ['持续补货',()=>[part('ME 等级发射器'),part('ME 输入总线'),part('ME 输出总线'),part('ME 流体接口'),part('矿石钻机')].join('')],
  ['扩展网络',()=>[part('并行处理单元','合成协处理器'),part('64 倍合成协处理器'),part('ME 合成卡'),part('ME 加速卡'),part('ME 源质总线'),part('致密智能线缆'),part('P2P 隧道'),part('无线终端'),part('量子网络桥'),part('大型分子装配器')].join('')]
 ];
 return `<details class="site meGuide" ${force?'open':''}><summary><b>接入指南 · 从第一颗晶体到自动生产</b></summary>
 <p class="desc">左键选中物品，用「取 / 存」按钮搬运随身，Shift+点击行把随身存回；右键图标查百科；中键或「单」查看合成计划，确认后下单。</p>
 <div id="meLessons" class="meLessons">${typeof meLessons==='function'?meLessons():''}</div>
 <div class="meGuideRules">
  <div class="meRule"><b>外出离线正常</b>已下单的合成与自动补货在离开基地、离线时照常推进。外出操作需要无线终端（异界与太空需量子网络桥），无权限时不展示库存。</div>
  <div class="meRule"><b>手工需分子装配器</b>标注「手工」的配方必须建成分子装配器才会自动执行；机加工仍占用现有机器。</div>
  <div class="meRule"><b>每配方 1 空白</b>每编码一个配方消耗 1 张空白样板，占 1 个样板位；擦除会退回空白样板。</div>
  <div class="meRule"><b>接口绑单机 9 位</b>每个 ME 接口绑定一台机器，提供 9 个样板位（P2P 隧道让已接入的同型号机器共享工艺）。</div>
  <div class="meRule"><b>CPU 提供内存</b>每台 ME 合成 CPU 自带 1K 合成内存；增配 4K 合成存储器等可扩容。内存不足时不会自动截断订单，可点「按内存最大」或减少数量。</div>
  <div class="meRule"><b>并行处理单元每个 +1</b>CPU 每加装 1 个并行处理单元（合成协处理器）增加 1 条并行，64 倍合成协处理器 +64 条；并行上限同时受机器台数与能源限制。</div>
 </div>
 <div class="meParts">${parts.map(([title,fn])=>`<h3 class="gap">${title}</h3><div class="row wrap smallgap">${fn()}</div>`).join('')}</div>
 <p class="desc">试试「木棍」→ 编码整链 → 下单 16 件。备好原木、样板与电力；手工配方由分子装配器完成，机加工仍占用现有机器。每次投料另耗 32 EU（合成卡减半）。纯流体按 1 桶 = 1,000 L 计入网络。</p>
</details>`;
}

// ── 顶部状态卡 ─────────────────────────────────────────────
function meStatus(){
 if(!have('ME 终端'))return `<section class="meState"><div class="meStateLine"><b><span class="meDot off"></span>等待接入 · ${fmt(S.eu)} EU</b></div><div class="meStats"><span>建成 ME 终端后启用网络检索、样板与合成</span></div></section>`;
 const m=S.me,onto=meOnt();
 if(!onto)return '<section class="meState">无远程访问权限 · 基地按原设置运行</section>';
 const workers=(()=>{try{return typeof meWorkers==='function'?meWorkers():0}catch(err){return 0}})();
 const active=(()=>{try{return typeof meActive==='function'?meActive():0}catch(err){return 0}})();
 const mem=meMemBytes(),used=meMemUsed(),written=meWrittenCount(),pages=mePagesCount();
 const state=!onto?'无权限 · 外出未带无线终端':!m.run?'调度已暂停':here()?'网络在线':'远程在线 · 自动运转';
 return `<section class="meState">
  <div class="meStateLine"><b><span class="meDot ${onto&&m.run?'':'off'}"></span>${state} · ${fmt(S.eu)} EU</b>${meBtn('switch',m.run?'暂停调度':'恢复调度','run',!onto)}</div>
  <div class="meStats">
   <span>并行<b>${fmt(active)} / ${fmt(workers)}</b></span>
   <span>内存 · 字节<b>${fmt(used)} / ${fmt(mem)}</b></span>
   <span>样板<b>${fmt(written)} / ${fmt(pages)} 位</b></span>
   <span>存储单元<b>${fmt(meDrivesN()-meSlotsFree())} / ${fmt(meDrivesN())}</b></span>
   <span>网络流体<b>${fmt(meWater())} / ${fmt(meCapN(true))} 桶</b></span>
   <span>网络仓容<b>+${fmt(meCapN())} 件</b></span>
  </div>
  ${mem>0?`<div class="meBar ${used>=mem?'warn':''}"><i style="width:${Math.min(100,Math.max(0,100*used/(mem||1)))}%"></i></div>`:''}
 </section>`;
}

// ── 组装与局部刷新 ─────────────────────────────────────────
function mePaint(ids){
 for(const id of ids||['meState','meEditor','meList','mePlan','meTasks','meBus','mePatEditor','mePatList','mePatSum']){
  if(!$(id))continue;
  if(id==='meState')set(id,meStatus());
  else if(id==='meEditor')set(id,meEditor());
  else if(id==='meList')set(id,meList());
  else if(id==='mePlan')set(id,mePlanBox(mePick));
  else if(id==='meTasks')set(id,meMonitor());
  else if(id==='meBus')set(id,meAutomation());
  else if(id==='mePatEditor')set(id,mePatEditor());
  else if(id==='mePatList')set(id,mePatList());
  else if(id==='mePatSum')set(id,mePatternSummary());
  else if(id==='meRestockList')set(id,meRestockList());
  else if(id==='meDrill')set(id,drillPanel());
 }
}
function meSelect(n,focusPlan){
 if(!n||!meOnt())return;
 if(mePick!==n){mePick=n;meId=''}
 mePaint(['meEditor','meList','mePlan','mePatEditor','mePatList']);
 if(focusPlan){const el=$('mePlan')||$('meEditor');if(el)el.scrollIntoView({block:'center',behavior:'smooth'})}
}
function terminal(){
 const head=`<div class="between meHead"><div><h2>AE 网络</h2><small>第二背包 · 存取、样板、合成与监控</small></div><div class="row">${button('tab','返回工厂','line mini',3)}</div></div>`;
 if(!have('ME 终端'))return `${head}<div id="meState">${meStatus()}</div>${meGuide(true)}${drillPanel()}`;
 if(!meOnt())return `${head}<div id="meState">${meStatus()}</div><div class="meLock"><span>${icon('无线终端',30)}</span><div><b>无法访问网络存储</b>已下单的合成与补货仍在后台自动运转；外出需要无线终端，异界与太空需要量子网络桥；回到基地后恢复完整操作。</div></div>${meGuide(true)}`;
 const tabs=`<div class="meTabs">${meSecs.map(([k,l])=>`<button class="${k===meSection?'on':''}" data-me="section" data-v="${k}">${l}</button>`).join('')}</div>`;
 let body='';
 if(meSection==='items')body=meItemsView();
 else if(meSection==='patterns')body=mePatternsView();
 else if(meSection==='ports')body=`<div id="mePortsWrap">${typeof mePortsView==='function'?mePortsView():'<div class="site meCard"><div class="empty">接口管理不可用。</div></div>'}</div>`;
 else if(meSection==='monitor')body=`<div id="meTasks">${meMonitor()}</div>`;
 else if(meSection==='restock')body=meRestockView();
 else if(meSection==='network')body=meNetworkView();
 else body=meGuide(true);
 return `${head}<div id="meState">${meStatus()}</div>${tabs}<div id="meBody">${body}</div>`;
}
let meLast=0;
function meLiveSet(id,html){const el=$(id);if(el&&el.innerHTML!==html)el.innerHTML=html}
function meLive(){
 if(!$('meState')||performance.now()-meLast<500)return;
 meLast=performance.now();
 if($('meState'))meLiveSet('meState',meStatus());
 if($('meTasks'))meLiveSet('meTasks',meMonitor());
 if($('meRestockList'))meLiveSet('meRestockList',meRestockList());
 if($('meEditor')&&mePick){const head=$('meEditor').querySelector('.meCardHead');if(head){const wrap=document.createElement('div');wrap.innerHTML=meEditor(true);const info=wrap.querySelector('.meCardHead').innerHTML;if(info!==head.innerHTML)head.innerHTML=info;const btns=wrap.querySelectorAll('.meTakeRow button');$('meEditor').querySelectorAll('.meTakeRow button').forEach((b,i)=>b.disabled=btns[i].disabled)}}
 if($('meBus'))meLiveSet('meBus',meAutomation());
 if($('meList'))meLiveSet('meList',meList());
 if($('mePlan'))meLiveSet('mePlan',mePlanBox(mePick));
 if(meSection==='patterns'&&$('center').querySelector('.jigInfo')){
  const r=by[meId]||meRecipe(mePick),card=$('center').querySelector('.jigInfo');
  if(r?.out===mePick&&r.reuse){const html=recipeJigs(r);if(card.outerHTML!==html)card.outerHTML=html}
 }
}

// ── 事件 ───────────────────────────────────────────────────
document.addEventListener('input',e=>{
 if(e.target.id==='meQty'){const n=Number(e.target.value);meQ=Number.isFinite(n)?n:0;if($('mePlan'))set('mePlan',mePlanBox(mePick));return}
 if(e.target.id==='meLow'){const n=Number(e.target.value);meLow=Number.isFinite(n)?Math.max(1,Math.min(10000000,Math.floor(n))):1;return}
 if(e.target.id==='meRestockQ'){const n=Number(e.target.value);meRestockQ=Number.isFinite(n)?Math.max(1,Math.min(10000000,Math.floor(n))):1;return}
});
document.addEventListener('change',e=>{
 if(e.target.id==='meOre'){if(!meOnt()||!have('矿石钻机'))return;const n=e.target.value;S.me.ore=mineable(n)||n==='跟单'&&have('自动调度台')?n:'';persist();return}
 if(e.target.dataset.meChange==='restockpick'){
  if(!meOnt())return;
  const n=e.target.value;if(!mePats()[n])return;
  meRestock=n;const d=meRestockDefaults(n);meRestockQ=d.q;meLow=d.low;center();
 }
});
document.addEventListener('mousedown',e=>{if(e.button===1&&e.target.closest&&e.target.closest('#meList .meRow,#mePatList .meRow'))e.preventDefault()});
document.addEventListener('auxclick',e=>{
 if(e.button!==1||dragonLock())return;
 const row=e.target.closest&&e.target.closest('#meList .meRow,#mePatList .meRow');
 if(!row)return;
 const btn=row.querySelector('[data-me="select"]'),v=btn&&btn.dataset.v;
 if(!v)return;
 e.preventDefault();
 meSelect(v,meSection!=='patterns');
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-me]');if(!el||dragonLock())return;
 const {me:a,v}=el.dataset,m=S.me;
 let msg='';
 if(a==='section'){meSection=v;center();return}
 if(a==='mode'){meMode=v;mePage=0;center();return}
 if(a==='page'){mePage+=Number(v);set('meList',meList());return}
 if(a==='patpage'){mePatPage+=Number(v);set('mePatList',mePatList());return}
 if(a==='select'){
  if(mePick!==v){mePick=v;meId=''}
  if(e.shiftKey&&here()&&bag(v)>0){const k=carry(v,bag(v),true);msg=k?`已存回 ${v} ×${fmt(k)}`:'仓库已满，无法存回';}
  persist();sidebar();mePaint(['meEditor','meList','mePlan','mePatEditor','mePatList']);
  if(msg)flash(msg);return;
 }
 if(a==='plan'){if(!meOnt())return;meSelect(v,true);return}
 if(a==='take1'||a==='take64'||a==='takeAll'||a==='store1'||a==='store64'||a==='storeAll'){
  if(!meOnt())return;
  if(mePick!==v){mePick=v;meId=''}
  const take=a.startsWith('take');let k=0;
  if(!here())msg='随身存取需回基地';
  else{
   const want=take?(a==='take1'?1:a==='take64'?64:stored(v)):(a==='store1'?1:a==='store64'?64:bag(v));
   k=want>0?carry(v,want,!take):0;
   msg=k?`已${take?'取出':'存回'} ${v} ×${fmt(k)}`:(take?'仓库里没有可取库存，或背包已满':'随身没有可存回数量，或仓库已满');
  }
  persist();sidebar();mePaint(['meEditor','mePlan','meList','meState']);flash(msg);return;
 }
 if(a==='fav'){
  if(!meOnt())return;
  const list=meFavs(),i=list.indexOf(v);
  if(i>=0){list.splice(i,1);msg='已取消收藏'}else{list.push(v);msg='已收藏'}
  persist();sidebar();mePaint(['meEditor','meList','mePatEditor']);flash(msg);return;
 }
 if(a==='recipe'){if(!meOnt())return;meId=v;mePaint(['mePatEditor']);return}
 if(a==='maxq'){
  if(!meOnt()||!mePick)return;
  let max=0;try{const x=typeof meMax==='function'?meMax(mePick,10000000):NaN;if(Number.isFinite(x))max=Math.max(0,Math.min(10000000,Math.floor(x)))}catch(err){max=0}
  if(max<1){flash('合成内存不足，当前无法预约新订单');return}
  meQ=max;const inp=$('meQty');if(inp)inp.value=meQ;
  set('mePlan',mePlanBox(mePick));flash('已填入最大可下单数量 '+fmt(max));return;
 }
 if(a==='confirm'||a==='keep'){
  if(!meOnt())return;
  if(mePick!==v){mePick=v;meId=''}
  const raw=Math.floor(Number(meQ)||0);
  if(raw<1||raw>10000000){flash('请输入 1 到 1000 万之间的整数');return}
  if(typeof meRequest!=='function'){flash('下单接口尚未就绪');return}
  if(a==='keep')msg=have('ME 等级发射器')?meRequest(v,raw,true,raw):'维持库存需要 ME 等级发射器';
  else{
   const o=meOrderQty(v);
   if(o.max<raw){flash(`合成内存不足：当前最多可下单 ${fmt(o.max)} 件，请点「按内存最大」或调小数量`);return}
   msg=meRequest(v,raw,false);
  }
  persist();sidebar();mePaint(['meState','meEditor','mePlan','meList','meTasks']);flash(msg||'已提交');return;
 }
 if(a==='keeprestock'){
  if(!meOnt())return;
  const n=meRestock,q=Math.floor(Number(meRestockQ)||0),low=Math.floor(Number(meLow)||0);
  if(!mePats()[n]){flash('请先编码该物品的样板');return}
  if(!have('ME 等级发射器')){flash('补货需要 ME 等级发射器');return}
  if(!(q>=1&&q<=10000000)){flash('补货目标需为 1 到 1000 万的整数');return}
  if(!(low>=1&&low<=10000000)){flash('下限至少为 1，且不超过 1000 万');return}
  if(low>q){flash('下限不能高于补货目标');return}
  if(typeof meRequest!=='function'){flash('补货接口尚未就绪');return}
  msg=meRequest(n,q,true,low);persist();sidebar();center();flash(msg||'已设置补货');return;
 }
 if(a==='editrestock'){
  const n=v;if(!mePats()[n])return;
  meRestock=n;const d=meRestockDefaults(n);meRestockQ=d.q;meLow=d.low;center();return;
 }
 if(a==='write'||a==='chain'){
  if(!meOnt())return;
  if(!here()){flash('编码样板需回到基地');return}
  if(!have('ME 样板终端')){flash('需在基地建成 ME 样板终端');return}
  if(typeof meDeployInfo!=='function'){flash('样板部署接口尚未就绪');return}
  const chain=a==='chain';let info=null;
  try{info=meDeployInfo(v,chain)}catch(err){info=null}
  if(!info||typeof info!=='object'){flash('无法生成部署预览');return}
  meDeploy={id:v,chain};
  const need=Number(info.need)||0,miss=!!info.missing;
  const foot=miss?meBtn('deployPartial','仅部署可用部分',v,false,'primary mini'):meBtn('deploy','确认部署',v,false,'primary mini');
  dialog('编码样板 · '+invEsc(by[v]?.out||''),`${info.html||''}<div class="meSumLine"><span>需新增样板 <em>${fmt(need)}</em> 张</span>${info.ports!=null?`<span>还需接口 <em>${fmt(Number(info.ports)||0)}</em></span>`:''}<span>${miss?'<b class="rust">存在缺口，只能部分部署</b>':'<b class="ok">可完整部署</b>'}</span></div><p class="desc">确认部署会消耗空白样板并占用接口样板位；擦除会退回空白样板。</p><div class="meDeployFoot"><div class="row wrap">${foot}<button class="line mini" data-a="close">取消</button></div></div>`,'meCodeDlg');
  return;
 }
 if(a==='deploy'||a==='deployPartial'){
  if(!meDeploy||!meOnt())return;
  const {id,chain}=meDeploy,partial=a==='deployPartial';
  if(typeof mePattern!=='function'){flash('样板部署接口尚未就绪');return}
  let res='';try{res=mePattern(id,chain,false,partial)}catch(err){res='部署失败：'+(err&&err.message||err)}
  meDeploy=null;const modal=$('modal');if(modal&&modal.open)modal.close();
  persist();sidebar();mePaint(['meState','meEditor','mePlan','meList','mePatEditor','mePatList','meTasks','mePatSum']);
  flash(res||'已处理');return;
 }
 if(a==='erase'){
  if(!meOnt())return;
  if(!here()){flash('擦除样板需回到基地');return}
  if(!have('ME 样板终端')){flash('需在基地建成 ME 样板终端');return}
  if(typeof meErase!=='function'){flash('样板擦除接口尚未就绪');return}
  let res='';try{res=meErase(v)}catch(err){res='擦除失败：'+(err&&err.message||err)}
  persist();sidebar();mePaint(['meState','meEditor','mePlan','meList','mePatEditor','mePatList','meTasks','mePatSum']);
  flash(res||'已擦除');return;
 }
 if(a==='priority'||a==='cancel'){
  if(!meOnt())return;
  let res='';
  const uid=/^-?\d+$/.test(String(v))?Number(v):v;
  try{res=a==='priority'?(typeof mePriority==='function'?mePriority(uid):'优先接口尚未就绪'):(typeof meCancel==='function'?meCancel(uid):'取消接口尚未就绪')}catch(err){res='操作失败：'+(err&&err.message||err)}
  persist();sidebar();
  if(meSection==='restock')center();else mePaint(['meState','meEditor','mePlan','meList','meTasks']);
  flash(res||'已处理');return;
 }
 if(a==='switch'){
  if(!meOnt())return;
  if(v==='run'){m.run=!m.run;msg=m.run?'调度已恢复':'调度已暂停'}
  else{
   const need=v==='import'?'ME 输入总线':v==='fuel'?'ME 输出总线':v==='pump'?'ME 流体接口':'';
   if(!need||!have(need))return;
   m[v]=!m[v];msg=(m[v]?'已开启':'已关闭')+' · '+(v==='import'?'自动收取产物':v==='fuel'?'自动装炉':'无限水入网');
  }
  persist();sidebar();mePaint(['meState','meBus']);flash(msg);return;
 }
 if(a==='drain'){
  if(!meOnt())return;
  if(!here()){flash('流体转入需回基地');return}
  if(typeof meTransfer!=='function'){flash('流体接口尚未就绪');return}
  let res='';try{res=meTransfer(v)}catch(err){res='转入失败：'+(err&&err.message||err)}
  persist();sidebar();mePaint(['meBus','meState','meList','meEditor','mePlan']);flash(res||'已处理');return;
 }
 if(a==='gosection'){
  if(v==='restock'&&mePick&&mePats()[mePick]){meRestock=mePick;const d=meRestockDefaults(mePick);meRestockQ=d.q;meLow=d.low}
  meSection=v;center();return;
 }
 if(a==='open'){
  if(!have('ME 终端'))return;
  mePick=v;meId=by[sel]?.out===v?sel:'';
  if((!mePats()[v]||meId&&mePats()[v]!==meId)&&meEligible(v)){meSection='patterns';tab=6;center();return}
  meSection='items';tab=6;center();
  requestAnimationFrame(()=>{const x=$('mePlan')||$('meEditor');if(x)x.scrollIntoView({block:'center',behavior:'smooth'})});
  return;
 }
});
