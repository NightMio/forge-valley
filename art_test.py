"""图标全表、基地阶段、非标准建造顺序和渲染只读性。先运行 build.py --test。"""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', headless=True)
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(Path(__file__).with_name('trial.html').resolve().as_uri())
    print(page.evaluate('''()=>{
      const seen = new Map(), small=new Map(), thumb=document.createElement('canvas');
      thumb.width=thumb.height=22;
      const g=thumb.getContext('2d');g.imageSmoothingQuality='high';
      for(const n of wikiNames){
        const spec=spriteBook.get(n);
        if(!spec||!/^([0-9a-f]{6})$/i.test(spec.color))throw Error('图谱未覆盖：'+n);
        const c=paintSprite(n,spec),ctx=c.getContext('2d');
        if(c.width!==64||c.height!==64)throw Error('尺寸：'+n);
        const pixels=ctx.getImageData(0,0,64,64).data;
        let mass=0;for(let p=3;p<pixels.length;p+=4)if(pixels[p]>100)mass++;
        if(mass<220)throw Error('画面为空：'+n);
        g.clearRect(0,0,22,22);g.drawImage(c,0,0,22,22);
        for(const [set,img] of [[seen,c],[small,thumb]]){
          const url=img.toDataURL();if(set.has(url))throw Error('重图：'+n+' / '+set.get(url));set.set(url,n)
        }
      }
      if(!items.every(n=>seen.has(paintSprite(n,spriteBook.get(n)).toDataURL())))throw Error('图鉴外物品');
      return [items.length,seen.size,small.size,'物品 / 全图鉴 / 库存尺寸独立图标'];
    }'''))
    print(page.evaluate('''()=>{
      const ok=(v,s)=>{if(!v)throw Error(s)}, c=$('valley');
      const tiers=['LV','MV','HV','EV','IV'];
      S=empty();S.day=.25;
      const all={...landmarks()};for(const k in all)all[k]=true;
      Object.assign(all,{furn:4,ship:4,circ:5});
      const px=()=>{scene();return c.toDataURL()};
      let prev=px();
      for(const n of ['工作台','熔炉','小型燃煤锅炉','蒸汽合金炉','蒸汽锻造锤','蒸汽提取机','砖高炉','LV 蒸汽涡轮','LV 线材轧机','LV 卷板机','电力高炉','高压蒸汽锅炉','MV 蒸汽涡轮','MV 蒸馏塔','循环冷却塔','大型钢锅炉','HV 蒸汽涡轮','火箭发射台','一级火箭','月球航线','真空冷冻机','EV 蒸汽涡轮','大型化学反应釜','洁净室','矿石钻机','ME 控制器','ME 合成 CPU','二级火箭','IV 蒸汽涡轮','三级火箭','四级火箭','装配线','大型分子装配器']){
        put(n,1);const next=px();ok(next!==prev,'阶段未变 '+n);prev=next
      }
      for(const n of ['铁锤','LV 电路组装机','IV 电路组装机']){put(n,1);S.made[n]=1}
      const before=JSON.stringify(S);scene();
      const labels=c.getAttribute('aria-label');ok(!/铁匠铺|木工坊|砖高炉/.test(labels)&&/四级火箭/.test(labels)&&/装配线/.test(labels),'低级建筑回退');
      ok(have('熔炉')&&have('砖高炉')&&have('工作台')&&before===JSON.stringify(S),'景观修改了存档');
      let count=0;
      for(const w of [228,267,322,390,459,460,600,716,1060,1536])for(let bits=0;bits<512;bits++){
        const a={...all};
        for(const [j,keys] of ['pad ship route','drill','iv ev hv mv grid steam sboiler pboiler','ebf brick alloy kiln','village circuit circ clean','assembly hammer wire mill mvmill smith','lcr still extract','cool freeze','me mecpu molec'].entries())if(!(bits>>j&1))for(const k of keys.split(' '))a[k]=false;
        const p=valleyPlan(a,w);let x=-w/2;
        for(const l of p.lots){ok(l.x*p.sx>=x-1e-6,'地块重叠');x=(l.x+l.size)*p.sx;ok(x<=w/2+1e-6,'地块越界')}
        count++;
      }
      const canvas=document.createElement('canvas');canvas.width=644;canvas.height=172;
      for(const k of Object.keys(all)){const t={...landmarks()};for(const id in t)t[id]=false;t[k]=all[k];buildValley(canvas,322,t)()}
      ok(before===JSON.stringify(S),'孤立设备修改了存档');return [count,'种空间组合；旧设备与非标准建造通过'];
    }'''))
    assert not errors, errors
    browser.close()
