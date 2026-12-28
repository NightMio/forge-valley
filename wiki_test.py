from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
(p/'tmp').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',headless=True,ignore_default_args=['--hide-scrollbars'])
 page=b.new_page(viewport={'width':1366,'height':850}); errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(3500)
 ev=page.evaluate;loc=page.locator;click=lambda s:loc(s).first.click()
 page.goto((p/'trial.html').as_uri());assert not errors,errors
 print('覆盖',ev('''()=>[items.length,wikiNames.length,items.filter(n=>!wikiSummary(n)),Object.keys(handbook).filter(n=>!book[n]),Object.keys(by).length]'''),flush=True)
 print(ev('''()=>{const before=JSON.stringify(S);let checks=0;for(const n of wikiNames){let html=book[n]?wikiSummary(n)+wikiFacts(n):wikiField(n);if(!html||/undefined|NaN|null/.test(html)||book[n]&&!wikiSummary(n))throw Error(n+' 缺说明');}
 for(const r of Object.values(by)){
  for(let alt=0;alt<2;alt++){
   let opts=Object.fromEntries(items.map(n=>[n,book[n].at(alt?-1:0).id]));opts[r.out]=r.id;
   const full=materialGraph(r.out,7,1000,opts);if(full.leaves.some(v=>!map[v.n]))throw Error('未到底 '+r.out);
   for(let i=0;i<=full.max;i++){
    const g=materialGraph(r.out,7,i,opts);checks++;let l=graphLayout(g);
    if(g.depth!==i||l.lines.some(d=>/undefined|NaN/.test(d))||new Set(g.nodes.map(v=>v.n)).size!==g.nodes.length)throw Error('布局 '+r.out);
    for(const v of g.nodes){if(v.need!==(v===g.nodes[0]?7:jigs.has(v.n)?Math.max(...v.parents.map(e=>e.amount)):v.parents.reduce((s,e)=>s+e.amount,0)))throw Error('合计 '+v.n);
     if(v.batches&&v.batches!==Math.ceil(v.need/v.r.qty))throw Error('取整 '+v.n);
     if(v.children.some(e=>e.amount!==(e.reuse?v.r.reuse[e.to.n]:v.batches*v.r.cost[e.to.n])))throw Error('非材料 '+v.n);
    }
   }
  }
 }
 const stamp=materialGraph('逻辑处理器',16000,99),die=stamp.nodes.find(v=>v.n==='陨石压印模具');
 if(die.need!==1||die.parents.length!==2||stamp.nodes.filter(v=>v.reusable&&v.need===1).length!==3||stamp.nodes.find(v=>v.n==='陨石核心').need!==2)throw Error('千批共用母模');
 const shared=materialGraph('刷石机',1,99),chest=shared.nodes.find(v=>v.n==='木箱');if(chest.need!==2||chest.parents.length!==2||shared.leaves.find(v=>v.n==='原木').need!==8)throw Error('跨层木箱');
 const plate=materialGraph('钢板',3,1,{钢板:'钢板_1'});if(plate.nodes.length!==2||plate.leaves[0].need!==6||plate.nodes[0].extra!==1)throw Error('锻造');
 if(JSON.stringify(S)!==before)throw Error('影响生产');return checks+' 组图通过'}'''),flush=True)
 loc('#center .mat').first.click(button='right');assert ev('wiki.open&&entry.n==="燧石"');click('[data-w=close]')
 loc('#center .name').click(button='right');assert ev('wiki.open&&entry.n==="燧石镐"');click('[data-w=close]')
 click('header [data-book]');loc('#wquery').fill('电力高炉');click('#wlist button');assert '480 EU/t' in loc('#wpage').inner_text();page.screenshot(path=str(p/'tmp/wiki.png'))
 loc('#wquery').fill('刷石机');click('#wlist button');click('[data-w=tree]');assert ev('diagram.depth===1');click('[data-w=plus]');assert ev('diagram.depth===2');click('[data-node="木箱"]');assert ev('selectedNode.parents.length===2');page.screenshot(path=str(p/'tmp/tree.png'))
 loc('[data-node="木箱"]').click(button='right');assert ev('entry.n==="木箱"');click('[data-w=back]');assert ev('entry.layer===2&&entry.n==="刷石机"');click('[data-w=minus]');assert ev('entry.layer===1');click('[data-w=close]')
 ev('wikiOpen("钢板", "钢板_0", 1, true)');loc('#wamount').fill('3');loc('#wamount').press('Enter');loc('#wrecipe').select_option('钢板_2');assert ev('diagram.leaves[0].need===3&&diagram.nodes[0].batches===3');page.keyboard.press('Escape')
 ev('wikiOpen("月球航线", "", 1, true);entry.layer=100;wikiDraw()');print('月球',ev('[diagram.nodes.length,diagram.max,diagram.edges.length]'));click('[data-w=close]')
 page.set_viewport_size({'width':390,'height':844});click('header [data-book]');click('[data-w=search]');loc('#wquery').fill('青铜板');click('#wlist button');click('[data-w=tree]');click('[data-w=plus]');page.screenshot(path=str(p/'tmp/mobilewiki.png'));assert ev('$("wpage").scrollWidth<=$("wpage").clientWidth');click('[data-w=close]')
 page.set_viewport_size({'width':1366,'height':850});ev('wikiOpen("月球航线","",1,true)')
 while ev('diagram.depth<diagram.max'):
  click('[data-w=plus]');assert ev('''()=>{let v=$('wview').getBoundingClientRect(),r=wiki.querySelector('.chosen').getBoundingClientRect();return r.top>=v.top&&r.bottom<=v.bottom}''')
 click('[data-w=close]');ev('''()=>{S=empty();put('铁铲',1);put('钢锭',4);resetView()}''');loc('#stock [data-v=铁铲]').click(button='right');assert '250' in loc('#wpage').inner_text();click('[data-w=close]')
 assert not errors,errors;print('交互、跨层合计、配方切换和窄屏通过');b.close()
