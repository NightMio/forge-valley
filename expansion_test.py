from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 page=b.new_page(viewport={'width':1366,'height':850}); page.set_default_timeout(3500)
 err=[];page.on('pageerror',lambda e:err.append(str(e)))
 page.goto((p/'trial.html').as_uri());ev=page.evaluate
 click=lambda a:page.locator('[data-a='+a+']').first.click()
 click('audio');page.locator('[data-volume=music]').fill('15');click('close');page.wait_for_function('beat>0 && ac.state==="running"')
 click('branches');assert page.locator('.sidecard').count()==ev('sides.length')
 page.locator('.sidecard [data-a=target]').first.click();page.reload();assert ev('current().r.out')=='钓鱼竿' and ev('audioPrefs.music')==15
 print('音频和支线追踪通过',flush=True)
 ev('''()=>{S=empty();put('末地传送门',1);put('钻石镐',1);put('空桶',1);S.place='平原';resetView()}''');click('milk');assert ev('bag("牛奶桶")===1&&!bag("空桶")')
 ev('''()=>{for(let [name,[hp,c,loot,z]] of Object.entries(fauna)){
 S.place=z.split(' ')[0];if(S.place==='末地'){if(hunt(name,'hit'))throw Error('未解锁末地');S.dragon=300}let prev={...S.inv};for(let i=0;i<hp;i++)if(!hunt(name,'hit'))throw Error(name);
 for(let [n,q] of Object.entries(loot))if(have(n)!==(prev[n]||0)+q)throw Error(n)
 }S.dragon=0;S.place='基地';put('工作台',1);put('钓鱼竿',1);if(!act(best('奶酪').id,1)||bag('空桶')!==1)throw Error('容器');
 for(let z of ['河流','海洋']){S.place=z;let i=sites[z].findIndex(a=>a.type==='钓竿');if(!gather(i,false,10))throw Error(z);settle(Date.now()+1e5)}
 if(durability('钓鱼竿')!==140||have('鲑鱼')+have('鳕鱼')+have('河鱼')+have('珍珠')!==20)throw Error('钓鱼');S.place='基地';tab=1;region='末地';render()}''')
 page.once('dialog',lambda d:d.dismiss());click('travel');assert not ev('S.action')
 page.once('dialog',lambda d:d.accept());click('travel');ev('S.action.end=0');page.wait_for_selector('[data-a=dragon]');click('dragon');assert ev('S.dragon')==1
 ev('''()=>{for(let i=1;i<299;i++)document.querySelector('[data-a=dragon]').click()}''');page.reload();assert ev('dragonLock()&&S.dragon===299&&!gather(0)&&!travel("基地")&&!hunt("裂隙行者","hit")')
 print('锁区按钮',ev('Array.from(document.querySelectorAll("button")).filter(b=>b.offsetWidth).map(b=>b.dataset.a)'))
 click('dragon');assert ev('!dragonLock()&&S.dragon===300&&gather(0)');page.reload();assert ev('S.dragon===300');ev('settle(Date.now()+5000)');assert ev('travel("基地")')
 print('战斗、钓鱼、挤奶、龙战锁区和存档通过',flush=True)
 page.set_viewport_size({'width':390,'height':844});ev('''()=>{S=empty();for(let z of Object.keys(land)){S.place=z;resetView();if(document.body.scrollWidth>390)throw Error(z)}S=empty();resetView();window.testBranches=true}''')
 result=ev((p/'journey.js').read_text('utf8'));print(str(result)[-450:],flush=True)
 print('支线',ev('sides.filter(g=>!done(g)).map(g=>g[0])'))
 assert isinstance(result,dict) and ev('sides.every(done)&&milestone()===-1&&S.dragon===300&&hist("钛锭","真空冷却")>=16')
 assert ev('sides.every((g,i)=>claim(i)&&!claim(i))&&readSave(JSON.stringify(S)).claimed.length===sides.length')
 ev('''()=>{for(let n of items){for(let r of book[n]){for(let name of [...Object.keys(r.cost),...r.req])if(!book[name])throw Error(n+' 缺 '+name);if(r.rate<0&&!(grids[r.req.find(n=>n.endsWith(' 蒸汽涡轮'))?.slice(0,2)]>=-r.rate))throw Error('超压')}}resetView()}''');page.reload();assert ev('S.claimed.length===sides.length&&milestone()===-1');assert not err,err
 print('全主支线、配方与重载通过',ev('[items.length,Object.keys(by).length,Object.keys(land).length]'));b.close()
