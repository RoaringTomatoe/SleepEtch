from pathlib import Path
import os
from playwright.sync_api import sync_playwright
# Form-state regression tests. The real wheel gestures are covered by motion.py.
def set_time(p,selector,value):
    p.locator(selector).evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}",value)
with sync_playwright() as pl:
    b=pl.chromium.launch(executable_path=os.getenv("CHROMIUM"))
    p=b.new_page(locale='zh-CN',viewport={'width':320,'height':720},has_touch=True)
    p.set_default_timeout(2500)
    errors=[]
    p.on('pageerror',lambda err:errors.append(err))
    p.goto((Path(__file__).resolve().parents[1]/'SleepEtch-Preview.html').as_uri()+'#classic')
    def act(k):p.locator('[data-act="'+k+'"]').first.click()
    act('toggle')
    act('tab:settings')
    act('language')
    act('lang:1')
    assert p.locator('html').get_attribute('lang')=='zh-Hant'
    assert '設定' in p.locator('h1').inner_text()
    p.reload()
    assert p.evaluate("!light && language===1")
    act('tab:settings');act('guide')
    set_time(p,'#from','01:05')
    act('language');act('lang:0')
    assert p.input_value('#from')=='01:05'
    assert '第一时间' in p.locator('.intro').inner_text()
    act('next');act('next');act('next')
    assert p.evaluate("prefs.from==='01:05'")
    for w in [320,393]:
        p.set_viewport_size({'width':w,'height':810})
        p.add_style_tag(content='*{animation:none!important;transition:none!important}')
        issues=p.evaluate("""()=>{
          const problems=[];
          function check(view){
            const root=modal?layer:app;
            const s=root.textContent;
            if(/undefined|NaN|\\$\\{/.test(s)) throw Error(view+' '+s);
            if(view!=='language'&&(language>=5||language===2||language===4)){
              if(/[一-龥]/.test(s.replaceAll('夜迹','')))throw Error(view+' unexpected Han '+s);
            }
            for(const node of root.querySelectorAll('header,button,.when label,.sheet,.title,.record .grow,nav,.listrow,.legend,.day,.metric,.big,.intro,.legend span')){
              const r=node.getBoundingClientRect();
              if(r.width&&(node.scrollWidth>node.clientWidth+3||r.right>window.innerWidth+1||r.left< -1)){
                problems.push([language,view,node.className,node.innerText.slice(0,22),node.scrollWidth-node.clientWidth])
              }
            }
          }
          for(const day of [false,true]){
            for(let i=0;i<12;i++){
              run('lang:'+i);run(day?'look:day':'look:night');
              run('tab:home');check('home');
              detail(rows[0]);check('dialog');run('edit');check('edit');closeSheet();
              run('date');check('dates');closeSheet();
              run('tab:trend');run('period:7');check('7d');run('period:30');check('30d');
              run('tab:settings');check('settings');
              for(const a of ['daytime','night','export','info','schedule','threshold','pending','clear','language']){
                run(a);check(a);closeSheet();
              }
              run('guide');check('onboarding');run('next');check('daytime');run('mode:work');check('working');run('next');check('practice');
              stage=4;render();check('grant');stage=0;guideOnly=false;
            }
          }
          return problems;
        }""")
        print(w,'layout',len(issues),issues[:15])
        assert not issues
    assert not errors,errors
    b.close()
    print("All locale and theme combinations passed")
