from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess

p=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True)
 page=b.new_page(viewport={'width':1366,'height':850});page.set_default_timeout(3500)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 ev=page.evaluate
 # 在独立浏览器中从上一版通关，保留多台旧炉和未完成的高压工单。
 old=p/'tmp'/'previous.html';old.parent.mkdir(exist_ok=True)
 try:
  old.write_bytes(subprocess.check_output(['git','show','209a89e:index.html'],cwd=p))
  page.goto(old.as_uri());assert ev((p/'journey.js').read_text('utf8'))['done']==-1
  data=ev('''()=>{put('电力高炉',2);put('戴斯矿',2);if(!act(best('戴斯锭').id,1))throw Error('旧版排单失败');assign();S.jobs[0].slots[0]=1;return JSON.stringify(S)}''')
  old.write_bytes(subprocess.check_output(['git','show','1c565ad:index.html'],cwd=p))
  page.goto(old.as_uri()+'?v=013');assert ev(subprocess.check_output(['git','show','1c565ad:journey.js'],cwd=p).decode())['done']==-1
  previous=ev('''()=>{put('电力高炉',1);S.tracking='蓄电柜';S.claimed=['蓄电柜'];return JSON.stringify(S)}''')
 finally:
  old.unlink(missing_ok=True)
 page.goto((p/'trial.html').as_uri());assert not errors,errors
 print(ev('''raw=>{const prev=JSON.parse(raw);S=readSave(raw);
 if(goals[milestone()]?.[0]!=='钛板'||have('电力高炉')!==prev.inv.电力高炉||have('高压炉改装')!==prev.inv.高压炉改装||upgradeRoom('超高压炉改装')!==prev.inv.高压炉改装||!S.claimed.includes('蓄电柜')||S.tracking!=='蓄电柜'||S.me.orders.length||Object.keys(S.me.patterns).length)throw Error('0.1.3 升级异常');
 return '0.1.3 通关档续接钛板、旧炉分档、已领奖、追踪与空白 ME 网络通过'}''',previous))
 print(ev('''data=>{
 S=readSave(data);let n=have('电力高炉');
 if(goals[milestone()]?.[0]!=='钛板'||n<3||have('坎塔尔线圈组')!==n||have('高压炉改装')!==n||have('HV 能源仓')||S.jobs[0].slots[0]!==1)throw Error('旧档继承');
 S.steam=80000;advance(10);if(S.jobs.length||!have('戴斯锭'))throw Error('旧炉不可用');
 put('HV 能源仓',1);S=readSave(JSON.stringify(S));if(have('HV 能源仓')!==1||have('高压炉改装')!==n)throw Error('重复迁移');
 const r=best('电力高炉');for(const [k,v] of Object.entries(r.cost))put(k,v);
 if(!act(r.id,1)||have('电力高炉')!==n+1||upgradeRoom('坎塔尔线圈组')!==1||upgradeRoom('高压炉改装')!==0)throw Error('增建继承了升级');
 return n+' 座旧炉、历史目标、高压在制品、重复导入和新炉分档通过'
 }''',data))
 print(ev('''()=>{
 const expected={砖高炉:33,电力高炉:34,坎塔尔线圈组:18,高压炉改装:2,高压蒸汽锅炉:12,大型钢锅炉:52,'MV 蒸馏塔':34,真空冷冻机:26,循环冷却塔:27,火箭发射台:9};
 let tests=0;
 for(const [n,num] of Object.entries(expected)){
  S=empty();const p=plans[n],r=best(n),cost=Object.entries(r.cost);
  if(cost.reduce((s,[k,v])=>s+v,0)!==num)throw Error(n+JSON.stringify(cost));
  const graph=materialGraph(n,2,1);
  if(graph.leaves.length!==cost.length||cost.some(([k,v])=>graph.leaves.find(a=>a.n===k)?.need!==2*v))throw Error(n+' 未按部件拆分');
  for(const k of r.req)put(k,1);if(n==='高压炉改装')put('电力高炉',1);
  for(const [k,v] of cost){if(!book[k]||installed(k)||!wikiSummary(k))throw Error(k);put(k,v)}
  for(const [k] of cost){put(k,-1);const snap=JSON.stringify(S);if(act(r.id,1)||JSON.stringify(S)!==snap)throw Error(n+' 缺 '+k+' 仍扣料');put(k,1);tests++}
  if(!act(r.id,1)||have(n)!==1||cost.some(([k])=>have(k))||!hasTools(r))throw Error(n+' 完工');
  if(p.base){for(const [k,v] of cost)put(k,v);if(act(r.id,1)||!alreadyBuilt(n))throw Error(n+' 重复改装')}
  S=readSave(JSON.stringify(S));if(!have(n))throw Error(n+' 重载');
 }
 S=empty();put('电力高炉',4);put('坎塔尔线圈组',2);put('高压炉改装',1);
 S.jobs=['铝锭','热钛锭','不锈钢锭','戴斯锭'].map((n,i)=>({id:book[n].find(r=>r.req[0]==='电力高炉').id,left:i===0?2:3}));assign();
 if(S.jobs.map(j=>j.active).join()!=='2,1,1,0')throw Error('炉次冲突');
 S=empty();resetView();return tests+' 项逐件缺料、整机扣料、图纸与两档改装通过'
 }'''))
 loc=page.locator
 for width in (1366,390,320):
  page.set_viewport_size({'width':width,'height':844})
  ev('''()=>{for(const n in plans){choose(n);const el=document.querySelector('#center .bp');if(el.scrollWidth>el.clientWidth+1||document.body.scrollWidth>innerWidth)throw Error('配方溢出 '+n);wikiOpen(n);const root=$('wpage');if(root.scrollWidth>root.clientWidth+1||root.querySelectorAll('.bp-cell').length!==Object.values(plans[n].totals).reduce((a,b)=>a+b))throw Error('百科 '+n);wiki.close()}}''')
  ev('choose("电力高炉")');loc('#center [data-cut="2"]').click();assert loc('#center .bp-view g').count()==17
  loc('#center .bp-cell[data-v="白铜线圈"]').first.click();assert ev('by[sel].out')=='白铜线圈'
  ev('wikiOpen("大型钢锅炉")');loc('#wpage [data-cut="3"]').click();assert loc('#wpage .bp-view g').count()==37
  if width==390:loc('#wpage .bp').screenshot(path=str(p/'tmp'/'steel-mobile.png'))
  loc('#wpage [data-cut="0"]').click();assert loc('#wpage .bp-view g').count()==52
  loc('#wpage .bp-key[data-entry="钢制管道外壳"]').click();assert ev('entry.n')=='钢制管道外壳';page.keyboard.press('Escape')
 assert not errors,errors;print('整机、切层、图例跳转与 1366 / 390 / 320 三档宽度通过');b.close()
