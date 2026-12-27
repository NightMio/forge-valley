# -*- coding: utf-8 -*-
"""从 GTNH 2.9.3 原包数据生成 quest-index.js。

只做三件事：
1. 只读解压本机整合包里的 BetterQuesting 任务数据；
2. 计算每个任务的前置闭包：只要闭包碰到 LuV 及以后的主线（Tier 6 - LuV ~ Endgame Goals），
   即视为 IV 前不可达并剔除；再排除不在当前游戏范围内的天体/高等级设备/无意义占位任务；
3. 对 17-45 的支线（全部任务线按章）按主题手工分成若干中文小节，输出
   `const questIndex = {17: {name, sections: [{title, ids}]}, ...}`。

不包含任何配方、图标、任务文案，只保留 章 → 小节 → 原任务 ID。
运行：python -X utf8 -B quest_source.py [整合包路径.zip]
"""
import gzip
import json
import os
import re
import sys
import zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
DEFAULT_ZIP = os.path.join(HERE, "..", "整合包", "GT_New_Horizons_2.9.3_Java_17-26.zip")
INNER = "GT New Horizons 2.9.3/.minecraft/config/betterquesting/DefaultQuests.json.gz"
OUT_PATH = os.path.join(HERE, "quest-index.js")

# 任务线 17-45 的中文名（对应原任务线标题）。
LINE_NAMES = {
    17: "饮食与烹饪",
    18: "绿色革命（农业）",
    19: "出行与移动",
    20: "生存与防御",
    21: "基地建设",
    22: "林业与多功能农场",
    23: "多方块目标",
    24: "大规模加工",
    25: "发电",
    26: "储电与变压",
    27: "石油加工",
    28: "生物质燃料",
    29: "核物理",
    30: "太空竞赛",
    31: "基础自动化",
    32: "SFM 与计算机",
    33: "管道物流",
    34: "应用能源（AE2）",
    35: "养蜂入门",
    36: "蜜蜂育种",
    37: "末地扩展",
    38: "神秘时代入门",
    39: "高级神秘时代",
    40: "神秘护甲与灵液",
    41: "法杖核心与 EMT",
    42: "植物魔法",
    43: "巫术",
    44: "血魔法",
    45: "屠戮万物",
}

# 主线 9-16 为 Tier 6 - LuV 到 Endgame Goals；17-45 是本章要整理的支线。
LU_LINES = range(9, 17)
QUEST_LINES = range(17, 46)

# ---------------------------------------------------------------------------
# 额外排除任务（闭包未碰到 LuV 主线，但内容在游戏范围之外或只是占位）。
# 每条都按原包数据与任务内容核对：所需机器/材料/天体属于 LuV 及以后，或只是奖励占位。
# ---------------------------------------------------------------------------
EXCLUDE_IDS = set([
    # 23/24：LuV 装配线、装配线数据仓、精密装配机与中子活化器系、衰变仓库
    1412, 1787, 3090, 2672, 2765, 2936, 2937, 2938, 2939,
    -4755845325050941090,
    # 24/28：LuV 级蒸馏设备
    3137,
    # 25：UV 级涡轮题
    3165, 3187, 3192,
    # 26：LuV/ZPM/UV 电容与最终升级
    2733, 2734, 2735, 2700,
    # 27：后期隐藏挑战
    3026, 3027, 3028, 3029,
    # 29：聚变、Sparge 塔、LuV LFTR 相关
    3149, 3152, 3153, 3161, 3162, 3163, 3164, 3165, 3170, 3171, 3173, 3179,
    3186, 3187, 3188, 3189, 3190, 3191, 3192, 3193, 3194, 3195, 3197, 3203,
    3205, 3206, 3207,
    # 30：T5+ 火箭链、木卫一/土卫二地牢、气态巨行星、紫/绿火箭燃料
    1723, 1724, 1725, 1726, 1727, 1728, 1729, 1730, 1731, 2752, 3037,
    2687, 2688, 2293, 2395, 856, 857,
    # 35/36：工业蜂、IAADDS、天体与高阶资源蜂
    2089, 3284,
    # 龙血/火石/爆炸/烈焰粉/四阶合金与 D-O-B：材料来自 LuV+ 或高阶天体/材料蜂
    395, 777, 804, 3286,
    -4909528325657932365, -4791858905917533139, -4684470485692825172,
    -4648849513378665879, -2378360478715911237, -1988358203909448390,
    -1189091056614969696, -865166138059581084, -450973767125544595,
    -217637540730325474, -187206759529056870, -172016398418725073,
    -9209527348788390, -159395366665291, 350, 353, 354, 355, 358, 361, 362,
    390, 391, -2474169465381833577, -1745165561641324805,
    # 39：Osmiridium 装备
    833,
    # 45：木卫一/土卫二 BOSS 与进化怪物
    921, 922, 923, 924, 925,
    # 占位奖励页（无实物要求、仅领奖）
    1641,
])

