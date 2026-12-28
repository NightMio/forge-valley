// 百科独立于生产页和存档。浏览、换工艺、调整层数都不触发投料。
const wiki=$('wiki'),wikiPages=[],wikiSorted=[...wikiNames].sort((a,b)=>b.length-a.length);
const WIKI_ZOOM_PRESETS=[.35,.5,.75,1,1.25],WIKI_ZOOM_MIN=.25,WIKI_ZOOM_MAX=2;
const wikiCollator=(()=>{try{return new Intl.Collator('zh-Hans-CN',{numeric:true,sensitivity:'base'})}catch(e){return{compare:(a,b)=>a.localeCompare(b)}}})();
let entry,diagram,selectedNode,wikiSort='default';
function wikiOpen(n,id='',qty=1,tree=false){
 if(!wikiNames.includes(n)||dragonLock())return;
 if(wiki.open&&entry){rememberWiki();wikiPages.push(entry)}else wikiPages.length=0;
 entry={n,tree:tree&&!map[n]&&!!book[n],layer:1,qty,choices:by[id]?.out===n?{[n]:id}:{},zoom:1,pan:null,savedPan:undefined,focus:n};
 if(!wiki.open){wiki.showModal();$('wquery').value='';$('wgroup').value='';wikiResults()}
 wiki.classList.remove('browse');wikiRender()
}
function rememberWiki(){entry.scroll=$('wpage').scrollTop;entry.savedPan=entry.pan?{...entry.pan}:undefined}
// 搜索目录：默认按词条原有顺序；可按名称（中文拼音、数字自然序）或持有数量正逆排序。
function wikiResults(){
 const q=$('wquery').value.trim().toLowerCase(),kind=$('wgroup').value;
 const list=wikiNames.filter(n=>n.toLowerCase().includes(q)&&(!kind||(kind==='地区'?land[n]:kind==='生物'?fauna[n]||n==='星砂翼龙':kind==='设备'?installed(n):kind==='工具'?tools[n]:book[n]?.some(r=>groups[r.group]===kind))));
 if(wikiSort!=='default'){
  const byName=(a,b)=>wikiCollator.compare(a,b),byQty=n=>items.includes(n)?available(n):0;
  list.sort((a,b)=>{if(wikiSort==='name-asc')return byName(a,b);if(wikiSort==='name-desc')return byName(b,a);const d=byQty(a)-byQty(b);return d?(wikiSort==='qty-asc'?d:-d):byName(a,b)})
 }
 $('wcount').textContent=`${list.length} 条`;
 $('wlist').innerHTML=list.map(n=>{const own=items.includes(n);return `<button data-entry="${n}" class="${n===entry.n?'active':''}">${icon(n,24)}<span class="wliname">${n}</span>${own?`<small class="wliqty" title="持有 ${fmt(available(n))}">${fmt(available(n))}</small>`:''}</button>`}).join('')||'<p class="pad">没有匹配的条目</p>'
}
function wikiRender(){const {n,tree}=entry,material=!!book[n],hasTree=material&&!map[n];
 wiki.querySelector('[data-w=back]').disabled=!wikiPages.length;
 for(let b of $('wlist').children)b.classList.toggle('active',b.dataset.entry===n);
 const categoryText=material?groups[book[n][0].group]:land[n]?'地区':'生物';
 const zoomOptions=WIKI_ZOOM_PRESETS.map(x=>`<option value="${x}" ${Math.abs(x-entry.zoom)<.004?'selected':''}>${Math.round(x*100)}%</option>`).join('');
 $('wpage').innerHTML=`<div class="between wrap wtitle"><div class="row"><span class="titleart">${icon(n,43)}</span><div><small>${categoryText}${material?'　/　'+(jigs.has(n)?'基地工装 · 不占背包':installed(n)?'设施 · 不占背包':tanks[n]?'空 1 / 有液 64':'容量 '+unit(n)+' / 件')+'　/　持有 '+fmt(available(n)):''}</small><h2>${n}</h2></div></div>${hasTree?`<div class="row options"><button data-w="info" class="${tree?'':'on'}">介绍与数值</button><button data-w="tree" class="${tree?'on':''}">配方树 ↗</button></div>`:''}</div>`+(tree?`<div class="wbar row wrap"><label>目标数量 <input type="number" min="1" max="999999" id="wamount" value="${entry.qty}"></label><div class="row"><button data-w="minus" aria-label="收起一层">−</button><b id="wdepth"></b><button data-w="plus" aria-label="展开一层">＋</button></div><div class="row wzoom"><button data-w="zoom-out" title="缩小画布" aria-label="缩小画布">缩小</button><select id="wzoom" aria-label="配方树缩放">${zoomOptions}</select><button data-w="zoom-in" title="放大画布" aria-label="放大画布">放大</button></div><button data-w="reset" title="恢复 100% 并重新居中">复位</button><button data-w="home">定位目标</button></div><div id="wgraph"></div>`:material?`<div class="wintro">${wikiSummary(n)}</div>${wikiFacts(n)}`:wikiField(n));
 if(tree)wikiDraw();$('wpage').scrollTop=entry.scroll||0
}
function wikiDraw(keep=false){
 const old=$('wview'),prev=keep?old?.querySelector('.chosen')?.getBoundingClientRect():null;
 const g=diagram=materialGraph(entry.n,entry.qty,entry.layer,entry.choices),layout=graphLayout(g);
 entry.layer=g.depth;selectedNode=g.nodes.find(v=>v.n===entry.focus)||g.nodes[0];entry.focus=selectedNode.n;
 $('wdepth').textContent=`${g.depth} / ${g.max} 层`;
 wiki.querySelector('[data-w=minus]').disabled=g.depth===0;wiki.querySelector('[data-w=plus]').disabled=g.depth===g.max;
 const {width,height,coords,lines}=layout;
 $('wgraph').innerHTML=`<div id="wview" tabindex="0" aria-label="材料关系图，可拖动平移、滚轮以指针为锚点缩放、双指捏合缩放"><div id="wstage" class="wstage" style="width:${width}px;height:${height}px"><svg width="${width}" height="${height}" aria-hidden="true">${lines.map((d,i)=>`<path d="${d}" data-edge="${i}" ${g.edges[i].reuse?'class="jigline"':''}/>`).join('')}</svg>${g.nodes.map(v=>{
  const a=coords.get(v);return `<button class="wnode ${v===g.nodes[0]?'root':v.reusable?'jig':map[v.n]?'raw':''}" style="left:${a.x}px;top:${a.y-36}px" data-node="${v.n}" title="${v.n} · 单击看分配，按住拖动可平移画布，右键查百科"><span>${icon(v.n,21)} ${v.n}</span><strong>×${fmt(v.need)}</strong>${v.parents.length>1?`<i>${v.parents.length} 处共用</i>`:''}<small>${v.reusable?'不消耗 · ':''}${v.batches?(v.r.req[0]||'徒手')+' · '+fmt(v.batches)+' 批':map[v.n]?'基础材料':graphInputs(v.r).length?'待展开':'无耗材'}</small></button>`
 }).join('')}</div></div><div id="winspect"></div><div class="between wrap"><h3>${g.depth===g.max?'基础材料合计':'当前层待备材料'} · ${g.leaves.length} 种</h3><small>按整批计算，不扣库存</small></div><div class="refs wtotals">${g.leaves.map(v=>`<button data-locate="${v.n}">${icon(v.n,21)} ${v.n}${v.reusable?'（不消耗）':''} <em>×${fmt(v.need)}</em></button>`).join('')}</div><p class="note">＋ 展开一层，− 收起一层；拖动画布平移，滚轮以指针为锚点连续缩放，触屏可单指拖动、双指捏合，「复位」恢复 100% 视野。同名材料共用一个节点，按首次出现的层数展开；汇总后再按批次取整。虚线表示工装，不消耗，按串行所需的最大数量备齐一次；并行时每个工位需单独一套。不含设备建材、工具磨损和额外燃料。单击节点查看去向、切换工艺，右键查百科。</p>`;
 const view=$('wview');
 if(!keep)entry.pan=entry.savedPan?{...entry.savedPan}:null;
 if(!entry.pan)wikiFitView();
 wikiApplyView();
 wikiInspect(selectedNode);
 // 展开/收起时让焦点节点的屏幕位置保持不变，避免大图把目标挤出视野。
 if(prev){const now=view.querySelector('.chosen')?.getBoundingClientRect();if(now){entry.pan.x+=prev.left-now.left;entry.pan.y+=prev.top-now.top;wikiApplyView()}}
}
// 画布视图：entry.pan 为世界层左上角在视口内的偏移（像素），entry.zoom 为连续缩放倍率。
function wikiApplyView(){
 const st=$('wstage');if(!st||!entry||!entry.pan)return;
 st.style.transform=`translate(${entry.pan.x}px,${entry.pan.y}px) scale(${entry.zoom})`;
 wikiSyncZoomUI()
}
function wikiSyncZoomUI(){
 const s=$('wzoom');if(!s||!entry)return;
 const z=entry.zoom,hit=WIKI_ZOOM_PRESETS.find(x=>Math.abs(x-z)<.004),cur=s.querySelector('option[data-custom]');
 if(hit!=null){if(cur)cur.remove();s.value=String(hit);return}
 let o=cur;
 if(!o){o=document.createElement('option');o.dataset.custom='1';o.value='custom';s.appendChild(o)}
 o.textContent=`${Math.round(z*100)}%`;s.value='custom'
}
// 初始/复位视野：图窄时水平居中，宽时从最左列看起；纵向居中于图高，根节点始终落在视口内。
function wikiFitView(){
 const vp=$('wview'),st=$('wstage');if(!vp||!st||!entry)return;
 const vw=vp.clientWidth,vh=vp.clientHeight,W=st.offsetWidth,H=st.offsetHeight,z=entry.zoom;
 if(!vw||!vh){entry.pan={x:0,y:0};return}
 entry.pan={x:W*z<vw?(vw-W*z)/2:0,y:(vh-H*z)/2}
}
// 以屏幕坐标（默认视口中心）为锚点连续缩放，锚点下的世界坐标保持不动。
function wikiZoomAt(z,clientX,clientY){
 const vp=$('wview');if(!vp||!entry)return;
 if(!entry.pan)wikiFitView();
 z=Math.min(WIKI_ZOOM_MAX,Math.max(WIKI_ZOOM_MIN,z));
 const r=vp.getBoundingClientRect();
 const ax=(clientX??r.left+r.width/2)-r.left-vp.clientLeft,ay=(clientY??r.top+r.height/2)-r.top-vp.clientTop;
 const wx=(ax-entry.pan.x)/entry.zoom,wy=(ay-entry.pan.y)/entry.zoom;
 entry.zoom=z;entry.pan.x=ax-wx*z;entry.pan.y=ay-wy*z;
 wikiApplyView()
}
function wikiZoomStep(m){const vp=$('wview');if(!vp||!entry)return;const r=vp.getBoundingClientRect();wikiZoomAt(entry.zoom*m,r.left+r.width/2,r.top+r.height/2)}
function wikiResetView(){if(!entry)return;entry.zoom=1;entry.pan=null;entry.savedPan=undefined;wikiFitView();wikiApplyView()}
// 把节点平移到视口中央（不重建 DOM，保留当前缩放）。
function wikiLocate(v){
 const vp=$('wview'),st=$('wstage');if(!vp||!st||!entry||!v)return;
 if(!entry.pan)entry.pan={x:0,y:0};
 const b=[...st.querySelectorAll('[data-node]')].find(x=>x.dataset.node===v.n);if(!b)return;
 entry.pan.x=vp.clientWidth/2-(b.offsetLeft+b.offsetWidth/2)*entry.zoom;
 entry.pan.y=vp.clientHeight/2-(b.offsetTop+b.offsetHeight/2)*entry.zoom;
 wikiApplyView()
}
function wikiInspect(v,locate=false){
 selectedNode=v;entry.focus=v.n;const g=diagram,related=new Set([v.n]);
 for(const e of wiki.querySelectorAll('[data-edge]')){let edge=g.edges[e.dataset.edge],on=edge.to===v||edge.from===v;e.classList.toggle('on',on);if(on){related.add(edge.from.n);related.add(edge.to.n)}}
 for(const b of wiki.querySelectorAll('[data-node]')){const n=b.dataset.node;b.classList.toggle('chosen',n===v.n);b.classList.toggle('related',related.has(n))}
 if(locate)wikiLocate(v);
 const r=v.r,link=(n,q,reuse)=>`<button data-locate="${n}">${n} ×${fmt(q)}${reuse?'（不消耗）':''}</button>`;
 const select=book[v.n].length>1?`<select id="wrecipe" aria-label="切换所选材料工艺">${book[v.n].map(a=>`<option value="${a.id}" ${a===r?'selected':''}>${wikiTitle(a)} · ${lootText(a.cost)} → ${a.qty}${hasTools(a)?'':'（缺条件）'}</option>`).join('')}</select>`:'';
 $('winspect').innerHTML=`<div class="row wrap"><b>${v.n} ×${fmt(v.need)}</b>${wikiLink(v.n,'查看词条 ›')}${select}</div>${v.reusable?'<p>可复用工装 · 不消耗。同一件可以依次服务不同工序，不能同时借给两个工位。</p>':''}${v.batches?`<p>${r.req[0]||'徒手'} · ${r.qty} 件/批 × ${fmt(v.batches)} 批，产出 ${fmt(v.batches*r.qty)}，余 ${fmt(v.extra)}。${r.req.length>1?'另需 '+r.req.slice(1).join('、')+'。':''}</p>`:map[v.n]?'基础材料 · '+map[v.n]:graphInputs(r).length?'本层暂不拆分，按 ＋ 继续展开。':'不消耗原料。需要 '+r.req.map(n=>n+(tools[n]?'（每批扣 1 点耐久）':'')).join('、')+'。'}${v.parents.length?'<div>用于　'+v.parents.map(e=>link(e.from.n,e.amount,e.reuse)).join(v.reusable?' · ':' ＋ ')+'</div>':''}${v.children.length?'<div>用料　'+v.children.map(e=>link(e.to.n,e.amount,e.reuse)).join('　')+'</div>':''}`
}
$('wgroup').innerHTML='<option value="">全部分类</option>'+['设备','工具',...groups,'地区','生物'].map(s=>`<option>${s}</option>`).join('');
if(!$('wsort'))$('wquery').insertAdjacentHTML('afterend','<div class="row wsort"><label for="wsort">排序</label><select id="wsort" aria-label="百科目录排序"><option value="default">默认顺序</option><option value="name-asc">名称正序 ↑</option><option value="name-desc">名称逆序 ↓</option><option value="qty-asc">数量正序 ↑</option><option value="qty-desc">数量逆序 ↓</option></select></div>');
$('wsort').value=wikiSort;$('wsort').onchange=e=>{wikiSort=e.target.value;wikiResults()};
$('wquery').oninput=$('wgroup').onchange=wikiResults;
$('wquery').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('wlist').querySelector('button')?.click()};
wiki.addEventListener('change',e=>{const el=e.target;
 if(el.id==='wamount'){entry.qty=Math.min(999999,Math.max(1,Math.trunc(+el.value)||1));el.value=entry.qty;wikiDraw(true)}
 if(el.id==='wrecipe'){entry.choices[selectedNode.n]=el.value;wikiDraw(true)}
 if(el.id==='wzoom'){const z=+el.value;if(Number.isFinite(z)&&z>0){entry.zoom=Math.min(WIKI_ZOOM_MAX,Math.max(WIKI_ZOOM_MIN,z));if(!entry.pan)wikiFitView();wikiInspect(selectedNode,true)}}
});
wiki.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;
 const {entry:n,w,node,locate}=b.dataset;
 if(n)return wikiOpen(n);
 if(node||locate)return wikiInspect(diagram.nodes.find(v=>v.n===(node||locate)),!!locate);
 if(w==='close')wiki.close();
 if(w==='search'){wiki.classList.toggle('browse');$('wquery').focus()}
 if(w==='back'&&wikiPages.length){entry=wikiPages.pop();wiki.classList.remove('browse');wikiRender()}
 if(w==='home')wikiInspect(diagram.nodes[0],true);
 if(w==='zoom-in')wikiZoomStep(1.25);
 if(w==='zoom-out')wikiZoomStep(.8);
 if(w==='reset')wikiResetView();
 if(w==='tree'||w==='info'){rememberWiki();entry.tree=w==='tree';entry.scroll=0;wikiRender()}
 if(w==='plus'||w==='minus'){entry.layer+=w==='plus'?1:-1;wikiDraw(true)}
});
// 优先解析指针实际落到的词，避免同一行的多个材料都跳到第一个。
function wikiHit(e){
 const el=e.target,b=el.closest('button'),d=b?.dataset||{};
 if(el.closest('input,select,textarea'))return;
 if(d.entry||d.node||d.locate||d.book)return d.entry||d.node||d.locate||d.book;
 if(d.a==='recipe')return by[d.v.split('@')[0]]?.out;
 if(d.a==='target')return (goals[+d.v]||sides[+d.v-goals.length])?.[0];
 if(d.a==='item')return d.v;
 if(d.a==='do')return by[d.v.split('@')[0]]?.out;
 if(el.closest('.name,.titleart'))return el.closest('.row')?.querySelector('img')?.dataset.wiki;
 if(el.dataset.wiki)return el.dataset.wiki;
 const caret=document.caretPositionFromPoint?.(e.clientX,e.clientY),range=caret?null:document.caretRangeFromPoint?.(e.clientX,e.clientY),text=caret?.offsetNode||range?.startContainer,pos=caret?.offset??range?.startOffset;
 if(text?.nodeType===3&&el.contains(text))for(const name of wikiSorted){const start=text.data.lastIndexOf(name,pos);if(start>=0&&start+name.length>=pos)return name}
 if(d.v&&wikiNames.includes(d.v))return d.v;
 return el.closest('.job')?.dataset.wiki||el.closest('[data-facility]')?.dataset.facility||el.closest('.mat,.stock,.flex,.beast,.sidecard')?.querySelector('img')?.dataset.wiki
}
document.addEventListener('contextmenu',e=>{
 if(dragonLock())return;const n=wikiHit(e);if(!wikiNames.includes(n))return;e.preventDefault();
 const r=by[e.target.closest('button[data-a=recipe]')?.dataset.v.split('@')[0]];
 wikiOpen(n,r?.id||(tab===4&&by[sel]?.out===n?sel:''))
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(!b||dragonLock())return;
 const n=b.dataset.book||(tab===4?by[sel].out:current()?.r.out)||'工作台';
 const r=tab===4&&by[sel].out===n?by[sel]:current()?.r.out===n?current()?.r:best(n);
 wikiOpen(n,r.id,b.dataset.tree&&tab===4?count*r.qty:1,!!b.dataset.tree)
});
// 配方树画布手势：鼠标/单指拖动平移，滚轮以指针为锚点连续缩放，双指捏合缩放。
// 轻点不越过阈值，节点按钮的原生 click 与右键菜单照常触发；拖动/捏合后只拦截紧随其后的那一次 click。
const wikiPointers=new Map();
let wikiDrag=null,wikiPinch=null,wikiClickBlock=0;
function wikiPointerDown(e){
 const vp=e.target instanceof Element?e.target.closest('#wview'):null;
 if(!vp||!entry||!entry.pan)return;
 if(e.pointerType==='mouse'&&e.button!==0)return;
 if(wikiPointers.size===0)wikiClickBlock=0;
 wikiPointers.set(e.pointerId,{x:e.clientX,y:e.clientY,type:e.pointerType});
 if(wikiPointers.size===1){
  wikiPinch=null;
  wikiDrag={id:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,type:e.pointerType}
 }else{
  if(wikiDrag?.moved)wikiClickBlock=performance.now()+300;
  wikiDrag=null;
  if(wikiPointers.size===2)wikiPinchStart(vp)
 }
}
function wikiPinchStart(vp){
 const pts=[...wikiPointers.values()].slice(0,2);if(pts.length<2)return;
 const r=vp.getBoundingClientRect(),cx=(pts[0].x+pts[1].x)/2,cy=(pts[0].y+pts[1].y)/2;
 const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1;
 // 记录起始双指中点的世界坐标；缩放与移动两指中点时始终把它固定在指尖之间。
 wikiPinch={dist,zoom:entry.zoom,worldX:(cx-r.left-entry.pan.x)/entry.zoom,worldY:(cy-r.top-entry.pan.y)/entry.zoom}
}
function wikiPointerMove(e){
 const p=wikiPointers.get(e.pointerId);if(!p)return;
 p.x=e.clientX;p.y=e.clientY;
 const vp=$('wview');if(!vp||!entry||!entry.pan)return;
 if(wikiPinch){
  if(wikiPointers.size<2)return;
  const pts=[...wikiPointers.values()].slice(0,2);
  const cx=(pts[0].x+pts[1].x)/2,cy=(pts[0].y+pts[1].y)/2;
  const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y)||1;
  const r=vp.getBoundingClientRect();
  const z=Math.min(WIKI_ZOOM_MAX,Math.max(WIKI_ZOOM_MIN,wikiPinch.zoom*dist/wikiPinch.dist));
  entry.zoom=z;entry.pan.x=cx-r.left-wikiPinch.worldX*z;entry.pan.y=cy-r.top-wikiPinch.worldY*z;
  wikiApplyView();if(e.cancelable)e.preventDefault();return
 }
 if(!wikiDrag||wikiDrag.id!==e.pointerId)return;
 if(!wikiDrag.moved){
  const th=wikiDrag.type==='mouse'?4:8;
  if(Math.hypot(e.clientX-wikiDrag.startX,e.clientY-wikiDrag.startY)<th)return;
  wikiDrag.moved=true;vp.classList.add('panning');
  entry.pan.x+=e.clientX-wikiDrag.startX;entry.pan.y+=e.clientY-wikiDrag.startY
 }else{
  entry.pan.x+=e.clientX-wikiDrag.lastX;entry.pan.y+=e.clientY-wikiDrag.lastY
 }
 wikiDrag.lastX=e.clientX;wikiDrag.lastY=e.clientY;
 wikiApplyView();if(e.cancelable)e.preventDefault()
}
function wikiPointerUp(e){
 if(!wikiPointers.has(e.pointerId))return;
 wikiPointers.delete(e.pointerId);
 const vp=$('wview');
 if(wikiPinch){
  wikiClickBlock=performance.now()+300;wikiPinch=null;
  if(wikiPointers.size>=2){if(vp)wikiPinchStart(vp)}
  else if(wikiPointers.size===1){
   const [id,p]=[...wikiPointers.entries()][0];
   wikiDrag={id,startX:p.x,startY:p.y,lastX:p.x,lastY:p.y,moved:true,type:p.type}
  }else{wikiDrag=null;vp?.classList.remove('panning')}
  return
 }
 if(wikiDrag&&wikiDrag.id===e.pointerId){
  if(wikiDrag.moved)wikiClickBlock=performance.now()+300;
  wikiDrag=null;vp?.classList.remove('panning')
 }
}
// 捕获阶段拦下拖动/捏合松手后浏览器紧接着派发的那一次 click，之后自动放行后续原生点击。
function wikiClickGuard(e){
 if(performance.now()>=wikiClickBlock)return;
 if(e.detail===0)return;
 wikiClickBlock=0;
 const el=e.target instanceof Element?e.target:null;
 if(el&&el.closest('#wview')){e.stopPropagation();e.preventDefault()}
}
function wikiWheel(e){
 const vp=e.target instanceof Element?e.target.closest('#wview'):null;
 if(!vp||!entry||!entry.pan)return;
 e.preventDefault();
 let d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?vp.clientHeight:1);
 if(!d)return;
 d=Math.max(-240,Math.min(240,d));
 wikiZoomAt(entry.zoom*Math.exp(-d*.0015),e.clientX,e.clientY)
}
wiki.addEventListener('wheel',wikiWheel,{passive:false});
wiki.addEventListener('pointerdown',wikiPointerDown);
wiki.addEventListener('contextmenu',e=>{if(e.target instanceof Element&&e.target.closest('#wview'))e.preventDefault()});
wiki.addEventListener('click',wikiClickGuard,true);
window.addEventListener('pointermove',wikiPointerMove);
window.addEventListener('pointerup',wikiPointerUp);
window.addEventListener('pointercancel',wikiPointerUp);
window.addEventListener('blur',()=>{wikiPointers.clear();wikiDrag=null;wikiPinch=null;$('wview')?.classList.remove('panning')});
