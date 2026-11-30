from playwright.sync_api import sync_playwright
FPS=30
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.goto('http://localhost:4395/video.html'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(300)
    D=pg.evaluate('DURATION'); n=int(D*FPS)
    for i in range(n):
        pg.evaluate(f'render({i/FPS})')
        pg.screenshot(path=f'frames/f{i:05d}.jpg', type='jpeg', quality=92)
    b.close(); print(n)
