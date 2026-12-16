import os,sys,base64,subprocess
from playwright.sync_api import sync_playwright
# usage: python3 render.py film.html out.mp4 poster_t [stills t1,t2,...]
src,out,pt=sys.argv[1],sys.argv[2],float(sys.argv[3])
stills=[float(v) for v in sys.argv[4].split(',')] if len(sys.argv)>4 else None
FPS=30
with sync_playwright() as p:
    b=p.chromium.launch(args=['--allow-file-access-from-files']); pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.goto('file://'+os.path.abspath(src)); pg.evaluate('window.ready')
    if stills:
        for t in stills:
            d=pg.evaluate(f'(render({t}),document.getElementById("c").toDataURL("image/jpeg",0.8))')
            open(f'/tmp/still_{os.path.basename(src)[:-5]}_{t:05.1f}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    else:
        ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart','-an',out],stdin=subprocess.PIPE)
        n=int(pg.evaluate('DUR')*FPS)
        for i in range(n):
            d=pg.evaluate(f'(render({i/FPS}),document.getElementById("c").toDataURL("image/jpeg",0.95))')
            ff.stdin.write(base64.b64decode(d.split(',')[1]))
        ff.stdin.close(); ff.wait()
        d=pg.evaluate(f'(render({pt}),document.getElementById("c").toDataURL("image/jpeg",0.85))')
        open(os.path.join(os.path.dirname(out),'poster.jpg'),'wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
