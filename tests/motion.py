"""Exercise the actual APK assets against the same snapshot and preferences API used by Android."""
import os, tempfile, zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
apk=Path(os.environ.get('APK',root/'build/local/SleepEtch.apk'))
with tempfile.TemporaryDirectory() as td, zipfile.ZipFile(apk) as z, sync_playwright() as pl:
    html=z.read('assets/index.html').decode()
    for name in ('style.css','engine.js','sky.js','day.js','messages.js','locale.js','motion.js','app.js'):
        value=z.read('assets/'+name)
        assert (root/'app/src/main/assets'/name).read_bytes()==value, name
        html=html.replace('/*'+name+'*/',value.decode())
    path=Path(td)/'index.html'
    path.write_text(html)
    b=pl.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(locale='zh-CN',timezone_id='Asia/Shanghai',viewport={'width':360,'height':760},has_touch=True,is_mobile=True,color_scheme='dark')
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.set_default_timeout(5000)
    p.add_init_script("Date.now=()=>new Date(2027,0,1,16,30).getTime()")
    p.add_init_script("""window.Night={
      appearance(){return sessionStorage.style||'{}'}, look(d,s){if(s)sessionStorage.style=s},
      locales(){return 'zh-CN'}, state(){return sessionStorage.saved||''},
      save(v){sessionStorage.saved=v}, rescan(){},widget(v){window.widget=JSON.parse(v)},
      permission(){},exportAll(){},clear(){}
    }
    window.scan=()=>{const z=local(Date.now(),0,'00:00');
      receive({now:z+16*H,ready:true,access:true,events:[[z-H,7],[z-H,16],[z+7*H,18],...Array.from({length:26},(_,i)=>[z+7*H+(i+1)*20*M,7])]})
    }""")
    def tap(selector):p.locator(selector).first.tap()
    def act(a):tap('[data-act="'+a+'"]')
    p.goto(path.as_uri())
    act('confirmLanguage')
    expect(p.locator('.drum')).to_have_count(2)
    assert not p.locator('input[type=time]').count()
    act('next');act('next');act('next');act('skip')
    p.evaluate('scan()')
    expect(p.locator('.session-wrap .item')).to_contain_text('8小时')
    assert p.evaluate('widget.value')=='8小时'
    tap('.goal')
    tap('.hours button:nth-child(2)');act('finishGoal')
    assert p.evaluate('prefs.goal===420')
    tap('.add')
    expect(p.locator('#startTime')).to_have_value('14:10')
    wheel=p.locator('.drum').last
    bounds=wheel.bounding_box()
    p.touchscreen.tap(bounds['x']+bounds['width']*.4,bounds['y']+bounds['height']*.7)
    expect(p.locator('#startTime')).to_have_value('14:11')
    tap('.time-fields button:last-child')
    expect(wheel).to_have_attribute('aria-valuenow','45')
    p.wait_for_timeout(800)
    wheel.press('ArrowDown')
    expect(p.locator('#endTime')).to_have_value('14:46')
    p.wait_for_timeout(320)
    act('saveTime')
    expect(p.locator('.session-wrap .item')).to_have_count(2)
    assert p.evaluate('widget.value')=='8小时35分'
    p.reload();p.evaluate('scan()')
    expect(p.locator('.session-wrap .item')).to_have_count(2)
    assert p.evaluate('prefs.goal===420 && widget.value==="8小时35分"')
    tap('.item');act('edit')
    expect(p.locator('#startTime')).to_have_value('23:00')
    expect(p.locator('#durationInfo')).to_contain_text('8小时')
    wheel.press('ArrowUp')
    expect(p.locator('#startTime')).to_have_value('23:59')
    p.wait_for_timeout(400);act('saveTime')
    assert p.evaluate('widget.value')=='7小时36分'
    tap('.period button:last-child')
    expect(p.locator('.point')).to_have_count(30)
    tap('.nav button:nth-child(3)')
    expect(p.locator('.history>button')).to_have_count(30)
    tap('.history>button')
    tap('[aria-label="切换日间"]')
    expect(p.locator('.app.day')).to_be_visible()
    tap('[aria-label="设置"]');act('layout')
    expect(p.locator('.big')).to_be_visible()
    act('tab:settings');act('layout')
    expect(p.locator('.session-wrap')).to_be_visible()
    for w in (320,360,412):
        p.set_viewport_size({'width':w,'height':770})
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
    assert not errors,errors
    print('APK assets: onboarding, usage snapshot, wheel gestures, midnight, save, reload, widget, themes, trend, history, classic UI passed.')
    b.close()
