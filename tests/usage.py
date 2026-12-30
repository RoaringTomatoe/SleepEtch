"""Mock the bridge with an old standby correction and replay Android event categories."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
url=(Path(__file__).resolve().parents[1]/'SleepEtch-Preview.html').as_uri()+'#classic'
with sync_playwright() as pl:
    b=pl.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(viewport={'width':360,'height':780},locale='zh-CN',timezone_id='Asia/Shanghai')
    p.set_default_timeout(3000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e))
    p.add_init_script("""const z=new Date(2026,11,27).getTime(), t=(h,m=0)=>z+3600000*h+60000*m;
    window.Night={
      locales(){return 'zh-CN'},state(){return sessionStorage.saved||JSON.stringify({done:true,edits:[
      {kind:'standby',fixed:true,reason:'light',a:t(19,6),origA:t(19,6),b:t(20,46),origB:t(20,46)}]})},
      save(s){sessionStorage.saved=s},look(){},appearance(){return '{}'},widget(s){window.last=JSON.parse(s)}
    };
    window.snap=(locked=false)=>receive({now:t(21),ready:true,access:true,events:[
      [t(1,16),7],[t(1,16),16],[t(8,47),18],[t(19,6),7],...(locked?[[t(19,6),16]]:[]),[t(20,46),7]]});
    """)
    def act(a):p.locator('[data-act="'+a+'"]').first.click()
    p.goto(url)
    p.evaluate('snap()')
    assert p.locator('.sheet').count()==0 and p.locator('.record').count()==1
    assert p.evaluate("summary(rows,now).total===451 && last.value==='7小时31分'")
    act('tab:settings');act('ignored');act('revisit:0');act('no')
    assert p.locator('.record').count()==2
    act('record:0');act('active')
    assert p.locator('.record').count()==1
    p.reload();p.evaluate('snap(true)')
    assert p.locator('.sheet').count()==0 and p.locator('.record').count()==1
    act('tab:settings');act('ignored');act('revisit:0');act('undo')
    p.reload();p.evaluate('snap(true)')
    assert p.locator('.sheet h1').inner_text()=='你睡着了吗？'
    act('active')
    assert p.evaluate('rows.length===1 && prefs.edits[0].kind==="active" && summary(rows,now).total===451')
    assert not errors,errors
    b.close()
    print('Old standby exclusion, restore, interaction, reload and widget passed')
