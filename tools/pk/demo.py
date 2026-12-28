"""Record the interactive product itself using Playwright, local Chrome and FFmpeg."""
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
import subprocess

root=Path(__file__).resolve().parents[2]
out=root/'output'
(out/'motion').mkdir(parents=True,exist_ok=True)
size={'width':1440,'height':810}
with sync_playwright() as pw, TemporaryDirectory() as temp:
    browser=pw.chromium.launch(channel='chrome',headless=True)
    ctx=browser.new_context(viewport=size,record_video_dir=temp,record_video_size=size,offline=True)
    p=ctx.new_page()
    p.set_default_timeout(5000)
    p.goto((root/'pk.html').as_uri())
    p.evaluate("document.fonts.ready")
    p.wait_for_timeout(750)
    p.screenshot(path=str(out/'flight.png'))
    p.evaluate("""()=>{
        let n=1;
        do { PK.s.seed=n++; } while(PK.prepare().plan()[0].prompt!=='bridge' && n<200);
    }""")
    def click(action):
        p.locator('[data-do="'+action+'"]:visible').first.click()
    with p.expect_download() as event:
        click('export')
    event.value.save_as(out/'word-race.html')
    p.wait_for_timeout(250)
    click('edit')
    p.wait_for_timeout(1150)
    p.screenshot(path=str(out/'word-editor.png'))
    click('dismiss')
    click('count')
    p.wait_for_timeout(420)
    p.click('[data-val="4"]')
    p.evaluate("""()=>{
        let n=1;
        do { PK.s.seed=n++; } while(PK.prepare().plan()[0].prompt!=='bridge' && n<200);
    }""")
    click('preview')
    p.wait_for_timeout(950)
    click('keepPlan')
    p.wait_for_timeout(430)
    click('start')
    p.locator('.player').first.wait_for()
    plan=p.evaluate('PK.prepare().plan()')
    for i,row in enumerate(plan):
        a,b=row['correct']
        p.wait_for_timeout(850 if i==0 else 580)
        if i==0:p.screenshot(path=str(out/'flight-race.png'))
        p.keyboard.press('aszx'[(a+int(i==1))%4])
        p.wait_for_timeout(560 if i==0 else 360)
        p.keyboard.press('klnm'[(b+int(i in (0,1)))%4])
        p.wait_for_timeout(1420 if i==0 else 1080)
        click('next')
    p.wait_for_timeout(950)
    p.evaluate("window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'})")
    p.wait_for_timeout(1350)
    video=p.video
    ctx.close()
    browser.close()
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(video.path()),'-an',
                    '-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p',
                    '-movflags','+faststart',str(out/'motion'/'flight.mp4')],check=True)
