// 图纸与扣料读取同一组坐标。选层仅改变视图，不修改库存和生产状态。
const partMarks={C:['控','#ffc75f'],S:['壳','#a9bfca'],E:['电','#ef9bd0'],H:['圈','#ff8956'],I:['入','#87df9a'],O:['出','#f5e893'],W:['注','#6ed9ff'],D:['排','#90afff'],M:['修','#d4b5ff'],V:['消','#ccd79b'],P:['管','#f4b081'],F:['火','#e9876c'],T:['板','#a7e0d9'],R:['风','#8be4c4']};
const drawingState=new Map();
function partMark(p,c){
 if(c==='S'&&p.name==='砖高炉')return ['砖','#edab76'];
 if(c==='S'&&p.name==='循环冷却塔')return ['栅','#a9bfca'];
 if(c==='T'&&p.name==='高压蒸汽锅炉')return ['箱','#a7e0d9'];
 if(p.name==='大型分子装配器'&&c==='P')return ['装','#78daf4'];if(p.name==='大型分子装配器'&&c==='R')return ['接','#85dfa8'];
 if(p.name==='洁净室'&&c==='T')return ['窗','#81cef5'];if(p.name==='矿石钻机'&&c==='T')return ['钻','#ffa84f'];
 return partMarks[c]||[p.keys[c].slice(0,1),'#91bdad']
}
function isometric(p,cut){
 const shown=cut||p.h,height=16*shown+10*(p.w+p.d),width=(p.w+p.d)*18;
 let blocks='';
 for(let z=0;z<shown;z++)for(let y=p.d-1;y>=0;y--)for(let x=0;x<p.w;x++){
  const c=p.layers[z][y][x];if(c==='.')continue;
  const [mark,color]=partMark(p,c),u=18*(x+y),v=16*(shown-z-1)+10*(p.d-1+x-y);
  blocks+=`<g transform="translate(${u} ${v})" fill="${color}" stroke="#142f37" stroke-width="1.1" stroke-linejoin="round"><title>${z+1} 层 · ${p.keys[c]}</title><path d="M0 10l18 10v16L0 26Z"/><path d="M18 20l18-10v16L18 36Z"/><path d="M18 20l18-10v16L18 36Z" fill="#0a263b" opacity=".32"/><path d="M0 10L18 0l18 10-18 10Z"/><path d="M0 10L18 0l18 10-18 10Z" fill="white" opacity=".2"/>`;
  if(c==='C')blocks+='<path d="M3 15l12 6v10L3 25Z" fill="#25464a"/><path d="M6 20l6 3" stroke="#ffdc86" stroke-width="3"/>';
  else if(c==='H'||c==='P'||c==='F')blocks+='<path d="M2 16l16 9 16-9M2 21l16 9 16-9" stroke="#7e4025" fill="none"/>';
  else if(c!=='S'&&c!=='T')blocks+='<path d="M5 17l8 5v6l-8-5Z" fill="#31505a"/>';
  if(cut===z+1)blocks+=`<text x="18" y="14" stroke="none" text-anchor="middle" font-size="11" font-weight="bold" fill="#163139">${mark}</text>`;
  blocks+='</g>'
 }
 return `<svg viewBox="-4 -4 ${width+8} ${height+8}" role="img" aria-label="${p.name} · ${cut?'剖至第 '+cut+' 层':'整机轴测图'}">${blocks}</svg>`
}
function drawing(n,inWiki=false){
 const p=plans[n];if(!p)return '';
 const id=(inWiki?'百科':'工艺')+n,cut=drawingState.get(id)||0;
 const link=(name,text,style='')=>`<button ${inWiki?`data-entry="${name}"`:`data-a="item" data-v="${name}"`} class="${style}" ${style==='bp-cell'?`aria-label="${name}"`:''} title="${name} · ${inWiki?'查看词条':'查配方'}">${text}</button>`;
 const layers=p.layers.map((layer,z)=>`<div class="bp-layer ${cut===z+1?'bp-on':''}"><button data-cut="${z+1}" aria-pressed="${cut===z+1}">${z+1} 层</button><div class="bp-grid" style="--cols:${p.w}">${[...layer.slice().reverse().join('')].map(c=>{
  if(c==='.')return '<i title="留空"></i>';
  const [label,color]=partMark(p,c);return link(p.keys[c],`<span style="background:${color}">${label}</span>`,'bp-cell')
 }).join('')}</div></div>`).join('');
 const legend=Object.entries(p.keys).map(([c,k])=>{
  if(!p.totals[k])return '';
  const [label,color]=partMark(p,c);return link(k,`<span style="background:${color}">${label}</span>${k} <b>×${p.totals[k]}</b>${p.base?`<small>${p.cost[k]?'换新':'沿用'}</small>`:''}`,'bp-key')
 }).join('');
 const total=Object.values(p.totals).reduce((a,b)=>a+b,0);
 const info=p.base?`每次改装 1 座 · 已改装 ${have(n)} / ${have(p.base)} · 仅扣换新件`:`每座 ${total} 件 · 已建 ${have(n)} 座`;
 return `<section class="bp" data-plan="${n}" data-scope="${inWiki?'wiki':'recipe'}"><div class="bp-head"><strong>结构蓝图　${p.w}×${p.d}×${p.h}</strong><small>${p.source} · 宽 × 深 × 高</small></div><div class="bp-main"><div class="bp-view">${isometric(p,cut)}<button data-cut="0" aria-pressed="${!cut}">${cut?'剖至 '+cut+' 层 · 看整机':'整机视图'}</button></div><div class="bp-stack"><div class="bp-layers">${layers}</div><small>正面朝下 ↓　点层号剖切，点色块查${inWiki?'百科':'配方'}</small></div></div><div class="bp-info">${info}</div><div class="bp-keys">${legend}</div><div class="bp-note">${p.note}</div></section>`
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cut]');if(!b)return;
 const el=b.closest('[data-plan]'),n=el.dataset.plan,w=el.dataset.scope==='wiki',id=(w?'百科':'工艺')+n;
 drawingState.set(id,+b.dataset.cut);el.outerHTML=drawing(n,w)
});
