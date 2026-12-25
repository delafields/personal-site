#!/usr/bin/env python3
"""Draws Resources/frames.png and Resources/icon.png from the web page's cursor art.

Run this only after a change to app/code/pregnant-cursor/cursorArt.js.
Needs: pip install playwright, and Google Chrome.
The sheet has FRAMES frames in COLS columns. Frame n shows t = n * STEP.
Keep these numbers the same as in PregnantCursor.swift.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
ART = HERE.parents[1] / 'app/code/pregnant-cursor/cursorArt.js'
FRAMES, COLS, STEP = 49, 7, 0.025
UNITS_W, UNITS_H, MARGIN = 160, 220, 10  # art units
PX = 0.75                                # pixels for each art unit

js = ART.read_text().replace('export function', 'function')
w, h = int(UNITS_W * PX), int(UNITS_H * PX)
rows = -(-FRAMES // COLS)
page_html = f'''<body style="margin:0;background:transparent"><div id="r"></div><script>{js}
const frame = (n) => `<svg x="${{(n % {COLS}) * {w}}}" y="${{Math.floor(n / {COLS}) * {h}}}" width="{w}" height="{h}" viewBox="-{MARGIN} -{MARGIN} {UNITS_W} {UNITS_H}">${{cursorMarkup(n * {STEP}, 'f' + n)}}</svg>`
const sheet = () => `<svg xmlns="http://www.w3.org/2000/svg" style="display:block" width="{w * COLS}" height="{h * rows}">${{Array.from({{ length: {FRAMES} }}, (_, n) => frame(n)).join('')}}</svg>`
const icon = () => `<svg style="display:block" width="1024" height="1024"><rect x="100" y="100" width="824" height="824" rx="185" fill="#f2b632"/><g transform="translate(335 215) scale(3)">${{cursorMarkup(1, 'i')}}</g></svg>`
</script></body>'''

with sync_playwright() as p:
    browser = p.chromium.launch(channel='chrome', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': max(1024, w * COLS), 'height': max(1024, h * rows)})
    page.set_content(page_html)
    for name, size in (('sheet', (w * COLS, h * rows)), ('icon', (1024, 1024))):
        page.evaluate(f'document.getElementById("r").innerHTML = {name}()')
        out = 'frames.png' if name == 'sheet' else 'icon.png'
        page.screenshot(path=str(HERE / 'Resources' / out), omit_background=True,
                        clip={'x': 0, 'y': 0, 'width': size[0], 'height': size[1]})
    browser.close()
