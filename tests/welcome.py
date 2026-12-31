"""Exercise first launch with a persistent local bridge and the actual page."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
url=(Path(__file__).resolve().parents[1]/'SleepEtch-Preview.html').as_uri()
# Form-state regression tests. The real wheel gestures are covered by motion.py.
def set_time(p,selector,value):
    p.locator(selector).evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}",value)
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv("CHROMIUM"))
 p=b.new_page(locale='zh-CN',viewport={'width':360,'height':760})
 p.set_default_timeout(3500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(e))
 p.add_init_script("""window.Night={
    locales(){return window.tags||'zh-Hans-CN'},state(){return sessionStorage.state||''},save(s){sessionStorage.state=s},
    look(day,s){if(s)sessionStorage.style=s},appearance(){return sessionStorage.style||'{}'},
    rescan(){},widget(s){window.summarySent=JSON.parse(s)}
 }""")
 def act(key):p.locator('[data-act="'+key+'"]').first.click()
 p.goto(url)
 assert p.evaluate('stage===-1 && light && autoLanguage')
 assert p.locator('h1').inner_text()=='你使用这个语言吗？'
 for width in [320,393]:
  p.set_viewport_size({'width':width,'height':740})
  for mode in ['dark','light']:
   p.emulate_media(color_scheme=mode)
   p.locator('html.light' if mode=='light' else 'html:not(.light)').wait_for(state='attached')
   p.evaluate("""()=>{
    for(const [code,name] of languages){
      window.tags=code;syncSystem();
      if(!document.querySelector('.locale-choice').innerText.includes(name)||document.title.includes('Yeji') ||
        document.documentElement.scrollWidth>innerWidth||document.querySelector('.accept').getBoundingClientRect().bottom>innerHeight)
        throw Error(code+' '+document.title)
    }
    window.tags='zh-CN';syncSystem()
   }""")
 act('language');act('lang:1')
 assert p.evaluate('language===1 && !sessionStorage.style')
 p.reload()
 act('confirmLanguage')
 assert p.evaluate('JSON.parse(sessionStorage.style).lang==="auto" && stage===1')
 p.reload()
 assert p.evaluate('stage===1 && theme==="auto"')
 set_time(p,'#from','22:35');p.emulate_media(color_scheme='dark')
 p.locator('html:not(.light)').wait_for(state='attached');assert p.input_value('#from')=='22:35'
 act('next');act('mode:work');set_time(p,'#workFrom','08:30');set_time(p,'#workTo','08:30');act('next')
 assert p.evaluate('stage===2')
 set_time(p,'#workTo','17:30');act('language');act('lang:2')
 assert p.input_value('#workFrom')=='08:30'
 act('next');act('next');act('skip')
 p.reload()
 assert p.evaluate("stage===0 && prefs.dayMode==='work' && prefs.workTo==='17:30' && language===2")
 stream="""()=>{
   const z=local(Date.now(),0,'00:00');
   receive({now:z+15*H,access:true,ready:true,events:[[z+12*H,7],[z+12*H,16],[z+13*H,18]]});
 }"""
 p.evaluate(stream)
 assert p.evaluate("!modal && rows[0].kind==='standby' && summarySent.value==='—'")
 p.locator('.actions button:last-child').click();act('daytime');act('mode:nap');act('saveDay');act('tab:home')
 assert p.evaluate("!modal && rows[0].kind==='sleep' && summarySent.week[6][0]===60")
 p.locator('.item').first.click();act('no');p.reload();p.evaluate(stream)
 assert p.evaluate("rows[0].kind==='standby' && rows[0].fixed")
 p.locator('.actions button:last-child').click();act('look:day');p.reload();assert p.evaluate("light && theme==='day'")
 p.locator('.actions button:last-child').click();act('look:auto');assert p.evaluate("!light && theme==='auto'")
 p.evaluate("sessionStorage.clear()");p.reload()
 act('language');act('lang:1');act('confirmLanguage');p.reload()
 assert p.evaluate('language===1 && !autoLanguage && stage===1')
 p.evaluate("""sessionStorage.style=JSON.stringify({light:true,lang:'fr'});sessionStorage.state=JSON.stringify({done:true})""")
 p.reload()
 assert p.evaluate("!light && language===5 && stage===0 && prefs.dayMode==='ask'")
 assert not errors,errors
 print('First launch, locale confirmation, theme migration, daytime choices and widget updates passed')
 b.close()
