// ME 样板接口管理（v0.2.3）
// 约定 API：mePattern(id,chain,preview,partial)、meDeployInfo(id,chain)、mePages()、meWritten()、meMachines(id)、meErase(id)、mePortsView()、meReadPorts(m,ok,whole)、mePortRepair()
// 新增字段：
//   S.me.samples = [{id, at, t, n}] 已安装样板；at 形如 I0-0（ME 接口）、H0-0（工坊物流枢纽，每座 6 个独立 9 位组）、L0-0（大型分子装配器 256 手工位）
//   S.me.ports = { 'I0':{t,n}, 'H0-2':{t,n} } 每个物理接口 / 枢纽组整组绑定一台具体机器（空组也可预绑定，供 P2P 共享）
//   S.me.pending = [配方 id] 已编码但未安装的样板（旧档迁移 / 重排后剩余），安装不扣空白样板
//   S.me.patterns 仍为 物品名 -> 当前首选配方 id
var mePortsHooked=false;
var mePortFix={moved:0,bound:0};

function mePortSync(){if(typeof persist==='function')persist();if(typeof render==='function')render()}
function mePortBlankFree(){return typeof meFree==='function'?meFree('空白样板'):have('空白样板')}
function mePortLabel(r){return r&&(r.label||(r.time?'机器加工':'手工'))||'手工'}
// 手工配方（time 为 0）与机器加工配方
function mePortManual(r){return !(r&&r.time)}
function mePortZoneName(kind){return kind==='I'?'ME 接口':kind==='L'?'大型分子装配器':kind==='H'?'工坊物流枢纽':''}
function mePortSlotCount(kind){return kind==='I'?9:kind==='L'?256:kind==='H'?54:0}
// 总样板位数：每座 ME 接口 9 位 + 每座大型分子装配器 256 手工位 + 每座工坊物流枢纽 54 位（6 组 x 9）
function mePages(){return have('ME 接口')*9+have('大型分子装配器')*256+have('工坊物流枢纽')*54}
// 已编码总数 = 已安装 + 待安装
function meWritten(){var m=mePortEnsure(S.me);return m.samples.length+m.pending.length}
// 解析配方：支持配方 id 或物品名（物品名取首选配方或最佳配方）
function mePortRecipe(id){
  if(typeof id!=='string')return null;
  var r=by[id];
  if(!r&&book[id]&&book[id].length){
    var q=S.me&&S.me.patterns?S.me.patterns[id]:null;
    r=(q&&by[q])||(typeof best==='function'?best(id):null);
  }
  return r&&r.id?r:null;
}
// 该配方能绑定到哪种机器类型（手工 -> 分子装配器 / 大型分子装配器；机器加工 -> 配方主机器）
function mePortMachineCompat(r,t){
  if(!r)return false;
  if(mePortManual(r))return t==='分子装配器'||t==='大型分子装配器';
  return !!(r.req&&r.req[0]===t);
}
// 机器类型 + 编号是否存在
function mePortMachineOk(t,n){
  return typeof t==='string'&&t!==''&&Number.isInteger(n)&&n>=1&&have(t)>=n;
}
// 位置校验：位置必须落在现存建筑的槽位内
function mePortPos(at){
  if(typeof at!=='string')return null;
  var mm=/^([ILH])(\d+)-(\d+)$/.exec(at);
  if(!mm)return null;
  var kind=mm[1],idx=+mm[2],slot=+mm[3];
  var n=kind==='I'?have('ME 接口'):kind==='H'?have('工坊物流枢纽'):have('大型分子装配器');
  if(!(idx>=0&&idx<n))return null;
  if(slot<0||slot>=mePortSlotCount(kind))return null;
  return {kind:kind,idx:idx,slot:slot};
}
// 位置所属的物理接口组：I0 / H0-2（枢纽第 2 组）/ L0
function mePortGroupKeyOfAt(at){
  var p=mePortPos(at);
  if(!p)return null;
  if(p.kind==='I')return 'I'+p.idx;
  if(p.kind==='H')return 'H'+p.idx+'-'+Math.floor(p.slot/9);
  return 'L'+p.idx;
}
function mePortAtLabel(at){
  var p=mePortPos(at);
  if(!p)return String(at);
  if(p.kind==='I')return 'ME 接口 #'+(p.idx+1)+' · 位 '+(p.slot+1);
  if(p.kind==='L')return '大型分子装配器 #'+(p.idx+1)+' · 手工位 '+(p.slot+1);
  return '工坊物流枢纽 #'+(p.idx+1)+' · 组 '+(Math.floor(p.slot/9)+1)+' · 位 '+(p.slot%9+1);
}
function mePortGroupName(key){
  var mm=/^([IH])(\d+)-(\d+)$/.exec(String(key));
  if(!mm)return String(key);
  if(mm[1]==='I')return 'ME 接口 #'+(+mm[2]+1);
  return '工坊物流枢纽 #'+(+mm[2]+1)+' · 组 '+(+mm[3]+1);
}
// 现存全部物理组：I 每座 1 组 9 位；H 每座 6 组 x 9 位；L 每座 1 组 256 位（固定绑定本座）
function mePortGroupList(){
  var gs=[],i,g;
  for(i=0;i<have('ME 接口');i++)gs.push({key:'I'+i,kind:'I',idx:i,grp:0,prefix:'I'+i+'-',slot0:0,count:9,fixed:null});
  for(i=0;i<have('工坊物流枢纽');i++)for(g=0;g<6;g++)gs.push({key:'H'+i+'-'+g,kind:'H',idx:i,grp:g,prefix:'H'+i+'-',slot0:g*9,count:9,fixed:null});
  for(i=0;i<have('大型分子装配器');i++)gs.push({key:'L'+i,kind:'L',idx:i,grp:0,prefix:'L'+i+'-',slot0:0,count:256,fixed:{t:'大型分子装配器',n:i+1}});
  return gs;
}
// 全部可绑定的具体机器（用于空接口预绑定 / 面板下拉）
function mePortMachineChoices(){
  var types=[],ids=Object.keys(by);
  function add(t){if(t&&have(t)>0&&types.indexOf(t)<0)types.push(t)}
  add('分子装配器');add('大型分子装配器');
  for(var i=0;i<ids.length;i++){
    var r=by[ids[i]];
    if(r&&r.time&&r.req&&r.req[0]&&meEligible(r.out))add(r.req[0]);
  }
  var out=[];for(var j=0;j<types.length;j++){var t=types[j],n=have(t);for(var k=1;k<=n;k++)out.push({t:t,n:k})}
  return out;
}
// 为一张配方在给定状态 st 中选位置：同一物理接口组只放同一台机器；手工可选 L 区
function mePortPlaceGroup(r,st){
  var manual=mePortManual(r),t=null;
  if(manual){
    t=have('分子装配器')>0?'分子装配器':(have('大型分子装配器')>0?'大型分子装配器':null);
    if(!t)return {reason:'缺机器',type:'分子装配器'};
  }else{
    t=(r.req&&r.req[0])||'';
    if(!t||have(t)<=0)return {reason:'缺机器',type:t||'机器'};
  }
  var best=null,unbound=null,lgroup=null,i,g;
  for(i=0;i<st.length;i++){
    g=st[i];
    if(!g.free.length)continue;
    if(g.kind==='L'){if(manual&&!lgroup)lgroup=g;continue}
    if(g.bound){
      if(best===null&&g.bound.t===t&&have(t)>=g.bound.n)best=g;
    }else if(unbound===null){unbound=g}
  }
  if(best!==null){
    var atB=best.free.shift();
    return {at:atB,t:best.bound.t,n:best.bound.n,bind:null};
  }
  if(unbound!==null&&!lgroup){
    var atU=unbound.free.shift();
    unbound.bound={t:t,n:1};
    return {at:atU,t:t,n:1,bind:unbound.key};
  }
  if(lgroup!==null){
    var atL=lgroup.free.shift();
    return {at:atL,t:'大型分子装配器',n:lgroup.fixed.n,bind:null};
  }
  return {reason:'缺位',type:t};
}
// 当前空位队列状态：每组的剩余空位 + 当前绑定机器（供规划/安装/自动重排使用）
function mePortState(m){
  var gs=mePortGroupList(),used={},i;
  for(i=0;i<m.samples.length;i++)if(m.samples[i])used[m.samples[i].at]=1;
  for(i=0;i<gs.length;i++){
    var g=gs[i],free=[];
    for(var k=0;k<g.count;k++){var at=g.prefix+(g.slot0+k);if(!used[at])free.push(at)}
    g.free=free;
    g.bound=g.fixed?{t:g.fixed.t,n:g.fixed.n}:(m.ports[g.key]||null);
  }
  return gs;
}
// 修复计数用：把一张样板放回待安装（invalid 的不放），保证不丢
function mePortToPending(m,id,pendSet){
  mePortFix.moved++;
  if(typeof id==='string'&&by[id]&&meEligible(by[id].out)&&!pendSet[id]){pendSet[id]=1;m.pending.push(id)}
}
// 新档缺字段初始化；旧档（无 samples/pending）把 patterns 里的样板迁入待安装；
// 建筑编号失效 / 组内机器不一致的样板移入待安装重排；组绑定按样本推导与清理。不丢样板。
function mePortEnsure(m){
  if(!m||typeof m!=='object')return m;
  if(!Array.isArray(m.samples)||!Array.isArray(m.pending)){
    var samples=Array.isArray(m.samples)?m.samples:[];
    var pending=Array.isArray(m.pending)?m.pending:[];
    var seen=new Set();
    for(var i0=0;i0<samples.length;i0++)if(samples[i0]&&samples[i0].id)seen.add(samples[i0].id);
    for(var j0=0;j0<pending.length;j0++)seen.add(pending[j0]);
    if(m.patterns&&typeof m.patterns==='object'&&!Array.isArray(m.patterns)){
      var es0=Object.entries(m.patterns);
      for(var k0=0;k0<es0.length;k0++){
        var out0=es0[k0][0],sid0=es0[k0][1],r00=by[sid0];
        if(!sid0||seen.has(sid0))continue;
        if(r00&&r00.out===out0&&meEligible(out0)){pending.push(sid0);seen.add(sid0)}
      }
    }
    m.samples=samples;m.pending=pending;
  }
  if(!m.ports||typeof m.ports!=='object'||Array.isArray(m.ports))m.ports={};
  var gs=mePortGroupList(),validKey={},g;
  for(g=0;g<gs.length;g++)validKey[gs[g].key]=gs[g];
  // 清理失效的组绑定（建筑编号消失 / 机器不存在 / L 不参与 ports）
  for(var pk in m.ports){
    var pv=m.ports[pk];
    if(!validKey[pk]||validKey[pk].kind==='L'||!pv||typeof pv!=='object'||!mePortMachineOk(pv.t,pv.n)){
      delete m.ports[pk];mePortFix.bound++;continue;
    }
  }
  // 待安装集合（用于去重）
  var pendSet={};
  for(var jp=0;jp<m.pending.length;jp++)if(typeof m.pending[jp]==='string')pendSet[m.pending[jp]]=1;
  // 第一阶段：过滤基本无效样本（无效 id / 无效位置 / 重复占用）
  var cand=[],usedId={},usedAt={};
  for(var si=0;si<m.samples.length;si++){
    var s=m.samples[si];
    if(!s||typeof s!=='object'||typeof s.id!=='string')continue;
    var r=by[s.id];
    if(!r||!meEligible(r.out)){mePortToPending(m,s.id,pendSet);continue}
    if(usedId[s.id]){mePortFix.moved++;continue}
    var p=mePortPos(s.at);
    if(!p){mePortToPending(m,s.id,pendSet);continue}
    if(usedAt[s.at]){mePortToPending(m,s.id,pendSet);continue}
    usedId[s.id]=1;usedAt[s.at]=1;cand.push(s);
  }
  // 第二阶段：推导 / 校正组绑定，整组统一到一台具体机器
  var keep=[],groupBound={};
  for(g=0;g<gs.length;g++)if(gs[g].kind!=='L')groupBound[gs[g].key]=m.ports[gs[g].key]||null;
  for(var ci=0;ci<cand.length;ci++){
    var cs=cand[ci],cr=by[cs.id],cp=mePortPos(cs.at);
    if(cp.kind==='L'){
      if(cr.time){mePortToPending(m,cs.id,pendSet);continue}
      if(cs.t!=='大型分子装配器'||cs.n!==cp.idx+1){cs.t='大型分子装配器';cs.n=cp.idx+1;mePortFix.bound++}
      keep.push(cs);continue;
    }
    var key=mePortGroupKeyOfAt(cs.at),b=groupBound[key];
    if(b){
      if(mePortMachineCompat(cr,b.t)&&mePortMachineOk(b.t,b.n)){
        if(cs.t!==b.t||cs.n!==b.n){cs.t=b.t;cs.n=b.n;mePortFix.bound++}
        keep.push(cs);
      }else mePortToPending(m,cs.id,pendSet);
    }else{
      if(mePortMachineCompat(cr,cs.t)&&mePortMachineOk(cs.t,cs.n)){
        groupBound[key]={t:cs.t,n:cs.n};
        m.ports[key]={t:cs.t,n:cs.n};mePortFix.bound++;
        keep.push(cs);
      }else mePortToPending(m,cs.id,pendSet);
    }
  }
  m.samples=keep;
  // 第三阶段：整理待安装（有效 id、去重、不与已安装重复）
  var keepIds={},outP=[],seenP={};
  for(var ki=0;ki<keep.length;ki++)keepIds[keep[ki].id]=1;
  for(var pi=0;pi<m.pending.length;pi++){
    var x=m.pending[pi];
    if(typeof x!=='string'||!by[x]||!meEligible(by[x].out)||seenP[x]||keepIds[x])continue;
    seenP[x]=1;outP.push(x);
  }
  m.pending=outP;
  return m;
}
// 自动安装待安装样板（不扣空白样板），装不下的留在待安装
function mePortAutoInstall(m){
  var st=mePortState(m),left=[],n=0;
  for(var i=0;i<m.pending.length;i++){
    var id=m.pending[i],r=by[id];
    if(!r||!meEligible(r.out))continue;
    var p=mePortPlaceGroup(r,st);
    if(p.reason){left.push(id);continue}
    m.samples.push({id:id,at:p.at,t:p.t,n:p.n});
    if(p.bind)m.ports[p.bind]={t:p.t,n:p.n};
    n++;
  }
  m.pending=left;
  return n;
}
// 读档：初始化 / 迁移 / 校验；旧档先自动安装，剩余留在待安装（不丢）
function meReadPorts(m,ok,whole){
  if(!m||typeof m!=='object'){ok(false);return m}
  if((m.samples!==undefined&&!Array.isArray(m.samples))||(m.pending!==undefined&&!Array.isArray(m.pending))){ok(false);return m}
  if(m.ports!==undefined&&(!m.ports||typeof m.ports!=='object'||Array.isArray(m.ports))){ok(false);return m}
  if(!m.patterns||typeof m.patterns!=='object'||Array.isArray(m.patterns)){ok(false);return m}
  mePortEnsure(m);
  var isWhole=typeof whole==='function'?whole:function(v){return Number.isInteger(v)};
  function sampleOk(s){
    if(!s||typeof s!=='object')return false;
    var r=by[s.id];
    if(!r||!meEligible(r.out))return false;
    var p=mePortPos(s.at);
    if(!p)return false;
    if(!isWhole(s.n)||s.n<1)return false;
    if(p.kind==='L'){
      if(r.time)return false;
      return s.t==='大型分子装配器'&&s.n===p.idx+1;
    }
    if(!mePortMachineCompat(r,s.t))return false;
    var b=m.ports[mePortGroupKeyOfAt(s.at)];
    if(!b||b.t!==s.t||b.n!==s.n)return false;
    return have(s.t)>=s.n;
  }
  ok(m.samples.every(sampleOk));
  var idSet=new Set(),atSet=new Set();
  for(var a=0;a<m.samples.length;a++){idSet.add(m.samples[a]&&m.samples[a].id);atSet.add(m.samples[a]&&m.samples[a].at)}
  ok(idSet.size===m.samples.length);
  ok(atSet.size===m.samples.length);
  ok(m.samples.length<=mePages());
  ok(m.pending.every(function(x){return typeof x==='string'&&by[x]&&meEligible(by[x].out)}));
  ok(new Set(m.pending).size===m.pending.length);
  ok(!m.pending.some(function(x){return idSet.has(x)}));
  ok(Object.entries(m.patterns).every(function(kv){return meEligible(kv[0])&&by[kv[1]]&&by[kv[1]].out===kv[0]}));
  var vk={},gl=mePortGroupList();
  for(var gi=0;gi<gl.length;gi++)vk[gl[gi].key]=gl[gi];
  ok(Object.entries(m.ports).every(function(kv){var gk=vk[kv[0]],v=kv[1];return !!gk&&gk.kind!=='L'&&!!v&&mePortMachineOk(v.t,v.n)}));
  // 旧档 / 迁移的样板尽量自动安装，剩余放待安装
  mePortAutoInstall(m);
  return m;
}
// 修复接口：失效位置 / 建筑编号变化（如合成大型分子装配器消耗了 ME 接口）的样板移到待安装并重排
function mePortRepair(){
  if(!here()||!have('ME 样板终端'))return '请回基地使用样板终端';
  mePortFix={moved:0,bound:0};
  var m=mePortEnsure(S.me);
  var moved=mePortFix.moved,fixedBound=mePortFix.bound;
  var auto=mePortAutoInstall(m);
  mePortSync();
  if(!moved&&!fixedBound&&!auto)return '接口与样板位正常，无需修复';
  return '已修复接口：'+moved+' 张样板移入待安装'+(auto?('，重新安装 '+auto+' 张'):'')+(fixedBound?('，校正 '+fixedBound+' 处组绑定'):'');
}
// 该物品当前可编码的工艺配方 id 列表（机器存在 / 手工有装配器才列出）
function mePortCraftIds(out){
  var ids=[],arr=book[out]||[],seen={};
  if(!meEligible(out))return ids;
  for(var i=0;i<arr.length;i++){
    var r=arr[i];
    if(!r||!r.id)continue;
    var can=mePortManual(r)?(have('分子装配器')+have('大型分子装配器')>0):have(r.req&&r.req[0]||'')>0;
    if(!can)continue;
    if(!seen[r.id]){seen[r.id]=1;ids.push(r.id)}
  }
  return ids;
}
// 整链时某材料选用的配方：当前首选工艺 → 最佳配方
function mePortChainRecipe(it){
  var p=S.me&&S.me.patterns?S.me.patterns[it]:null;
  if(p&&by[p]&&by[p].out===it&&meEligible(it))return by[p];
  var b=typeof best==='function'?best(it):null;
  if(b&&meEligible(it))return b;
  return null;
}
// 一次编码涉及的配方：根配方 + （整链时）每种可编码材料的配方
function mePortWanted(r,chain){
  var out=[],seen={};
  function add(rr){if(!rr||!rr.id||seen[rr.id]||!meEligible(rr.out))return;seen[rr.id]=1;out.push(rr)}
  add(r);
  if(chain){
    for(var i=0;i<out.length;i++){
      for(const n in out[i].cost)add(mePortChainRecipe(n));
      for(const n in out[i].reuse)if(have(n)<out[i].reuse[n])add(mePortChainRecipe(n));
    }
  }
  return out.map(function(x){return {id:x.id,r:x}});
}
// 该配方是否已编码（已安装或待安装都算，不重复扣空白样板）
function mePortEncoded(id){
  var m=S.me;
  for(var i=0;i<m.samples.length;i++)if(m.samples[i]&&m.samples[i].id===id)return true;
  return m.pending.indexOf(id)>=0;
}
// 规划：返回可新增编码清单（含目标位置）与受阻清单
function mePortPlan(wanted){
  var m=mePortEnsure(S.me),st=mePortState(m);
  var add=[],existing=[],skipped=[];
  for(var i=0;i<wanted.length;i++){
    var w=wanted[i];
    if(mePortEncoded(w.id)){existing.push(w.id);continue}
    var p=mePortPlaceGroup(w.r,st);
    if(p.reason){skipped.push({id:w.id,r:w.r,reason:p.reason,type:p.type});continue}
    add.push({id:w.id,r:w.r,at:p.at,t:p.t,n:p.n,bind:p.bind});
  }
  return {add:add,existing:existing,skipped:skipped};
}
// 受阻于「缺位」的样板，按机器类型分组估算需增建的 ME 接口数（每组 9 位）
function mePortPortsEstimate(skipped){
  var cnt={},order=[],total=0;
  for(var i=0;i<skipped.length;i++){
    var x=skipped[i];
    if(x.reason!=='缺位')continue;
    var t=x.type||'';
    if(cnt[t]===undefined){cnt[t]=0;order.push(t)}
    cnt[t]++;total++;
  }
  var ports=0;
  for(var j=0;j<order.length;j++)ports+=Math.ceil(cnt[order[j]]/9);
  return {posShort:total,ports:ports};
}
function mePortApply(m,add,n){
  for(var i=0;i<n;i++){
    var d=add[i];
    m.samples.push({id:d.id,at:d.at,t:d.t,n:d.n});
    if(d.bind)m.ports[d.bind]={t:d.t,n:d.n};
  }
}
function mePattern(id,chain,preview,partial){
  chain=!!chain;preview=!!preview;partial=!!partial;
  var r=mePortRecipe(id);
  if(!r)return preview?0:'找不到这个配方';
  if(!meEligible(r.out))return preview?0:'这个物品不支持编码样板';
  var wanted=mePortWanted(r,chain),m=mePortEnsure(S.me);
  var ideal=0;
  for(var i=0;i<wanted.length;i++)if(!mePortEncoded(wanted[i].id))ideal++;
  if(preview)return ideal;
  if(!here())return '需回到基地才能编码样板';
  if(!have('ME 样板终端'))return '需在基地建好 ME 样板终端';
  if(!wanted.length)return '没有可编码的配方';
  if(ideal===0){
    var changed=false;
    for(var j=0;j<wanted.length;j++){
      var w=wanted[j];
      if(mePortEncoded(w.id)&&m.patterns[w.r.out]!==w.id){m.patterns[w.r.out]=w.id;changed=true}
    }
    if(changed){mePortSync();return '样板已存在，已切换优先工艺'}
    return '样板已部署，无需重复编码';
  }
  var free=mePortBlankFree(),plan=mePortPlan(wanted);
  if(!partial){
    var mk=null;
    for(var a=0;a<plan.skipped.length;a++)if(plan.skipped[a].reason==='缺机器'){mk=plan.skipped[a];break}
    if(mk)return '缺少执行机器：'+(mk.type||'未知')+'，无法全部编码';
    if(plan.skipped.length){
      var est=mePortPortsEstimate(plan.skipped);
      return '样板位不足，还差 '+est.posShort+' 位（增建 '+est.ports+' 座 ME 接口）';
    }
    if(free<ideal)return '空白样板不足，还需 '+(ideal-free)+' 张';
    if(ideal>0)take('空白样板',ideal);
    mePortApply(m,plan.add,plan.add.length);
    for(var b=0;b<wanted.length;b++)m.patterns[wanted[b].r.out]=wanted[b].id;
    mePortSync();
    return '已编码 '+ideal+' 张样板 · '+r.out+(chain&&wanted.length>1?'（整链 '+wanted.length+' 项）':'');
  }
  // 部分部署：只部署当前能部署的
  var n=Math.min(free,plan.add.length);
  if(n<=0){
    if(free<=0)return '无法部署：空白样板不足';
    var mk2=null;
    for(var a2=0;a2<plan.skipped.length;a2++)if(plan.skipped[a2].reason==='缺机器'){mk2=plan.skipped[a2];break}
    if(mk2)return '无法部署：缺少执行机器：'+(mk2.type||'未知');
    if(plan.skipped.length)return '无法部署：样板位不足';
    return '无法部署';
  }
  take('空白样板',n);
  mePortApply(m,plan.add,n);
  for(var e2=0;e2<wanted.length;e2++){
    var w2=wanted[e2];
    if(mePortEncoded(w2.id)&&m.patterns[w2.r.out]!==w2.id)m.patterns[w2.r.out]=w2.id;
  }
  mePortSync();
  var left=ideal-n,reasons=[];
  if(free<plan.add.length)reasons.push('空白样板不足');
  var hasMk=false,hasPos=false;
  for(var s2=0;s2<plan.skipped.length;s2++){
    if(plan.skipped[s2].reason==='缺机器')hasMk=true;
    else hasPos=true;
  }
  if(hasMk)reasons.push('缺少执行机器');
  if(hasPos)reasons.push('样板位不足');
  return '已编码 '+n+' 张样板'+(left>0?'，另有 '+left+' 张未部署'+(reasons.length?'（'+reasons.join('、')+'）':''):'');
}
function meDeployInfo(id,chain){
  chain=!!chain;
  var r=mePortRecipe(id);
  if(!r)return {need:0,missing:true,ports:0,html:'<p class="desc">找不到这个配方。</p>'};
  if(!meEligible(r.out))return {need:0,missing:true,ports:0,html:'<p class="desc">这个物品不支持编码样板（野外采集品或已安装设备）。</p>'};
  var wanted=mePortWanted(r,chain),m=mePortEnsure(S.me);
  var ideal=0;
  for(var i=0;i<wanted.length;i++)if(!mePortEncoded(wanted[i].id))ideal++;
  var plan=mePortPlan(wanted),free=mePortBlankFree();
  var machineShort=[],posShort=0,cnt={},order=[],total=0;
  for(var j=0;j<plan.skipped.length;j++){
    var x=plan.skipped[j];
    if(x.reason==='缺机器')machineShort.push(x);
    else{
      posShort++;
      var t=x.type||'';
      if(cnt[t]===undefined){cnt[t]=0;order.push(t)}
      cnt[t]++;total++;
    }
  }
  var ports=0;
  for(var k=0;k<order.length;k++)ports+=Math.ceil(cnt[order[k]]/9);
  var missing=ideal>free||plan.skipped.length>0;
  var html=mePortPreviewHtml(r,wanted,plan,ideal,free,ports,missing,chain,machineShort,posShort,posShort>0?total:0);
  return {need:ideal,missing:missing,ports:ports,html:html};
}
function mePortPreviewHtml(r,wanted,plan,ideal,free,ports,missing,chain,machineShort,posShort,total){
  var e=invEsc,h='';
  h+='<div class="desc"><b>'+e(r.out)+'</b> · '+e(r.label||mePortLabel(r))+(chain&&wanted.length>1?' · 整链 '+wanted.length+' 项':'')+'</div>';
  h+='<ul class="mePreview">';
  var addMap={},skipMap={},i;
  for(i=0;i<plan.add.length;i++)addMap[plan.add[i].id]=plan.add[i];
  for(i=0;i<plan.skipped.length;i++)skipMap[plan.skipped[i].id]=plan.skipped[i];
  for(i=0;i<wanted.length;i++){
    var w=wanted[i],rid=w.id;
    var line=e(w.r.out)+' · '+e(mePortLabel(w.r));
    if(w.r.reuse)line+=' · 借用 '+Object.keys(w.r.reuse).map(e).join('、')+'（不消耗）';
    if(mePortEncoded(rid))line+=' <em class="ok">已编码</em>';
    else if(skipMap[rid])line+=' <em class="rust">'+(skipMap[rid].reason==='缺机器'?('缺执行机器 '+e(skipMap[rid].type||'')):'缺样板位')+'</em>';
    else if(addMap[rid])line+=' → '+e(mePortAtLabel(addMap[rid].at))+' · 绑定 '+e(addMap[rid].t)+' #'+addMap[rid].n+' <em class="ok">待编码</em>';
    h+='<li>'+line+'</li>';
  }
  h+='</ul>';
  h+='<p class="desc">需新增样板 <b>'+ideal+'</b> 张（可用空白样板 '+free+' 张）';
  if(ports>0)h+='；按机器类型估算需增建 <b>'+ports+'</b> 座 ME 接口（每座 9 位，整组绑定同一台机器）';
  else if(total>0)h+='；缺 '+total+' 个样板位（增建 ME 接口或大型分子装配器）';
  h+='。</p>';
  if(machineShort.length){
    var mt={},ml=[];
    for(i=0;i<machineShort.length;i++){var tt=machineShort[i].type||'未知';if(!mt[tt]){mt[tt]=1;ml.push(tt)}}
    h+='<p class="desc rust">缺少执行机器：'+e(ml.join('、'))+'。</p>';
  }
  if(missing){
    var parts=[];
    if(ideal>free)parts.push('空白样板还差 '+(ideal-free)+' 张');
    if(machineShort.length)parts.push('缺少执行机器');
    if(posShort>0)parts.push('样板位不足 '+posShort+' 位');
    h+='<p class="desc rust">无法全部部署：'+parts.join('；')+'。</p>';
  }
  return h;
}
// 活跃订单步骤是否引用该物品 / 配方（订单步骤为 {id,k}）
function mePortOrderUses(out,rid){
  var orders=(S.me&&S.me.orders)||[];
  for(var i=0;i<orders.length;i++){
    var t=orders[i];
    if(t?.n===out&&S.me.patterns[out]===rid)return true;
    if(!t||!t.plan||!Array.isArray(t.plan.steps))continue;
    for(var j=0;j<t.plan.steps.length;j++){
      var st=t.plan.steps[j];
      if(st&&(st.id===out||st.id===rid))return true;
    }
  }
  return false;
}
// 擦除样板（已安装的返还 1 张空白样板；待安装的同样返还）
function meErase(id){
  if(!here()||!have('ME 样板终端'))return '请回基地使用样板终端';
  var m=mePortEnsure(S.me),s=null,sid=null,i;
  for(i=0;i<m.samples.length;i++)if(m.samples[i]&&m.samples[i].id===id){s=m.samples[i];sid=id;break}
  if(!s&&book[id]&&book[id].length){
    for(i=0;i<m.samples.length;i++){var ss=m.samples[i];if(ss&&by[ss.id]&&by[ss.id].out===id){s=ss;sid=ss.id;break}}
  }
  var fromPending=false;
  if(!sid&&m.pending.indexOf(id)>=0){sid=id;fromPending=true}
  if(!sid&&book[id]&&book[id].length){
    for(i=0;i<m.pending.length;i++){var p=m.pending[i];if(by[p]&&by[p].out===id){sid=p;fromPending=true;break}}
  }
  if(!sid)return '这个样板不存在';
  var rr=by[sid],out=rr?rr.out:'';
  if(mePortOrderUses(out,sid))return '该样板正被进行中的订单使用，不能擦除';
  if(!receive('空白样板',1))return '请先腾出一格空间，样板未擦除';
  if(fromPending)m.pending=m.pending.filter(function(x){return x!==sid});
  else m.samples=m.samples.filter(function(x){return !(x&&x.id===sid)});

  if(m.patterns&&m.patterns[out]===sid){
    var alt=null,ids=mePortCraftIds(out);
    for(var a=0;a<ids.length;a++)if(mePortEncoded(ids[a])){alt=ids[a];break}
    if(alt)m.patterns[out]=alt;else delete m.patterns[out];
  }
  mePortSync();
  return '已擦除样板 · '+(out||sid)+'，返还 1 张空白样板';
}
// 该样板可用的机器编号（正整数数组）：绑定的具体机器 + 装了 P2P 隧道时同型号已接接口的机器（含空组预绑定）
function meMachines(id){
  var r=mePortRecipe(id);
  if(!r)return [];
  var m=S.me,s=null,i;
  for(i=0;i<m.samples.length;i++)if(m.samples[i]&&m.samples[i].id===r.id){s=m.samples[i];break}
  if(!s)return [];
  var total=have(s.t);
  if(!(total>=s.n))return [];
  if(!(have('P2P 隧道')>0))return [s.n];
  var nums={};
  nums[s.n]=1;
  for(var key in m.ports){
    var b=m.ports[key];
    if(b&&b.t===s.t&&Number.isInteger(b.n)&&b.n>=1&&b.n<=total)nums[b.n]=1;
  }
  var out=[];
  for(var k=1;k<=total;k++)if(nums[k])out.push(k);
  return out;
}
function mePortSetPrefer(id){
  var m=mePortEnsure(S.me),r=by[id];
  if(!r)return '找不到这个配方';
  if(!meAccess())return '当前无法访问网络';
  if(!m.samples.some(s=>s.id===id))return '请先安装这张样板';
  if(m.patterns[r.out]===id)return '已经是首选工艺';
  m.patterns[r.out]=id;
  mePortSync();
  return '已设为 '+r.out+' 的首选工艺：'+mePortLabel(r);
}
// 安装一张待安装样板（已编码，不扣空白样板）
function mePortInstall(id){
  var m=mePortEnsure(S.me),r=by[id];
  if(!r)return '找不到这个配方';
  if(m.pending.indexOf(id)<0)return '该样板不在待安装列表';
  if(!here())return '需回到基地才能安装样板';
  if(!have('ME 样板终端'))return '需在基地建好 ME 样板终端';
  var st=mePortState(m),p=mePortPlaceGroup(r,st);
  if(p.reason==='缺机器')return '缺少执行机器：'+(p.type||'未知');
  if(p.reason==='缺位')return '没有空闲样板位，请增建 ME 接口或大型分子装配器';
  m.pending=m.pending.filter(function(x){return x!==id});
  m.samples.push({id:id,at:p.at,t:p.t,n:p.n});
  if(p.bind)m.ports[p.bind]={t:p.t,n:p.n};
  if(!m.patterns[r.out]||!by[m.patterns[r.out]]||by[m.patterns[r.out]].out!==r.out)m.patterns[r.out]=id;
  mePortSync();
  return '已安装样板 · '+r.out+' → '+mePortAtLabel(p.at)+'，绑定 '+p.t+' #'+p.n;
}
// 整组（一个物理接口 / 枢纽 9 位组）改绑到一台具体机器；空组也可预绑定供 P2P 共享；value 为空解绑（组内必须为空）
function mePortGroupBind(key,value){
  var m=mePortEnsure(S.me),gs=mePortGroupList(),g=null,i;
  for(i=0;i<gs.length;i++)if(gs[i].key===key){g=gs[i];break}
  if(!g)return '找不到这个接口组';
  if(g.kind==='L')return '大型分子装配器手工位固定绑定本座，不能改绑';
  if(!here())return '需回到基地才能改绑接口';
  if(!have('ME 样板终端'))return '需在基地建好 ME 样板终端';
  var str=String(value==null?'':value);
  if(str===''){
    for(i=0;i<m.samples.length;i++)if(m.samples[i]&&mePortGroupKeyOfAt(m.samples[i].at)===key)return '接口组内还有样板，请先擦除再解绑';
    delete m.ports[key];
    mePortSync();
    return '已解除 '+mePortGroupName(key)+' 的机器绑定';
  }
  var cut=str.lastIndexOf('|');
  if(cut<0)return '机器选择无效';
  var t=str.slice(0,cut),n=Number(str.slice(cut+1));
  if(!mePortMachineOk(t,n))return '这台机器不存在';
  for(i=0;i<m.samples.length;i++){
    var s=m.samples[i];
    if(!s||mePortGroupKeyOfAt(s.at)!==key)continue;
    if(!mePortMachineCompat(by[s.id],t))return '接口组内样板与这台机器不匹配';
  }
  m.ports[key]={t:t,n:n};
  for(i=0;i<m.samples.length;i++){
    var s2=m.samples[i];
    if(s2&&mePortGroupKeyOfAt(s2.at)===key){s2.t=t;s2.n=n}
  }
  mePortSync();
  return '已将 '+mePortGroupName(key)+' 整组绑定 '+t+' #'+n;
}
// 绑定单张样板：等价于把其所在整组绑到指定机器
function mePortBind(id,value){
  var m=S.me,s=null,i;
  for(i=0;i<m.samples.length;i++){
    var x=m.samples[i];
    if(x&&(x.id===id||(by[x.id]&&by[x.id].out===id))){s=x;break}
  }
  if(!s)return '该样板尚未安装';
  if(!here())return '需回到基地才能改绑机器';
  if(!have('ME 样板终端'))return '需在基地建好 ME 样板终端';
  var r=by[s.id];
  if(!r)return '找不到这个配方';
  var str=String(value==null?'':value),cut=str.lastIndexOf('|');
  if(cut<0)return '机器选择无效';
  var t=str.slice(0,cut),n=Number(str.slice(cut+1));
  if(!mePortMachineOk(t,n))return '这台机器不存在';
  if(!mePortMachineCompat(r,t))return '这台机器不能执行该配方';
  var p=mePortPos(s.at);
  if(p&&p.kind==='L'){
    if(t!=='大型分子装配器'||n!==p.idx+1)return '大型分子装配器手工位只能绑定本座大型分子装配器';
    return '手工位固定绑定 大型分子装配器 #'+n;
  }
  var key=mePortGroupKeyOfAt(s.at);
  return mePortGroupBind(key,t+'|'+n);
}
// 单行样板（已安装）
function mePortRow(s){
  var r=by[s&&s.id];
  if(!r)return '';
  var e=invEsc,m=mePortEnsure(S.me);
  var p=mePortPos(s.at),pref=m.patterns[r.out]===s.id;
  var ids=mePortCraftIds(r.out);
  var bindTxt;
  if(p&&p.kind==='L')bindTxt='绑定 大型分子装配器 #'+(p.idx+1)+'（手工位）';
  else{
    var key=mePortGroupKeyOfAt(s.at),b=m.ports[key];
    bindTxt='绑定 '+(b?e(b.t)+' #'+b.n:e(s.t)+' #'+s.n);
  }
  var prefBtn=(ids.length>1&&!pref)?'<button class="line mini" data-mep="prefer" data-id="'+e(s.id)+'">设为首选</button>':'';
  return '<div class="meSlot between wrap smallgap">'+
    '<span class="row smallgap">'+(typeof icon==='function'?icon(r.out,22):'')+'<b>'+e(r.out)+'</b><small>'+e(mePortLabel(r))+'</small>'+(pref?'<em class="ok">首选</em>':'')+'</span>'+
    '<span class="row wrap smallgap"><small>'+bindTxt+'</small>'+prefBtn+
    '<button class="line mini" data-mep="erase" data-id="'+e(s.id)+'">擦除</button></span></div>';
}
// 一个物理接口组：9 位 + 整组绑定下拉
function mePortGroupView(m,g,choices){
  var e=invEsc,key=g.key,b=m.ports[key]||null,i,h='';
  var used={};
  for(i=0;i<m.samples.length;i++){var s0=m.samples[i];if(s0&&mePortGroupKeyOfAt(s0.at)===key)used[s0.at]=s0}
  h+='<div class="site"><div class="between wrap"><b>'+(g.kind==='I'?('ME 接口 #'+(g.idx+1)):('工坊物流枢纽 #'+(g.idx+1)+' · 组 '+(g.grp+1)))+'</b><small>9 位 · 已用 '+Object.keys(used).length+' · '+(b?('整组绑定 '+e(b.t)+' #'+b.n):'未绑定机器')+'</small></div>';
  var cur=b?(b.t+'|'+b.n):'';
  var opts='<option value=""'+(cur?'':' selected')+'>未绑定</option>';
  for(i=0;i<choices.length;i++){
    var c=choices[i],v=c.t+'|'+c.n;
    opts+='<option value="'+e(v)+'"'+(v===cur?' selected':'')+'>'+e(c.t)+' #'+c.n+'</option>';
  }
  h+='<div class="between wrap smallgap"><small>本组 9 位整组绑定一台具体机器（可先给空接口绑定，供同型号机器 P2P 共享）</small><select data-mep="gbind" data-group="'+e(key)+'" aria-label="接口组绑定机器">'+opts+'</select></div>';
  for(var k=0;k<9;k++){
    var at=g.prefix+(g.slot0+k);
    if(used[at])h+=mePortRow(used[at]);
    else h+='<div class="meSlot meEmpty"><small>位 '+(k+1)+' · 空闲</small></div>';
  }
  h+='</div>';
  return h;
}
function mePortsView(){
  mePortsHook();
  var m=mePortEnsure(S.me),e=invEsc,gs=mePortGroupList();
  var choices=mePortMachineChoices();
  var h='<div id="mePorts" class="mePorts">';
  h+='<div class="between wrap"><b>接口管理 · 样板部署</b><small>已部署 '+m.samples.length+' / '+mePages()+' 位 · 待安装 '+m.pending.length+'（已编码 '+meWritten()+' 张）</small></div>';
  h+='<p class="desc">每座 ME 接口 9 位，整组绑定一台具体机器；工坊物流枢纽每座 6 个独立 9 位组；大型分子装配器保留 256 个手工位。'+(have('P2P 隧道')>0?'已装 P2P 隧道：同型号已接接口的机器共享样板。':'未装 P2P 隧道：样板仅在绑定的那台机器上生效。')+'</p>';
  if(!here()||!have('ME 样板终端'))h+='<p class="desc rust">安装、擦除、改绑、修复需在基地并建好 ME 样板终端；编码确认同样需要这两项。</p>';
  else h+='<p class="desc">可用空白样板：'+mePortBlankFree()+' 张。</p>';
  // 待安装
  h+='<div class="site"><div class="between wrap"><b>待安装样板</b><small>'+m.pending.length+' 张 · 安装不扣空白样板</small></div>';
  if(!m.pending.length)h+='<p class="desc">暂无待安装样板。旧档迁移 / 接口修复后剩余的样板会放在这里。</p>';
  for(var i=0;i<m.pending.length;i++){
    var id=m.pending[i],r=by[id];
    if(!r)continue;
    h+='<div class="meSlot between wrap smallgap"><span class="row smallgap">'+(typeof icon==='function'?icon(r.out,22):'')+'<b>'+e(r.out)+'</b><small>'+e(r.label||mePortLabel(r))+'</small></span><button class="line mini" data-mep="install" data-id="'+e(id)+'">安装</button></div>';
  }
  h+='</div>';
  // 接口组与枢纽组
  var groupsHtml='';
  for(var gi=0;gi<gs.length;gi++)if(gs[gi].kind!=='L')groupsHtml+=mePortGroupView(m,gs[gi],choices);
  h+=groupsHtml||'<p class="desc">尚未建造 ME 接口或工坊物流枢纽。</p>';
  // 大型分子装配器：保留 256 手工位
  for(var li=0;li<have('大型分子装配器');li++){
    var lrows=[];
    for(var sl=0;sl<256;sl++){
      var atL='L'+li+'-'+sl;
      for(var xi=0;xi<m.samples.length;xi++)if(m.samples[xi]&&m.samples[xi].at===atL){lrows.push(m.samples[xi]);break}
    }
    h+='<div class="site"><div class="between wrap"><b>大型分子装配器 #'+(li+1)+'</b><small>手工位 '+lrows.length+' / 256 · 固定绑定大型分子装配器 #'+(li+1)+'</small></div>';
    for(var lr=0;lr<lrows.length;lr++)h+=mePortRow(lrows[lr]);
    if(!lrows.length)h+='<p class="desc">暂无手工样板。每张手工样板占 1 个手工位。</p>';
    h+='</div>';
  }
  // 多工艺优先
  var outs={},outList=[];
  for(var oi=0;oi<m.samples.length;oi++){
    var ob=by[m.samples[oi].id];
    if(ob&&!outs[ob.out]){outs[ob.out]=1;outList.push(ob.out)}
  }
  var prefHtml='';
  for(var oj=0;oj<outList.length;oj++){
    var outName=outList[oj];
    var allIds=mePortCraftIds(outName),encIds=[];
    for(var oi2=0;oi2<allIds.length;oi2++)if(mePortEncoded(allIds[oi2]))encIds.push(allIds[oi2]);
    if(encIds.length<2)continue;
    var bits=[];
    for(var oi3=0;oi3<encIds.length;oi3++){
      var pid=encIds[oi3],pr=by[pid];
      if(!pr)continue;
      var curPref=m.patterns[outName]===pid;
      bits+='<span class="row smallgap"><small>'+e(pr.label||mePortLabel(pr))+'</small>'+(curPref?'<em class="ok">首选</em>':'<button class="line mini" data-mep="prefer" data-id="'+e(pid)+'">设为首选</button>')+'</span>';
    }
    prefHtml+='<div class="between wrap"><b>'+e(outName)+'</b><span class="row wrap smallgap">'+bits+'</span></div>';
  }
  if(prefHtml)h+='<div class="site"><div class="between wrap"><b>多工艺优先</b><small>同物品多种已编码工艺可在此切换首选</small></div>'+prefHtml+'</div>';
  // 修复
  h+='<div class="between wrap smallgap"><small>拆建筑或合成大型分子装配器消耗 ME 接口等设备导致编号失效时，点击修复：失效样板移到待安装并重排。</small><button class="line mini" data-mep="repair">修复接口</button></div>';
  h+='</div>';
  return h;
}
function mePortsHook(){
  if(mePortsHooked||typeof document==='undefined')return;
  mePortsHooked=true;
  document.addEventListener('click',function(ev){
    var el=ev.target&&ev.target.closest?ev.target.closest('[data-mep]'):null;
    if(!el)return;
    var a=el.dataset.mep;
    if(a!=='erase'&&a!=='prefer'&&a!=='install'&&a!=='repair')return;
    if(typeof dragonLock==='function'&&dragonLock())return;
    var msg='';
    if(a==='repair')msg=mePortRepair();
    else{
      var id=el.dataset.id;
      if(a==='erase')msg=meErase(id);
      else if(a==='prefer')msg=mePortSetPrefer(id);
      else msg=mePortInstall(id);
    }
    if(msg&&typeof flash==='function')flash(msg);
  });
  document.addEventListener('change',function(ev){
    var el=ev.target&&ev.target.closest?ev.target.closest('select[data-mep="gbind"]'):null;
    if(!el)return;
    if(typeof dragonLock==='function'&&dragonLock())return;
    var msg=mePortGroupBind(el.dataset.group,el.value);
    if(msg&&typeof flash==='function')flash(msg);
  });
}
// __ME_PORTS_END__
