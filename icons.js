// 炉谷图谱：以 64×64 原生画布绘制。材质决定色阶，工艺决定轮廓，机器前面板指示功能。
// 物品表用全名或确切词尾；同类部件共享结构，不拿名称散列值当外观。
const spriteBook=(()=>{
 const table=new Map();
 function group(type,names,colors='',mark=''){
  const pal=colors.split(' ');
  names.split('、').forEach((n,i)=>table.set(n,{type,color:pal[i]||pal[0],mark,i}));
 }
 const alloys={铜:'e27c44',铁:'b5c1c5',锡:'a1cde2',青铜:'c99743',锻铁:'87928d',红合金:'cf4540',金:'ffbf31',钢:'718a9d',铝:'b1ddea',镍:'b3ac76',锌:'81a5ad',铬:'dc7291',锰:'947599',不锈钢:'99acbf',银:'d4deed',铂:'f6dca4',钛:'b581df',戴斯:'c64b38',钨:'465971',钨钢:'516393',铟:'9185df',铱:'bcdcff',锇:'5788bd',钌:'9481a2',铑:'edafbb',钯:'d8c6ac',铌钛:'6577d5',橡胶:'485060',星砂:'6ed2dd',神性:'ffcf62',血契:'b33054',星辉:'8370ea',白铜:'edd5bb',镍铬:'d9504c',坎塔尔:'ed7c3a',陨铁:'647285',锂:'eed4c9',镁:'dfdede',氧化铝:'f3ebe0',金红石:'b04f32',生橡胶:'c1a977',煤:'434552',硫:'ffd537',红石:'dc2f3e',烈焰:'ff7823',萤石:'b1df4b',方解石:'efe8ce',石膏:'cbd7d3',骨:'e7d7b4',面:'f7ebc6',灵思:'c270ef',花:'ffc140',充能赛特斯石英:'77edff'};
 for(const [metal,c] of Object.entries(alloys))for(const [suffix,shape] of Object.entries({锭:'bar',粉:'dust',矿粉:'crush',板:'plate',线:'wire',电缆:'cable',杆:'rod',转子:'fan',线圈:'coil'}))group(shape,metal+suffix,c);
 group('ore','铜矿、铁矿、锡矿、金矿、铝土矿、镍矿、锌矿、方铅矿、银矿、锑矿、铬铁矿、锰矿、萤石矿、铂矿、钛铁矿、戴斯矿、白钨矿、钼矿、石墨矿、硅岩矿、量子矿、蓝晶矿、铌矿、超能矿、铟精矿','ed8440 d19068 a3e4fd ffc435 be5834 ccc068 88b9bc 866598 e0e8fa c883ad b73d60 946695 a8e237 fde7a2 995cb2 ce422f ffc269 77a8e9 454055 855fad eb54e3 3184df 5062b2 56ffdf 9c87d6');
 group('rock','泥土、燧石、圆石、煤炭、砂砾、泥炭、夜幕石、末地石、月岩、陨铁、火星岩、独居石、木卫四冰、黑曜石、木炭、铂族残渣、硅岩粒、星砂碎屑、发酵生物质、堆肥、肥料、熔壳、石墨烯','986240 3d4959 8c9492 393843 aba08e 604737 4e3e80 d8d488 9d9fb4 5d7287 b55537 d69953 82ddff 4e336e 56413e 9f827b 7d61bc 66ccec 748b42 74552c 8b8036 e95d2c 394b67');
 group('dust','沙子、石英砂、盐、糖、火药、灰浆、蓝色颜料、鱼饵','dfb565 e3d4be f2f8ff fff2dc 515868 97a295 295bc8 b97646');
 group('crystal','青金石、钻石、岩盐、锂云母、磷灰石、石英晶体、赛特斯石英、充能赛特斯石英、太阳能级硅、福鲁伊克斯水晶、纯净充能晶体、辉光晶种、聚焦棱镜、星源、星核、神性火花、花语精华、生命晶露、陨石核心','305ce1 46e9d6 f1987f bc76be 3d9bac f4e4bb 79abef 47e6ff 4b5683 9e4de9 acecff e5a8ff db85ff 7b7dfe e0a7ff ffce49 ff80b5 ef3466 f77232');
 group('pearl','珍珠、黏土球、末影珍珠、末影之眼、量子眼、炎心核、霜心核、雷心核、星心核、暮影核心、形成核心、破坏核心、星茧、树脂、花语露珠','f1e8ff 9caaba 1e9b91 8ec847 5575ce f3572b 72deff e0a038 b976ff 8844c5 48d8b5 e96147 72aacc f29c22 83ded3');
 group('bar','热钛锭、热钨锭、坎塔尔合金、活力合金、电池合金、末地合金、高速钢-G、火星合金、钌铱合金、高速钢-S、铑镀钯、铟基焊料140、钒铟合金、蜂蜡','ff7551 ffad23 e17438 86d22e 96758a 298985 e8a34b d55632 a6b3da 83bc8f e2afbb 99c2da 6277bc eca22d');
 group('plate','铜箔、橡胶片、木片、塑料板、重型防护板、二级重型板、三级重型板、四级重型板、压缩冰板、纤维增强环氧板、硫化橡胶、聚乙烯、聚四氟乙烯、聚苯并咪唑、星辉基板、火箭发射台板、照明面板、压印硅片、光伏薄膜、聚光镜板、耐热尾翼、玻璃、硼硅玻璃、洁净室玻璃、玻璃窗','eb9250 4e5267 c88846 a5c7bc 74868e 5876b0 9561b4 e8a441 68c5ff 579b86 664764 d9e3df e7f5ff 916749 9f8ce9 f0ad39 fff48e 70719d 414ba0 bde4f7 b44c43 92dbeb 80c9c5 72b4d5 b6e4da');
 group('wire','细铜线、双股锡线、石英光纤、玻璃纤维、植物纤维、IV 超导线','ff9d59 8dacd6 96ddff a0cbca 94b446 84ecef');
 group('cable','ME 玻璃线缆、致密智能线缆、工坊数据缆、热媒回路、星轨导管','8464de b438b1 47afdf d76c32 a479ed');
 group('rod','木棍、磁化铁杆、单晶硅棒、红合金螺栓、锡螺丝、探矿棒、库存探针、地热探管','ae7043 687cac 57528b d85640 a1bbd7 56ccae 59c7e9 f18637');
 group('tube','小型青铜管、青铜管、玻璃管、换热管束、采矿管道、物流管段、陶制烟道、聚四氟乙烯管道方块','ebb94e c88d47 95dfed c57234 6e94b1 7b75c5 bc6337 dde9df');
 group('ring','锡环、小型钢齿轮、磁轴承、静滞冷却环、超导储能环、空域中继戒、量子网络桥','adcde2 6c8e9d 9ca5be 67cdf6 b471ee d6983e 9764ff');
 group('fan','冷却风机、飞轮转子、石磨','5dcfc9 f7ad49 868579');group('coil','坎塔尔线圈组、高压炉改装、超高压炉改装、强导压炉改装','ec6335 be7be1 ff9252 fedb63');
 group('bucket','空桶、牛奶桶、水桶、岩浆桶、原油桶、混凝土桶','52687c fff4d7 329ef6 ff6121 413547 979382');
 group('tank','基础储罐、ULV 储罐、LV 储罐、MV 储罐、HV 储罐、EV 储罐、IV 储罐、超级储罐 I','b9773d 8b969d 32ad93 498bd4 9e63ce d96337 eeb739 e04477');
 group('gas','空氧气罐、氧气罐、氯气、氢气、氧气、乙烯、沼气','879499 397ccf a8cf32 b5dff7 4bc4fd a497e2 8ec34a');
 group('flask','淡水、原油、石脑油、精炼煤油、火箭燃料、四氯化钛、氟化物、冷却液、环氧氯丙烷、双酚A、环氧树脂、深空推进剂、星尘瓶、源质瓶、暮影墨、蜂蜜、木焦油、木醋液、乙醇、生物柴油、蜂王浆、蜂胶、王浆精华、工坊轻油、工坊柴油、高能燃料浆、耐高温导热油、工坊润滑油、蜜糖','49bdeb 463448 e6c15c e68834 ff5427 bcd0a8 b5eb40 23dacf 76bc9f ebd6c1 da8e31 6f68f5 b789ff 40d5a6 633490 ffb919 67403a a15537 a6dedf 9ca82e ffe99e 993f1b f1be56 f7d571 c67d26 e03b33 eb682b 6f883a e39922');
 group('jar','药膏、防火膏、急救绷带、熏烟器、暮影香炉、花语护符、旅行者护符、鱼骨吊坠','61b865 fd6a32 efede1 998674 8851a3 e75d94 26b897 79a8bf');
 for(const [k,c] of Object.entries({燧石:'586574',石:'93968e',铁:'ced4d1',青铜:'d99a43',钢:'688eab',钻石:'3de1d2'}))for(const [s,t] of [['铲','spade'],['斧','axe'],['镐','pick'],['剑','blade'],['盾','shield']])group(t,k+s,c);
 group('blade','星砂长刀、神性长刀、花语软剑、血契长刀、终焰刃、合金长剑、燧石投刀','4fc5e5 f9c94d ef7bad d83658 ff6823 875ece 4a5e69');
 group('shield','木盾、皮盾、星砂护盾、神性壁垒、缚影护盾、血契壁垒、终焰壁垒','a77540 934937 59b4da f5c842 8451c2 c22447 f66731');
 group('hammer','铁锤、采矿大锤、钳锉套件、管道疏通器','aebdc1 567596 e08339 db6139');group('axe','伐木斧、铁镰刀','5ba784 b4c0d1');group('spade','挖掘铲','dfad41');
 group('bow','猎弓、重弩、钓鱼竿、箭、弩箭','b57133 698da6 dc8142 e7c789 91b6cd');
 group('wand','星轨法杖、四象法杖、荆棘法杖、建筑杖','9d65ec 45cae0 81be4e f7aa43');
 group('pack','挖掘背包、矿工背包、小背包、工作台背包、冒险背包、电动喷气背包、爆破包、行军药箱','ad743d 61849a 629858 c79a58 e47140 4885ab d6402d f3e6ce');
 group('wear','活塞靴、旅行者之靴、滑翔翼、防寒披肩、护目镜、氧气面罩、航天服、养蜂帽、睡袋、羊毛毯','9d8548 7c513c f1b369 7a85c6 ef8534 75aecd edebe3 f3b747 a94542 d594a1');
 group('chest','木箱、铜箱、铁箱、钢箱、金箱、储物抽屉、ME 箱、采粉箱、蜂王笼','b97633 d26a35 c3c7bf 6d8ba4 e9b12b a16241 7453b3 e2aa43 d38439');
 group('brick','红砖、砖块、耐火砖、耐火砖块、混凝土砖、窑砖、木板、原木、铁砧','cd5436 a24736 c58c57 916140 a1a99f c6773c c4904d 8d6036 657b8a');
 group('cloth','皮革、鞣制皮革、棉布、纸、暮色符纸、羊毛、棉花、羽毛、骨头、苔角、缚影巫偶','b36936 854122 f6f0d4 fdf2ce e7a83c ece8d9 fff8e6 dbdfef f6e5bc 8e9945 865381');
 group('plant','仙人掌、甘蔗、麦种、小麦、树苗、月光莉莉、浆果、苹果、土豆、烤苹果、烤土豆','56a73d 97bf3e bd943c f3bc47 69ad3e 8187ed a7478c dc3e30 d69749 b54a29 9b612f');
 group('fish','河鱼、鲑鱼、鳕鱼、烤河鱼、烤鲑鱼、烤鳕鱼、鱼干、烤鱼干、烤蜜汁鱼','5caaaf ec8264 849bca b37338 e6623d ba8957 a68f69 774b36 f5a12b');
 group('meal','猪肉、牛肉、羊肉、鸡肉、腐肉、蟹肉、烤猪肉、烤牛肉、烤羊肉、烤鸡肉、烤蟹肉、奶酪、烤花语餐包、烤奶酪饼、烤牛肉串、烤浆果派、面团、烤面包、烤行军饼','ed998e bf4246 d16976 f7c19f 819446 f35444 c77955 8f4132 9b5737 db883f ea6a2c ffca4c e88668 edaf39 8f4535 b44464 f1cc8c dd8936 b78d48');
 group('farm','甘蔗田、橡胶林、仙人掌园、灵花圃、麦田、浆果园、菜圃、金属作物试验田、苗圃、树场、果园、花卉苗床、红石作物田、多用途农场、杂交林场、幽影花园','88bf41 358458 57a435 d67cdf edb73e c6488a 8bbf39 a0b9c3 83ae3d 3b944a e24935 f287a7 cf303a e8a330 226e49 7245a7');
 const bees='采铁、采铜、采金、晶砂、树液、蜜露、灵光、霜原、油砂、余烬、虚空、靛蓝、月尘、硅岩、赤星、冰海、琥珀'.split('、'),beeColors='aebcc8 e37939 f2bc25 b88bee 459b53 e89c22 60e4aa bfebfb 514433 f35c23 66318a 354dc2 9494ba 825fa1 b94329 3bbce5 fe8828';
 for(const suffix of ['蜂种','蜂箱'])group(suffix==='蜂种'?'bee':'hive',bees.map(v=>v+suffix).join('、'),beeColors);
 group('hive','蜂箱、育王台、蜂种突变台','bc763c efbd32 649e7e');group('bee','蜜蜂幼体、蜂王、蜂种样本、蜂脾','efe0ac ffbd15 c98440 ed9c25');
 group('chart','火卫勘测图、冰海勘测图、向阳面勘测图、蜂种图鉴、星海罗盘、神性印记、血契印记、星海圣印','cb6841 49bfd3 f4b53f e6a03e 5468bd f8d04b c71d44 7450cd');
 group('rocket','一级火箭、二级火箭、三级火箭、四级火箭、火箭发动机、火箭发射台','ef552f eab226 3f8acb 9c68db cd633a e39d37');
 group('orbit','月球航线、火星航线、小行星航线、内行星航线','949fc0 d65036 9c8064 e8a836');
 group('planet','月球、火星、火卫一、火卫二、小行星带、谷神星、木卫二、木卫四、罗斯128b、木卫一、金星、水星','a2acc3 d6613c 9a624b 846e6d 967a67 7484a2 6af0f2 79a0cf 8950b3 f69934 e9c469 958580');
 group('place','基地、平原、森林、河流、峡谷、矿洞、海洋、沙漠、沼泽、深层矿洞、下界、末地、赤土高地、盐湖、油田、雪山、晶洞、暮色森林','ef9e3b 92bd4f 328258 50b8d9 c27945 807c76 2e87c4 e8bb60 568351 505476 e34821 9f73cd b84d33 66ddd8 534651 abcee7 936be6 514382');
 group('beast','猪、牛、羊、鸡、僵尸、骷髅、爆裂苞兽、裂隙行者、熔火灵、盐壳蟹、月壳虫、苔冠鹿、熔壳蜥、蚀星蛾、夜幕巫鸦、星砂翼龙','ef9c91 8e5e45 f5ebd2 f1e5bd 679949 d9d5c9 81bc35 584078 f57526 d4826d 7a83a7 a48952 cc4b24 985ad2 474368 498cbb');
 group('bar','星辉合金、血契合金','9076ea ba244a');group('crystal','灵视透镜、聚辉透镜','57caad ce84ff');
 group('portal','下界门框、下界传送门、末地传送门、暮色传送门、旅行锚','655179 a945ff 1cc9aa 6687ff fbd464');
 group('manual','打火石、工作台、研钵、漏斗、无限水、刷石机、铁轨、加速轨、干线铁路、拒马、鱼陷阱、晾晒架、蜂场工具架、驿站路牌、路标、标签牌、矿车、搬运车、木船、橡胶艇、提灯、弧光灯、驱兽灯、电动钻机、采矿钻头','f99224 bd783c 908c86 687e8c 39b8fa 838d96 91a1a4 f2be3c a86c34 a27147 3884ab e0ac5c be874d c27636 e6853d d49f60 647b91 d9a33c b76d33 45667c ffa834 6cdffc fc613a e3a338 78a1bf');
 group('component','电阻、真空管、二极管、贴片二极管、晶体管、锂电池、活塞、LV 电力活塞、溢流阀、分馏塔盘、陨石压印模具、催化床、散热格栅、洁净室过滤单元','dca167 73cebf 546783 e79b46 546573 8ae24b b87d46 4fb899 d64932 97afbb 917dc2 b57540 6da5b6 bad3c7');
 group('wafer','硅晶圆、掺磷晶圆、纳米CPU晶圆、量子位晶圆、硅岩晶圆','6569c5 b060c3 4598cf 54ceb7 e38265');
 group('board','覆膜电路板、基础电路板、基础电子电路、优良电子电路、高级集成电路、工作站电路、大型主机电路、先进电路板、逻辑电路印板、运算电路印板、工程电路印板、调度母板、空白样板、ME 合成卡、ME 加速卡','ab7844 668445 189964 307ccd 9148bc e78333 d9444c 268b84 d9a539 d44b4e 52aaf3 4b81ba ccdae0 9e6de0 57caca');
 group('chip','集成逻辑芯片、内存芯片、中央处理器芯片、集成处理器、处理器集群、数据存储器、纳米芯片、纳米处理器、纳米处理器集群、纳米超级计算机、纳米主机、量子位芯片、量子处理器、量子处理器集群、量子超级计算机、量子主机、片上系统、强导压总成、逻辑处理器、运算处理器、工程处理器、合成处理单元、合成存储器、合成协处理器、64 倍合成协处理器、工坊机务芯、升降压模块、星辉热芯、工坊算力芯片、调度逻辑件、路由模块、标准工件、分拣工装','5f70ab 36a969 be724b f16e4f bd5c33 8197cd b473ee 945bdf 7637c9 6744a9 5f3b9e 6cd3ed 28bbd2 149bad 3c89bc 3760b2 ec629d f6c538 fdb634 eb5054 459adb 76dfb9 5aa9df b88de3 f3b861 d77d39 c5a83d b260db 48c6b4 5e8cdb 7c7bcb 96b2bb e6ad47');
 const tiers=['LV','MV','HV','EV','IV'];
 for(const [i,t] of tiers.entries())for(const [name,mark] of Object.entries({电动马达:'motor',机器外壳:'shell',机器方块:'block',蒸汽涡轮:'fan',线材轧机:'roll',卷板机:'sheet',组装机:'arm',研磨机:'grind',电解机:'power',能源仓:'bolt',电路组装机:'chip',搅拌机:'mix',化学反应釜:'flask',蒸馏塔:'tower',切割机:'saw',激光雕刻机:'laser',混合机:'swirl',化学槽:'drop',输入总线:'in',输出总线:'out',输入仓:'fill',输出仓:'drain',消音仓:'vent'}))table.set(t+' '+name,{type:'machine',color:['27ac8e','428bdd','a05add','ed7345','ffc337'][i],mark,i});
 for(const [i,k] of [1,4,16,64,256,1024].entries())for(const mark of ['存储组件','物品存储单元','流体存储单元'])table.set(mark==='存储组件'?k+'K ME 存储组件':k+'k '+mark,{type:'disk',color:['67c46c','32bbdf','f2a535','df564f','ab65e8','e654ae'][i],mark,i});
 for(const [i,k] of meSizes.entries())table.set(k+'K 合成存储器',{type:'cpuDisk',color:['67c46c','32bbdf','f2a535','df564f','ab65e8','e654ae'][i],mark:'存储组件',i});
 const sets={
  shell:'青铜机壳、青铜砖机壳、钢制外壳、耐热机器外壳、洁净不锈钢机器外壳、坚固钢机器外壳、钢制管道外壳、钢制火箱外壳、防霜机器外壳、化学惰性机器外壳、洁净室壳体、装配线外壳、钻机框架、分子装配器外壳、星辉机壳、血契机壳',
  furnace:'熔炉、熔炉组件、高炉芯、蒸汽合金炉、砖高炉、电力高炉、固体燃料火箱、热解窑',boiler:'小型燃煤锅炉、高压蒸汽锅炉、大型钢锅炉、沼气室',
  press:'蒸汽锻造锤、压印器',drop:'蒸汽提取机、高压锅炉水箱、发酵池、液流储能柜、藻类池',arm:'航天工作台、合成橡胶产线、装配线、分子装配器、大型分子装配器、自动分拣台',snow:'真空冷冻机、洁净室',
  bolt:'蓄电柜、能量接收器、ME 充能器、温差电堆、电浆储能单元、星辉热电堆',fan:'离心机、飞轮储能厢、水车发电机',tower:'循环冷却塔、工坊分馏塔、燃油催化塔、聚光塔、星海灯塔、远征纪念碑',
  dish:'月面观测站、无线访问点、无线输电节点、请求信标、ME 等级发射器',in:'物品转运器、ME 输入总线',out:'ME 输出总线、装配线总线',fill:'流体转运器、ME 流体接口',drain:'ME 源质总线',vent:'维护仓、缓冲机架',
  rack:'ME 驱动器、工坊备料仓、溢流缓冲仓、控制机柜、工坊算力中心、工坊物流枢纽、卫星缓冲柜',
  screen:'ME 终端、ME 合成终端、ME 样板终端、ME 安全终端、无线终端、自动调度台、工坊请求终端',
  core:'ME 控制器、ME 接口、ME 合成 CPU、P2P 隧道、辉光凝华腔',flask:'大型化学反应釜、源质萃取器',drill:'矿石钻机、地热井、星辉热井',solar:'光伏矩阵、屋顶光伏板、照明工棚、营地防线',
  shrine:'星砂回收阵、星轨祭坛、神性星台、星源井、血契渗井、血契圣坛、魔力喷泉',
  control:'砖高炉控制器、电力高炉控制器、蒸馏塔控制器、大型钢锅炉控制器、真空冷冻机控制器、循环冷却塔控制器、大型化学反应釜控制器、洁净室控制器、装配线控制器、矿石钻机控制器、大型分子装配器控制器、星轨祭坛控制器、血契圣坛控制器、热解窑控制器、工坊发电控制器、储能控制器、工坊燃料控制器、星辉热井控制器、分拣台控制器、工坊仓储控制器、算力中心控制器、调度台控制器、物流枢纽控制器、卫星柜控制器'
 };
 const paints={shell:'ce943a a46332 748496 da573e c4d4e2 46627b 738c98 ae633c 81d6fa 6fa699 d4e1dd d8ae49 8595a0 8363be 8867d8 c73754',furnace:'778589 985139 eba231 d7882f b84f31 58929f f47336 a04d35',boiler:'c48837 9c703f 6c8296 73b059',press:'cd803b 8c7ce8',drop:'c09642 50abce 9bb141 437dc2 5dac7f',arm:'94b4c2 82986b f0ae3a 9a72ec 633bd1 42a978',snow:'5bc3eb d3ebe0',bolt:'83b94c 88d5f1 b76cec d78940 9d75fc d461ee',fan:'daaf5a 738eb7 a36b36',tower:'7fa9bf b5844a e86e28 f6bc35 9579fa 84929b',dish:'8eb4cb 58c2d4 e79f23 58d995 ba6ef4',in:'79c957 30c39c',out:'ec7739 f1b234',fill:'42bffc 5a7be7',drain:'ac63f2',vent:'b5924b 498691',rack:'6c87ca c99853 f1944f 5972ad 45bbdf 58bc99 cf855b',screen:'4bb0ea 66d796 b677ff e56963 65d7ec f4a925 5c89ff',core:'8753ee 76cbee 4db6cb d748a2 d48af7',flask:'49b5ac a55ae2',drill:'f2ac36 ed6a2e a06be0',solar:'345caa 6087da c18d4a 715d43',shrine:'4ed7e6 8973f9 ffcb3f 72a4ef b1263c e72450 4ac7ec',control:'c25937 e5783c 977b51 789198 6ccbdf 8aa5c2 58b39c bfeee8 f8b237 d59439 8c5acb 6e68dd c02e4b a05639 ebb53c 749ae8 ce7031 b379ee 54c18a c6914b 5585c5 37becb 668e60 c76355'};
 for(const [mark,names] of Object.entries(sets))group('machine',names,paints[mark],mark);
 group('stamp','硅压印模板、逻辑压印模板、运算压印模板、工程压印模板','c0b1e1 fbc73a 8ebfff 50ecd9');
 group('ore','钽铁矿','6d698a');group('crystal','绿宝石、红宝石、坦桑石','26cf82 e3315d 7466ee');
 group('rod','钢螺丝、黑曜石杆、钻石杆、绿宝石杆、红宝石杆、坦桑石杆','66788c 493671 42eae1 26cf82 e3315d 7466ee');
 group('plate','钽板、黑曜石板、钻石板、绿宝石板、红宝石板、坦桑石板','706785 493671 42eae1 26cf82 e3315d 7466ee');
 group('chip','抽屉升级模板、铁抽屉升级、金抽屉升级、黑曜石抽屉升级、钻石抽屉升级、绿宝石抽屉升级、红宝石抽屉升级、坦桑石抽屉升级','b88654 b9c3cf f3b827 675092 36d8fb 30d67b f03662 7366ff');
 return table;
})();
