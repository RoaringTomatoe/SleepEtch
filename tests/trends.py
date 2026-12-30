from pathlib import Path
from playwright.sync_api import sync_playwright
import os
url=(Path(__file__).resolve().parents[1]/'SleepEtch-Preview.html').as_uri()+'#classic'
with sync_playwright() as pl:
 b=pl.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 p=b.new_page(locale='zh-CN',viewport={'width':375,'height':800})
 errors=[]
 p.on('pageerror',lambda err:errors.append(err))
 p.goto(url)
 p.evaluate("""()=>{
  run('tab:trend');
  rows=[null,372,425,390,467,434,420].flatMap((v,i)=>{
    const b=local(now,i-6,'09:00');
    return v?[{a:b-v*M,b,kind:'sleep'}]:[];
  });
  render()
 }""")
 assert p.locator('.rule span').all_text_contents()==['6:00','6:30','7:00','7:30','8:00']
 assert p.locator('.none').count()==1
 p.wait_for_timeout(300)
 if os.environ.get('SHOTS'):p.screenshot(path='../trend.png')
 p.locator('.trend button').nth(1).click()
 assert '6小时12分' in p.locator('.record').first.inner_text()
 p.evaluate("rows.push({a:local(now,-10,'00:00'),b:local(now,-10,'12:00'),kind:'sleep'});run('period:30')")
 assert p.locator('.bar').count()==30 and p.locator('.rule').last.inner_text()>'12:00'
 p.emulate_media(reduced_motion='reduce')
 p.evaluate("run('period:7')")
 assert p.evaluate("!app.querySelector('.trend').getAnimations({subtree:true}).length")
 p.evaluate("rows=[];render()")
 assert p.locator('.none').count()==7 and p.locator('.rule').count()==0
 p.add_init_script("""window.Night={locales(){return 'zh-CN'},state(){return sessionStorage.state||''},restore(){window.called=true},
 appearance(){return '{}'},look(){},storage(){showStorage({events:30002,db:90112,prefs:1200,web:321000,cache:111111})}}""")
 p.reload()
 p.locator('[data-act=importData]').click()
 assert p.evaluate('window.called')
 p.evaluate("sessionStorage.state=JSON.stringify({done:true})")
 p.reload();p.evaluate("run('tab:settings');run('storage')")
 assert p.locator('.storage-row').count()==5
 if os.environ.get('SHOTS'):p.wait_for_timeout(400);p.screenshot(path='../storage.png')
 assert not errors,errors
 print('Trend, selection, empty, reduced motion, storage and import bridge passed')
 b.close()
