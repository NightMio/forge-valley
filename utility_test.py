from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
p=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 page=b.new_page(viewport={'width':390,'height':844});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((p/('trial.html' if '--test' in sys.argv else 'index.html')).as_uri());assert not errors,errors
 page.set_default_timeout(3000)
 ev=page.evaluate
 print(ev((p/'utility.test.js').read_text('utf8')))
 def click(q):page.locator(q).first.click()
 def width():assert ev('document.body.scrollWidth<=document.documentElement.clientWidth'),ev('document.body.scrollWidth')
 ev('S=empty();Object.assign(S.inv,{刷石机:300,储物抽屉:1,坦桑石抽屉升级:5});resetView()')
 click('[data-a=tab][data-v="3"]');click('[data-a=rack][data-v="刷石机"]');click('[data-a=attach][data-v="刷石机@储物抽屉"]');click('[data-a=drawer]')
 for i in range(5):click('[data-a=drawerIn][data-v$="坦桑石抽屉升级"]')
 assert ev('genCap("刷石机")===300*1728+2621440&&$("modal").scrollWidth<=$("modal").clientWidth');width()
 click('[data-a=drawerOut]');assert ev('have("坦桑石抽屉升级")===1');click('#modal [data-a=rack]');click('#modal [data-a=close]')
 click('[data-facility="刷石机"] [data-a=item]');click('[data-a=count][data-v="300"]');assert '增建 300 座后' in page.locator('#center').inner_text();width()
 ev('S=empty();Object.assign(S.inv,{末影珍珠:4,末地传送门:1,木箱:1,无限水:1,基础储罐:1,刷石机:1,熔炉:1});resetView()')
 click('[data-a=tab][data-v="1"]');click('[data-a=region][data-v="森林"]');width();click('[data-a=pearl][data-v="森林"]');assert ev('S.place==="森林"&&bag("末影珍珠")===3&&!S.action');width()
 click('#location [data-a=pearl]');assert ev('here()&&bag("末影珍珠")===2')
 click('[data-a=tab][data-v="3"]');width();click('[data-a=rack][data-v="无限水"]');click('[data-a=attach][data-v="无限水@基础储罐"]');assert ev('genCap("无限水")===80');width()
 click('#modal [data-a=close]');click('[data-a=rack][data-v="刷石机"]');click('[data-a=attach][data-v="刷石机@木箱"]');assert ev('genCap("刷石机")===3456');click('#modal [data-a=close]')
 click('[data-a=tab][data-v="2"]');page.fill('#search','末地传送门');assert not page.locator('#results [data-v="末地传送门"]').count();page.fill('#search','熔炉');click('#results [data-v="熔炉"]');assert page.locator('#center [data-a=count]').count()>1
 ev('choose("末地传送门")');assert not page.locator('#center [data-a=do],#center [data-a=count]').count()
 click('[data-a=tab][data-v="1"]');click('[data-a=region][data-v="末地"]');page.once('dialog',lambda d:d.dismiss());click('[data-a=pearl][data-v="末地"]');assert ev('here()&&bag("末影珍珠")===2')
 page.once('dialog',lambda d:d.accept());click('[data-a=pearl][data-v="末地"]');page.reload();assert ev('dragonLock()&&!pearlTravel("基地")&&bag("末影珍珠")===1&&!!$("hp")');width()
 assert not errors,errors
 print('窄屏旅行、返程、扩容、搜索、已建详情、末地确认和重载通过');b.close()
