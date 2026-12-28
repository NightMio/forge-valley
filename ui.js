let tab=0,goal=-1,sel='原木_0',count=1,cat=0,query='',stockTab=0,trail=[],lastTime=performance.now(),toastTimer,openDlg='',lastRoute='',step=null;
const VERSION='0.2.8';
const UPDATES=[{v:VERSION,date:'2026-12-29',title:'并行矿场与专属矿仓',items:[
 '在「我的工厂 → 矿场管理」选择矿种、矿点和台数。多台能挖同一矿，也能同时采不同矿，另留一部分跟单。旧档保留原分配。',
 '每种矿物可接多个储物抽屉，每个都有五个升级槽。同矿共仓，装满只停这一种，取用后自动恢复。',
 '固定采矿无需 ME，外出、离线继续工作。基地投料、ME 订单和锅炉能直接使用矿仓库存。']},
{v:'0.2.7',date:'2026-12-29',title:'刷新不打断操作',items:[
 '修复工厂出料时「建议下一步」、备料单和锅炉房偶尔点不动的问题。按住时生产继续，松开时按原操作检查材料。',
 '配方册、库存、背包整理和 AE 网络原位刷新，保留滚动位置和正在输入的内容。储罐被自动用完后，原按钮不会误倒下一罐。']},
{v:'0.2.6',date:'2026-12-28',title:'机器自动分工',items:[
 '同类机器按配方分配。两台熔炉烧铁时投入铜矿，立刻改成一台烧铁、一台烧铜，不等本炉结束。',
 '让出的批次保留进度，空出工位自动续做。机器不够时按出料轮换，同配方拆单不会多占份额。',
 '生产队列显示已保留的进度。旧工单直接接续，ME 接口、工装数量和高炉等级限制不变。']},
{v:'0.2.5',date:'2026-12-28',title:'连续生产与抽屉扩容',items:[
 '「我的工厂」可增建被动设施。同类合计速率和自带容量，外接仓位单独计算。300 台刷石机每 0.02 秒产 2 个圆石。',
 '新增七档储物抽屉升级，在「扩容」中独立管理每个抽屉的五个槽位。最高单抽屉 2,621,440 件，拆卸返还升级。',
 '新增晶洞、雪山和暮色森林矿点。升级倍率、槽数和配料参考 GTNH 2.9.3，矿点和板杆加工按本作简化。旧抽屉保留库存，默认空槽。']},
{v:'0.2.4',date:'2026-12-28',title:'可复用工装',items:[
 '压印器改用硅、逻辑、运算和工程四种模板。先做陨石压印模具，再用它制造压印器及模板。旧档每台压印器已配齐一套。',
 '模板常驻基地，不按批次消耗。一张模板可连续压制；两台同时压同一种印板要两张。合成处理器本身不用模板。',
 '工装在配方树中以虚线标记。手动与 ME 共用，离线也按实际占用结算。点燃下界门只扣打火石 1 点耐久。']},
{v:'0.2.3',date:'2026-12-28',title:'应用能源 · 自动化重构',items:[
 '建成 ME 终端后从独立页管理物品、接口与库存。每道工艺消耗一张空白样板，每个接口只服务一台机器的九个位置。',
 '下单前可预览工序与内存，CPU 容量累加，协处理器增加并行。取消网络通道限制。',
 '外出与离线时基地照常工作；自动合成直接抽取网络流体，不动随身桶。']},
{v:'0.2.2',date:'2026-12-28',title:'随身手工合成修复',items:[
 '携带工作台背包时，野外可直接用随身材料和工具完成手工配方，与基地配方册使用同一套规则。',
 '随身合成本次只使用背包内的材料、工具和空间，不调用基地箱子、储罐或设备；机器加工仍需回基地。']},
{v:'0.2.1',date:'2026-12-28',title:'山谷新貌与物品图谱',items:[
 '基地按生产线升级，旧工坊逐步让位给新厂房。发射场、钻机和 ME 机房各有位置，厂区管廊、炉火、吊车与装配带随建设变化。',
 '重绘全部物品、地点和生物的 64 像素图标。机器看面板、材料看形状与色泽，存储单元可按容量灯和物品、流体标志区分。',
 '仅更新美术和显示，已有设备、工单和存档不变。']},
{v:'0.2.0',date:'2026-12-28',title:'强导压远征与 AE 网络',items:[
 '主线延伸至 2,048 V 超高压和 8,192 V 强导压。钛板、洁净制造、量子电路与四级火箭通向强导压总成。',
 '在我的工厂打开 AE 网络。制作存储单元，编码整链，下达生产订单或维持库存；总线可收货、引水、装炉。',
 '新增 29 章主题委托，合并原包相近任务与变体。基地中的老建筑逐步让位给新厂房，不影响设备和产能。',
 '配方图可拖动、滚轮缩放和触屏捏合。仓储、百科、配方和工厂支持搜索及双向排序。点击装液容器可倒空，空容器保留。']},
{v:'0.1.3',date:'2026-12-27',title:'多方块蓝图与整机搭建',items:[
 '在目标、配方和百科查看整机与分层图。点层号剖切，点色块查部件，凑齐后即可搭建，不用手摆。',
 '新建多方块设备需备齐控制器、外壳、仓口等实际部件。中高压蒸汽涡轮仍为单机，需制作对应转子。',
 '电力高炉按座改装，先换 16 块坎塔尔线圈与两只中压能源仓，再换两只高压能源仓。旧档已有设备与升级直接保留，不追补材料。']},
{v:'0.1.2',date:'2026-12-27',title:'储罐、扩容与远行装备',items:[
 '每轮装 1 桶，空容器占 1，装液后占 64。基础储罐至超级储罐 I 可装 16 至 4,000 桶。',
 '在「我的工厂」给固体设施接箱子，给水源、锅炉和工艺流体设备接储罐。加入分级箱、单品抽屉、转运器、搬运车和疏通器。',
 '地图可选普通旅行或消耗 1 颗随身末影珍珠瞬移，返程也能选。未解锁区域和翼龙封锁仍然有效。',
 '建好的限建设施不再出现在配方册的分类和搜索中，可从工厂和百科回看。可增建设备仍可批量制作。',
 '行装新增通用背包、随身工作台、旅行锚、靴子、滑翔翼、睡袋和喷气背包。',
 '矿样配合探矿棒提高目标权重。范围工具可一次采集至多 9 件，鱼陷阱投饵后离线捕鱼。普通遭遇可用盾击和投刀。']},
{v:'0.1.1',date:'2026-12-27',title:'工坊百科与配方树',items:[
 '右键物品查用途、数值和工艺，也可在顶部搜索设备、行装、材料、生物和地点。',
 '配方树用 ＋ / − 逐层展开或收起。相同材料跨层合并，按总需求取整批，标明产出、余量和分配。',
 '可修改目标数量、切换中间材料的工艺。只统计配方消耗，不拆机器、工具和解锁条件。']},
{v:'0.1.0',date:'2026-12-27',title:'高压远征 · 从电炉到月球',items:[
 `工业路线扩展到高压，另有 14 条可选支线。升级后接续旧进度，最终目标是冷却 16 锭钛。`,
 '新增中压和高压电网、化工、硅晶圆、处理器、一级火箭与月球采矿。接入专用涡轮，各档电网共用蒸汽。',
 '十九个地点各有动态景观，露天区域随昼夜变化。加入原创配乐和音效，可独立调节。',
 '新增分区遭遇、武器、烤制、挤奶和河海垂钓。首次进入末地须手动攻击星砂翼龙 300 次才能解除封锁。']},
{v:'0.0.3',date:'2026-12-27',title:'山谷昼夜与被动生产',items:[
 '新增沙漠、沼泽和深层矿洞。炼出第一锭钢后可深入矿洞，用 4 级以上的镐开采钻石。',
 '我的工厂新增无限水、刷石机、甘蔗田、橡胶林和仙人掌园。满仓停产，取用后恢复，不受工厂倍率影响。',
 '水源只存水，装水要自备空桶。锅炉可直接用水，不消耗或返还容器。',
 '山谷画面提高像素密度，云层、水面、矿车和车间随时间变化。现实 20 分钟为一昼夜。']},
{v:'0.0.2',date:'2026-12-26',title:'连续采集与山谷扩建',items:[
 '同名工具合计耐久。每把铁铲增加 250 点，木箱与随身行装分开显示。',
 '新增 ×1、×10、×100 和持久四档。每次独立掉落，工具耗尽时自动尝试随身替补。',
 '首页显示位置和进度，可停止采集或直接回到基地。',
 '工坊日志保留最近 35 组记录。山谷随实际建设逐步长出村舍、矿轨、高炉和低压车间。']},
{v:'0.0.1',date:'2026-12-26',title:'首个公开试玩版',items:['石器到低压（LV）的 16 步路线目标，覆盖采掘、冶炼、蒸汽与首批 LV 设备。','9 个区域的野外采集：随机掉落、工具等级与耐久、旅行耗时，下界与末地需推进进度解锁。','有限背包与仓储：木箱、矿工背包、挖掘背包、液体桶与空间不足提示。','工坊供能与并行生产：燃煤锅炉、储汽、设备数量决定并行批次。','配方册、用料来源查询、自动保存与更新日志。','工坊日志自动合并连续相同记录，例如「圆石 +1 ×5」。','修复生产队列刷新时滚动位置被重置的问题。']}];
function logLines(){
 const out=[];for(const entry of S.log){
  const {t,n}=typeof entry==='string'?{t:entry,n:1}:entry;
  if(out.at(-1)?.t===t)out.at(-1).n+=n;else out.push({t,n})
 }return out
}
function logHTML(list){return list.map(x=>`<div>${x.t}${x.n>1?' <em>×'+x.n+'</em>':''}</div>`).join('')}
const fmt=x=>Math.floor(x+.00001).toLocaleString('en-US'),tm=s=>s>=3600?`${Math.floor(s/3600)} 时 ${Math.floor(s/60)%60} 分`:s>=60?`${Math.floor(s/60)} 分 ${Math.floor(s%60)} 秒`:`${Math.ceil(s*10)/10} 秒`,button=(a,name,c='',data='',disabled=false)=>`<button class="${c}" data-a="${a}" data-v="${data}" ${disabled?'disabled':''}>${name}</button>`,tag=(s,c='')=>`<span class="tag ${c}">${s}</span>`;
function flash(t){$('toast').textContent=t;$('toast').className='toast show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='toast',1800)}
// 只比较上一次生成的源码。浏览器序列化会改写空格、引号和布尔属性，
// 用 innerHTML 和模板比较会让内容未变的按钮也在每次结算时被拆掉。
const lastMarkup=new WeakMap();
function liveKey(el){
 if(el.nodeType!==1)return '';
 if(el.id)return '#'+el.id;
 const d=el.dataset;
 if(d.tank!=null)return 'tank:'+d.tank;
 if(d.row!=null)return 'row:'+d.row;
 if(el.tagName==='BUTTON')return [d.a,d.me,d.inv,d.book,d.tree,d.v,d.cut].join('|');
 return d.facility||d.plan||''
}
// 同一视图就地更新；有业务标识的行按物品或订单匹配，不能把旧按钮改作另一项操作。
function syncChildren(host,source){
 let cursor=host.firstChild,byKey;
 for(const next of [...source.childNodes]){
  const key=liveKey(next);
  let old=cursor;
  if(!old||old.nodeName!==next.nodeName||liveKey(old)!==key){
   old=null;
   if(key&&cursor){
    if(!byKey){
     byKey=new Map();
     for(let el=cursor;el;el=el.nextSibling){const k=liveKey(el);if(k&&!byKey.has(k))byKey.set(k,el)}
    }
    const hit=byKey.get(key);
    if(hit?.nodeName===next.nodeName)old=hit
   }
   if(!old){host.insertBefore(next,cursor);continue}
   if(host.moveBefore&&host.isConnected)host.moveBefore(old,cursor);else host.insertBefore(old,cursor)
  }
  byKey?.delete(key);
  cursor=old.nextSibling;
  if(old.isEqualNode(next))continue;
  if(old.nodeType!==1){old.nodeValue=next.nodeValue;continue}
  lastMarkup.delete(old);
  for(const a of [...old.attributes])if(!next.hasAttribute(a.name))old.removeAttribute(a.name);
  for(const a of next.attributes)if(old.getAttribute(a.name)!==a.value)old.setAttribute(a.name,a.value);
  syncChildren(old,next)
 }
 while(cursor){const after=cursor.nextSibling;cursor.remove();cursor=after}
}
function liveHTML(el,html){
 if(lastMarkup.get(el)===html)return;
 if(!el.firstChild)el.innerHTML=html;
 else{
  const tpl=document.createElement('template');tpl.innerHTML=html;
  syncChildren(el,tpl.content)
 }
 lastMarkup.set(el,html)
}
function set(id,html){liveHTML($(id),html)}

// 结算可能让整个建议换成另一条，或让按数量排序的行移位。等原生点击结束
// 再提交这段时间合并的视图变化；不模拟点击，也不暂停生产、采集和存档。
const heldPointers=new Set();
let holdingSpace=false,releaseUntil=0,viewPending=false;
function clearPress(){heldPointers.clear();holdingSpace=false;releaseUntil=0}
window.addEventListener('pointerdown',e=>{
 if(e.target.closest?.('button')&&!e.target.closest('#wiki'))heldPointers.add(e.pointerId)
},true);
window.addEventListener('pointerup',e=>{
 if(heldPointers.delete(e.pointerId))releaseUntil=performance.now()+(e.pointerType==='touch'?400:50)
},true);
window.addEventListener('pointercancel',e=>heldPointers.delete(e.pointerId),true);
// 鼠标在窗口外松开时，浏览器可能只送回一次无按键的移动。
window.addEventListener('pointermove',e=>{if(!e.buttons)heldPointers.delete(e.pointerId)},true);
for(const name of ['click','auxclick'])window.addEventListener(name,()=>{releaseUntil=0},true);
window.addEventListener('keydown',e=>{if(e.key===' '&&e.target.closest?.('button'))holdingSpace=true},true);
window.addEventListener('keyup',e=>{if(e.key===' ')holdingSpace=false},true);
window.addEventListener('blur',clearPress);
document.addEventListener('visibilitychange',clearPress);
function source(r){return r.source?tag('配料 · '+r.source):tag('试玩简化','test')}
function tier(){return have('IV 蒸汽涡轮')?'强导压 · IV 8,192 V':have('EV 蒸汽涡轮')?'超高压 · EV 2,048 V':have('HV 蒸汽涡轮')?'高压 · HV 512 V':have('MV 蒸汽涡轮')?'中压 · MV 128 V':have('LV 蒸汽涡轮')?'低压 · LV 32 V':have('小型燃煤锅炉')?'蒸汽时代':'石器时代'}
function setTarget(i){goal=i;S.tracking=i>=goals.length?sides[i-goals.length][0]:'';persist();tab=0;trail=[];render()}
function choose(n,id,remember=true){if(remember&&tab===4)trail.push([sel,count]);sel=id||best(n).id;count=1;tab=4;render()}
function supply(){return !have('小型燃煤锅炉')?null:!meFree('煤炭')?['find','去采煤','煤炭']:!springReady()&&!available('水桶')?['item','准备水桶','水桶']:['fuel','手动装炉','']}
function lack(){return S.jobs.some(j=>by[j.id].rate>0||by[j.id].rate<0&&S.eu<.01)&&S.reserve<.01&&S.steam<.01}
function meters(){locationView();let machines=new Set(Object.values(by).filter(r=>r.time).map(r=>r.req[0]));machines.add('小型燃煤锅炉');for(let n of ['LV 蒸汽涡轮','MV 蒸汽涡轮','HV 蒸汽涡轮','EV 蒸汽涡轮','IV 蒸汽涡轮','高压蒸汽锅炉','大型钢锅炉'])machines.add(n);set('meters',`<div class="row"><span class="light"></span><strong>${tier()}</strong></div><div class="grow"></div><div>蒸汽　<span class="num">${fmt(S.steam)}</span> <small>L</small></div><div>累计发电　<span class="num">${fmt(S.total)}</span> <small>EU</small></div><div>设备　<span class="num">${[...machines].reduce((a,n)=>a+have(n),0)}</span> <small>台</small></div>`+button('power',have('小型燃煤锅炉')?`锅炉房 · ${fmt(S.reserve/boiler().yield)} 煤当量`:'锅炉房 ›'))}
function sidebar(){let m=milestone(),g=goal<0?m:goal,passed=goals.filter(done).length;
 let key=[m,g,passed,S.claimed.length,...goals.map(done),...sides.map(done)].join();if(lastRoute!==key){const locate=!lastRoute||$('rlist')?.querySelector('.active')?.dataset.v!==String(g>=goals.length?m:g);lastRoute=key;set('routebox',`<div class="head"><div class="between"><h2>工业路线</h2><em>${passed} / ${goals.length}</em></div><div class="bar smallgap"><i style="width:${passed/goals.length*100}%"></i></div><div class="between smallgap"><select class="jump" id="jump" aria-label="跳转章节"><option value="">跳转章节</option>${Object.entries(sections).map(([i,t])=>`<option value="${i}">${t}</option>`).join('')}</select>${button('branches',`支线 ${sides.filter(done).length}/${sides.length}`,'line mini')}</div></div><div class="route" id="rlist">${goals.map((a,i)=>`${sections[i]?'<div class="section">'+sections[i]+'</div>':''}`+button('target',`<span class="key">${done(a)?'✓':String(i+1).padStart(2,'0')}</span>${icon(a[0],24)}<span>${i===13?'电力轧线':i===15?'电力卷板':a[0]}</span>`,i===(g>=goals.length?m:g)?'active':done(a)?'checked':'later',i)).join('')}</div>`);let a=$('rlist').querySelector('.active');if(locate&&a){let z=$('rlist'),offset=a.getBoundingClientRect(),box=z.getBoundingClientRect();z.scrollTop+=offset.top-box.top-z.clientHeight*.35;z.scrollLeft+=offset.left-box.left-12}}
 set('logs',logHTML(logLines().slice(0,4))||'等待第一批原料入库。');
 stockView()}
function mat(n,v,tool=false,carry=false){let cur=carry?bag(n):available(n),ok=cur>=v;return button('item',`${icon(n,tool?19:29)}<span class="grow">${n}</span><span class="num ${ok?'ok':'rust'}">${tool?(ok?'✓':'未建'):fmt(cur)+' / '+fmt(v)}</span>`,(tool?'tool':'mat')+(ok?' okbg':''),n)}
function jigInfo(rows){
 if(!rows?.length)return '';
 return `<div class="jigInfo"><b>可复用工装 · 不消耗</b><small>每个工位单独借用，串行只备一套。</small>${rows.map(({n,need,stock,free,make})=>{
  const state=free>=need?'可用 '+free:stock>=need?'占用中，等释放':make?'将制 '+make:'缺 '+(need-stock);
  return `<button class="jigItem" data-book="${n}">${icon(n,22)}<span>${n} ×${need}</span><strong class="${free>=need?'ok':'rust'}">${state}</strong></button>`
 }).join('')}</div>`
}
function recipeJigs(r){return r.reuse?jigInfo(Object.entries(r.reuse).map(([n,need])=>({n,need,stock:have(n),free:reuseFree(n)}))):''}
function toolInfo(r,k,carry=false){return r.req.filter(n=>tools[n]).map(n=>`<small class="note">${n} · 本次扣 ${fmt(k)} 点耐久，${carry?'随身':'现有'} ${fmt(durability(n,carry?'随身':'全部'))} 点</small>`).join('')}
function requirements(r,k,carry=false){let list=Object.entries(costs(r,k));return `<div class="between gap"><h3>${list.length?'直接用料':map[r.out]?'野外资源':'无需耗材'}</h3><small>${list.length?(carry?'随身 / 需要　·　仅用背包材料，不调用基地库存':'库存 / 需要　·　左键查来源 · 右键查百科'):map[r.out]||'只检查下方条件'}</small></div><div class="grid smallgap">${list.map(([n,v])=>mat(n,v,false,carry)).join('')}</div>`+(r.req.length?`<div class="row wrap gap"><small>需要</small>${r.req.map(n=>carry&&n==='工作台'?`<span class="tool okbg">${n} · 随身 ✓</span>`:mat(n,1,true,carry)).join('')}</div>`:'')+recipeJigs(r)+toolInfo(r,k,carry)+drawing(r.out)+`<div class="row wrap gap">${source(r)}<small>${r.time?`${tm(r.time)} / 批　${r.fire?'1 煤烧 8 次 · 余热 '+S.heat+' 次':r.rate>0?r.rate+' L/t 蒸汽':r.rate<0?-r.rate+' EU/t':'固体燃料'}`:map[r.out]?'野外单次采集':'手工完成'}</small></div>`}
function headline(r,k,title,desc){return `<div class="row"><div class="titleart">${icon(r.out,51)}</div><div class="grow"><small class="accent">${title}</small><div class="name">${r.out} <span style="font-size:17px" class="muted">×${k*r.qty}</span></div></div>${button('item','查配方 ›','line mini',r.out)}</div><p class="desc">${desc} <button class="wbookbtn" data-book="${r.out}">查百科 ›</button></p>`}
function verb(r){return jigs.has(r.out)?'制模':r.label==='采集'?'采集':r.time?'投料':retrofit[r.out]?'改装':plans[r.out]?'搭建':fixtures.has(r.out)?'建造':'制作'}
function carryReason(r,k){let c=costs(r,k),miss=Object.entries(c).filter(([n,v])=>bag(n)<v);if(miss.length)return '随身材料不足：'+miss.map(([n,v])=>n+' '+fmt(bag(n))+'/'+fmt(v)).join('、')+'。只使用随身材料，不调用基地库存。';let lackTools=r.req.filter(n=>n!=='工作台'&&(!tools[n]||bag(n)<=0));if(lackTools.length)return '需要随身携带：'+lackTools.join('、')+'。';let worn=r.req.filter(n=>tools[n]&&durability(n,'随身')<k);if(worn.length)return '随身工具耐久不足：'+worn.join('、')+'。';let freed=Object.entries(c).reduce((s,[n,v])=>s+unit(n)*v,0);return capacity().load-freed+unit(r.out)*r.qty*k>bagMax()?'随身空间不足，先整理背包或把物品存进基地箱。':'请检查随身材料、工具和空间。'}
function guide(r,k,carry=false){let p=plan(r,k),f=nextStep(p),raw=p.steps.filter(o=>map[o.r.out]),s=supply(),next=f?.r,n=next?.out,v=f?.k,need=n&&map[n],title='',line='',btn='';
 if(carry){title='随身工作台';line=carryReason(r,k);btn=button('manage','整理背包','link')}
 else if(!here()){title=S.action?.dest?'前往'+S.action.dest:S.place+' · '+(S.action?progressText():'野外');line=S.action?.dest?'抵达后可以继续操作。':S.action?'回到基地会停止采集，保留已获得的物品。':'外出只能用随身行装。回到基地后可以制作和整理物资。';btn=S.action?.dest?button('tab','查看行程','gold',1):button('home','回到基地 · '+travelTime('基地')+' 秒','gold')}
 else if(reuseWait(r)&&!Object.keys(r.reuse).some(x=>have(x)<r.reuse[x])){title='工装使用中';line=reuseWait(r)+'。可以等出料，或增制一张并行。';btn=button('item','增制工装 ›','gold',Object.keys(r.reuse).find(x=>reuseFree(x)<r.reuse[x]))}
 else if(lack()&&s){title='锅炉补给';line=springReady()?'直接取用无限水，不消耗空桶。':'手动装煤，取用 1 桶水。';btn=button(s[0],s[1],'gold',s[2])}
 else if(need&&genMax(n==='水桶'?'无限水':Object.keys(gens).find(k=>gens[k].out===n))){let key=n==='水桶'?'无限水':Object.keys(gens).find(k=>gens[k].out===n);title=key+' · '+n;line=n==='水桶'?'用桶或储罐装 1 桶水。':'按当前目标所需数量收取已积存的产物。';btn=button('gen',n==='水桶'?'装 1 桶水':'收取产物','gold',n==='水桶'?key:key+'@'+(v*next.qty))}
 else if(need&&routes(n).every(a=>a.mode)){title=n+' · 还缺 '+v;line='前往 '+map[n]+'，在「野外遭遇」中'+(n==='牛奶桶'?'用桶或储罐给牛挤奶。':'击败'+routes(n)[0].name+'。');btn=button('find','寻找生物 ›','gold',n)}
 else if(need){title=n+' · 还缺 '+v;line='前往 '+map[n]+'，每次采集独立结算。';btn=button('find','选择地点 ›','gold',n)}
 else if(next){title=n+' ×'+v*next.qty;line=[...Object.entries(costs(next,v)).map(([x,q])=>x+' ×'+q),...Object.keys(next.reuse||{}).map(x=>x+'（不消耗）'),...next.req.slice(0,1)].join(' · ');btn=button('do',verb(next)+' ×'+v+(next.qty>1?' 批':''),'gold',next.id+'@'+v)}
 else{title=S.jobs.length?'等待出料':'检查空间或配方';line=p.waiting.join('、')||'检查背包、工具耐久与已安装设施。';btn=button('manage','整理背包','link')}
 return `<div class="guide"><div class="between"><small>建议下一步　/　手动操作</small>${button('list','展开备料单 ›','link',r.id+'@'+k)}</div><div class="action"><div class="flex">${icon(n||r.out,37)}<h2>${title}</h2></div>${btn}</div><div class="line2">${line}</div></div>`+(raw.length?`<div class="row wrap smallgap"><small>还缺原料</small>${raw.slice(0,5).map(o=>button('item',o.r.out+' '+o.k,'crumb',o.r.out)).join('')}${raw.length>5?button('list','更多 ›','crumb',r.id+'@'+k):''}</div>`:'')}
let questChapter='';
function chapterPicker(){return `<div class="row wrap gap"><select style="max-width:100%" id="branchChapter" aria-label="支线章节"><option value="">全部 29 章 · 按电压</option>${Object.entries(questIndex).map(([id,c])=>{const list=sides.filter(g=>g.chapter===id);return `<option value="${id}" ${questChapter===id?'selected':''}>${id} ${c.name} · ${list.filter(done).length}/${list.length}</option>`}).join('')}</select></div><small>按 2.9.3 支线主题改编，同类变体合并验收，非原任务逐条复刻。选章查看对应索引。</small>`}
document.addEventListener('change',e=>{if(e.target.id==='branchChapter'){questChapter=e.target.value;refreshPanel('branch')}});
function chapterInfo(){
 const c=questIndex[questChapter];if(!c)return '';
 const all=chapterCatalog(questChapter),found=panelSort('branch',all.slice(),hist),q=preference('branch').q;
 const catalog=`<details class="site" ${q?'open':''}><summary>本章图鉴 · 已取得 ${all.filter(n=>hist(n)>0).length} / ${all.length}</summary><p class="desc">按历史产量点亮，消耗后保留。点击查看来源与配方，不影响委托领奖。</p><div class="row wrap">${found.map(n=>`<button class="mini ${hist(n)?'accent':'line'}" data-book="${n}">${hist(n)?'✓ ':''}${n} · ${fmt(hist(n))}</button>`).join('')||'没有匹配的物品'}</div></details>`;
 return catalog+`<details class="site"><summary>主题索引 · ${c.sections.length} 节</summary><p class="desc">以下编号是原包候选记录，含说明页和变体，不计作工坊委托。${questChapter==='29'?'此章采用虚构的星辉热井发电线。':''}</p>${c.sections.map(s=>`<details><summary>${s.title} → ${s.target}</summary><button class="mini line" data-book="${s.target}">查看${s.target} ›</button><p class="desc">${s.ids.join('、')}</p></details>`).join('')}</details>`
}
function branchList(){let ready=sides.filter(g=>done(g)&&unlocked(g)&&!S.claimed.includes(g[0])).length;
 return `<div class="branch"><div class="between"><h2>支线委托 · ${sides.filter(done).length}/${sides.length}</h2>${button('follow','返回主线','line mini')}</div><p class="desc">支线不影响通关。历史产量自动计入，奖励回基地领取一次。${ready?'有 '+ready+' 项可领取。':''}</p>${chapterPicker()}${sortBar('branch','搜索支线或奖励')}<div id="branchResults">${branchRows()}</div></div>`
}
function branchRows(){preference('branchSorted').sort=preference('branch').sort;const p=preference('branch'),idx=new Map(sides.map((g,i)=>[g[0],i]));const show=g=>(!questChapter||g.chapter===questChapter)&&[g[0],g[1],g.topic||'',lootText(g.reward)].join(' ').toLowerCase().includes(p.q);return chapterInfo()+(!sides.some(show)?'<p>没有符合条件的委托。</p>':'')+`${['',...Object.keys(grids)].filter(t=>sides.some(g=>t===g.t&&show(g))).map(t=>`<h3 class="gap">${t||'野外'} · ${t?have(turbine(t))?'已开放':'建成 '+turbine(t)+' 后开放':'营地生活'}</h3>`+panelSort('branchSorted',sides.filter(g=>t===g.t&&show(g)).map(g=>g[0]),hist).map(key=>{const i=idx.get(key),g=sides[i];let [n,desc,q,l]=g,ok=done(g),paid=S.claimed.includes(n),able=unlocked(g);return `<div class="sidecard ${ok&&!paid&&able?'ready':''}"><div class="between"><div class="row">${icon(n,27)}<b>${n}</b><em>${Math.min(q,hist(n,l))} / ${q}</em></div>${paid?tag('已领取'):ok&&able?button('claim','领取奖励','gold mini',i,!here()):button('target',able?'追踪支线':'未开放','line mini',goals.length+i,!able)}</div><p class="desc">${g.topic?tag(g.topic)+' ':''}${desc}</p><small>奖励 · ${lootText(g.reward)}</small></div>`}).join('')).join('')}`
}
function current(){let i=goal<0?milestone():goal;if(i<0)return null;let g=goals[i]||sides[i-goals.length],[n,desc,q=1,l='']=g,r=l?book[n].find(a=>a.label===l):best(n);return {i,g,r,desc,k:Math.max(0,Math.ceil((q-hist(n,l)-S.jobs.filter(j=>by[j.id].out===n&&(!l||by[j.id].label===l)).reduce((a,j)=>a+j.left*by[j.id].qty,0))/r.qty))}}
function needAmount(n){let o=current();if(!o||!o.k)return 0;let p=plan(o.r,o.k),q=0;for(let s of p.steps)if(s.r.out===n)q+=s.k*s.r.qty;return q}
function target(){
 let o=current();if(!o)return `<div class="stack"><div>${tag(goals.length+' / '+goals.length+'　强导压完工')}</div><h2>强导压总成已通过验收</h2><p>你在 8,192 V 电网下完成了装配线联机验收，累计发电 ${fmt(S.total)} EU。本版主线到此结束。所有设备、库存与航线都可继续使用。</p>${button('branches',`查看支线 · ${sides.filter(done).length}/${sides.length}`,'primary')}${button('tab','浏览配方，自由扩建','line',2)}</div>`;
 let {i,g,r,k,desc}=o,side=i>=goals.length,paid=S.claimed.includes(g[0]);
 const nav=goal>=0?`<div class="between wrap" style="margin-bottom:12px">${side?button('branches','‹ 支线委托','line mini'):tag('查看路线节点','test')}${button('follow','返回主线当前目标','line mini')}</div>`:'';
 const title=(side?'支线 · '+(g.t||'野外'):`目标 ${String(i+1).padStart(2,'0')} / ${goals.length}`)+'　'+(done(g)?'已完成':g[3]||'');
 const reward=side?`<div class="between gap">${tag('奖励 · '+lootText(g.reward),'test')}${paid?tag('已领取'):done(g)?button('claim',here()?'领取奖励':'回基地领取','primary mini',i-goals.length,!here()):''}</div>`:'';
 const progress=g[2]>1?`<div class="between smallgap"><small>累计完成 ${Math.min(hist(g[0],g[3]),g[2])} / ${g[2]}</small><div class="grow">${bar(hist(g[0],g[3]),g[2])}</div></div>`:'';
 return nav+headline(r,Math.ceil((g[2]||1)/r.qty),title,desc)+progress+reward+(done(g)?`<div class="notice gap">已完成，消耗该物品不会撤销进度。${button('item','查看工艺 ›','mini',r.out)}</div>`:k?guide(r,k):`<div class="guide">${lack()?button('power','补充蒸汽','gold'):'投料完成，正在加工。请查看生产队列。'}</div>`)+requirements(r,k||1)
}
function detail(){let r=by[sel],n=r.out,limit=uniqueBuilds.has(n)?1:Math.max(1,upgradeRoom(n));if(map[n])return rawDetail(n);count=Math.min(limit,count);let canDo=can(r,count),carry=portableContext(r);return `<div class="between" style="margin-bottom:12px">${button('back','‹ 返回','line mini')}${gens[n]?button('tab','我的工厂 ›','mini accent',3):button('follow','当前目标 ›','mini accent')}</div>${gens[n]&&have(n)?genCard(n,false):''}<div class="row"><div class="titleart">${icon(n,48)}</div><div class="grow"><small>配方详情 · 已有 ${fmt(available(n))}</small><div class="name">${n} ×${r.qty*count}</div></div></div><p class="desc">${wikiSummary(n)}${tools[n]?' 剩余总耐久 '+fmt(durability(n))+'。':''}${carry?' 当前可用随身工作台，只用随身材料与工具。':''}</p><div class="row smallgap"><button class="wbookbtn" data-book="${n}">查百科 ›</button><button class="wbookbtn" data-book="${n}" data-tree="1">配方树 ›</button></div><div class="row options gap">${book[n].map(a=>button('recipe',(a.label||'手工')+' ×'+a.qty,a===r?'on':'',a.id)).join('')}</div>${meEligible(n)&&have('ME 终端')?meBtn('open','在 AE 中编码或下单 ›',n,false,'primary mini gap'):''}${r.cell?`<p>可用单元槽：${meSlots()} · 槽位不足时请建 ${button('item','ME 箱 · 1 槽','tool','ME 箱')} 或 ${button('item','ME 驱动器 · 10 槽','tool','ME 驱动器')}。</p>`:''}${gens[n]?`<p class="note smallgap">增建 ${fmt(count)} 座后：${genSpeed(n,have(n)+count)} · 总容量 ${fmt(genCap(n)+gens[n].cap*(count-(have(n)?0:1)))}</p>`:''}${requirements(r,count,carry)}${alreadyBuilt(n)?`<div class="notice gap">${retrofit[n]?'现有炉体已全部改装。':'已建成 · 仅需一座，无需重复建造。'}${button('tab','我的工厂 ›','line mini',3)}</div>`:`<div class="miniline">${limit===1?(retrofit[n]?`<small>可改装 ${upgradeRoom(n)} 座</small>`:'<small>限建 1 座</small>'):`<div class="row options wrap"><small>批数</small>${(gens[n]?[1,3,10,100,300,1000]:[1,4,16,64]).map(q=>button('count',q,count===q?'on':'',q)).join('')}${button('count','最大 '+maxRuns(r),'',Math.max(1,maxRuns(r)))}${button('count','−','',Math.max(1,count-1))}<b>${count}</b>${button('count','+','',Math.min(limit,count+1))}</div>`}<div class="row gap">${button('do',verb(r)+' · '+n+' ×'+r.qty*count,'primary grow',sel+'@'+count,!canDo)}</div></div>${!carry&&crateCost(r.cost)*count>capacity().free+(boxes[r.out]||0)*count?'<p class="notice gap">箱内材料太多，先取出物品或再造木箱。</p>':!canDo?guide(r,count,carry):''}`}`}
function listings(){let list=items.filter(n=>!alreadyBuilt(n)).filter(n=>query?n.toLowerCase().includes(query.toLowerCase()):book[n].some(r=>r.group===cat)||(groups[cat]==='行装'&&tools[n]));return panelSort('book',list).map(n=>button('item',`${icon(n,30)}<span class="grow">${n}<br><small>${uniqueBuilds.has(n)?'限建 1 座 · ':jigs.has(n)?'工装 · 不消耗 · ':installed(n)?'可增建 · ':''}${tools[n]?(tools[n].level?'等级 '+tools[n].level+' · ':'')+(have(n)?'总耐久 '+fmt(durability(n)):'每件 +'+tools[n].max+' 耐久'):book[n].length>1?book[n].length+' 条工艺':map[n]||best(n).req[0]||'手工'}</small></span><em>${available(n)}</em>`,'mat',n)).join('')||(items.some(n=>alreadyBuilt(n)&&(query?n.toLowerCase().includes(query.toLowerCase()):book[n].some(r=>r.group===cat)))?'<small>限建设施已建成，可在「我的工厂」或百科查看。</small>':'<small>未找到，试试「铜」或「电路」。</small>')}
function catalog(){return `<input id="search" placeholder="查找物品、设备，例如：铜线">${sortBar('book')}<div class="row wrap options gap">${groups.map((g,i)=>button('cat',g,i===cat?'on':'',i)).join('')}</div><div id="results" class="grid gap">${listings()}</div>`}
function genSpeed(k,n=Math.max(1,have(k))){
 const rate=genRate(k,n),unit=gens[k].out==='水'?'桶水':'个'+gens[k].out;
 return `${wikiNum(rate)} ${unit}/秒`+(rate>=genHz?` · 每 0.02 秒${rate%genHz?'约':''} ${wikiNum(rate/genHz)} ${gens[k].out==='水'?'桶':'件'}`:rate<1?` · ${wikiNum(1/rate)} 秒/件`:'')
}
function genCard(k,buildMore=true){
 const g=gens[k],water=g.out==='水',amount=S.gen[k]||0,ready=have(k),cap=genCap(k);
 return `<div class="site" data-facility="${k}"><div class="between wrap"><div class="row">${icon(k,30)}<div><b>${k}${ready?' ×'+fmt(ready):''}</b><br><small>${genSpeed(k)}</small></div></div>${ready?`<em data-level>${fmt(amount)} / ${fmt(cap)}</em>`:button('item','查看建造','line mini',k)}</div>${ready?bar(amount,cap)+`<div class="between wrap smallgap"><small data-state>${genState(k)}</small><div class="row wrap">${buildMore?button('item','增建','line mini',k):''}${k==='鱼陷阱'?button('feed',have('鱼饵')?'投饵 ×'+Math.min(64,have('鱼饵')):'制作鱼饵','mini','',!here()):''}${storageButton(k)}${button(water?'genOne':'gen',water?'装 1 桶':'收取产物','primary mini',k,!genMax(k))}</div></div>`:''}</div>`
}
function genState(k){const status=S.gen[k]>=genCap(k)?'已满 · 暂停生产':'生产中';return (k==='鱼陷阱'&&!S.bait?'缺鱼饵':status)+(S.links[k]?' · 转运中':'')+(k==='鱼陷阱'?' · 饵 '+fmt(S.bait):'')+(!here()?' · 回基地取用':k==='无限水'?' · '+tankHint('水桶'):S.gen[k]&&!genMax(k)?' · 请腾出空间':'')}
function updateGens(){
 for(let el of document.querySelectorAll('[data-facility]')){
  const k=el.dataset.facility,cap=genCap(k),q=S.gen[k]||0;if(!el.querySelector('[data-level]'))continue;
  el.querySelector('[data-level]')._q=q;el.querySelector('[data-level]').textContent=fmt(q)+' / '+fmt(cap);el.querySelector('[data-state]').textContent=genState(k);
  let b=el.querySelector('.bar i');b.style.width=100*q/cap+'%';b.style.background=q>=cap?'#ba5a32':'#268578';
  el.querySelector('[data-a=gen],[data-a=genOne]').disabled=!genMax(k)
 }
 for(const el of document.querySelectorAll('[data-bin]'))liveHTML(el,storedOutput(el.dataset.bin))
}
function factory(){return `<div class="between wrap"><h2>我的工厂</h2>${have('矿石钻机')?button('mines','矿场管理 · 空闲 '+idleDrills(),'primary mini'):''}${button('tab','AE 网络','primary mini',6)}${have('搬运车')?button('haul','一键搬运','primary mini','',!here()):''}${button('power','锅炉房 ›','line mini')}</div><p class="desc">同类设施合计产速和自带容量，每 0.02 秒统一出料。满仓暂停，离线有效。点「扩容」接入抽屉、箱子或储罐。</p>${sortBar('fab','搜索设施、设备或产物')}<div id="fabResults">${factoryRows()}</div>`}
function factoryRows(){const p=preference('fab'),matches=n=>[n,gens[n]?.out||'',...outputs(n)].some(x=>x.toLowerCase().includes(p.q)),sort=ns=>{const id='machine';preference(id).sort=p.sort;return panelSort(id,ns.filter(matches))},list=sort([...fixtures].filter(n=>have(n)&&!gens[n]));return `${sort(Object.keys(gens).sort((a,b)=>have(b)-have(a))).map(k=>genCard(k)).join('')}<h3 class="gap">加工与设备</h3><p class="desc">同类机器可并行处理工单。点击下方产物手动投料。</p>${list.map(n=>`<div class="miniline"><div class="between"><div class="row">${icon(n,32)}<b>${n} ×${have(n)}</b></div>${button('item',alreadyBuilt(n)?'已建成 · 查看':retrofit[n]?'改装下一座':tools[n]?'再做一件':'再造一台','mini line',n)}</div><div class="flex wrap smallgap">${plans[n]?`<button class="tool" data-book="${n}">结构蓝图</button>`:''}${n==='电力高炉'?button('item','中压改装 ×'+have('坎塔尔线圈组'),'tool','坎塔尔线圈组')+button('item','高压改装 ×'+have('高压炉改装'),'tool','高压炉改装')+furnaceSteps.slice(3).map(x=>button('item',x+' ×'+have(x),'tool',x)).join(''):''}${n==='矿石钻机'?button('mines','矿场管理','primary mini'):''}${fitTypes(n).length?storageButton(n):''}<span class="row wrap" data-bin="${n}">${storedOutput(n)}</span>${Object.values(by).filter(a=>a.time&&a.req[0]===n).map(a=>button('recipe',a.out+' ×'+a.qty,'tool',a.id)).join('')}${n==='小型燃煤锅炉'?button('power','手动装煤加水','tool'):n.endsWith(' 蒸汽涡轮')?tag('按需供电 · '+grids[n.slice(0,2)]+' V'):''}</div></div>`).join('')||'<div class="empty">从第一把燧石镐开始吧。</div>'}`}
function center(live=false){
 const panel=$('center');document.body.classList.toggle('duel-mode',dragonLock());
 if(dragonLock()){if(!$('hp')){lastMarkup.delete(panel);panel.innerHTML=dragonView()}return}
 set('tabs',['当前目标','野外采集','配方册','我的工厂'].map((n,i)=>button('tab',n,(tab===4?2:tab)===i?'sel':'',i)).join('')+(have('ME 终端')?button('tab','AE 网络',tab===6?'sel':'',6):''));
 const html=[target,world,catalog,factory,detail,branchList,terminal][tab]();
 if(live)liveHTML(panel,html);
 else{panel.innerHTML=html;lastMarkup.set(panel,html)}
 if(tab===2)$('search').value=query
}
function render(){meters();sidebar();jobs();scene();center();timer()}
function dialog(title,html,id=''){openDlg=id;$('modal').innerHTML=`<div class="head between"><h2>${title}</h2>${button('close','关闭 ×','line')}</div><div class="pad">${html}</div>`;if(!$('modal').open)$('modal').showModal()}
function power(){let b=have('小型燃煤锅炉'),q=Math.min(32,meFree('煤炭'));dialog('锅炉房 · 手动补给',`<div class="row">${icon('小型燃煤锅炉',54)}<div><h2>燃煤锅炉 ×${b}</h2><small>总产汽 ${fmt(boiler().rate)} L/s · 储汽上限 ${fmt(boiler().cap)} L</small></div></div><p class="gap" id="livepower"></p><div class="grid gap">${Object.entries(grids).map(([t,v])=>button('item',`${t} · ${v} V ×${have(turbine(t))} 台`,'mat',turbine(t))).join('')}${button('item',have('高压蒸汽锅炉')?'大型钢锅炉':'高压蒸汽锅炉','mat',have('高压蒸汽锅炉')?'大型钢锅炉':'高压蒸汽锅炉')}</div><p class="note gap">各档独立供电，共用蒸汽。每升蒸汽可发 ${have('循环冷却塔')?0.5:0.425} EU。${have('蓄电柜')?'蓄电柜优先释放余电。':''}</p><div class="grid gap">${mat('煤炭',32)}${mat('水桶',1)}</div><div class="row gap wrap">${button('find','寻找煤炭','line','煤炭')}${button('find','寻找水源','line','水桶')}${button('fuel',`装炉 · ${q} 煤 + 1 水`,'primary','',!here()||!b||!q||!(springReady()||available('水桶')))}</div><div class="row gap wrap">${Object.keys(fuels).slice(1).filter(n=>have(n)).map(n=>button('fuel','装入 '+n+' ×'+Math.min(have(n),32),'line mini',n,!here()||!b||!(springReady()||available('水桶')))).join('')}</div><p class="note gap">上限 32 煤，每煤折合 ${fmt(boiler().yield)} L 蒸汽，储汽满时停烧，优先消耗无限水中的 1 桶水量，容器用空后自动归还。蒸汽优先按工单顺序分配，涡轮按工单和蓄电柜的需求耗汽。燃料折算、水桶和管网为试玩简化。熔炉与砖高炉另算燃料。</p>${button('item',b?'增建锅炉':'查看锅炉配方','line gap','小型燃煤锅炉')}`,'power');updatePower()}
function updatePower(){if($('livepower'))$('modal').querySelector('[data-a=fuel]').disabled=!here()||!have('小型燃煤锅炉')||!meFree('煤炭')||!(springReady()||available('水桶'));if($('livepower'))$('livepower').textContent=`现存 ${fmt(S.steam)} L　待产 ${fmt(S.reserve)} L　${gridBuffer()?'储能 '+fmt(S.eu)+' / '+fmt(gridBuffer())+' EU · 被动 '+fmt(industryPower())+' EU/s · 额外 '+fmt(industrySteam())+' L/s':''}${have('无限水')?'　水源 '+(S.gen.无限水||0)+' / '+fmt(genCap('无限水'))+' 桶':''}`}
function list(v){const [id,k]=v.split('@'),r=by[id];if(!r)return;let p=plan(r,+k);dialog('备料单 · '+r.out,`<p class="note">已扣除现有库存及在制物品，按已建设备选择工艺。工装按串行用量备一次，不消耗。行装需求按最低等级估计，制作工具按批磨损，锅炉补给另计。点击任一项可查看和更改工艺。</p>${p.waiting.length?`<div class="notice smallgap">在制：${p.waiting.join('、')}</div>`:''}<div class="grid gap">${p.steps.map(({r,k})=>button('recipe',`${icon(r.out,25)}<span class="grow">${r.out}<br><small>${jigs.has(r.out)?'工装 · 不消耗':(r.label||'手工')+' · '+k+' 批'}</small></span><em>×${k*r.qty}</em>`,'mat',r.id+'@'+k)).join('')}</div>`)}
function persist(){$('saved').textContent=save()?'已自动保存':'未能保存，请导出'}
// 生产时钟最高 50 Hz；只轻量更新可见计数，订单、背包和百科不跟着逐步重绘。
let slowFrame=null;
function tick(pulse=false){
 const now=performance.now(),dt=(now-lastTime)/1000;lastTime=now;if(dt<=0)return;
 if(!slowFrame||slowFrame.state!==S)slowFrame={state:S,start:now-dt*1000,before:S.log[0],old:lack(),qty:S.jobs.reduce((a,j)=>a+j.left,0),m:milestone(),rev:transferRevision};
 advance(dt*S.speed,dt);
 if(pulse&&now-slowFrame.start<99){
  if(tab===3||tab===4)for(const el of document.querySelectorAll('[data-facility] [data-level]')){
   const k=el.closest('[data-facility]').dataset.facility,q=S.gen[k]||0;
   if(el._q!==q){el._q=q;el.textContent=fmt(q)+' / '+fmt(genCap(k))}
  }
  return
 }
 const {before,old,qty,m,rev}=slowFrame;slowFrame=null;
 const result=settle(),changed=qty!==S.jobs.reduce((a,j)=>a+j.left,0),transferred=rev!==transferRevision;
 if(result){if(dragonLock()){$('modal').close();wiki.close();tab=1}if(!S.action){flash(result);sound('collect')}persist()}
 const dirty=result||changed||transferred||old!==lack()||before!==S.log[0];
 if(dirty&&m!==milestone()){sound('win');scene();flash('完成 · '+goals[m]?.[0]);persist()}
 if(!dragonLock()&&(heldPointers.size||holdingSpace||now<releaseUntil)){
  if(dirty)viewPending=true;
  timer();return
 }
 const catchUp=viewPending;viewPending=false;
 updateGens();mineLive();meLive();
 if((result||changed||transferred||catchUp)&&openDlg==='bag'&&$('modal').open)manage();
 if(dirty||catchUp){
  sidebar();if(tab===2)set('results',listings());else if(tab!==3&&tab!==6&&tab!==5&&(tab!==1||result||catchUp))center(true);
  if(changed||catchUp)scene()
 }
 if(result||changed||catchUp||S.jobs.length||old!==lack())jobs();meters();timer();updatePower()
}
let pendingSpeed=0;
const adminCode=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}for(let i=s.length-1;i>=0;i--){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')};
const adminCheck=s=>adminCode(String(s).trim())==='d7f83921';
function askSpeed(want,msg=''){pendingSpeed=want;$('speed').value=S.speed;dialog('管理员验证',`<p>高倍速仅用于测试，输入管理员密码后才可使用。</p>${msg?`<p class="note rust">${msg}</p>`:''}<div class="row gap"><input id="adminPass" type="password" autocomplete="off" placeholder="请输入管理员密码" aria-label="管理员密码">${button('unlock','解锁','primary')}</div>`,'speed');$('adminPass').focus()}
function resetView(){slowFrame=null;let tracked=sides.findIndex(g=>g[0]===S.tracking&&unlocked(g));goal=tracked<0?-1:goals.length+tracked;trail=[];pin='';region='';tab=here()?0:1;lastRoute='';stockTab=0;lastTime=performance.now();if(!S.admin&&S.speed!==1)S.speed=1;$('speed').value=S.speed;render();persist()}
$('speed').onchange=e=>{tick();if(dragonLock())return;let v=+e.target.value;if(v>1&&S.admin!==true){e.target.value=String(S.speed);askSpeed(v);return}S.speed=v;persist();flash('工单与供能速度 ×'+S.speed)};
$('importer').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let t=readSave(await f.text());if(!dragonLock()&&confirm('用导入的进度替换本地存档？')){S=t;record('已导入存档');$('modal').close();resetView()}}catch{alert('无法读取这个存档，原进度未改动。')}e.target.value=''};
document.addEventListener('change',e=>{if(e.target.id==='jump'&&e.target.value!==''&&!dragonLock()){let i=+e.target.value;e.target.value='';setTarget(i===milestone()?-1:i)}});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value.trim();set('results',listings())}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&$('modal').open&&$('adminPass')){let btn=$('modal').querySelector('button[data-a=unlock]');if(btn){btn.click();e.preventDefault();return}}if(dragonLock()&&e.repeat&&['Enter',' '].includes(e.key))e.preventDefault()});
document.addEventListener('click',e=>{let el=e.target.closest('button[data-a]');if(!el)return;let {a,v}=el.dataset,modal=$('modal'),inPower=modal.open&&openDlg==='power',pass=modal.open&&$('adminPass')?$('adminPass').value:'';if(modal.open)modal.close();tick();
 if(a==='audio')return soundPanel();if(a==='close')return;
 if(a==='unlock'){if(adminCheck(pass)){S.admin=true;S.speed=pendingSpeed||S.speed;pendingSpeed=0;$('speed').value=S.speed;persist();render();flash('管理员倍速已解锁')}else askSpeed(pendingSpeed,'密码不正确，请重试');return}
 if(dragonLock()){if(a==='dragon')strike();return}
 if(a==='branches'){tab=5;return center()}
 if(a==='claim'){if(claim(+v)){sound('win');flash('已领取 · '+lootText(sides[v].reward));persist();render()}else flash('回到基地，检查剩余空间');return}
 if(fieldEvent(a,v))return;
 if(a==='target')return setTarget(+v===milestone()?-1:+v);
 if(a==='follow')return setTarget(-1);
 if(a==='tab'){tab=+v;trail=[];query='';count=1;if(tab===0&&goal<goals.length)return setTarget(-1);center();return}
 if(a==='item')return choose(v);
 if(a==='recipe'){let [id,k]=v.split('@');if(tab===4&&by[sel].out!==by[id].out)trail.push([sel,count]);sel=id;count=+k||1;tab=4;center();return}
 if(a==='back'){if(trail.length)[sel,count]=trail.pop();else tab=0;center();return}
 if(a==='cat'){cat=+v;query='';center();return}
 if(a==='count'){count=+v;center();return}
 if(a==='stock'){stockTab=+v;sidebar();return}
 if(a==='power')return power();if(a==='list')return list(v);
 if(['do','fuel','cancel'].includes(a)){
 let m=milestone();if(a==='cancel'){if(!cancel(+v))flash('请回基地或先腾出空间')}else if(a==='fuel'){if(loadFuel(v||'煤炭'))flash('锅炉已装料');else flash('需要在基地准备燃煤锅炉、煤炭和水桶')}else{let [id,k]=v.split('@'),r=by[id];if(act(id,+k))flash((r.time?'已投料 · ':'获得 · ')+r.out+' ×'+r.qty*k);else flash('请检查地点、容量、工具耐久与材料')}
 if(m>=0&&done(goals[m])){sound('win');flash('完成 · '+goals[m][0]);if(goal===m)goal=-1}persist();render();if(inPower&&a==='fuel')power();return}
 if(a==='help')return dialog('强导压远征 · 从零起步',`<h3>工坊百科</h3><p>右键物品查看用途与数值，手机可点顶部「工坊百科」搜索。在「配方树」中按 ＋ / − 调整层数，点材料查看用量分配与可选工艺。树中虚线为可复用工装，实线为逐批耗材；要扣除库存或补建设备，请查看目标里的备料单。</p><h3>仓储和行装</h3><p>箱子给固体设施扩容，储罐给水源、锅炉和工艺流体扩容。物品转运器可自动入箱，流体转运器只续装箱内水罐。鱼陷阱记得投饵。背包、旅行装备和探矿棒在配方册的行装分类里；装备放在随身栏才会生效。</p><h3>旅行与设施</h3><p>选择地点后，可按原耗时旅行，也可消耗 1 颗随身末影珍珠立即抵达。地点栏可瞬回基地。限建设施建好后从配方册移除，可在工厂或百科查看。可增建设备不受影响。</p><h3>01　走出基地</h3><p>去森林采伐原木、河流捡燧石。选择 ×1、×10、×100 或持久，再点采集点下的按钮。次数按动作计算，不是指定物品的数量。每次独立掉落，按现实时间计时，工厂倍率不影响采集。刷新后接续采集，背包放不下、没有合适工具或容器时自动停止。顶部可随时停采或回家，不扣未完成这一轮的耐久。回基地制作木板、工作台、木棍和燧石镐。</p><h3>02　带对工具</h3><p>燧石镐能挖圆石，石镐才够挖金属。带铲子挖土，斧头能加快伐木。随身最高级的合适工具优先使用。每次采掘及每批手工加工扣 1 耐久。同名工具合计耐久，新制一把铁铲增加 250 点。整把优先存入木箱，剩余零头留在背包，全部存入时一并转移。外出只用随身耐久，用尽后自动换合格的随身工具；选徒手则一直徒手。带桶或储罐，每轮只装 1 桶，同种液体可以续装。</p><h3>03　规划行装</h3><p>随身 36 × 64；一件占 1，空容器占 1，有液体的容器占 64。先造木箱，再在「整理」中存取。挖掘背包、矿工背包各加 960 分类容量。回基地可直接用箱中物品，外出时机器只能向木箱出料，空间不足会等候。</p><h3>04　机器与维度</h3><p>同类机器按台数并行，工厂倍率只加速供能与加工。可以手动装炉，或用 ME 输出总线开启自动装炉。钢制打火石点燃下界门框后可去下界；建成高压末地传送门后才能进入末地。离线工单按实际材料、工装、供能和仓位继续结算。</p><h3>05　被动生产与昼夜</h3><p>在「我的工厂」建造或增建基础设施，按现实秒数生产，储满停产。无限水只产水，锅炉可直接使用。其他配方可用桶或储罐里的水。点「扩容」接入木箱或空罐，满仓后取用即可续产。刷石机基础上限 27 组，每组 64 个。山谷每 20 分钟经历一次昼夜，和采集一样不受工厂倍速影响。</p><h3>06　遭遇与垂钓</h3><p>在野外往下翻到「野外遭遇」。剑自动使用，击败后掉落物品；烤肉和奶酪能强化 12 次近战。平原、河流和暮色森林可用桶或储罐给牛挤奶。带钓竿前往河流或海洋，像采集一样连钓。</p><h3>07　工业远征</h3><p>左侧可跳章节或追踪支线。电炉炼铝后转向中压石化、不锈钢与芯片，再建高压电网。首次进入末地时会封锁全部活动和出口，手动点击 300 次击败翼龙，刷新会接续。航天工作台、航天服与一级火箭备妥后，建立月球航线，采回钛铁矿并冷却十六锭钛。轧制钛板开启 EV，探索火星后进入 IV，最终验收装配线。</p><h3>08　自动工坊</h3><p>在「我的工厂」点「矿场管理」，给已采过的矿物分配钻机和抽屉。固定矿点独立运行，消耗电力。打开 AE 网络，按接入指南搭建。配方树支持鼠标拖动、滚轮缩放或触屏捏合。点击库存里的液体桶或储罐可以倒空。</p>${button('data','配方依据与简化项','line gap')}`);
 if(a==='data')return dialog('配方依据与简化项',`<p>这是原创工厂原型，取材于本机 GTNH 2.9.3 的部分工艺，并非完整整合包模拟。</p><h3>绿色标记：核对过主要配料</h3><p>对照 GregTech 5.09.54.279、核心模组 2.9.108 的注册逻辑及任务书。例如：6 青铜板造 6 小管、3 铜 1 锡熔成 4 青铜、3 锭锻成 2 板、LV 卷板 1 锭 1 板、基础电子电路的五类材料。砖高炉为 1 控制器 + 32 块炉墙；控制器另外需要 4 块。铁锭炼钢按 7200 tick，燃料用煤折算。</p><h3>多方块结构</h3><p>蓝图展示一种固定配置，整机消耗以图上部件为准，部件配方与开放阶段按工坊进度调整。高压蒸汽锅炉用铁路锅炉方案，循环冷却塔为自制设计。旧档已安装设备直接沿用。</p><h3>黄色标记：试玩配方</h3><p>采集、入门工具、部分零件、混凝土与制砖、加工中间步骤等有合并或估算。熔炉组件代表尚未安装的熔炉，既能放置使用，也可装进高炉芯或合金炉。采集时间、地点概率、门槛、工具耐久与等级、行装配方、黑曜石浇筑和分类容量是试玩平衡值。参考石器任务书的矿工及挖掘背包；采集点替代实际地形，新增的电炉、化工、航天配比、矿脉、遭遇和战斗均为本游戏的简化设计。</p><h3>运行参数</h3><p>每秒 20 tick，青铜锅炉 120 L/s，LV 32 V、MV 128 V、HV 512 V、EV 2,048 V、IV 8,192 V，基础涡轮按 85% 转换。管线视为接通，不模拟预热、电损与爆炸。能量缓冲、采集批量、部分工时、金属质量和部分配方存在简化。绿色标记不代表已验证全部运行时数据。</p>`);
 if(a==='log')return dialog('最近的工坊记录',`<div class="log">${logHTML(logLines())||'暂无记录'}</div>`);
 if(a==='changelog')return dialog('更新日志 · v'+VERSION,`${UPDATES.map(u=>`<div class="between"><h3>v${u.v} · ${u.title}</h3><small>${u.date}${u.v===VERSION?' · 开发中':''}</small></div><ul>${u.items.map(t=>`<li>${t}</li>`).join('')}</ul>`).join('')}`);
 if(a==='files')return dialog('工坊存档',`<p>进度自动保存到当前浏览器。换浏览器、移动网页或清理浏览数据之前，请导出备份。</p><div class="row gap wrap">${button('export','导出存档','primary')}${button('import','导入存档','line')}${button('reset','重新开始','line rust')}</div>`);
 if(a==='export'){persist();let l=document.createElement('a');l.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));l.download='炉谷工坊-'+Date.now()+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(l.href),3000)}
 if(a==='import')$('importer').click();if(a==='reset'&&confirm('清空这份工坊进度？此操作无法撤销，建议先导出存档。')){S=empty();resetView()}
});
