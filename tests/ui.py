"""Run after python preview.py. Set CHROMIUM for an existing browser."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'SleepEtch-Preview.html').as_uri()+'#classic'
# Form-state regression tests. The real wheel gestures are covered by motion.py.
def set_time(p,selector,value):
    p.locator(selector).evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}",value)
with sync_playwright() as pl:
    b=pl.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(locale='zh-CN',viewport={'width':360,'height':760},has_touch=True)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.set_default_timeout(3500)
    def tap(a):p.locator('[data-act="'+a+'"]').first.tap()
    def total():return p.locator('.big').first.text_content()
    def hold(selector):
        el=p.locator(selector).first
        el.scroll_into_view_if_needed()
        pos=el.bounding_box()
        p.mouse.move(pos['x']+15,pos['y']+20)
        p.mouse.down()
        p.wait_for_timeout(620)
        assert p.locator('.sheet').count()==1
        p.mouse.up()
        p.wait_for_timeout(510)
    p.goto(url)
    assert total()=='7小时30分'
    tap('record:0');tap('no')
    assert total()=='7小时30分'
    hold('.standby')
    tap('yes')
    assert total()=='8小时38分'
    p.reload()
    assert total()=='8小时38分'
    tap('record:0');tap('edit');set_time(p,'#endTime','14:00');tap('saveTime')
    assert total()=='8小时25分'
    tap('tab:trend');tap('period:30')
    assert p.locator('.bar').count()==30
    assert p.locator('.none').count()==2
    tap('tab:settings');tap('guide');tap('next');tap('next');hold('.record');tap('practiceDone');tap('next')
    assert total()=='8小时25分'
    tap('add')
    assert p.input_value('#endDay')
    for field,value in [('startTime','15:00'),('endTime','16:00')]:set_time(p,'#'+field,value)
    tap('saveTime')
    assert total()=='9小时25分'
    tap('record:0');tap('undo')
    assert total()=='8小时25分'
    for w in (320,360,412,490):
        p.set_viewport_size({'width':w,'height':800})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    print('Demo: passed')
    # Mock only the Android bridge, feeding the same event format as Signals.java.
    p.add_init_script("""window.Night={state(){return sessionStorage.saved||''},save(s){sessionStorage.saved=s},
                   permission(){window.requested=true},rescan(){},clear(){}}""")
    p.reload()
    tap('confirmLanguage')
    assert p.locator('#from').count()==1
    tap('next');tap('next');tap('next');tap('allow')
    assert p.evaluate('window.requested')
    snapshot="""()=>{
        const z=local(Date.now(),0,'00:00');
        receive({now:z+15*H,access:true,ready:true,events:[[z-2*H,7],[z-2*H,16],[z+5*H,18],
          ...Array.from({length:24},(_,i)=>[z+5*H+(i+1)*20*M,7]),[z+13*H,16],[z+14*H,18]]});
    }"""
    p.evaluate(snapshot)
    assert p.locator('.sheet h1').inner_text()=='你睡着了吗？'
    tap('no')
    assert total()=='7小时0分'
    p.reload();p.evaluate(snapshot)
    assert p.locator('#from,.sheet').count()==0
    hold('.standby');tap('yes')
    assert total()=='8小时0分'
    p.evaluate(snapshot)
    assert p.locator('.sheet').count()==0
    assert not errors,errors
    print('Bridge and resume: passed')
    b.close()
