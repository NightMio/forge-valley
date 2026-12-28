// 物品百科。直接读取游戏中的工序、采集点和装备数据，不查询网络或改动库存。
const wikiRecipes=Object.values(by).filter(r=>!map[r.out]);
const wikiAssets=Object.fromEntries(items.map(n=>[n,{
 use:wikiRecipes.filter(r=>r.cost[n]),reuse:wikiRecipes.filter(r=>r.reuse?.[n]),work:wikiRecipes.filter(r=>r.time&&r.req[0]===n),requires:wikiRecipes.filter(r=>r.req.includes(n)&&(!r.time||r.req[0]!==n))
}]));
const heatPlants={'小型燃煤锅炉':[120,16000,4800],'高压蒸汽锅炉':[6500,160000,48000],'大型钢锅炉':[25000,640000,192000]};
const placesNeeded={...locks,峡谷:'燧石镐',矿洞:'熔炉',海洋:'工作台',深层矿洞:'钢锭'};
const wikiNames=[...items,...Object.keys(land),...Object.keys(fauna),'星砂翼龙'];
const wikiNum=x=>(+x.toFixed(3)).toLocaleString('en-US');
const wikiLink=(n,text=n)=>`<button class="ref" data-entry="${n}">${text}</button>`;
const wikiCost=c=>Object.entries(c).map(([n,q])=>wikiLink(n,n+' ×'+q)).join('、');
const wikiTitle=r=>`${r.label||'手工'} · ${r.req[0]||'徒手'}`;
function wikiSummary(n){
 const t=tools[n],g=gens[n],b=heatPlants[n],{work,use,requires}=wikiAssets[n];
 if(tanks[n])return `可携带 ${fmt(tanks[n])} 桶（${fmt(1000*tanks[n])} L）单种流体。每轮装 1 桶，配方按需取用。也可将空罐接入水源、锅炉或工艺流体设备。`;
 if(partNotes[n])return partNotes[n];
 if(utilityNotes[n])return utilityNotes[n];
 if(handbook[n])return handbook[n];
 if(b)return `向公共管网供汽。每台增加 ${fmt(b[0])} L/s 产汽速度和 ${fmt(b[1])} L 储量。作为最高档时，每份新煤产汽 ${fmt(b[2])} L。`;
 if(n.endsWith(' 蒸汽涡轮')){const v=grids[n.slice(0,2)];return `用蒸汽为 ${v} V 电网发电。每台上限 ${v} EU/t（${fmt(v*20)} EU/s）。同档功率相加，各档分别限流，蓄电柜的余电共享。`}
 if(g)return `单座基础产量：每 ${g.period} 秒 ${g.qty} ${g.out==='水'?'桶水量':g.out}，当前上限 ${fmt(genCap(n))}。${g.out==='水'?'锅炉可直接取水，手动每次装 1 桶。':'回基地后在「我的工厂」收取。'}`;
 if(packs.includes(n))return `自动分担 ${packs.indexOf(n)?'矿物':'土石'}类物品的负重，增加 960 专用容量。每种只可佩戴一个。`;
 if(t){const type=t.type;return (t.damage?`每次近战造成 ${t.damage} 点伤害，饱餐后 ${t.damage+2} 点。自动使用伤害最高的随身武器。`:type==='制作'?`${n==='研钵'?'研磨粉料、拌制混凝土':n==='铁锤'?'手工锻板、打制外壳':'加工线材、管件和小零件'}，每批扣 1 点耐久。`:`${t.level} 级${type}，速度 ×${t.speed}。${({镐:'开采矿脉和岩石',铲:'挖掘土层、砂砾和河床',斧:'加快伐木和采脂，可选徒手省耐久',钓竿:'在河流或海洋垂钓'})[type]}。`)+` 每件 ${fmt(t.max)} 耐久。`}
 if(n.startsWith('烤'))return '在野外遭遇中食用 1 份，接下来 12 次近战伤害 +2。再次进食重置次数，不能叠加，不影响远程或翼龙战。';
 if(use[0]?.out==='烤'+n)return `生食不能直接增强攻击。在熔炉烤制后，吃 1 份可让 12 次近战伤害各加 2。`;
 if(work.length){const name=[...new Set(work.map(r=>r.out))];return `${[...new Set(work.map(r=>r.label))].join('、')}：可生产${name.slice(0,3).join('、')}${name.length>3?'等 '+name.length+' 种产物':''}。每台可同时加工 1 批，增建可并行。`}
 if(/^(铜|锡|铁|金)矿$/.test(n))return '直接烧制每矿得 1 锭；低压研磨后再烧制，每矿可得 2 锭，需烧两批。';
 if(n.endsWith('矿粉'))return `每份可在熔炉烧出 1 个${n.slice(0,-2)}锭。先研磨再烧制可让原矿产量翻倍。`;
 const kind=n.endsWith('电动马达')?'同电压设备的动力部件':n.endsWith('机器方块')?'同电压设备的机身':n.endsWith('电缆')?'绝缘导线，装进设备后不必另铺线路':n.endsWith('板')?'金属板材':n.endsWith('锭')?'冶炼中间料':n.endsWith('线')?'导电线材':'加工材料';
 const dest=[...new Set([...use,...requires].map(r=>r.out))];return dest.length?`${kind}。用于${dest.slice(0,4).join('、')}${dest.length>4?'等 '+dest.length+' 种产物':''}。`:''
}
function wikiTable(headers,rows){return `<div class="wtable"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(cols=>`<tr>${cols.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}
function wikiEnergy(r){return r.fire?'每煤 8 批':r.rate?`${Math.abs(r.rate)} ${r.rate<0?'EU':'L'}/t · ${wikiNum(Math.abs(r.rate)*20*r.time)} ${r.rate<0?'EU':'L 蒸汽'}/批`:r.req.some(x=>tools[x])?'耐久 −1 / 批':r.time?'煤已列入配料':'无额外消耗'}
function wikiProcesses(rs){return wikiTable(['产物 / 批','工艺与所需条件','配料 / 批','用时 · 单台产速','消耗（20 t/s）'],rs.map(r=>[wikiLink(r.out,r.out+' ×'+r.qty),(r.label||'手工')+'<br>'+ (r.req.map(n=>wikiLink(n)+(tools[n]?'（扣耐久）':'')).join(' + ')||'徒手'),(wikiCost(r.cost)||'无耗材')+(r.reuse?`<br><b>每工位 · 不消耗</b> ${wikiCost(r.reuse)}`:''),r.time?`${r.time} 秒 · ${wikiNum(r.qty*60/r.time)}/分`:'即时',wikiEnergy(r)]))}
function wikiSpot(a,n){return [wikiLink(a.area),a.mode?wikiLink(a.name):a.name,a.mode==='milk'?'用桶或储罐挤奶':a.mode?'击败 · '+fauna[a.name][0]+' 生命':a.type==='桶'?'桶或储罐 · 1 桶/轮':a.level?`${a.level} 级${a.type}以上`:a.type==='斧'?'徒手或斧':'徒手',a.mode?'每次 ×'+a.loot[n]:wikiNum(100*prob(a,n))+'%',a.mode?'手动':a.sec+' 秒'+(equip(a)?' → '+wikiNum(fieldInfo(a).sec)+' 秒（'+equip(a)+'）':'')]}
function wikiFacts(n){
 let t=tools[n],g=gens[n],html=drawing(n,true),{work,requires,use}=wikiAssets[n],places=Object.keys(placesNeeded).filter(z=>placesNeeded[z]===n);
 if(n==='电力高炉')html+=`<p>各工艺可用炉数：低压 ${have(n)} · 中压 ${have('坎塔尔线圈组')} · 高压 ${have('高压炉改装')} · 超高压 ${have('超高压炉改装')} · 强导压 ${have('强导压炉改装')}。高档炉兼容低档，每座同时只做一批。改装顺序：${wikiLink('坎塔尔线圈组')} → ${wikiLink('高压炉改装')} → ${wikiLink('超高压炉改装')} → ${wikiLink('强导压炉改装')}。</p>`;
 if(n.endsWith(' 蒸汽涡轮'))html+='<p>常规单方块发电机，转子装在机内，不需要大型涡轮的转子仓。</p>';
 if(tanks[n]||liquids.includes(n)||n==='空桶')html+='<p>空容器占 1，有液体占 64。优先续装同种液体，再用最大的空罐，最后用空桶。用尽后恢复为空容器。每桶按 1,000 L 计。</p>'+wikiTable(['容器','桶数','容量 L'],['空桶',...tankNames].map(k=>[wikiLink(k),fmt(tanks[k]||1),fmt(1000*(tanks[k]||1))]));
 if(g||work.length||heatPlants[n])html+='<p>在「我的工厂」点扩容，可接入：'+fitTypes(n).map(k=>wikiLink(k)).join('、')+'。'+(g?'基础容量 '+fmt(g.cap)+'，外接 +'+fmt(extraCap(n))+'。':heatPlants[n]?'储罐扩充公共蒸汽总管。':'当常规仓储放不下时，外接容器可暂存出料。')+'</p>';
 if(places.length)html+='<p>开放地点：'+places.map(z=>wikiLink(z)).join('、')+'。</p>';
 if(boxes[n])html+=wikiTable(['箱子','格','容量'],boxNames.map(k=>[wikiLink(k),boxes[k]/64,fmt(boxes[k])]));
 if(n==='储物抽屉'||n==='抽屉升级模板'||drawerMods[n])html+=`<p>进入「我的工厂 → 扩容」或「矿场管理 → 接入抽屉」，接入${wikiLink('储物抽屉')}后点「升级」。五槽混装时倍率相加，例如铁和金共 ×6，能放 24,576 件。每枚用 3 个${wikiLink('抽屉升级模板')}。</p>`+wikiTable(['升级','倍率','单枚容量','五枚同级'],Object.entries(drawerMods).map(([k,m])=>[wikiLink(k),'×'+m,fmt(drawerBase*m),fmt(drawerBase*m*drawerSlots)]));
 if(t?.type==='盾')html+=wikiTable(['盾牌','开场盾击','耐久'],Object.keys(shields).map(k=>[wikiLink(k),shields[k],tools[k].max]));
 else if(t){const siblings=Object.keys(tools).filter(k=>tools[k].type===t.type).sort((a,b)=>(tools[a].level||0)-(tools[b].level||0));
  html+=`<p>当前总耐久 ${fmt(durability(n))}（随身 ${fmt(durability(n,'随身'))} / 箱内 ${fmt(durability(n,'箱内'))}）。同名合计，每${t.damage?'击':t.level?'次采集':'批制作'}扣 1。${n==='电动钻机'?'使用时不耗电。':''}</p>`;
  html+=wikiTable(['同类对比','等级','单件耐久',t.damage?'伤害 / 饱餐':t.level?'速度 / 用时占比':'可用工艺'],siblings.map(k=>{let v=tools[k];return [wikiLink(k),v.level||'—',fmt(v.max),v.damage?`${v.damage} / ${v.damage+2}`:v.level?`×${v.speed} / ${wikiNum(100/v.speed)}%`:wikiAssets[k].requires.length+' 条']}));
  if(t.level)html+='<p>可用地点：'+Object.keys(sites).filter(z=>sites[z].some(a=>a.type===t.type&&a.level<=t.level&&!a.mode&&(n!=='铁镰刀'||/甘蔗|芦苇|仙人掌/.test(a.name)))).map(z=>wikiLink(z)).join('、')+'。基础秒数 ÷ 速度倍率 = 每次耗时。</p>'
 }
 if(g){const q=Math.max(1,have(n)),rate=genRate(n,q),fill=Math.ceil(genCap(n)*genHz/rate)/genHz;
  html+=`<p>${have(n)?'已建 '+fmt(q)+' 座':'单座预览'} · ${genSpeed(n,q)}，每小时 ${wikiNum(3600*rate)}。单座自带 ${fmt(g.cap)}，共 ${fmt(genCap(n))}，不转运时约 ${tm(fill)} 存满。</p><p>同类设施可增建，每 0.02 秒合并出料，不足一件的进度留到下一步。按现实时间积存，离线有效，满仓暂停。</p>`
 }
 if(packs.includes(n))html+='<p>可装：'+items.filter(x=>category(x)===packs.indexOf(n)).map(x=>wikiLink(x)).join('、')+'。</p>';
 if(heatPlants[n])html+=wikiTable(['锅炉','产汽 L/s','储量 L','最高档 L/煤'],Object.entries(heatPlants).map(([k,stats])=>[wikiLink(k),...stats.map(fmt)]))+'<p>产速与储量叠加，煤效只取最高档，不追补旧燃料。每次手动装 1–32 煤耗 1 桶水，优先用无限水。储满停烧。</p>';
 if(n.endsWith(' 蒸汽涡轮')||['循环冷却塔','蓄电柜'].includes(n))html+=wikiTable(['涡轮','每台 EU/t','每台 EU/s','满载 L/s','冷却后 L/s'],Object.entries(grids).map(([k,v])=>[wikiLink(turbine(k)),v,fmt(v*20),wikiNum(v*20/.425),fmt(v*40)]))+'<p>蒸汽共用，按需发电。每升产 0.425 EU，建循环冷却塔后为 0.5 EU。</p>';
 if(uniqueBuilds.has(n)&&!g)html+='<p>限建 1 座，效果不叠加。</p>';
 if(work.length)html+=`<h3>这台机器能做什么 · ${work.length} 条工艺</h3><p>下表按供能充足的单台原速计算。每台同时处理 1 批，缺能会减速，仓满等待入库。</p>`+wikiProcesses(work);
 if(map[n]){html+='<h3>获取途径</h3>'+wikiTable(['区域','来源','要求','掉落','基础 → 随身耗时'],routes(n).map(a=>wikiSpot(a,n)));for(const [k,gen] of Object.entries(gens))if(gen.out===n||n==='水桶'&&gen.out==='水')html+=`<p>基地来源：${wikiLink(k)}，${genSpeed(k)}（${have(k)?fmt(have(k))+' 座':'单座预览'}），上限 ${fmt(genCap(k))}。${n==='水桶'?'用桶或储罐取水。':''}</p>`}
 else html+=`<h3>如何制作 · ${book[n].length} 条工艺</h3>`+wikiProcesses(book[n]);
 if(use.length)html+='<h3>作为材料 · 每批用量</h3><div class="refs">'+use.map(r=>wikiLink(r.out,`${r.out} ×${r.qty}　用 ${r.cost[n]}`)).join('')+'</div>';
 const borrowed=wikiAssets[n].reuse;
 if(borrowed.length)html+=`<h3>作为工装 · 不消耗</h3><p>基地可用 ${reuseFree(n)} / ${have(n)}，占用 ${reuseBusy(n)}。每个工位单独借用，出料或撤回未完成投料后释放。</p><div class="refs">${borrowed.map(r=>wikiLink(r.out,r.out+' · 每工位 ×'+r.reuse[n])).join('')}</div>`;
 if(requires.length)html+='<h3>作为前置条件 · 不消耗本体</h3><div class="refs">'+[...new Set(requires.map(r=>r.out))].map(x=>wikiLink(x)).join('')+'</div>';
 for(const s of sides)if(s[0]===n||s.reward[n])html+=`<p>支线 ${wikiLink(s[0])} · ${s.t||'开局'} · 目标 ×${s[2]}，一次性奖励 ${wikiCost(s.reward)}。</p>`;
 return html
}
function wikiField(n){
 if(n==='星砂翼龙')return '<p>末地封锁战 · 300 生命，每次手动攻击固定扣 1 点，装备和食物无加成。每击保存，击败后开放采集和返程，无掉落。</p>';
 if(fauna[n]){let [hp,,loot,areas]=fauna[n];return `<p>${hp} 点生命 · 出没于 ${areas.split(' ').map(z=>wikiLink(z)).join('、')}。击败必得 ${wikiCost(loot)}。${n==='牛'?'也可以用桶或储罐挤 1 桶牛奶，不扣生命。':''}离开地区会清空普通遭遇进度。</p>`+wikiTable(['攻击方式','伤害','击败所需次数'],[['徒手',1],...Object.keys(tools).filter(x=>tools[x].damage).map(x=>[wikiLink(x),tools[x].damage]),[wikiLink('猎弓')+' + 箭',6],[wikiLink('爆破包'),12]].map(([k,v])=>[k,v,Math.ceil(hp/v)]))}
 const [seconds,desc]=land[n],spots=(sites[n]||[]).filter(a=>!a.mode),beasts=animalsAt(n);if(n==='末地')beasts.push('星砂翼龙');
 return `<p>${desc} · ${n==='基地'?'在这里建造、合成、接收工单、整理木箱和领取奖励。背包基础容量 2,304。':`从基地单程 ${seconds} 秒。${placesNeeded[n]?'开放条件：'+wikiLink(placesNeeded[n]):'初始开放'}。${gate(n)||'当前可前往'}。`}</p>`+(beasts.length?'<p>遭遇：'+beasts.map(x=>wikiLink(x)).join('、')+'</p>':'')+(spots.length?wikiTable(['采集点','工具','基础秒数','单次概率'],spots.map(a=>[a.name,a.level?a.level+' 级'+a.type:a.type==='桶'?'桶或储罐 · 每次 1 桶':a.type==='斧'?'徒手或斧':'徒手',a.sec,Object.keys(a.loot).map(x=>wikiLink(x,x+' '+wikiNum(100*prob(a,x))+'%')).join('、')])):'')
}
