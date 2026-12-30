from pathlib import Path
base=Path(__file__).parent
src=base/'app/src/main/assets'
page=(src/'index.html').read_text(encoding='utf-8')
for name in ('style.css','engine.js','sky.js','day.js','messages.js','locale.js','motion.js','app.js'):
    page=page.replace('/*'+name+'*/',(src/name).read_text(encoding='utf-8'))
(base/'SleepEtch-Preview.html').write_text(page,encoding='utf-8')