# 按章节组织的小节规则。每条规则：(中文小节名, 正则) 或 (中文小节名, 正则, 显式ID集合)。
# 正则对 "任务名 + 所需物品短ID + 所需流体名"（小写）做 re.search；
# 规则按顺序匹配，首个命中决定小节；未命中会直接报错，提醒补规则。
# 显式 ID 集合用于名称相近但主题不同的任务（集合内 ID 优先命中）。
RULES = {
    17: [
        ("酿酒与制糖", r"wheaty juice|ger|doppelkorn|sugarcane|vodka|^rum\b|honey for sugar|wasps honey|industrial way|sugar: the gathering"),
        ("觅食与捕鱼", r"bait|fish trap|animal trap|fisherman|fresh water|hunger no more"),
        ("谷物与烘焙", r"wheat|flour|bread|toast|do'h|barley|chef training"),
        ("厨房与家常菜", r"kitchenware|blockheads|^juice\b|potato cakes|fried eggs|hearty breakfast|sandwich|no chicken escapes|just like mom|pumpkin pie"),
        ("罐头、干粮与魔法餐盒", r"tin can|food 2\.0|rotten flesh|lunchbox"),
        ("甜点与冰淇淋", r"marshmallow|op food|ice ice baby"),
    ],
    18: [
        ("入门、工具与育种", r"green revolution|a proposal|new threads|crop sticks|crop stats|faster basic crops|environmental preferences|crop nutrients|sprouts healthy|plant diseases|weeds|deterministic|controlled breeding|simple propagation|mutation titration|breeding with technology|summary of crossbreeding|pam's who|taking pools|tools of the trade|speed up your plant growth|feeling a little like|put the petal|deep blue sea|cover crops|weed-ex|universal common seed"),
        ("农业设备与自动化", r"harvesting unit|growth acceleration|environmental (enhancement|upgrades)|fertilization unit|babies first harvest|multiblock farming|crops to mobs|the ground is crying|plant growth|automat|gene extractor|enriched fertilizer|passive production|organic materials"),
        ("花卉与莉莉", r"lily|lilies|lilium|flower|florist"),
        ("树木与盆栽", r"bonsai"),
        ("魔法与特殊作物", r"thauminite|thaumium berries|primordial|magical agriculture|space flowers|enderbloom|witchery seeds|evil|not so evil|slimy seeds|not a mandrake|soul sand|blazes too hard|biome to you|farming the graveyard|positively glowing|reactoria|son of odin|star wart|wither skulls|shimmering leaves"),
        ("矿物与宝石作物", r"gem crops|metallic crops|getting dusty|ore berries|berries|rubyne|platina|plumbilia|coppon|tine|auronia|micadia|stargatium|osmianth|steelyamom|argentia|scheelinium|pyrolusium|bauxia|nickelback|thiosulfine|iridine|galvania|ferrofern|cindering|seed generator|growing spiders|lucky|free torches|more copper|more tin|silver and|cobalt|golden|iron|copper|aluminium|ardite|uu |stone from the soil|not the pipes"),
        ("食用与原料作物", r"vanilla agriculture|sweet tooth|more red|warts|hops|caffeine|salty|knightly snack|fish oil|plant based|vegan leather|hemp|nightshade|red touch yellow|creeping climbers|sticky canes|oh-oh-oh|leafy|paper|don't forget your veggies|potato stock|carrot stock|other fruits|harvest|rubber suit|cacti|explosive growth|jack, is that you|queen of crops|who the heck is bob|bawk like a chicken|renewable oil"),
    ],
    19: [
        ("传送与跨维度", r"enderman|endermen|teleport|gateway|waystone|planar"),
        ("飞行装备与发射控制", r"jetpack|glider|flight|angel wings|copterpack|maglev|flying|fly|secret-angel|works like in anime|launch controller"),
        ("船只与水上移动", r"boat|flipper|swim|travelocity|indestructible vessel|spare battery|inflatable boot"),
        ("铁轨与矿车", r"rail|minecart|locomotive|train|cart|chunkloader|transcontinental|feeder|wooden rail|switch lever|crowbar|fluid loader"),
        ("移速与骑乘辅助", r"boots|sash|speed|step assistant|shoes|striders|potion|working while flying|quick way|quicker way|long distance power|nicer than ladders|ladder"),
    ],
    20: [
        ("基地防御与炮塔", r"protect your base|turret|fence|passive defense|railgun|pewpew|grenade|fire in the hole|burn them|bullet|tier \d base|base tier|upgrading intensifies|relatively useful|make love, not war|harder, stronger|almost like steel|almost unbreakable|who needs that dirt"),
        ("武器、盾牌与工具强化", r"sword|spear|bow|arrow|quiver|crossbow|javelin|knife|rapier|bolt|brittle but|first flint|dark steel|monster hunter|etheric|shields up|shield update|iron shields|diamond shield"),
        ("护甲与飞行护具", r"armor|chestplate|goggles|leggings|boots|vest|wings|gloves|helmet|cowl|robe|striders|compressed steel|compressed desh|compressed titanium|armor molds|augmentation|mechanical armor|modular meddling|heat exchanger"),
        ("生存辅助与饰品", r"backpack|bat|squid|fire|repellent|repellator|milk|dragon|oink|chests|seeing|sensor|magic|meddling|goggles >|electrogoggles"),
    ],
    21: [
        ("存储容器与抽屉", r"barrel|shulker|chest|filing cabinet|drawer|compact storage|storage for days|better storage|different storage|place for all those ores|base too big|storage|chest monster"),
        ("建筑与挖掘工具", r"builder's wand|wand|chisel|3d copying|copying|matter manipulator|backfiller|excavation|mallet|building made easy|building with style|texturing|marking your base|future is here|a modern technology|ouch-i-tect|build it bigger|faster, better|handy uses|right tool|ancient enemy|gotta go fast|high-tier wand|let's get building|county extension|maglev|manipulator upgrades|shulker upgrades|barrel upgrades"),
        ("装饰方块与照明", r"glow|light|lamp|lantern|torch|illumination|door|catwalk|carpenter|ceramic|tile|glass|colors|powder|botany|flowers|weeds|panel|wood|blocks|concrete|stones|saw|hammers|spaghetti|key to your heart|party|findings"),
    ],
    22: [
        ("林业基础与机器", r"forestry core|welcome to forestry|carpenter|thermionic|centrifuge|working table|finding apatite|rainmaker"),
        ("管路与引擎", r"engine|tubes|kinesis"),
        ("多功能农场与逻辑", r"multifarm|farm logic|circuit configuration|heating coils|enhanced farm logic|refined farm logic|intricate farm logic"),
        ("乙醇与发酵", r"ethanol|fermenter|human consumption|u-238"),
        ("树苗培育与嫁接", r"better trees|leaves|hybrids|fruits of your labor|orchard apple|grafter|speak for the trees|keeping track of all those trees"),
        ("树木品种", r"lime|teak|balsa|beech|cherry|larch|pine|lemon|plum|acacia|cocobolo|mahoe|brazil nut|coconut|papaya|sequoia|wenge|baobab|alder|aspen|elderberry|raspberry|pomelo|manderine|orange"),
    ],
    23: [
        ("冶炼、线圈与煤化工", r"steel|ebf|coil|charcoal|coke oven|unexpected bonus|heat|hot hot hot|coal|tnt|dynamite|powderbarrel|smelt|still not enough|compress all|glyceryl|helium|hss-s|hss-g|kanthal|nichrome|tpv"),
        ("蒸汽动力与储罐", r"boiler|steam|firebox|pressure|railcraft|tanks|water dilemma|water problems|water|digging deep|low-pressure|high-pressure|liquid-fuelled|end of"),
        ("多方块采集与加工", r"drill|miner|multiblock miner|industrial mobfarm|scanner|useful scanner|automation|duct tape|power loss|grinding with wind|producing solar panels|drones"),
        ("藻类与流体处理", r"algae|alga|distill the atmosphere|one fluid tank|fluid tank|playing with colors|colors|air-filter|absorption|cleanroom|explosion|toolbox"),
        ("化工、生物与核前工艺", r"bacterial vat|vat|sievert|chemical|playing with the big boys|ender pearls|monazite|dissolution|muddy|advanced mb|expert mb|not prepared|safety|socket|get crackin"),
        ("施工与提示", r"dont lose|don't lose|prepared|faster basic crops|you are now|powerfail"),
    ],
    24: [
        ("蒸汽多方块", r"steam|pressure|whirl|stomping|brewhouse|brewery|blender|fusing|washer|sledgehammer|can it|steamy|under pressure"),
        ("电压多方块升级", r"voltage multiblocks|multiblock revolution|insane voltage|extreme voltage|high voltage"),
        ("矿石处理与金属成型", r"maceration|hammer|sledgehammer|bender|mold|form of the former|engraving|spools|lathe|cutting|extrud|smelt|coke oven|paper|hephaestus"),
        ("化工、发酵与流体", r"brew|vat|polyethylene|latex|lather|distill|chemical|separator|separated|sick|currents|chocolate|play-doh|bread|frozen|zzz|thermic|see you lather|extraction|molecular|assembler|copying|deforest|explosion|quarry|ocean|rocks|hulk|booty|circles|solids|liquids|this kinda burns"),
        ("其他大型机器", r"lathe|take things apart|l.a.t.e.x|fits the mold|insane|multiblock|precise|industrial 3d|volcano|distillery|vacuum|squish|squeeze|compress|bezos|mallard", {2039, 1416, -5818810302980455408, 2036}),
    ],
    25: [
        ("蒸汽轮机与大锅炉", r"steam|xl turbo|boiler|super heated|heat exchanger|heat infrastructure|heavy steam|rotor|big toys"),
        ("内燃机、燃气轮机与火箭发动机", r"combustion|engine|diesel|benzene|gas turbine|rocketdyne|semi|pollution|acid trip|hallucinogenic|holy altar|forests did you cut|natural gas|hydrogen, methane|not how you get into space|separate fluids yet"),
        ("太阳能", r"sun|solar|infused|praise the sun"),
        ("风能、水能与地热能", r"kinetic|wind|water power|rotor|wind meter|geothermal|deep earth|sending the power|power back|mercury"),
        ("核能与放射性同位素", r"nuclear|uranium|mox|thorium|reactor|capacity|venting|portable clean energy|double the fun|no boom|depleted|more advanced reactors|radioisotope|rtg|appropriate power"),
        ("魔法与特种发电", r"essentia generator|magic junk|absorbing magic|solid-oxide|sofc|exploding fluids|too much mercury"),
    ],
    26: [
        ("电池与电池缓冲", r"battery|batteries|hull|buffer|crystal|sunnarium|energy orb|billion|lapotron crystal|quantum crystal"),
        ("变压器、仓室与安全用电", r"transformer|hatch|amp|diode|packets|safety|turbo charger|power goggles|who cares|another|socket"),
        ("无线输电与电网", r"wireless|tesla|power goggles|and it will never break"),
        ("LSC 与大型储能", r"lsc|lapotronic capacitor|take charge|infinite energy|pump it up|let it flow"),
    ],
    27: [
        ("石油开采与蒸馏", r"black gold|simple distillation|here's some oil|drilling rig|distillation tower|era of multis|generator power|oil reservoirs|more oil options|largest oil drain|oil drilling"),
        ("炼油与裂化", r"desulfur|light fuel|heavy fuel|diesel|using all the fractions|oil cracker|cracking|distilled heavy|boiler and super fuel|improved oil cracker|super distillation|super fuel at the top|superpowered fuel|special rubber|early ethylene|more hydrogen"),
        ("柴油、汽油与高辛烷燃料", r"boosting|tetranitromethane|cetane|gasoline|nitrous|octane|anti-knock|higher capacity|extreme combustion|magic super|superpowered|super fuel"),
        ("化工副产品与添加剂", r"acetone|ethenone|ammonia|sulfuric acid|ammonia source"),
    ],
    28: [
        ("生物质燃料总览与木炭热解", r"renewable energy|carbon|charcoal|creosote|sourcing your wood|trees growing|sapling|coke oven|pyrolyse|large steel boiler|wood tar|coal or charcoal|normal or magic|two big ovens|industrial coke oven|mass distilled water"),
        ("生物柴油与乙醇", r"biodiesel|alcohol|extracting the oil|biological diesel|fermented biomass|biomass|fertilizer|methane|sodium hydroxide|cbd into steam"),
        ("苯系芳烃与化工原料", r"benzene|phenol|toluene|acetone|ethenone|ethylene|nitric|titanium chemical|nitrobenzene|vinegar|fractioned|upgrading|green |sulfuric|ammonia"),
        ("大型锅炉与蒸汽", r"boiler|steam|large steel boiler|loose mode|huge turbines|super fuel and boiling|more steam"),
    ],
    29: [
        ("LFTR 钍燃料堆", r"lftr|liquid fluorine thorium"),
        ("流体核反应堆", r"ic2 nuke variations|fluid nuke|vacuum nuke|fuel input automation|max danger"),
        ("散热与发电", r"heat infrastructure|power generation"),
        ("反应堆入门与核燃料", r"basis|breeding|fission|thorium|uranium|plutonium|mox|nuclear fuel|reprocessing|summarized|ev vs"),
    ],
    30: [
        ("火箭部件与发射", r"rocket|tier \d control|heavy duty plates|nose cone|fins|engine|launch pad|lander|launch controller|nasa workbench|space station|load and unload|a reward|recycle|booster|launch|dire crafting|schematic|tier \d|canister"),
        ("天体探索与地牢", r"moon dungeon|mars dungeon|arrival|visit|astro miner|cargo rocket|patrol|buggy|helium 3|salt water|planetary tears|journey to the bottom|are you prepared|oxygen bubble"),
        ("太空生存与装备", r"oxygen|parachute|wafer|space torch|thermal cloth|sleeping in space|arc lamp|airlock|temperature|sealer|cavernous|slimeling|grapple|comfortable|eva|gravity boot|how do i charge|large oxygen|bigger oxygen|\blox\b"),
        ("火箭燃料与氧化剂", r"rocket fuel|cetane|better rocket fuel|hydrazine|hydrogen peroxide|rp-1|coal tar|naphthalene|phthalic|anthraquinone|anthrahydroquinone|formaldehyde|oxygen collector|oxygen compressor|oxygen gear|oxygen tank|oxygen mask"),
        ("航天辅助与其他", r"gas 'er up|fueling your buggy|space torch|better way to generate oxygen|moon day and night|are you prepared|find some meteoric iron|advanced wafers|wafers|frequency module|dire crafting|bacterial sludge"),
    ],
    31: [
        ("矿车与自动化入门", "", {106, 107, 108, 109, 110, 111, 112, 1208, 1209, 1210, 1211, 1551, 1552, 1553}),
        ("脱硫与流体自动化", "", {1636, 1637, 1638, 1639, 1640, 1642}),
        ("物流管与交互", r"pipes|junctions|interacting"),
        ("物流芯片与存储", r"chips|chip|responder|extractor|broadcaster|stock keeper|request pipe|simple storage"),
    ],
    32: [
        ("SFM 基础与扩展", r"sfm|machine inventory manager|moving the manager|naming names|basics of sfm|rf node|satellites"),
        ("SFM 线缆与组件", r"redstone emitter|camouflage|inventory relay|sign updater|item valve|cable cluster|redstone receiver|block gate|block detector"),
        ("OpenComputers 编程与控制", r"hello world|control units"),
        ("OpenComputers 硬件", r"opencomputers|microchip|computer|logic|card|memory|graphics|cpu|case|scrench|hdd|platter|bios|tier 1|adapt to change|pressing the f5|mounting|power display|shopping|transistor|arithmetic|rad graphics|data say|f5"),
    ],
    33: [
        ("管道与流体基础", r"basic pipe|backbone|powering logistics|fluid storage|inserting fluids|satellites"),
        ("底盘与升级", r"upgrades|chassis|extra stuff|modular upgrades"),
        ("请求器与过滤", r"remote request|filtering by type|pls provide|polymorphic|da best|preparin|time to request|requestin"),
        ("合成与自动化", r"crafting on demand|automating crafting|sorting incoming|time to see the process|get those machines"),
        ("排查与其他", r"i need that|more itemsinks|let this sink|troubleshooting"),
    ],
    34: [
        ("起步、终端与网络基础", "", {-2449967293116140994, 2548, 2753, 2754, 181, 183, 178, 184, 185, 203, 2119, 2120, 2136, 2137, 1291, 1292, 1298, -4611879947278374740, 179, 2532}),
        ("物品存储与元件", "", {1313, 1316, 180, 1255, 2468, 2469, 1314, 1317, 1253, 1256, 2464, 2465, 2487, -7232781005517443661, 374, 1311, 1319, 2463}),
        ("流体存储与元件", "", {2482, 2483, 2484, 2485, 2492, 2493, 2494, 2478, 2479, 2480, 2481, 2489, 2490, 2491, -2459422798485524111, 2477, -4648137168238358260, -8359561087532484172}),
        ("源质存储与传输", "", {365, 2497, 2498, 2499, 2500, 2501, 2502, 2503, 2504, -45036968933287641, -4629981901722243638, -271347455644175509, -4652381800427730995, -4900114876156600981, -163715429904752656, 2495, 2496, 2512, 2513, 2514, 2515, 2516, 2517, 2547, 2546, 2545, 2544, 2549}),
        ("自动合成与样板", "", {1315, 1318, 1254, 1257, 2472, 2473, 1327, 1328, 2534, 1326, 392, 393, -2594249308495303994, 1260, 1312, 182, 2755, 2877, 1330, -2309646216796736, -10417129166112641, -2707086159685536699, -293914927287992319}),
        ("网络接口与自动化", "", {2522, 1302, 1303, 1304, 1305, 1306, 1308, 1309, 1259, 2520, 2523, -5944892549004407994, -5287405324148095434, -324963726155582894, 1301, 1331, -4612711631985074904}),
        ("无线、卡片与工具", "", {1300, 2542, -1170977684975962080, 1329, 2537, 2538, 2539, -1454409285996829778, -5260664197572201832, -6918848755061421867, -4692751999437779920, 2540, 2519}),
        ("空间存储与量子网络", "", {2505, 2506, 2507, 2508, 2509, 2510, 2511, 2529, 2536, -2639261117157278581, 2535, -7566104661187782818}),
        ("材料、晶体与杂项", "", {1299, 1310, 1290, 1294, 1295, 1296, 2530}),
    ],
    35: [
        ("蜂产品与副产物", r"silky combs|woven silk|apiarist's cloth|master registry"),
        ("蜜蜂分析与遗传设备", r"analyze them all|to scan or not to scan|top-tier analyzer|genetic sampler|genetic imprinter|genetic transposer|genetic template|blank gene samples|diamondware|welcome to biology|incubator|genepool|isolator|sequencer|polymeriser|gene database|lab stand|registry|droning on|figuring out butterflies|bee more knowledgeable|fluttering facts|to play god|put the drones in a jar|enzyme on the mind|fluorescent dye|growth medium|truth about serum|a rather cruel disposal|arnie's blender|pollen collection kit"),
        ("性状优化与蜂箱环境", r"only the best|only the worst|highend species|humid and warm|making bees more comfortable|bringing the biome|ghetto biome|and there shall be light|fastest way to get there|upgrading the alveary|busy bees buzzing boldly|a stim a day|x-men|living it larvae"),
        ("养蜂起步与蜂箱工具", r"."),
    ],
    36: [
        ("育种入门与基础蜂种", "", {1116, 1117, 1118, 1120, 1121, 2209, 2211, 2153, 2154, 2155, 2156, 2157, 2158, 2164, 2185, 2287, 2288, 2170, 2179, 2171, 2175, 2180, 2181}),
        ("金属与矿物蜂", "", {2162, 2163, 2165, 2166, 2168, 2169, 2172, 2173, 2174, 2182, 2183, 2184, 2186, 2187, 2190, 2191, 2192, 2193, 2194, 2195, 2196, 2197, 2198, 2199, 2200, 2201, 2202, 2203, 2204, 2205, 2254, 351, 352, 357, 370, 371, -813490207555109442, -4699507340370673445, -7007777098260786688, -6489836642612214020, -5512551668162050047, -5908758045242214330}),
        ("魔法与神秘蜂", "", {2176, 2177, 2178, 2188, 2189, 2212, 2213, 2214, 2215, 2216, 2217, 2218, 2219, 2220, 2221, 2222, 2223, 2224, 2225, 2226, 2227, 2228, 2229, 2230, 2231, 2232, 2233, 2234, 2235, 2236, 2237, 2238, 2241, 2242, -6107491427646550630, -4938674251267149641, -7613801379503805358, -159677334820211, -5188851237571542891, -661101227281464410}),
        ("环境与气候蜂", "", {308, 356, 359, 360, 363, 2282, 2283, 2284, 2285}),
        ("石油与炼化蜂", "", {2167, 2277, 2278, 2279, 2280, 2281}),
        ("下界、战斗与凋灵蜂", "", {2206, 2207, 2208, 2247, 2248, 2249, 2250, 2251, 2252, 2274, 2275, 2276}),
        ("末地、首领与怪物蜂", "", {364, 366, 367, 368, 369, 372, 3297, 3298, 2239, 2240, 2243, 2244, 2245, 2246}),
        ("染料蜂", "", {2269, 2270, 2271, 2272, 2273}),
        ("太空与天体蜂", "", {3238, -1729966935666873042, -1181249744352261932}),
        ("蜂产品与副产物", "", {1119, 1122, 2258, 2289, 2290, 2291, 2292}),
    ],
    37: [
        ("末地探索与岛屿", r"spatial distortion|dimensional chest|is this the end|ender towers|welcome to the end|dragon essence altar|essence altar|find all the ores|biome compass|visit the|hot puzzle|death flowers|living matter|silverfish blood|scorching pickaxe"),
        ("宝珠与魔法饰品", r"energy cluster|ghost amulet|blank gem|spatial dash|transference gem|gem enchantment|advanced gem|runes|charms|curse amulet|charm master|master grinder"),
        ("炼药与诅咒", r"brewing stand|infestation remedy|potion of|curse|infused altar|enchantments|curse master"),
        ("装备与工具", r"scorching pickaxe|potion of instability|curse|charm|grinder"),
    ],
    38: [
        ("神秘时代入门与扫描", r"what's that|witchy|searching for answers|see the unseen|a table to work on|infused stones|your first wand|tome of knowledge|improving your wand|getting shards|greater wand|better screws|stores 50 vis|fuuuuu|brick in the wall|not for soup|balanced shards|crystal clusters|the choice|not just for decoration|this is the end|turning liquids|essentia filtering|alternative to torches|not coal|save the squids|infinite.*lava|infinite water|scanning made easy|just tell me what to scan|growing your own knowledge|what are you, a seamstress|k-mart special|boots are made|i can see everything|so thirsty|greedy chest|clothes make the magical|everything fuzzy|brrrr|gimme gimme|infinite bats|warp warnings|alleviating warp|taint warnings"),
        ("法杖、魔导与注魔", r"wand|scepter|primal charm|enchanted earth|magic feather|magic map|scribing|enchanting table|division sigil|cursed earth|silky jewel|blub blub|ironwood|steeleaf|thaumium cooking|essentia cooking|primal shrooms|shadow metal|thauminite helmet|magical plants|growing glowstone|timewood|pechuliar|need more sugar|thaumic dendrology|burden of knowledge|essentia storage|tube madness|growing auram|pushing back the taint|pushing back|taint|keeping out the riff|comparing at a distance|more health|counting items|adding more functions|solid, directional|understanding wand progression|a portable barrel|infinite durability|source of nickel|low on sticks|3 plus 4|diviner|goggles|lenses|more powerful"),
        ("暮色森林与魔法作物", r"twilight|amber|ardite|cobalt|knightmetal|it's called the thaumatorium|thaumatorium|galena|cryolite|a new way|redlonseeds|metalleatseeds|lucriteseeds|lazulliaseeds"),
        ("装备与实用魔导", r"samurai|night's not dark", {290, 1565, 1370}),
    ],
    39: [
        ("法杖与注魔进阶", r"wand|staff|staffter|focus|core|caps|best wand|infuse|foci|scepter|magic staff|a wizard's staff|more energetic|best wand caps|orient|recharge|a magical box|a magical tank|chest is too big|travel companion|who needs friends|fool's gold|gen x|purge.*some|so many options|ignore the glint|research completer|infused seeds|check your warp|dynamism|the best soap|primordial armor|a magical|adept thaumaturgy|oriharukon screws|are they\?"),
        ("源质自动化与运输", r"essentia|centi-vis|automated|monitoring|essentia item storage|basic elements|magical item teleportation|cleaning the goo|one does not|bathing|maintenance hatch|smoke your normal warp|smoke|warp|who came up with this name"),
        ("节点、灵气与自然", r"node|stabilizer|vis|aura|magic mirror|can you really see|so many options|growing|glowstone|taint|tainted|bring it home"),
        ("邪术与暗影", r"she let go|reactor material|dark realm|they see me|dark magic|find the key|power of creation|concentrated darkness|crying obsidian"),
        ("装备与杂项", r"armor|robe|leggings|boots|helmet|cowl|beacon|enchanting|pushing the limits|one does not simply|let's try this|little helpers|slightly better|sticks and stones|the best of all|awesome magic conductor|a silverwood wand|disenchanted"),
    ],
    40: [
        ("戒指与传送", r"ring|waystone|gateway"),
        ("灵液与觉醒装备", r"ichor|unbreakable|unleashed|robe|leggings|boots|cowl|sword|pickaxe|shovel|axe|foci|core|caps|best wand|crunchy|not 'be back'|power of gods|shards of opposite|where do the items go|purge all your warp|journey to the center|infused cloth"),
        ("大源质熔炉", r"large essentia smeltery"),
    ],
    41: [
        ("雷神装备与战锤", r"appropriate weapon|mjolnir|asgard|repaired it|dropped in"),
        ("EMT 工具与充能", r"scribing|hoe|eu->vis|shield|what the heck|duct tape|scrub|magical waystones|but duct tape"),
        ("攻击型法杖核心", r"set the world on fire|bzzap|snowball|shadow beam|weaponized blight|tainted nuclear|heat-seeking|taste of their own|battlemage|walking is too hard|diggy diggy hole|trade offer|plague inc|projectile protection|it can't bend spoons|sparking nitor"),
        ("功能型法杖核心", r"pocket furnace|pocket dolly|medic|fly high|ender backpack|knowledge is power|magical base defense|keep it away|mesmerizing|time|sunshine|focus|pimp"),
    ],
    42: [
        ("植物魔法入门", r"roots of magic|flower grafting|pure daisy|mana pool|mana diamonds|botanic infusion|terrasteel|alfheim|round one|alfar|round two|runes|what are all these flowers|moron's manual|pollination buddies"),
        ("魔力花与产能", r"mana|solar|hydrobotanic|dark energy|combustion generator|generating flowers|obligatory lava|chickenization|known laws|loonium"),
        ("功能花与工具", r"botanist|anti-magnetism|violence is blue|roses are blood-red|magic blue dust|shut down|experienced|slimy|unlimited flower"),
        ("喷泉与特殊装置", r"fountain|magical techno-glass|laputa|loonium"),
    ],
    43: [
        ("基础坩埚与魔药", r"fire burn|offerings|cauldron|needle|soup|shake it|spirit coin|circle magic|portable power|oinkment|nimbus|brewing|potion|distillery|kettle|oil of vitriol|diamond vapor|foul fume|odor|odour|mouthwash|mutandis|spinning|brew|exhale|whiff|purified milk|brew of|tormented twine|nightmare protection|nightmares|graveyard|barrow|attuned stone|sleep well|rumplestiltskin"),
        ("梦境与精神世界", r"dream|spirit world|nightmare|wake me|wake up|nightmare|fanciful|dreaming|offerings in|kettle|spinning|wispy|mellifluous|flowing spirit|moon|dreams of gold|early bird|more power now"),
        ("生物、契约与诅咒", r"bloodlust|poppet|vampire|cain|ghast tear|witches hand|bat|mutating|mutation|mandrake|ent twig|redstone soup|chalice|arthana|happenstance|quartz sphere|seer stone|flame imp|lord of torment|demonic|taglock|mutandis extremis|contract|familiar|changing biomes|biome|hearts|grassping|peta|mad science|greenhouse|witch|now i feel bad|mutate your saplings|sapling"),
        ("装备与女巫用品", r"big hat|robe-us|seeping shoes"),
    ],
    44: [
        ("血祭坛、宝珠与祭品", "", {177, 164, 161, 408, 2460, 926, 927, 928, 929, 423, 424, 700, 701, 707, 708, 1325, 2452, 2451, -109097943853426696, -8687496461851470329, -5476977483300950860}),
        ("法术与药剂", r"spell foci|simple,? but powerful spells|complex spell system|imbued spell upgrades|some examples|paradigm|potion|alchemy with blood|simple alchemical"),
        ("仪式法阵", r"ritual|starter key|summon the meteor|well of suffering|demon blood shards|convocation|gaia"),
        ("祭坛符文、石板与印记", r"slates|slate|rune|sigil|chalk"),
        ("装备与工具", r"bound|powerful armor|powerful shards|bloodmage|soul shards|a true blood-mage"),
    ],
    45: [
        ("暮色森林怪物与首领", "", {2832, 2843, 2835, 2841, 2837, 2846, 2836, 2842, 2840, 2844, 2838, 2845, 2839, 2834, 2833, 2847, 902, 903, 901, 900, 904, 905, 906, 907, 2551, 2552, 2553, 2554}),
        ("自然与被动动物", "", {2443, 2441, 2442, 2440, 2445, 2073, -643078272617005058, -1297337418738522841}),
        ("主世界与下界怪物", "", {2111, 2851, 909, 2074, 915, -2351034134683503951, 2078, 912, 2077, 911, -72359560166741990, 2852, 537, 914, 282, 2079, 913, 985, 2075, 2854, 2076, 2853, 910, 563, 916}),
        ("末地与进化怪物", "", {-509082754445752037, 606, 400, 607, 605, 918, 919, 920}),
        ("巫术 BOSS 与秘密", "", {398, 399, 404, 403, 402, 401, 405, 908, 917}),
    ],
}


