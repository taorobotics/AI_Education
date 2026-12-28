"""Capture an offline walkthrough of the two lessons with a reproducible clock."""
from pathlib import Path
import math,sys,subprocess,base64,time
from playwright.sync_api import sync_playwright

base=Path(__file__).resolve().parents[2]
dest=base/'output/motion/living-book.mp4'
dest.parent.mkdir(exist_ok=True,parents=True)
if len(sys.argv)==1:
    (base/'tmp/leaf').mkdir(exist_ok=True,parents=True)
fps=60
def smooth(t):
    v=min(1,max(0,t))
    return v*v*(3-2*v)
def lerp(a,b,t):return [x+(y-x)*t for x,y in zip(a,b)]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='chrome',headless=True,args=['--hide-scrollbars'])
    p=b.new_page(viewport={'width':1440,'height':810},device_scale_factor=4/3)
    p.on('pageerror',lambda e:print('Page error:',e))
    p.add_init_script("""(()=>{
      let n=0,t=0,raf=new Map(),animations=[];
      window.requestAnimationFrame=fn=>{raf.set(++n,fn);return n};
      window.cancelAnimationFrame=id=>raf.delete(id);
      Object.defineProperty(performance,'now',{value:()=>t});
      const animate=Element.prototype.animate;
      Element.prototype.animate=function(...args){
        const a=animate.call(this,...args);a.pause();animations.push([a,t]);return a
      };
      window.tick=ms=>{
        t=ms;
        let now=Array.from(raf.values());raf.clear();now.forEach(fn=>fn(t));
        for(let [a,start] of animations){
          a.currentTime=t-start;
          if(a.effect&&t-start>=a.effect.getTiming().duration){a.onfinish?.();a.cancel()}
        }
        animations=animations.filter(v=>t-v[1]<v[0].effect.getTiming().duration)
      };
    })()""")
    p.goto((base/'output/living-book.html').as_uri()+'#lesson=light&angle=26&medium=water&step=1000')
    p.evaluate('document.fonts.ready')
    p.add_style_tag(content='*{transition:none!important;cursor:none!important} #mouse{position:fixed;left:0;top:0;z-index:99;width:28px;height:28px;background:rgba(255,255,255,.24);outline:2.4px solid #143060;border:2px solid white;border-radius:100%;box-shadow:0 2px 7px #25478066;pointer-events:none}')
    p.evaluate("document.body.insertAdjacentHTML('beforeend','<div id=mouse></div>')")
    client=p.context.new_cdp_session(p)
    def center(selector):
        rect=p.locator(selector).bounding_box()
        return rect['x']+rect['width']/2,rect['y']+rect['height']/2
    def svgpoint(s,x,y):
        return p.locator(s).evaluate('(g,xy)=>{let pt=new DOMPoint(...xy).matrixTransform(g.getScreenCTM());return [pt.x,pt.y]}',[x,y])
    def lamp(angle):
        a=math.radians(angle)
        return svgpoint('#light',280-149*math.sin(a),192-149*math.cos(a))
    if len(sys.argv)>1:
        if dest.exists():raise FileExistsError(dest)
        proc=subprocess.Popen(['ffmpeg','-loglevel','error','-n','-f','image2pipe','-c:v','mjpeg','-framerate',str(fps),'-i','-','-an','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-preset','fast','-crf','16','-movflags','+faststart',str(dest)],stdin=subprocess.PIPE)
    def render(t,d=4/3):
        shot=client.send('Page.captureScreenshot',dict(format='jpeg',quality=97,clip=dict(x=0,y=0,width=1440,height=810,scale=d),optimizeForSpeed=True))
        return base64.b64decode(shot['data'])
    pos=lamp(26)
    movie=len(sys.argv)>1
    current=0; pressed=False;t0=time.monotonic()
    def step(duration,target=None,mode=None):
        global pos,current,pressed
        a=pos
        if isinstance(target,str):target=center(target)
        for i in range(1,duration+1):
            current+=1
            p.evaluate('tickTime=>window.tick(tickTime)',1000*current/fps)
            t=smooth(i/duration)
            if callable(target):pos=target(t)
            elif target is not None:pos=lerp(a,target,t)
            if i==1 and mode in ('down','click'):
                p.mouse.down()
                pressed=True
            if target is not None:p.mouse.move(*pos)
            if i==duration and mode in ('up','click'):
                p.mouse.up()
                pressed=False
            p.evaluate("""([x,y,pressed,frame])=>{
             let e=document.getElementById('mouse')
             e.style.transform='translate('+(x-14)+'px,'+(y-14)+'px) scale('+(pressed?.77:1)+')'
             e.style.background=pressed?'#ffab51b3':'rgba(255,255,255,.25)'
             e.style.opacity=Math.max(0,Math.min(1,(frame-20)/15,(1200-frame)/35))
            }""", [*pos,pressed,current])
            if movie:proc.stdin.write(render(current))
        if not movie:
            print(current, p.locator('#readout').inner_text().replace('\n',' '),p.locator('#timeline').input_value())
            if current in [30,155,342,566,615,755,936,1002,1102,1210]:
                (base/'tmp/leaf'/f'film{current}.jpg').write_bytes(render(current,.52))
        if movie and current%5==0:print(current,round(time.monotonic()-t0),flush=True)
    # Explore refraction, then compare the last beam with a second medium.
    p.mouse.move(*pos)
    step(30)
    step(10,mode='down')
    step(115,lambda t:lamp(26+37*t),mode='up')
    step(32,'#pin')
    step(10,mode='click')
    step(57,'#presets button:nth-child(3)')
    step(10,mode='click')
    step(78)
    step(32,'#presets button:first-child')
    step(9,mode='click')
    step(44)
    step(24,'#presets button:nth-child(2)')
    step(9,mode='click')
    step(46,'[data-topic=math]')
    step(10,mode='click')
    step(50)
    step(49,svgpoint('#math',243,92))
    step(10,mode='down')
    step(94,lambda t:svgpoint('#math',243+70*t+56*math.sin(math.pi*t),92+128*t),mode='up')
    step(36,'#choices button:nth-child(2)')
    step(11,mode='click')
    step(55)
    step(60)
    step(54)
    step(35,svgpoint('#math',313,220))
    step(8,mode='down')
    step(100,lambda t:svgpoint('#math',313-127*t,220-111*t),mode='up')
    step(122)
    if movie:
        proc.stdin.close()
        assert proc.wait()==0
    print('frames',current)
    b.close()

