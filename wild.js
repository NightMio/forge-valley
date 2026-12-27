// 旧存档的采集点按数组下标记录。全部新地点和新采集点只追加，不改变旧下标。
const locks={下界:'下界传送门',末地:'末地传送门',暮色森林:'暮色传送门',月球:'月球航线',赤土高地:'LV 蒸汽涡轮',盐湖:'LV 蒸汽涡轮',油田:'LV 蒸汽涡轮',雪山:'MV 蒸汽涡轮',晶洞:'MV 蒸汽涡轮'};
const wildMinerals=new Set('铝土矿 镍矿 锌矿 锑矿 锂云母 岩盐 石英砂 方铅矿 银矿 铬铁矿 锰矿 萤石矿 磷灰石 石英晶体 萤石粉 铂矿 末地石 月岩 钛铁矿 戴斯矿 陨铁'.split(' '));
Object.assign(land,{赤土高地:[11,'红土铝层与多金属带','#b35935','勘探区'],盐湖:[10,'盐壳、锂云母和石英砂','#6b8f9a','勘探区'],油田:[12,'原油泉和煤层','#634b40','勘探区'],雪山:[15,'冰川下的铬与锰','#739ebb','高山矿区'],晶洞:[16,'晶簇与磷灰石','#8461b8','地下矿区'],暮色森林:[14,'古林与富矿坑','#656aad','异界'],月球:[26,'静海与陨石坑','#646e8c','近地空间']});
liquids.push('原油桶','牛奶桶');
function ore(z,name,lv,loot,s=3){spot(z,name,'镐',lv,s,loot)}
ore('赤土高地','铝土矿台阶',4,{铝土矿:9,铁矿:1});ore('赤土高地','镍锌矿体',4,{镍矿:6,锌矿:4});ore('赤土高地','银铅矿脉',4,{方铅矿:4,银矿:6});ore('赤土高地','辉锑矿带',4,{锑矿:7,锌矿:3});
ore('盐湖','剥离盐壳',3,{岩盐:8,锂云母:2});ore('盐湖','富锂岩层',4,{锂云母:7,岩盐:3});spot('盐湖','筛石英砂','铲',2,1.9,{石英砂:9,沙子:1});
spot('油田','抽取原油','桶',0,4,{原油桶:1});ore('油田','露天煤场',4,{煤炭:10},.85);
ore('雪山','铬铁矿脊',5,{铬铁矿:9,铁矿:1});ore('雪山','采掘锰矿',5,{锰矿:8,镍矿:2});ore('雪山','磁铁矿床',4,{铁矿:10},1.2);
ore('晶洞','萤石洞壁',4,{萤石矿:8,萤石粉:2});ore('晶洞','磷灰石簇',5,{磷灰石:8,石英晶体:2});ore('晶洞','石英晶洞',4,{石英晶体:8,石英砂:2});
ore('暮色森林','林间富矿',4,{铜矿:7,锡矿:3},1.3);ore('暮色森林','古树下的矿坑',5,{金矿:5,银矿:4,铂矿:1},2);spot('暮色森林','古树采脂','斧',0,1.4,{树脂:9,原木:1});
ore('下界','荧光岩',3,{萤石粉:9,硫粉:1});ore('下界','熔岩结晶',4,{烈焰粉:7,硫粉:3});
ore('末地','采掘浮岛',5,{末地石:9,铂矿:1});ore('末地','虚空铂脉',5,{铂矿:8,末地石:2},4);
ore('月球','静海地表',5,{月岩:9,陨铁:1});ore('月球','月海深钻',6,{钛铁矿:8,戴斯矿:2},5);ore('月球','环形山矿床',6,{戴斯矿:6,钛铁矿:4});ore('月球','陨石坑',6,{陨铁:7,月岩:3},5);
// 猎物也注册为可追溯的资源点，但绝不通过普通采集接口结算。
const fauna={
 猪:[3,'#e79c86',{猪肉:2},'平原 森林 沼泽'],牛:[5,'#ae7a52',{牛肉:2,皮革:2},'平原 河流 暮色森林'],羊:[3,'#dedcca',{羊肉:1,羊毛:2},'平原 峡谷 雪山'],鸡:[2,'#fff5c4',{鸡肉:1,羽毛:2},'森林 平原'],
 僵尸:[6,'#75a068',{腐肉:2,铁矿:1},'矿洞 沼泽 深层矿洞 油田'],骷髅:[6,'#d7d4bc',{骨头:2,箭:2},'峡谷 沙漠 矿洞 晶洞 下界'],爆裂苞兽:[7,'#a7b25b',{火药:3},'森林 深层矿洞 赤土高地 沼泽'],裂隙行者:[9,'#976fc4',{末影珍珠:2},'深层矿洞 暮色森林 下界 末地'],
 熔火灵:[7,'#ff9750',{烈焰粉:3,硫粉:1},'下界'],盐壳蟹:[4,'#d27d4e',{蟹肉:2},'海洋 盐湖'],月壳虫:[10,'#7e8fba',{陨铁:1,月岩:2},'月球']
};
const animalsAt=z=>Object.keys(fauna).filter(n=>fauna[n][3].split(' ').includes(z));
function encounterSpot(z,name,out,mode){spot(z,name,'手',0,1,out);sites[z].at(-1).mode=mode}
for(let z of Object.keys(land)){
 for(let n of animalsAt(z))encounterSpot(z,n,fauna[n][2],'hunt');
 if(animalsAt(z).includes('牛'))encounterSpot(z,'牛',{牛奶桶:1},'milk');
}
spot('河流','溪流垂钓','钓竿',1,3.4,{河鱼:7,鲑鱼:3});spot('海洋','海岸垂钓','钓竿',1,4.1,{鳕鱼:6,鲑鱼:3,珍珠:1});
const dragonLock=()=>S.place==='末地'&&S.dragon<300;
function requirementsForSite(list,n){
 // 老矿点优先，其次选已开放的路径；不会把早期主线导向高阶工具或未开的维度。
 const choices=list.filter(a=>!a.mode&&(!locks[a.area]||have(locks[a.area])));
 const a=choices.find(x=>!gate(x.area)&&(!x.level||equip(x,true)))||choices.find(x=>x.level===0&&x.type!=='桶')||choices.sort((a,b)=>a.level-b.level)[0]||list.filter(x=>!x.mode).sort((a,b)=>land[a.area][0]-land[b.area][0])[0]||list.find(x=>!gate(x.area))||list[0];
 const req=locks[a.area]?[locks[a.area]]:[];
 if((a.type==='桶'||a.mode==='milk')&&!containerReady(n))req.push('空桶');
 if(a.level)req.push(equip(a,true)||Object.keys(tools).find(t=>tools[t].type===a.type&&tools[t].level>=a.level));
 return req
}
function installWild(){
 group=groups.indexOf('行装');
 add('钓鱼竿',1,{木棍:3,棉花:2},'工作台');tools.钓鱼竿={type:'钓竿',level:1,max:160,speed:1};
 for(let [n,c,d,max] of [['石剑',{圆石:2,木棍:1},2,96],['铁剑',{铁锭:2,木棍:1},3,256],['钢剑',{钢锭:2,木棍:1},5,600],['合金长剑',{不锈钢锭:2,铝杆:1},8,1200]]){
  add(n,1,c,'工作台');tools[n]={type:'武器',max,damage:d}
 }
 group=groups.push('野炊')-1;
 for(let n of ['猪肉','牛肉','羊肉','鸡肉','蟹肉','河鱼','鳕鱼','鲑鱼'])fire('烤'+n,n);
 add('奶酪',3,{牛奶桶:1},'工作台');add('羊毛毯',1,{羊毛:4},'工作台');add('骨粉',3,{骨头:1},'研钵');add('肥料',4,{骨粉:1,腐肉:1},'工作台');
 add('爆破包',1,{火药:3,纸:1},'工作台');add('猎弓',1,{木棍:3,棉花:3,羽毛:1},'工作台');add('鱼骨吊坠',1,{珍珠:1,骨头:1,棉花:1},'工作台');
 optional('','钓鱼竿','用木棍和棉花制作钓竿，河流与海洋都能下钩。',{棉花:6});
 optional('','奶酪','带空桶或储罐到平原、河流或暮色森林，给牛挤奶后在工作台制作奶酪。',{皮革:4},3);
 optional('','羊毛毯','从羊身上取得四份羊毛，做一条旅行毯。',{原木:12});
 optional('','鱼骨吊坠','海钓珍珠，击败骷髅收集骨头，串成一枚海岸纪念品。',{金锭:4});
}
const food=()=>items.find(n=>(n.startsWith('烤')||n==='奶酪')&&bag(n));
function shield(){return Object.keys(shields).filter(n=>bag(n)).sort((a,b)=>shields[b]-shields[a])[0]}
function weapon(){return Object.keys(tools).filter(n=>tools[n].damage&&bag(n)).sort((a,b)=>tools[b].damage-tools[a].damage)[0]}
function hunt(n,mode){
 if(dragonLock()||S.action||!animalsAt(S.place).includes(n))return false;
 if(mode==='milk'){
  if(n!=='牛'||!fillFluid('牛奶桶'))return false;
  credit(book.牛奶桶[0],1);S.last='牛奶桶 +1';record(S.last);return true
 }
 const [hp,,loot]=fauna[n],w=weapon(),pierce=mode==='shoot',bomb=mode==='bomb',knife=mode==='knife',slam=mode==='slam',guard=shield();
 if(knife&&!bag('燧石投刀')||slam&&(!guard||S.hunt[n]))return false;
 if(pierce&&(!bag('猎弓')||!bag('箭'))||bomb&&!bag('爆破包'))return false;
 let hit=knife?2:slam?shields[guard]:bomb?12:pierce?6:(w?tools[w].damage:1)+(S.fed?have('行军药箱')?4:2:0)+(have('远征纪念碑')?5:0)+(have('营地防线')&&!S.hunt[n]?3:0),left=(S.hunt[n]??hp)-hit;
 if(left<=0){const prev=S.inv;S.inv={...prev};for(let [k,q] of Object.entries(loot))put(k,q);const ok=fits();S.inv=prev;if(!ok)return false}
 if(knife)put('燧石投刀',-1);else if(slam)wear(guard,1);else if(bomb)put('爆破包',-1);else if(pierce)put('箭',-1);else{if(w)wear(w,1);if(S.fed)S.fed--}
 if(left>0)S.hunt[n]=left;
 else{delete S.hunt[n];for(const [k,q] of Object.entries(loot))give(book[k][0],q);S.last=n+' · '+lootText(loot);record(S.last)}
 return true
}
function lootText(o){return Object.entries(o).map(([k,q])=>k+' ×'+q).join('、')}
function faunaView(){
 const z=S.place,names=animalsAt(z),w=weapon(),meal=food();if(!names.length)return '';
 return `<div class="between wrap gap"><h3>野外遭遇</h3><small>${w||'徒手'} · 伤害 ${(tools[w]?.damage||1)+(S.fed?have('行军药箱')?4:2:0)}${have('营地防线')?' · 首击 +3':''}${S.fed?' · 饱餐剩 '+S.fed+' 击':''}</small></div><div class="row wrap smallgap">${button('gear','制作武器','line mini')}${meal?button('meal','吃'+meal+' · 12 击 +'+(have('行军药箱')?4:2),'line mini','',!!S.action):'<small>烤肉、烤鱼或奶酪可增强近战</small>'}</div><div class="grid smallgap">${names.map(n=>{
  const [hp,,loot]=fauna[n],h=S.hunt[n]||hp;
  return `<div class="site beast ${loot[pin]||pin==='牛奶桶'&&n==='牛'?'match':''}"><div class="between"><b>${icon(n,31)} ${n}</b><em>${h} / ${hp}</em></div>${bar(h,hp)}<small>${lootText(loot)}</small><div class="row wrap smallgap">${button('hit','攻击','primary mini',n,!!S.action)}${n==='牛'?button('milk',fillTarget('牛奶桶')?'挤奶 · 1 桶':'需容器和空间','line mini',n,!!S.action||!fillTarget('牛奶桶')):''}${shield()&&h===hp?button('slam','盾击 · '+shields[shield()],'line mini',n,!!S.action):''}${bag('燧石投刀')?button('knife','投刀 · 2','line mini',n,!!S.action):''}${bag('猎弓')&&bag('箭')?button('shoot','射箭','line mini',n,!!S.action):''}${bag('爆破包')?button('bomb','爆破','line mini',n,!!S.action):''}</div></div>`
 }).join('')}</div><p class="note gap">击败后出现新个体，离开本地会清空普通战斗进度。猎弓每箭 6 点，爆破包 12 点。龙战不受这些加成影响。</p>`
}
function dragonView(){return `<div class="duel"><small>末地　/　封锁中</small><h2>星砂翼龙</h2><p>浮岛的出口已封闭。每按一次攻击扣一点生命，离开页面也会记录进度。</p><strong id="hp">${300-S.dragon} / 300</strong><div class="bar"><i id="hpbar" style="width:${100-S.dragon/3}%"></i></div>${button('dragon','攻击翼龙','gold wide')}<p id="hits">已攻击 ${S.dragon} 次 · 击败后开放采集和返程</p></div>`}
function strike(){
 if(!dragonLock())return;
 S.dragon++;if(S.dragon===300){S.last='星砂翼龙已败 · 封锁解除';record(S.last);tab=1;render();flash(S.last);sound('win')}
 else{$('hp').textContent=(300-S.dragon)+' / 300';$('hpbar').style.width=100-S.dragon/3+'%';$('hits').textContent=`已攻击 ${S.dragon} 次 · 击败后开放采集和返程`;sound('hit')}
 persist()
}
function wildEvent(a,v){
 if(a==='meal'){if(food()&&!S.action){put(food(),-1);S.fed=12;render();persist()}return true}
 if(!['hit','milk','shoot','bomb','knife','slam'].includes(a))return false;
 if(!hunt(v,a))flash('请停止采集，检查随身物品或腾出空间');else{sound(a==='milk'?'collect':'hit');if(a==='milk'||!S.hunt[v])flash(S.last);render();persist()}return true
}