def qid_of(obj):
    return (int(obj.get('questIDHigh:4', 0)) << 32) | int(obj.get('questIDLow:4', 0))


def clean_fmt(s):
    return re.sub(r'§[0-9a-fk-or]', '', s or '', flags=re.I)


def load_data():
    with zipfile.ZipFile(sys.argv[1] if len(sys.argv) > 1 else DEFAULT_ZIP) as archive:
        raw = gzip.decompress(archive.read(INNER))
    d = json.loads(raw)
    qdb = d["questDatabase:9"]
    ql = d["questLines:9"]

    quests = {}
    for key, q in qdb.items():
        props = q.get("properties:10", {}).get("betterquesting:10", {})
        qid = qid_of(q)
        pre = [qid_of(p) for p in (q.get("preRequisites:9") or {}).values()
               if isinstance(p, dict)]
        items = []
        for tk in (q.get("tasks:9") or {}).values():
            if not isinstance(tk, dict):
                continue
            for r in (tk.get("requiredItems:9") or {}).values():
                if isinstance(r, dict):
                    items.append(str(r.get("id:8", "")).split(":")[-1].lower())
            for r in (tk.get("requiredFluids:9") or {}).values():
                if isinstance(r, dict):
                    items.append("f:" + str(r.get("FluidName:8", "")).split(":")[-1].lower())
        quests[qid] = {
            "id": qid,
            "key": key,
            "name": clean_fmt(props.get("name:8", "?")),
            "desc": clean_fmt((props.get("desc:8") or "").strip()),
            "pre": pre,
            "items": items,
            "line": None,
        }

    lines = {}
    for lid, line in ql.items():
        ln = int(lid.split(":")[0])
        mem = []
        for ent in (line.get("quests:9") or {}).values():
            if isinstance(ent, dict):
                mem.append(qid_of(ent))
        lines[ln] = mem
        for qid in mem:
            if qid in quests:
                quests[qid]["line"] = ln
    return quests, lines


