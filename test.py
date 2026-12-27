from build import p,out
from playwright.sync_api import sync_playwright
(p/'tmp').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,ignore_default_args=['--hide-scrollbars'])
 page=b.new_page(viewport={'width':1366,'height':850});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(out.as_uri());print('load',errors);assert not errors
 page.set_default_timeout(3000)
 ev=page.evaluate
 assert 'v0.1.1' in page.locator('header').inner_text()
 page.locator('header [data-a=changelog]').click();t=page.locator('#modal').inner_text();assert '更新日志' in t and '开发中' in t and '0.1.1' in t;page.locator('dialog [data-a=close]').click()
 assert ev('S.speed')==1
 page.select_option('#speed','60');assert ev('S.speed')==1;assert '管理员密码' in page.locator('#modal').inner_text();page.locator('dialog [data-a=close]').click()
 print(ev((p/'mining.test.js').read_text('utf8')))
 print(ev((p/'facility.test.js').read_text('utf8')))
 page.get_by_text('我的工厂',exact=True).first.click()
 page.locator('[data-facility="无限水"] button').click()
 page.locator('button[data-a=do][data-v="无限水_0@1"]').click()
 page.wait_for_function('document.querySelector("[data-a=genOne]")?.disabled===false')
 page.locator('[data-a=genOne]').click();assert ev('have("水桶")===1&&have("空桶")===1')
 ev('persist();S.stamp-=70000;localStorage.setItem(SAVE,JSON.stringify(S));restore();resetView()')
 assert ev('S.gen.无限水===64&&have("水桶")===1&&have("空桶")===1')
 page.locator('[data-a=tab][data-v="3"]').click();page.screenshot(path=str(p/'tmp/factory.png'))
 page.set_viewport_size({'width':390,'height':844});assert ev('document.body.scrollWidth<=document.documentElement.clientWidth')
 page.set_viewport_size({'width':1366,'height':850})
 ev('S=empty();S.place="河流";put("铁铲",4);S.wear.铁铲=130;resetView()')
 assert '870' in page.locator('#stock').inner_text()
 page.locator('[data-a=mode][data-v="100"]').click();page.locator('[data-a=gather][data-v="1"]').click()
 ev('S.action.end=Date.now()-1800;tick();persist()');page.reload()
 assert ev('S.action.limit===100&&S.action.done>=3&&durability("铁铲")===870-S.action.done')
 page.screenshot(path=str(p/'tmp/mining.png'))
 page.locator('#location [data-a=stop]').click();assert ev('!S.action')
 page.locator('[data-a=mode][data-v="0"]').click();page.locator('[data-a=gather][data-v="1"]').click()
 page.locator('[data-a=tab][data-v="0"]').click();assert ev('S.action.limit===0&&tab===0')
 page.locator('#location [data-a=home]').click();assert ev('S.action.dest==="基地"&&tab===0')
 ev('S.action.end=0;tick()');assert ev('here()&&$("place").textContent==="基地"')
 ev('S=empty();resetView()')
 log=ev('''()=>{S=empty();S.log=['圆石 +1','圆石 +1','圆石 +1','燧石 +1','圆石 +1','圆石 +1'];render();let l=logLines();return [l.length,l[0].t,l[0].n,l[1].n,l[2].n]}''')
 assert log==[3,'圆石 +1',3,1,2],log
 assert '圆石 +1 <em>×3</em>' in page.locator('#logs').inner_html()
 page.locator('[data-a=log]').click();t=page.locator('#modal').inner_text();assert '圆石 +1 ×3' in t and '圆石 +1 ×2' in t and '燧石 +1' in t;page.locator('dialog [data-a=close]').click()
 page.locator('#center .gold').click();page.screenshot(path=str(p/'tmp/map.png'))
 page.locator('[data-a=travel]').first.click();page.reload();assert ev('S.action.dest')=='森林'
 ev('S.admin=true;resetView();let s=$("speed");s.value="600";s.dispatchEvent(new Event("change"))');page.wait_for_function('S.place==="基地"')
 ev('S.action.end=0;tick()');page.locator('[data-a=gather]').first.click();assert ev('!gather(0)&&!have("原木")')
 ev('S.action.end=0;tick()');assert ev('have("原木")+have("树脂")')==1
 page.set_viewport_size({'width':390,'height':844});page.screenshot(path=str(p/'tmp/mobile.png'));assert ev('document.body.scrollWidth<=document.documentElement.clientWidth')
 page.set_viewport_size({'width':1366,'height':850});page.locator('[data-a=manage]').first.click();page.locator('dialog [data-a=close]').click()
 page.get_by_text('配方册',exact=True).click();page.locator('#search').fill('铜线');page.locator('#results button').first.click();assert '铜线' in page.locator('.name').inner_text()
 page.locator('[data-a=help]').click();page.locator('dialog button[data-a=close]').click();page.locator('[data-a=power]').first.click();page.locator('dialog button[data-a=close]').click()
 print(ev('''()=>{const ok=(b,msg)=>{if(!b)throw Error(msg)};S=empty();ok(!gather(0)&&!act('原木_0',1)&&!act('煤炭_0',64)&&!travel('下界')&&!travel('末地')&&!travel('矿洞'),'解锁');
 S.place='河流';ok(!gather(1)&&!gather(2)&&!gather(3),'徒手');put('空桶',20);ok(gather(3)&&S.action.q===16,'装液上限');S.action.end=0;settle();ok(have('水桶')===16&&have('空桶')===4&&capacity().load===1028,'液体占用');discard('水桶',1,true);ok(have('空桶')===5,'倒空');
 put('燧石镐',1);S.wear.燧石镐=31;ok(gather(2),'镐');S.action.end=0;settle();ok(!have('燧石镐')&&!gather(2),'损坏');put('燧石镐',1);S.place='矿洞';S.made.熔炉=1;ok(!gather(1),'等级');put('铁镐',1);ok(fieldInfo(sites.矿洞[1]).sec<3.3,'加速');
 S=empty();put('原木',2304);S.place='森林';ok(!gather(0),'满包');discard('原木',1);ok(gather(0),'腾空');S.action.end=0;settle();ok(capacity().load===2304,'满容量');S.place='基地';ok(!carry('原木',1,true),'无箱');put('木箱',1);ok(carry('原木',3000,true)===1728&&capacity().free===0,'箱满');put('矿工背包',1);ok(room('铁矿')===room('原木')+960,'分类背包');
 S=empty();put('熔炉',2);put('煤炭',50);put('铁矿',50);ok(act('铁锭_0',3),'投料');advance(5);ok(!have('铁锭'),'不能提前出料');advance(5);ok(have('铁锭')===2,'同时两份');advance(10);ok(have('铁锭')===3,'第三份');act('铁锭_0',1);act('铁锭_0',2);advance(10);ok(have('铁锭')===5&&S.jobs.length===1,'跨工单');S.place='森林';advance(10);ok(S.jobs[0].block,'野外停机');S.place='基地';advance(.1);ok(have('铁锭')===6,'回家出料');
 let t=empty();delete t.version;t.inv={铁矿:5000,熔炉:1};t.jobs=[{uid:1,id:'铁锭_0',p:3,left:1,start:1}];S=readSave(JSON.stringify(t));ok(fits()&&have('铁矿')===5000&&S.jobs[0].slots[0]===3,'旧档迁移');
 let o=empty();delete o.admin;o.speed=60;S=readSave(JSON.stringify(o));ok(S.speed===1&&S.admin===false,'旧版倍速回退');o.admin=true;o.speed=600;S=readSave(JSON.stringify(o));ok(S.speed===600&&S.admin===true,'授权倍速保留');
 S=empty();S.speed=1;put('熔炉',2);put('煤炭',100);put('铁矿',500);for(let i=0;i<12;i++)act('铁锭_0',20);resetView();let q=$('queue');q.scrollTop=290;window.prevQ=q;window.prevJob=q.lastChild;return [q.scrollTop,q.scrollHeight]}'''))
 page.wait_for_function('S.jobs[0].slots[0]>.5');assert ev('prevQ===$("queue")&&prevJob===$("queue").lastChild&&prevQ.scrollTop===290')
 x,y=ev('''()=>{let q=$('queue'),r=q.getBoundingClientRect();return [r.right-6,r.top+(q.scrollTop+q.clientHeight/2)*q.clientHeight/q.scrollHeight]}''')
 page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y+92,steps=34);page.mouse.up();print('拖动后位置',ev('prevQ.scrollTop'));assert ev('prevQ.scrollTop>430');page.screenshot(path=str(p/'tmp/scroll.png'))
 print('界面异常',errors);assert not errors
 print(ev((p/'journey.js').read_text('utf8')));assert ev('milestone()')==-1
 ev('persist()');page.reload();assert ev('milestone()')==-1;assert not errors,errors
 page.screenshot(path=str(p/'tmp/industry.png'))
 b.close()
