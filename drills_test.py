from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True)
 page.set_default_timeout(3500)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((p/'trial.html').as_uri());ev=page.evaluate
 print('矿场结算验证',ev((p/'drills.test.js').read_text('utf8')),flush=True)
 def tap(a,v=None):
  page.locator('[data-a='+a+']'+('' if v is None else '[data-v="'+v+'"]')).first.tap()
 def fits():
  assert ev("$('modal').scrollWidth<=$('modal').clientWidth&&document.body.scrollWidth<=390"),errors
 ev('''()=>{S=empty();Object.assign(S.inv,{矿石钻机:4,储物抽屉:2,金抽屉升级:1});Object.assign(S.made,{煤炭:1,铁矿:1,熔炉:1,燧石镐:1});resetView()}''')
 tap('tab','3');tap('mines');fits();page.select_option('#mineOre','煤炭');page.select_option('#mineSpot',label='矿洞 · 挖煤层');page.fill('#mineAmount','2');tap('mineAdd','');fits()
 tap('rack','矿仓·煤炭');tap('attach','矿仓·煤炭@储物抽屉');fits();tap('drawer','矿仓·煤炭@0');tap('drawerIn','矿仓·煤炭@0@金抽屉升级');fits();tap('rack','矿仓·煤炭');tap('mines','煤炭');page.select_option('#mineOre','铁矿');page.select_option('#mineSpot',label='峡谷 · 采露天矿');tap('mineAdd','all');tap('rack','矿仓·铁矿');tap('attach','矿仓·铁矿@储物抽屉');fits()
 assert ev("mineCap('煤炭')===16384&&mineCap('铁矿')===4096&&idleDrills()===0"),errors
 ev('S.eu=32768;advance(1);persist()');page.wait_for_function("$('modal').innerText.includes('8 / 4,096')");tap('mineTake');page.reload();assert ev("have('铁矿')===8&&mineQty('煤炭')===8&&mineCap('煤炭')===16384&&drillCount('铁矿')===2"),errors
 tap('tab','3');tap('mines');tap('mineAdjust','煤炭@矿洞 · 挖煤层@-1');fits();assert ev("idleDrills()===1&&drillCount('煤炭')===1"),errors
 assert not errors,errors
 print('触屏派驻、跨矿调配、升级、取矿与重载通过')
 b.close()