def compute_closure(quests, lu_set):
    """返回 {id: 闭包是否可达}。闭包 = 全部前置祖先任务（含任务本身）。"""
    memo = {}

    def reaches_lu(start):
        if start in memo:
            return memo[start]
        stack = [start]
        seen = {start}
        hit = False
        while stack:
            x = stack.pop()
            if x in lu_set:
                hit = True
                break
            for p in quests.get(x, {}).get("pre", []):
                if p in quests and p not in seen:
                    seen.add(p)
                    stack.append(p)
        memo[start] = hit
        return hit

    return {qid: not reaches_lu(qid) for qid in quests}


def build_kept(quests, lines, reachable):
    """返回 {章号: [按原数据顺序的保留任务]}。"""
    kept = {}
    for ln in QUEST_LINES:
        ids = []
        for qid in lines.get(ln, []):
            if qid not in quests:
                continue
            if not reachable.get(qid, False):
                continue
            if qid in EXCLUDE_IDS:
                continue
            ids.append(qid)
        kept[ln] = ids
    return kept


def quest_text(q):
    return (q["name"] + " || " + " ".join(q["items"])).lower()


def assign_sections(ln, ids, quests):
    rules = RULES.get(ln)
    if not rules:
        raise SystemExit("章节 %s 还没有分节规则" % ln)
    norm = []
    for rule in rules:
        if len(rule) == 2:
            norm.append((rule[0], rule[1], set()))
        else:
            norm.append((rule[0], rule[1], set(rule[2])))
    buckets = [(title, []) for title, _re, _ids in norm]
    unmatched = []
    for qid in ids:
        q = quests[qid]
        text = quest_text(q)
        placed = False
        for i, (title, pat, extra) in enumerate(norm):
            if extra and qid in extra:
                buckets[i][1].append(qid)
                placed = True
                break
            if pat and re.search(pat, text):
                buckets[i][1].append(qid)
                placed = True
                break
        if not placed:
            unmatched.append(q)
    return buckets, unmatched


