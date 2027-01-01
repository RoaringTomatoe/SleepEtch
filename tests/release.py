"""Test packaged UI and JavaScript bridge contracts with deterministic local dates."""
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import os,base64,struct
root=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as work,ZipFile(root/'build/local/SleepEtch.apk') as apk,sync_playwright() as pl:
    html=apk.read('assets/index.html').decode()
    for k in ['style.css','engine.js','sky.js','day.js','messages.js','locale.js','motion.js','app.js']:
        asset=apk.read('assets/'+k)
        assert asset==(root/'app/src/main/assets'/k).read_bytes()
        html=html.replace('/*'+k+'*/',asset.decode())
    dest=Path(work)/'index.html'
    dest.write_text(html)
    b=pl.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=b.new_page(locale='zh-CN',timezone_id='Asia/Shanghai',viewport={'width':360,'height':780},has_touch=True,is_mobile=True,color_scheme='dark')
    p.set_default_timeout(5500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.add_init_script("""Date.now=()=>new Date(2027,0,1,16,30).getTime()
    window.Night={
     state(){return sessionStorage.saved||'{"done":true}'},appearance(){return sessionStorage.look||'{}'},
     save(s){sessionStorage.saved=s},look(d,s){if(s)sessionStorage.look=s},locales(){return 'zh-CN'},
     widget(s){window.summarySent=JSON.parse(s)},poster(s,y){window.sent=[s,y]},
     pinIcon(){window.pinCount=(window.pinCount||0)+1;return window.pinResult||'pinRequested'},
     chooseIcon(i){sessionStorage.icon=i;return true},appIcon(){return Number(sessionStorage.icon||0)},
     tick(){window.ticks=(window.ticks||0)+1},rescan(){window.scanned=true;scan()}
    }
    window.scan=()=>{
     const z=local(Date.now(),0,'00:00')
     receive({now:Date.now(),access:true,ready:true,lastRead:Date.now(),events:[
       [z-H,7],[z-H,16],[z+2*H,26],[z+2*H+30000,27],[z+7*H,18],
       ...Array.from({length:28},(_,i)=>[z+7*H+(i+1)*20*M,7])
     ]})
    }""")
    def tap(selector):p.locator(selector).first.tap()
    def act(a):tap('[data-act="'+a+'"]')
    ev=p.evaluate
    p.goto(dest.as_uri())
    ev('scan()')
    expect(p.locator('.item')).to_have_count(1)
    assert ev("yearReport(2026).n===0 && yearReport(2027).avg===480")
    assert ev("Array.from({length:6},(_,i)=>ui.season(new Date(2027,0,2,[5,8,12,17,19,23][i]))).join()")== '0,1,2,3,4,5'
    tap('.actions button:last-child')
    act('sky')
    for phase in range(6):
        act('skyTime:'+str(phase))
        assert ev("$('skyHour').textContent")==['05:00','08:00','12:00','17:00','19:00','23:00'][phase]
    act('solar:0');assert ev('prefs.solar===false')
    act('solar:1');act('close')
    act('icons')
    assert ev("Array.from(document.querySelectorAll('.icoPick img')).every(x=>x.naturalWidth===432)")
    for i in [1,2,3,4,0]:
        act('previewIcon:'+str(i));act('setIcon:'+str(i))
        assert ev('Night.appIcon()')==i
        act('icons')
    assert not ev('window.pinCount')
    act('previewIcon:2')
    expect(p.locator('[data-act=pinIcon]')).to_have_count(0)
    act('previewIcon:0')
    for n,key in enumerate(['pinRequested','pinUpdated','pinUnavailable','tryAgain'],1):
        ev('v=>window.pinResult=v',key)
        act('pinIcon')
        assert ev('window.pinCount')==n and ev("$('toast').textContent===tr(pinResult)")
    act('close');act('haptics');ev('wheelTick()');assert not ev('!!window.ticks')
    act('haptics');assert ev('window.ticks')==1
    act('status')
    expect(p.locator('.sheet')).to_contain_text('02:00')
    tap('.sheet [data-act=sync]');assert ev("scanned && !scanning && modal==='status'")
    act('close');act('year');act('retain:2027')
    assert ev('prefs.diary["2027-01-01"][0]')==480
    act('poster:2027')
    assert ev("sent[1]") == 2027
    png=base64.b64decode(ev('sent[0]'))
    assert png[:8]==b'\x89PNG\r\n\x1a\n' and struct.unpack('>II',png[16:24])==(900,1810)
    ev("""()=>{
      for(let n=1;n<=8;n++)prefs.diary['2026-04-0'+n]=[480,n%2?1435:5,480,1]
      for(let n=1;n<=8;n++)prefs.diary['2026-05-0'+n]=[425,n*30,480,0]
      save()
    }""")
    assert ev('yearReport(2026).best===3 && yearReport(2026).naps===8')
    p.reload();ev('scan()')
    assert ev('yearReport(2026).n')==16
    tap('.add');act('saveTime')
    assert ev('yearReport(2027).naps===1 && yearReport(2027).avg===515')
    p.locator('.item').last.tap();act('undo');assert ev('yearReport(2027).avg')==480
    act('recover');assert ev('yearReport(2027).avg')==515
    ev("run('sync')");assert ev('yearReport(2027).avg')==515
    tap('.nav button:nth-child(2)');expect(p.locator('.rline')).to_have_count(7)
    expect(p.locator('.rline b.nap')).to_have_count(1)
    tap('.rhythm .heading button:last-child')
    assert p.locator('.rwindow').evaluate('el=>el.scrollWidth>el.clientWidth')
    tap('.period button:last-child');expect(p.locator('.rline')).to_have_count(30)
    tap('.nav button:first-child')
    ev('window.scrollTo(0,0)')
    p.mouse.move(90,140);p.mouse.down();p.mouse.move(225,141,steps=6);p.mouse.up()
    assert ev('date(focus)')=='2026-12-31'
    expect(p.locator('.goal .mint')).to_have_text('—')
    ev("run('tab:settings');run('year:2026')")
    act('retain:2026');act('delDiary:2026')
    assert ev('!prefs.diary && yearReport(2027).n===1')
    act('close')
    for width in [320,412]:
        p.set_viewport_size({'width':width,'height':820})
        issues=ev("""async()=>{
          let issues=[]
          for(let i=0;i<12;i++){
            run('lang:'+i);run('tab:home')
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
            await Promise.all(document.querySelector("#motionHost").shadowRoot.querySelector(".nav").getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{})))
            await new Promise(r=>setTimeout(r,480))
            const shadow=document.querySelector('#motionHost').shadowRoot
            if(/undefined|NaN/.test(shadow.querySelector('main').textContent))throw Error('undefined')
            for(const node of shadow.querySelectorAll('.nav,.nav button,.heading,.actions,.brand,.metrics,.panel,.goal,.item,.hero-num')){
               const rect=node.getBoundingClientRect()
               if(rect.right>innerWidth+2||rect.left< -2||node.scrollWidth>node.clientWidth+5)issues.push([i,node.className,Math.round(rect.right),node.scrollWidth-node.clientWidth])
            }
          }return issues
        }""")
        print(width,issues[:30],flush=True)
        assert not issues
    assert not errors,errors
    b.close()
    print('APK bridge tests passed: New Year, reboot, icons, haptics, rescan, poster, consent, undo, rhythm, swipe, twelve locales.')
