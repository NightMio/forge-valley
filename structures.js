// 每行由左向右，每层由正面向后，层序自底向上。点为空位，不是用料。
// 结构按本机 2.9.3 规则选取一种完整配置；部件加工成本按工坊节奏折算。
const plans={},partNotes={},retrofit={坎塔尔线圈组:'电力高炉',高压炉改装:'坎塔尔线圈组'};
function blueprint(name,keys,rows,note,source='GregTech',base=''){
 const layers=rows.map(s=>s.split('/')),w=layers[0][0].length,d=layers[0].length;
 const totals={},cost={},old=plans[base];
 for(const [z,layer] of layers.entries()){
  if(layer.length!==d||layer.some(row=>row.length!==w))throw Error(name+' 层图尺寸不一致');
  for(const [y,row] of layer.entries())for(const [x,c] of [...row].entries()){
   if(c==='.')continue;
   const n=keys[c];if(!n)throw Error(name+' 未定义部件 '+c);
   totals[n]=(totals[n]||0)+1;
   if(old?.keys[old.layers[z][y][x]]!==n)cost[n]=(cost[n]||0)+1
  }
 }
 plans[name]={name,keys,layers,w,d,h:layers.length,note,source,base,totals,cost};
}
blueprint('砖高炉',{C:'砖高炉控制器',S:'耐火砖块'},['SSS/SSS/SSS','SCS/S.S/SSS','SSS/S.S/SSS','SSS/S.S/SSS'],'第 2 层正中朝前安装控制器，炉膛一直通到顶部。');
const ports={I:'LV 输入总线',O:'LV 输出总线',W:'LV 输入仓',D:'LV 输出仓',M:'维护仓',V:'LV 消音仓'};
function furnace(name,coil,t,base,note){
 blueprint(name,{...ports,C:'电力高炉控制器',S:'耐热机器外壳',E:t+' 能源仓',H:coil},['ICO/WSD/EME','HHH/H.H/HHH','HHH/H.H/HHH','SSS/SVS/SSS'],note,'GregTech',base)
}
furnace('电力高炉','白铜线圈','LV','','底座分开收发物品和流体。两圈各 8 块线圈，顶盖中央排气。每座新炉从低压起步。');
furnace('坎塔尔线圈组','坎塔尔线圈','MV','电力高炉','每座炉更换两圈线圈和两只能源仓。沿用控制器、外壳及其余仓口，保留低压工艺。');
furnace('高压炉改装','坎塔尔线圈','HV','坎塔尔线圈组','在一座已装坎塔尔线圈的炉上更换两只能源仓。保留中低压工艺，可还原热钛、熔炼戴斯。');
blueprint('高压蒸汽锅炉',{F:'固体燃料火箱',T:'高压锅炉水箱'},['FF/FF','TT/TT','TT/TT'],'采用铁路锅炉的 2×2 火箱和两层高压水箱，不是单方块高压燃煤锅炉。','Railcraft');
// MTELargeBoilerBase 的 3 个纵切面按高度重排。任务页的老式方塔不适用于这版钢锅炉。
blueprint('大型钢锅炉',{...ports,C:'大型钢锅炉控制器',S:'坚固钢机器外壳',F:'钢制火箱外壳',P:'钢制管道外壳'},[
 'FFIFF/FFFFF/FFFFF','WMCDS/S...S/SSSSS','.SSS./PSS.P/.SSS.','...S./PPS.S/...S.','...S./..S.S/...S.','...S./..SVS/...S.'
],'底座进煤，第 2 层正面接水、检修和出汽。钢管在中段折返，顶部留消音仓。');
blueprint('MV 蒸馏塔',{...ports,C:'蒸馏塔控制器',S:'洁净不锈钢机器外壳',E:'MV 能源仓'},['ICO/WSM/SES','SSS/S.S/SDS','SSS/S.S/SDS','SSS/SSS/SDS'],'选用 4 层塔，底部进料，上方每层各有一只输出仓，顶层封闭。本作提前到中压开放。');
blueprint('真空冷冻机',{...ports,C:'真空冷冻机控制器',S:'防霜机器外壳',E:'HV 能源仓'},['SSS/SES/SSS','ICO/W.D/SMS','SSS/SSS/SSS'],'中心抽真空，防霜外壳包围冷却室。物品总线与流体仓独立，底部接高压电。');
blueprint('循环冷却塔',{...ports,C:'循环冷却塔控制器',S:'散热格栅',P:'换热管束',R:'冷却风机',E:'MV 能源仓'},['WCD/SES/SMS','SSS/SPS/SSS','SSS/SRS/SSS'],'冷却液在管束中循环，顶部风机排热。工坊自制的节汽设施，并非 PCB 工厂冷却塔。','工坊设计');
blueprint('火箭发射台',{T:'火箭发射台板'},['TTT/TTT/TTT'],'九块台板拼成一个完整起飞面，火箭和燃料在发射时另备。','Galacticraft');
function assemble(n,req,unique=false){
 const p=plans[n];if(unique)uniqueBuilds.add(n);
 const r=build(n,p.cost,req);if(n==='砖高炉')r.label='搭建';return r
}
function installParts(){
 group=groups.push('结构部件')-1;
 function part(n,q,cost,desc,req='LV 组装机'){
  partNotes[n]=desc;add(n,q,cost,req,0,0,'','组装')
 }
 part('耐热机器外壳',3,{钢板:2,耐火砖:3,钢杆:1},'电力高炉的隔热底板和顶盖，不能替代中段线圈。');
 part('电力高炉控制器',1,{高炉芯:1,钢板:2,基础电子电路:2},'调节电炉温度，负责切换冶炼工艺。升级时沿用。');
 part('LV 输入总线',1,{钢制外壳:2,漏斗:1,锡电缆:1},'把固体原料送入机器，不能用于进水。');
 part('LV 输出总线',1,{钢制外壳:2,'LV 电动马达':1,锡电缆:1},'导出固体产物，与流体输出仓分开。');
 for(const [n,d] of [['LV 输入仓','接入水、气体或其他流体原料。'],['LV 输出仓','排出蒸汽、馏分或其他工艺流体。']])part(n,1,{钢制外壳:1,小型青铜管:1,玻璃:1,[n.includes('输入')?'锡线':'铜线']:1},d);
 part('维护仓',1,{钢板:1,小型钢齿轮:1,锡螺丝:2},'为机组留出检修口。装好后无需定期修理。');
 part('LV 消音仓',1,{钢板:1,小型青铜管:2,'LV 电动马达':1},'为高炉或锅炉提供排气口。');
 const mv='MV 蒸汽涡轮',hv='HV 组装机';
 part('固体燃料火箱',2,{钢板:2,砖块:2,铁杆:2},'铁路高压锅炉的底层燃烧单元，每座 4 个。');
 part('高压锅炉水箱',4,{钢板:3,铝板:2,青铜管:1},'安装在火箱上方，受热产汽。不可作随身储罐。');
 part('坎塔尔线圈',4,{坎塔尔合金:4,铝线:4},'中压炉改装用的单块耐热线圈，每座需 16 块。',mv);
 part('洁净不锈钢机器外壳',5,{不锈钢板:3,钢杆:2},'密封分馏塔。中段中央留空，顶层须封住。','MV 卷板机');
 part('蒸馏塔控制器',1,{'MV 机器方块':1,'MV 电动马达':1,优良电子电路:1,青铜管:2},'控制进料和分馏，不可单独用来注入原油。',mv);
 part('坚固钢机器外壳',4,{钢板:3,钢杆:2},'构成大型钢锅炉的炉壁和上部排气段。',mv);
 part('钢制管道外壳',2,{钢板:2,钢杆:2},'大型钢锅炉中段的换热管，比普通青铜管更耐热。',mv);
 part('钢制火箱外壳',7,{钢板:4,耐火砖:4},'铺设大型钢锅炉底座，给供煤总线留出一格。',mv);
 part('大型钢锅炉控制器',1,{不锈钢板:4,铝杆:4,高级集成电路:1},'管理钢锅炉的燃料供应、进水与蒸汽输出。',mv);
 part('HV 能源仓',1,{金电缆:2,不锈钢板:2,高级集成电路:1},'高压供电接口。电炉改装消耗 2 只，真空冷冻机消耗 1 只。仅制作仓体不会开启高压炉次。','HV 蒸汽涡轮');
 part('防霜机器外壳',5,{不锈钢板:3,铝杆:2},'隔绝外部热量，维持冷冻室的密封。',hv);
 part('真空冷冻机控制器',1,{不锈钢板:2,'HV 电动马达':2,集成处理器:1},'驱动抽气和低温冷却工序。',hv);
 part('散热格栅',5,{铝板:2,铝杆:2},'循环冷却塔的通风壁，排出管束释放的热量。',mv);
 part('冷却风机',1,{'MV 电动马达':1,锡转子:1,铝板:1},'安装在冷却塔顶部，抽出热空气。',mv);
 part('换热管束',1,{冷却液:8,青铜管:2},'封装 8 份冷却液，安装后循环使用。',mv);
 part('循环冷却塔控制器',1,{优良电子电路:1,铝板:2,铜电缆:1},'调节风机和冷却回路，整塔搭好后才会节汽。',mv);
 part('火箭发射台板',3,{钢板:2,重型防护板:1},'发射平台的承重单元。做 3 批即可铺满 3×3。','航天工作台');
 part('铝转子',2,{铝板:2,铝杆:1,锡螺丝:2},'中压单方块蒸汽涡轮的机内转子，无需另建转子仓。','LV 组装机');
 part('不锈钢转子',2,{不锈钢板:2,钢杆:1,锡螺丝:2},'高压单方块蒸汽涡轮的机内转子。','MV 卷板机');
}
// 旧版按全厂解锁，已装升级覆盖当时所有炉。新建炉不继承其他炉的改装。
function migrateFurnaces(t){
 const n=t.inv.电力高炉||1;
 if(t.inv.坎塔尔线圈组)t.inv.坎塔尔线圈组=n;
 if(t.inv['HV 能源仓'])t.inv.高压炉改装=n;
 delete t.inv['HV 能源仓'];
 for(const prefix of ['','建造']){
  const key=prefix+'HV 能源仓';if(t.made[key])t.made[prefix+'高压炉改装']=t.made[key];delete t.made[key]
 }
 t.structureRev=1
}
const upgradeRoom=n=>retrofit[n]?Math.max(0,have(retrofit[n])-have(n)):4096;