def main():
    quests, lines = load_data()
    lu_set = set()
    for ln in LU_LINES:
        lu_set.update(lines.get(ln, []))
    reachable = compute_closure(quests, lu_set)
    kept = build_kept(quests, lines, reachable)

    total = sum(len(v) for v in kept.values())
    print("原任务总数:", len(quests))
    print("主线 LuV+ 任务数:", len(lu_set))
    print("支线 17-45 保留任务总数:", total)

    out = {}
    bad = 0
    for ln in QUEST_LINES:
        if ln not in RULES:
            bad += 1
            print("\n[缺分节规则] 第 %d 章 保留 %d 个" % (ln, len(kept[ln])))
            continue
        buckets, unmatched = assign_sections(ln, kept[ln], quests)
        if unmatched:
            bad += len(unmatched)
            print("\n[未分节] 第 %d 章 %d 个:" % (ln, len(unmatched)))
            for q in unmatched:
                print("  %s | %s | %s" % (q["id"], q["name"], ",".join(q["items"][:4])))
        sections = []
        for title, ids in buckets:
            if ids:
                sections.append({"title": title, "ids": [str(i) for i in ids]})
        out[str(ln)] = {"name": LINE_NAMES[ln], "sections": sections}
        print("  %2d %-8s 保留 %3d -> %d 节: %s" % (
            ln, LINE_NAMES[ln], len(kept[ln]), len(sections),
            " / ".join("%s(%d)" % (s["title"], len(s["ids"])) for s in sections)))

    if bad:
        print("\n共 %d 个任务未分节。先补齐 RULES。" % bad)
        return 1

    # 校验：ID 均为字符串、每章内无重复、无空小节、任务数一致
    for ln in QUEST_LINES:
        ids = []
        for s in out[str(ln)]["sections"]:
            assert s["title"] and s["ids"], (ln, s["title"])
            ids.extend(s["ids"])
        assert len(ids) == len(set(ids)) == len(kept[ln]), (ln, len(ids), len(kept[ln]))
        assert all(isinstance(x, str) for x in ids)
        assert 3 <= len(out[str(ln)]["sections"]) <= 10, (ln, len(out[str(ln)]["sections"]))

    js = "const questIndex = " + json.dumps(out, ensure_ascii=False, indent=2) + ";\n"
    with open(OUT_PATH, "w", encoding="utf-8", newline="\n") as f:
        f.write(js)
    print("\n已写出:", OUT_PATH, len(js), "字符")
    return 0


if __name__ == "__main__":
    sys.exit(main())
