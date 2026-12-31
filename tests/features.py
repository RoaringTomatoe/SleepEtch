"""Browser regression test for the policy on missed sleep and JS-native handoffs."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,os,tempfile
url=(Path(__file__).resolve().parents[1]/'SleepEtch-Preview.html').as_uri()+'#classic'
with sync_playwright() as pl:
    b=pl.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':360,'height':780},locale='zh-TW')
    p.set_default_timeout(3500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.goto(url)
    def act(a):p.locator('[data-act="'+a+'"]').first.click()
    assert p.evaluate('autoLanguage && language===1')
    assert p.evaluate("['zh-CN','zh-Hant','zh-HK','zh-MO','zh-Hans-HK','pt-PT','es-MX','ko','it','ja','pl','ru','fr','de','tr'].map(x=>resolveSystem([x]))")==[0,1,1,1,0,9,8,4,7,3,10,11,5,6,2]
    assert p.evaluate("resolveSystem(['nl','fr-CH'])")==5
    act('tab:settings');act('language');act('lang:2');act('language');act('lang:auto')
    p.reload();assert p.evaluate("language===1 && autoLanguage")
    act('tab:settings');act('export')
    with p.expect_download() as download:
        act('write')
    data=json.loads(download.value.path().read_text())
    assert len(data['history']['days'])==30 and len(data['events'])>100 and data['demo']
    p.add_init_script("Date.now=()=>new Date(2027,0,1,16,30).getTime()")
    p.add_init_script("""window.Night={
      locales(){return 'zh-CN'},state(){return sessionStorage.saved||'{"done":true}'},
      save(s){sessionStorage.saved=s},look(){},appearance(){return '{}'},
      widget(s){window.last=JSON.parse(s)},exportAll(s){window.data=JSON.parse(s)},clear(){window.cleared=true}
    }""")
    snapshot="""()=>{
      const z=local(Date.now(),0,'00:00');
      receive({now:z+10*H,access:true,ready:true,events:Array.from({length:31},(_,i)=>[z-H+i*20*M,7])})
    }"""
    p.reload();p.evaluate(snapshot)
    assert p.locator('.sheet h1').inner_text()=='昨晚没睡吗？'
    act('awake')
    assert p.locator('#toast').inner_text()=='记得休息'
    p.reload();p.evaluate(snapshot)
    assert p.locator('.sheet').count()==0 and p.evaluate('last.note')=='昨晚没睡'
    act('night');act('slept')
    assert p.locator('#startTime').count()==1
    act('saveTime')
    assert p.evaluate('last.value')=='9小时'
    assert p.locator('.night-note').count()==0
    act('tab:settings');act('export');act('write')
    assert p.evaluate('window.data.days[29].sleepMinutes')==540
    act('clear');act('close')
    assert p.evaluate('!window.cleared')
    act('clear');act('erase')
    assert p.evaluate('window.cleared')
    assert not errors,errors
    b.close()
    print('Locale fallback, prompt, correction, export and deletion passed')
