// 实耗逐批相加；常驻工装取各分支最大值，按串行最低配置拆一次制模成本。
function graphInputs(r){return Object.keys(r.cost).concat(Object.keys(r.reuse||{}))}
function materialGraph(root,amount,depth,choices={}){
 const all=new Map(),queue=[root];let max=0;
 all.set(root,{n:root,d:0});
 // 先按最短距离发现节点。一个名字在整张图上只选一种工艺。
 for(const n of queue){
  const v=all.get(n),pick=by[choices[n]],r=v.r=pick?.out===n?pick:best(n);
  if(map[n])continue;
  for(const key of graphInputs(r)){
   max=Math.max(max,v.d+1);
   if(!all.has(key)){all.set(key,{n:key,d:v.d+1});queue.push(key)}
  }
 }
 depth=Math.max(0,Math.min(depth,max));
 const nodes=[...all.values()].filter(v=>v.d<=depth),edges=[];
 for(const v of nodes)Object.assign(v,{need:v.n===root?amount:0,parents:[],children:[],rank:0,batches:0,extra:0});
 for(const v of nodes)if(v.d<depth&&!map[v.n])for(const key of graphInputs(v.r)){
  const w=all.get(key),reuse=!!v.r.reuse?.[key],q=reuse?v.r.reuse[key]:v.r.cost[key];
  const e={from:v,to:w,q,reuse};edges.push(e);v.children.push(e);w.parents.push(e)
 }
 // 按拓扑顺序传递用量，而非按发现顺序。不同深度的引用全部到齐后才向上取整。
 const ready=[nodes[0]],left=new Map(nodes.map(v=>[v,v.parents.length]));
 for(const v of ready){
  if(!v.children.length)continue;
  v.batches=Math.ceil(v.need/v.r.qty);v.extra=v.batches*v.r.qty-v.need;
  for(const e of v.children){
   const w=e.to;e.amount=e.reuse?e.q:e.q*v.batches;
   if(e.reuse){w.reusable=true;w.need=Math.max(w.need,e.amount)}else w.need+=e.amount;
   w.rank=Math.max(w.rank,v.rank+1);
   left.set(w,left.get(w)-1);if(!left.get(w))ready.push(w)
  }
 }
 if(ready.length!==nodes.length)throw Error('工艺存在循环依赖');
 return {root,nodes,edges,depth,max,leaves:nodes.filter(v=>!v.children.length&&(map[v.n]||graphInputs(v.r).length))}
}
// 跨列连线走独立的虚拟行，避免长边穿过其他物品。往返按相邻列的重心排序。
function graphLayout(g){
 const cols=Array.from({length:Math.max(...g.nodes.map(v=>v.rank))+1},()=>[]);
 function add(rank,v=null){let a={rank,v,prev:[],next:[],pos:cols[rank].length};cols[rank].push(a);return a}
 const coords=new Map(g.nodes.map(v=>[v,add(v.rank,v)]));
 for(const e of g.edges){
  let a=coords.get(e.from);e.route=[a];
  for(let i=a.rank+1;i<=e.to.rank;i++){
   const b=i===e.to.rank?coords.get(e.to):add(i);a.next.push(b);b.prev.push(a);e.route.push(b);a=b
  }
 }
 const mean=(a,key)=>a[key].length?a[key].reduce((s,b)=>s+b.pos,0)/a[key].length:a.pos;
 for(let k=0;k<6;k++){
  const key=k%2?'next':'prev';
  for(const col of k%2?[...cols].reverse():cols){
   col.sort((a,b)=>mean(a,key)-mean(b,key));col.forEach((a,i)=>a.pos=(i+.5)/col.length)
  }
 }
 const width=170,stride=222,box=72,h=cols.map(col=>col.reduce((s,a)=>s+(a.v?box+12:13),0)),height=Math.max(140,...h)+16;
 cols.forEach((col,i)=>{let y=(height-h[i])/2;for(const a of col){let step=a.v?box+12:13;a.x=14+i*stride;a.y=y+step/2;y+=step}});
 const lines=g.edges.map(e=>{
  let path='',x,y;for(const a of e.route){
   if(!path)path=`M${a.x+width} ${a.y}`;
   else{let mid=(x+a.x)/2;path+=` C${mid} ${y} ${mid} ${a.y} ${a.x} ${a.y}`;if(!a.v)path+=` h${width}`}
   x=a.x+width;y=a.y
  }return path
 });
 return {width:28+(cols.length-1)*stride+width,height,coords,lines}
}
