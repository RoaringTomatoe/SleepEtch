"""Optional. Rebuild the bundled illustration with Playwright and a local Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parent
with sync_playwright() as pl:
    browser = pl.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page()
    page.add_script_tag(path=str(root/'landscape.js'))
    url = page.evaluate('landscape()')
    (root.parent/'app/src/main/assets/sky.js').write_text("function landscape(){return '"+url+"'}\n")
    page.add_script_tag(path=str(root/'daylight.js'))
    url = page.evaluate('daylight()')
    (root.parent/'app/src/main/assets/day.js').write_text("function daylight(){return '"+url+"'}\n")
    browser.close()
