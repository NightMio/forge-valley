// 百科独立于生产页和存档。浏览、换工艺、调整层数都不触发投料。
const wiki=$('wiki'),wikiPages=[],wikiSorted=[...wikiNames].sort((a,b)=>b.length-a.length);
let entry,diagram,selectedNode;
function wikiOpen(n,id='',qty=1,tree=false){
 if(!wikiNames.includes(n)||dragonLock())return;
 if(wiki.open&&entry){rememberWiki();wikiPages.push(entry)}else wikiPages.length=0;
 entry={n,tree:tree&&!map[n]&&!!book[n],layer:1,qty,choices:by[id]?.out===n?{[n]:id}:{},zoom:1,focus:n};
 if(!wiki.open){wiki.showModal();$('wquery').value='';$('wgroup').value='';wikiResults()}
 wiki.classList.remove('browse');wikiRender()
}
function rememberWiki(){let vp=$('wview');entry.scroll=$('wpage').scrollTop;entry.left=vp?.scrollLeft;entry.top=vp?.scrollTop}
function wikiResults(){const q=$('wquery').value.trim().toLowerCase(),kind=$('wgroup').value;
 const list=wikiNames.filter(n=>n.toLowerCase().includes(q)&&(!kind||(kind==='地区'?land[n]:kind==='生物'?fauna[n]||n==='星砂翼龙':kind==='设备'?installed(n):kind==='工具'?tools[n]:book[n]?.some(r=>groups[r.group]===kind))));
 $('wcount').textContent=`${list.length} 条`; $('wlist').innerHTML=list.map(n=>`<button data-entry="${n}" class="${n===entry.n?'active':''}">${icon(n,24)}${n}</button>`).join('')||'<p class="pad">没有匹配的条目</p>'
}
function wikiRender(){const {n,tree}=entry,material=!!book[n],hasTree=material&&!map[n];
 wiki.querySelector('[data-w=back]').disabled=!wikiPages.length;
 for(let b of $('wlist').children)b.classList.toggle('active',b.dataset.entry===n);
 const categoryText=material?groups[book[n][0].group]:land[n]?'地区':'生物';
 $('wpage').innerHTML=`<div class="between wrap wtitle"><div class="row"><span class="titleart">${icon(n,43)}</span><div><small>${categoryText}${material?'　/　'+(installed(n)?'设施 · 不占背包':tanks[n]?'空 1 / 有液 64':'容量 '+unit(n)+' / 件')+'　/　持有 '+fmt(available(n)):''}</small><h2>${n}</h2></div></div>${hasTree?`<div class="row options"><button data-w="info" class="${tree?'':'on'}">介绍与数值</button><button data-w="tree" class="${tree?'on':''}">配方树 ↗</button></div>`:''}</div>`+(tree?`<div class="wbar row wrap"><label>目标数量 <input type="number" min="1" max="999999" id="wamount" value="${entry.qty}"></label><div class="row"><button data-w="minus" aria-label="收起一层">−</button><b id="wdepth"></b><button data-w="plus" aria-label="展开一层">＋</button></div><select id="wzoom" aria-label="配方树缩放">${[.35,.5,.75,1,1.25].map(x=>`<option value="${x}" ${x===entry.zoom?'selected':''}>${x*100}%</option>`).join('')}</select><button data-w="home">定位目标</button></div><div id="wgraph"></div>`:material?`<div class="wintro">${wikiSummary(n)}</div>${wikiFacts(n)}`:wikiField(n));
 if(tree)wikiDraw();$('wpage').scrollTop=entry.scroll||0
}
function wikiDraw(keep=false){
 const vp=$('wview'),left=keep?vp?.scrollLeft:entry.left,top=keep?vp?.scrollTop:entry.top;
 const prev=keep&&vp?.querySelector('.chosen')?.getBoundingClientRect();
 const g=diagram=materialGraph(entry.n,entry.qty,entry.layer,entry.choices),layout=graphLayout(g),z=entry.zoom;
 entry.layer=g.depth;selectedNode=g.nodes.find(v=>v.n===entry.focus)||g.nodes[0];entry.focus=selectedNode.n;
 $('wdepth').textContent=`${g.depth} / ${g.max} 层`;
 wiki.querySelector('[data-w=minus]').disabled=g.depth===0;wiki.querySelector('[data-w=plus]').disabled=g.depth===g.max;
 const {width,height,coords,lines}=layout;
 const box=`<div style="width:${width*z}px;height:${height*z}px;overflow:hidden;margin:auto"><div class="wstage" style="width:${width}px;height:${height}px;transform:scale(${z})"><svg width="${width}" height="${height}" aria-hidden="true">${lines.map((d,i)=>`<path d="${d}" data-edge="${i}"/>`).join('')}</svg>${g.nodes.map(v=>{
  const a=coords.get(v);return `<button class="wnode ${v===g.nodes[0]?'root':map[v.n]?'raw':''}" style="left:${a.x}px;top:${a.y-36}px" data-node="${v.n}" title="${v.n} · 单击看分配，右键查百科"><span>${icon(v.n,21)} ${v.n}</span><strong>×${fmt(v.need)}</strong>${v.parents.length>1?`<i>${v.parents.length} 处共用</i>`:''}<small>${v.batches?(v.r.req[0]||'徒手')+' · '+fmt(v.batches)+' 批':map[v.n]?'基础材料':'待展开'}</small></button>`
 }).join('')}</div></div>`;
 $('wgraph').innerHTML=`<div id="wview" tabindex="0" aria-label="材料关系图，可横向和纵向滚动">${box}</div><div id="winspect"></div><div class="between wrap"><h3>${g.depth===g.max?'基础材料合计':'当前层待备材料'} · ${g.leaves.length} 种</h3><small>按整批计算，不扣库存</small></div><div class="refs wtotals">${g.leaves.map(v=>`<button data-locate="${v.n}">${icon(v.n,21)} ${v.n} <em>×${fmt(v.need)}</em></button>`).join('')}</div><p class="note">＋ 展开一层，− 收起一层。同名材料共用一个节点，按首次出现的层数展开；汇总后再按批次取整。只计算配料，不含设备建材、工具磨损和额外燃料。单击节点查看去向、切换工艺，右键查百科。</p>`;
 const view=$('wview');view.scrollLeft=left||0;view.scrollTop=top??(height*z-view.clientHeight)/2;wikiInspect(selectedNode);
 // 展开时让焦点节点停在原来的屏幕位置，避免大图把目标挤出视野。
 if(prev){const now=view.querySelector('.chosen').getBoundingClientRect();view.scrollBy(now.left-prev.left,now.top-prev.top)}
}
function wikiInspect(v,locate=false){
 selectedNode=v;entry.focus=v.n;const g=diagram,related=new Set([v.n]);
 for(const e of wiki.querySelectorAll('[data-edge]')){let edge=g.edges[e.dataset.edge],on=edge.to===v||edge.from===v;e.classList.toggle('on',on);if(on){related.add(edge.from.n);related.add(edge.to.n)}}
 for(const b of wiki.querySelectorAll('[data-node]')){const n=b.dataset.node;b.classList.toggle('chosen',n===v.n);b.classList.toggle('related',related.has(n));if(n===v.n&&locate)b.scrollIntoView({block:'nearest',inline:'center'})}
 const r=v.r,link=(n,q)=>`<button data-locate="${n}">${n} ×${fmt(q)}</button>`;
 const select=book[v.n].length>1?`<select id="wrecipe" aria-label="切换所选材料工艺">${book[v.n].map(a=>`<option value="${a.id}" ${a===r?'selected':''}>${wikiTitle(a)} · ${lootText(a.cost)} → ${a.qty}${hasTools(a)?'':'（缺条件）'}</option>`).join('')}</select>`:'';
 $('winspect').innerHTML=`<div class="row wrap"><b>${v.n} ×${fmt(v.need)}</b>${wikiLink(v.n,'查看词条 ›')}${select}</div>${v.batches?`<p>${r.req[0]||'徒手'} · ${r.qty} 件/批 × ${fmt(v.batches)} 批，产出 ${fmt(v.batches*r.qty)}，余 ${fmt(v.extra)}。${r.req.length>1?'另需 '+r.req.slice(1).join('、')+'。':''}</p>`:map[v.n]?'基础材料 · '+map[v.n]:'本层暂不拆分，按 ＋ 继续展开。'}${v.parents.length?'<div>用于　'+v.parents.map(e=>link(e.from.n,e.amount)).join(' ＋ ')+'</div>':''}${v.children.length?'<div>用料　'+v.children.map(e=>link(e.to.n,e.amount)).join('　')+'</div>':''}`
}
$('wgroup').innerHTML='<option value="">全部分类</option>'+['设备','工具',...groups,'地区','生物'].map(s=>`<option>${s}</option>`).join('');
$('wquery').oninput=$('wgroup').onchange=wikiResults;
$('wquery').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('wlist').querySelector('button')?.click()};
wiki.addEventListener('change',e=>{const el=e.target;
 if(el.id==='wamount'){entry.qty=Math.min(999999,Math.max(1,Math.trunc(+el.value)||1));el.value=entry.qty;wikiDraw(true)}
 if(el.id==='wrecipe'){entry.choices[selectedNode.n]=el.value;wikiDraw(true)}
 if(el.id==='wzoom'){entry.zoom=+el.value;wikiDraw();wikiInspect(selectedNode,true)}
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
 const r=tab===4&&by[sel].out===n?by[sel]:current()?.r.out===n?current().r:best(n);
 wikiOpen(n,r.id,b.dataset.tree&&tab===4?count*r.qty:1,!!b.dataset.tree)
});
