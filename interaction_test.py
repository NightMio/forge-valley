"""浏览器真实按下 → 熔炉出料 → 松开，不能用一次性 click() 代替。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

url = Path(__file__).with_name('trial.html').resolve().as_uri()
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True, ignore_default_args=['--hide-scrollbars'])

    def setup(extra=''):
        ev('''()=>{
          $('modal').close();S=empty();put('熔炉',1);put('铁矿',24);put('煤炭',4);
          act('铁锭_0',20);invState=null;cat=0;query='';resetView();window.clicks=[];
        }''')
        if extra:
            ev('()=>{'+extra+'}')

    def finish(extra=''):
        # 只推进时间，走真实的生产、入库、队列和刷新逻辑。
        assert ev('''()=>{const left=S.jobs[0].left;S.jobs[0].slots[0]=9.99;
          lastTime-=150;''' + extra + ''';tick();return S.jobs[0].left===left-1}'''), errors

    def position(selector):
        el = page.locator(selector).first
        el.scroll_into_view_if_needed()
        el.evaluate('el=>{window.original=el;clicks.length=0}')
        r = el.bounding_box()
        return r['x']+r['width']/2, r['y']+r['height']/2

    def press(selector, extra='', cancel=False):
        x,y = position(selector)
        page.mouse.move(x,y);page.mouse.down()
        finish(extra);page.wait_for_timeout(160)
        assert ev('original.isConnected && !clicks.length'), (selector,errors)
        if cancel:
            page.mouse.move(2,2)
        page.mouse.up()
        assert ev('clicks.length') == (0 if cancel else 1), (selector,ev('clicks'),errors)
        page.wait_for_function('!viewPending && !heldPointers.size')

    for touch in (False, True):
        page = browser.new_page(viewport={'width':390 if touch else 1440,'height':900},is_mobile=touch,has_touch=touch)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(3500);page.goto(url);ev=page.evaluate
        ev('''()=>document.addEventListener('click',e=>{const b=e.target.closest('button');
          if(b)clicks.push([b.dataset.a||b.dataset.me||b.dataset.inv,b.dataset.v])},true)''')
        setup()
        if touch:
            cdp = page.context.new_cdp_session(page)
            def finger(phase, points):
                cdp.send('Input.dispatchTouchEvent',{'type':phase,'touchPoints':points})
            x,y = position('.guide .action button')
            finger('touchStart',[{'x':x,'y':y}]);finish();finger('touchEnd',[])
            page.wait_for_function('tab===1 && clicks.length===1 && !viewPending')
            setup();x,y=position('.guide .action button')
            finger('touchStart',[{'x':x,'y':y}]);finish();finger('touchCancel',[])
            page.wait_for_function('!heldPointers.size && !viewPending')
            assert ev('tab===0 && !clicks.length && have("铁锭")===1')
            print('手机轻触与取消通过');break

        press('.guide .action button');assert ev('tab===1 && !!pin')
        setup();press('.guide [data-a=list]',"S.made['燧石镐']=1")
        assert ev('milestone()===1') and '备料单 · 燧石镐' in page.inner_text('#modal')
        setup();press('#meters button');assert ev('openDlg==="power" && $("modal").open')
        setup();press('.guide .action button',cancel=True);assert ev('tab===0 && have("铁锭")===1')
        setup();position('.guide .action button');ev('original.focus()');page.keyboard.down('Space');finish();page.keyboard.up('Space')
        assert ev('tab===1 && clicks.length===1')
        setup("put('原木',2);choose('木棍')")
        press('.guide .action [data-a=do]',"put('木板',2)")
        assert ev("have('木板')===4 && have('原木')===1 && !have('木棍')"),ev('clicks')
        setup("put('原木',1);choose('木棍')")
        press('.guide .action [data-a=do]',"put('原木',-1)")
        assert ev("!have('木板') && !have('原木') && document.querySelector('.guide [data-a=find]')!==null")
        print('建议、备料单、锅炉、键盘、取消、动作变化与材料失效通过')

        setup("tab=2;center()")
        page.fill('#search','铁锭');ev("$('search').setSelectionRange(0,1)")
        item='#results [data-v=铁锭]';position(item);finish()
        assert ev("original.isConnected && original.querySelector('em').textContent==='1' && document.activeElement===$('search') && $('search').selectionEnd===1"),ev("[original.isConnected,original.innerText,document.activeElement.id,$('search').selectionEnd,have('铁锭'),$('results').innerText.slice(0,100)]")
        press(item);assert ev("by[sel].out==='铁锭'")
        setup("put('原木',2);put('木箱',1);render();manage()")
        page.fill('#manageSearch','原木');finish();assert ev("document.activeElement===$('manageSearch') && $('manageSearch').value==='原木'")
        press('#invManageList [data-inv=move]');assert ev("bag('原木')===1 && stored('原木')===1")
        setup("S.tanks=[1,2].map(q=>({n:'LV 储罐',f:'水桶',q,box:false}));render();invShowTankChoice(0)")
        press('[data-inv=tankDrain]',"releaseTank(S.tanks[0])")
        assert ev('S.tanks.length===1 && S.tanks[0].q===2')
        setup("put('原木',2);render()")
        press('#invStockList [data-v=原木]');assert ev("by[sel].out==='原木'")
        print('配方册选区、整理、储罐防错位与库存点击通过')

        setup("for(const n of items.filter(n=>!installed(n)&&!tools[n]&&!liquids.includes(n)).slice(0,75))put(n,1);render()")
        x,y=ev('''()=>{const a=$('invStockList');a.scrollIntoView({block:'center'});a.scrollTop=0;
          window.stock=a;const r=a.getBoundingClientRect();return [r.right-Math.max(3,(a.offsetWidth-a.clientWidth)/2),r.top+26]}''')
        page.mouse.move(x,y);page.mouse.down()
        for i in range(1,5):
            page.mouse.move(x,y+20*i,steps=5);finish()
        page.mouse.up();assert ev("stock===$('invStockList') && stock.scrollTop>100"),ev('[stock.scrollTop,stock.clientHeight,stock.scrollHeight]')
        setup("choose('电力高炉')")
        ev("window.layers=document.querySelector('.bp-layers');layers.scrollLeft=40;window.pos=layers.scrollLeft")
        finish();assert ev('layers.isConnected && layers.scrollLeft===pos')
        press('.bp [data-cut="2"]');assert ev("drawingState.get('工艺电力高炉')===2")
        print('库存滚动条跨四次出料拖动与蓝图选层通过')

        setup("put('ME 终端',1);put('能量接收器',1);S.me.run=false;tab=6;mePick='铁锭';render()")
        page.fill('#meQty','123');ev('meLast=-1000');finish();assert ev("document.activeElement===$('meQty') && $('meQty').value==='123'")
        page.fill('[data-filter=me]','铁锭');position('#meList [data-me=select]');ev('meLast=-1000');finish()
        assert ev('original.isConnected && original.innerText.includes("随身 2")')
        press('#meEditor [data-me=fav]','meLast=-1000');assert ev("meIsFav('铁锭')")
        print('AE 数量、列表原位刷新和收藏通过');page.close()
    assert not errors,errors
    browser.close()
