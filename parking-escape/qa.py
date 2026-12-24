from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,tempfile,os
root=Path(__file__).resolve().parents[1];out=Path(tempfile.gettempdir());cat=json.loads((root/'parking-escape/catalog.json').read_text(encoding='utf-8'))
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(root)));Thread(target=s.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{s.server_port}/parking-escape/'
key='exitgarage-preview-v1'
def hit(p,a):
 q='[data-act="'+a+'"]';modal=p.locator('#sheet[open] '+q);(modal.first if modal.count() else p.locator(q).first).click()
def getdb(p):return p.evaluate('k=>JSON.parse(localStorage.getItem(k)||"{}")',key)
def state(p,l):return getdb(p).get('runs',{}).get(l['id'],[])
def layout(p,w,h):
 assert p.evaluate('document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth'),(w,h,'scroll')
 ad=p.locator('#ad').bounding_box();assert ad['height']==50 and ad['y']+ad['height']<=h
 for a in ['.home','.menu','.goal','.arena','.controls']:
  loc=p.locator(a)
  if loc.count():
   r=loc.bounding_box();assert r['y']>=0 and r['x']>=0 and r['x']+r['width']<=w+.5 and r['y']+r['height']<=ad['y']+.5,(w,h,a,r,ad)
 if p.locator('.arena').count():
  a=p.locator('.arena').bounding_box();c=p.locator('.controls').bounding_box();assert a['y']+a['height']<=c['y'],(a,c)
  assert p.locator('#blockers').count()==1 and '最短' in p.locator('.goal').inner_text()
  assert p.locator('.toolbar').bounding_box()['y']>=0
  g=p.locator('.gate').bounding_box();assert g['x']>=a['x']+a['width']-2 and g['x']+g['width']<=w+.5,(w,g,a)
  assert p.locator('.gate').evaluate("e=>getComputedStyle(e,'::before').writingMode==='vertical-rl' && getComputedStyle(e).pointerEvents==='none'")
def drag(p,l,s,m,check_preview=False):
 i=m['i'];el=p.locator('.car[data-i="'+str(i)+'"]');r=el.bounding_box();a=p.locator('.arena').bounding_box();cell=a['width']/6;delta=(m['to']-s[i])*cell;h=l['cars'][i]['axis']=='h';x=r['x']+r['width']/2;y=r['y']+r['height']/2
 if l['id']=='hard-pilot-2':
  if h:x=r['x']+r['width']*.86
  else:y=r['y']+r['height']*.86
 p.mouse.move(x,y);p.mouse.down();assert p.locator('.range').is_visible()
 p.mouse.move(x+(delta*.55 if h else 0),y+(0 if h else delta*.55),steps=4)
 if check_preview:assert p.locator('.snap-preview').is_visible() and abs((el.bounding_box()['x']-r['x']) if h else (el.bounding_box()['y']-r['y']))>cell*.2
 p.mouse.move(x+(delta if h else 0),y+(0 if h else delta),steps=4);p.mouse.up();s[i]=m['to']
def start(p,l):
 if l['id']=='tutorial':hit(p,'tutorial')
 else:hit(p,'list');hit(p,'tier:'+l['difficulty']);hit(p,'level:'+l['id'])
def solve_ui(p,l,w,h):
 start(p,l);layout(p,w,h);pos=[c['pos'] for c in l['cars']]
 assert len(state(p,l))==0
 for j,m in enumerate(l['solution']):
  if j==len(l['solution'])-1:
   assert m['i']==0 and p.locator('.gate.open').is_visible() and '開通' in p.locator('#blockers').inner_text()
  drag(p,l,pos,m,check_preview=(j==0));assert len(state(p,l))==j+1,(l['id'],j,state(p,l));assert int(p.locator('#moves').inner_text())==j+1
  if j<len(l['solution'])-1:layout(p,w,h)
  else:
   assert p.locator('.exitcar').count()==1
   if w==390 and l['id']=='normal-pilot-1':p.wait_for_timeout(100);p.screenshot(path=str(out/'app025-exit-390.png'))
 p.locator('#sheet[open]').wait_for();assert getdb(p)['wins'][l['id']]==l['minMoves'];assert '脱出成功' in p.locator('#sheet').inner_text()
 hit(p,'home')
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,executable_path=os.environ.get('CHROME_BIN',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
 for width,height in [(320,568),(375,667),(390,844),(430,932),(1536,743)]:
  p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(6000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url);p.locator('.home h1').wait_for();layout(p,width,height);p.screenshot(path=str(out/f'app025-home-{width}.png'))
  hit(p,'list');layout(p,width,height);
  for d in ('easy','normal','hard'):
   hit(p,'tier:'+d);layout(p,width,height);assert p.locator('.stages button').count()==6
  hit(p,'home')
  hit(p,'tutorial');layout(p,width,height);p.screenshot(path=str(out/f'app025-tutorial-{width}.png'))
  m=cat['tutorial']['solution'][0];l=cat['tutorial'];pos=[c['pos'] for c in l['cars']];r=p.locator('.car[data-i="1"]').bounding_box();p.mouse.click(r['x']+r['width']/2,r['y']+r['height']/2);assert len(state(p,l))==0
  # wrong-axis, short drag, and cancel must not change the position
  x=r['x']+r['width']/2;y=r['y']+r['height']/2;p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+25,y,steps=3);p.mouse.up();p.wait_for_timeout(180);assert len(state(p,l))==0
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y+6,steps=3);p.mouse.up();p.wait_for_timeout(180);assert len(state(p,l))==0
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y+50,steps=3);p.locator('.car[data-i="1"]').dispatch_event('pointercancel',{'pointerId':1,'bubbles':True});p.mouse.up();p.wait_for_timeout(180);assert len(state(p,l))==0
  drag(p,l,pos,m,True);assert len(state(p,l))==1;hit(p,'undo');assert len(state(p,l))==0;hit(p,'home')
  for l in ([cat['tutorial'],*cat['levels']] if width in [320,390] else [cat['tutorial'],cat['levels'][0]]):
   solve_ui(p,l,width,height)
  assert not errors,errors
  print(width,height,'all requested levels replay, bounds, cancel, undo, win PASS')
  p.close()
 # save/reload/practice and reset
 p=b.new_page(viewport={'width':390,'height':844});p.goto(url);l=cat['levels'][2];start(p,l);p.screenshot(path=str(out/'app025-play-390.png'));pos=[c['pos'] for c in l['cars']];drag(p,l,pos,l['solution'][0],True);saved=state(p,l);hit(p,'home');hit(p,'tutorial');hit(p,'home');assert getdb(p)['last']==l['id'];p.reload();hit(p,'start');assert p.locator('#moves').inner_text()=='1' and state(p,l)==saved;hit(p,'reset');hit(p,'confirmreset');assert state(p,l)==[] and p.locator('#moves').inner_text()=='0';assert getdb(p)['last']==l['id'];print('resume, practice separation, reset PASS')
 # simulate real touch events using CDP
 p=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True);p.goto(url);hit(p,'tutorial');l=cat['tutorial'];m=l['solution'][0];r=p.locator('.car[data-i="1"]').bounding_box();a=p.locator('.arena').bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;delta=(m['to']-l['cars'][1]['pos'])*a['width']/6
 c=p.context.new_cdp_session(p)
 c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
 c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y+delta*.5}]})
 p.wait_for_timeout(80);assert p.locator('.range').is_visible()
 c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y+delta}]})
 c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 p.wait_for_timeout(80);assert len(state(p,l))==1;print('simulated touch drag PASS')
 b.close()
s.shutdown()
