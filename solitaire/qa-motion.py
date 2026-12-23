
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json,time
root=Path(__file__).resolve().parents[1]
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(root)));Thread(target=s.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{s.server_port}/solitaire/'
key='app023-solitaire-hiyori-v1'
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,**({'executable_path':os.environ['CHROME_BIN']} if os.environ.get('CHROME_BIN') else {}))
 for width,height,mincard in [(320,568,40.3),(375,667,46.4),(390,844,48.6),(430,932,54.3),(1536,743,70)]:
  p=b.new_page(viewport={'width':width,'height':height})
  p.goto(url);p.locator('[data-act=quickfull]').wait_for();p.screenshot(path=str(Path(__import__('tempfile').gettempdir())/f'app023-native-home-{width}.png'))
  assert p.locator('[data-act=quickfull]').count()==1
  p.locator('[data-act=quickfull]').click();p.locator('#board-tour[open]').wait_for()
  for _ in range(5):p.locator('.tour-next').click()
  assert not p.locator('#board-tour').is_visible()
  db=lambda:p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
  before=db();old=before['last'];assert before['runs'][old]['state']['drawCount']==1
  card=p.locator('.playing').first.bounding_box();assert card['width']>=mincard-.1,(width,card)
  assert p.evaluate('document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth')
  p.locator('[data-act=stock]').click();id=db()['runs'][old]['state']['waste'][-1]
  motion=p.locator(f'[data-mid="{id}"]').evaluate('e=>e.getAnimations().map(a=>({ms:a.effect.getTiming().duration,frames:a.effect.getKeyframes()}))')
  assert motion and any('translate' in f.get('transform','') for a in motion for f in a['frames']),motion
  p.wait_for_timeout(250);assert db()['runs'][old]['state']['moves']==1
  p.screenshot(path=str(Path(__import__('tempfile').gettempdir())/f'app023-native-play-{width}.png'))
  p.locator('[data-act=home]').click();p.locator('[data-act=quickpilot]').click();assert db()['last']==old
  p.locator('[data-act=home]').click();p.locator('[data-act=daily]').click();assert db()['last']==old
  p.locator('[data-act=stock]').click();assert db()['last'].startswith('day:')
  p.locator('[data-act=home]').click();p.locator('[data-act=more]').click();p.locator('#sheet [data-act=full]').click();p.locator('[data-act="count:3"]').click();p.locator('[data-act^="game:"]').first.click()
  old3=db()['last'];p.locator('[data-act=stock]').click();new=db();now=new['last'];assert now!=old3 and new['runs'][now]['state']['drawCount']==3
  ids=new['runs'][now]['state']['waste'];assert len(ids)==3
  timings=p.evaluate("ids=>ids.map(i=>document.querySelector('[data-mid=\"'+i+'\"]').getAnimations().map(a=>a.effect.getTiming().delay))",ids)
  assert all(timings) and [v[0] for v in timings]==[0,36,72],timings
  p.wait_for_timeout(280)
  p.locator('[data-act=home]').click();p.locator('[data-act=practice]').click()
  p.locator('[data-src=tableau][data-i="0"]').click();p.locator('[data-src=tableau][data-i="1"]').click()
  flips=p.locator('.playing.back[aria-hidden=true]').count();assert flips==1
  p.wait_for_timeout(350)
  # Drag a legal K+Q stack as a pair.
  king=p.locator('[data-src=tableau][data-i="1"][data-k="0"]');dst=p.locator('.column').nth(2);r=king.bounding_box();q=dst.bounding_box()
  p.mouse.move(r['x']+8,r['y']+8);p.mouse.down();p.mouse.move(q['x']+8,q['y']+8,steps=5)
  hidden=p.locator('.column [data-mid]').evaluate_all("els=>els.filter(e=>e.style.visibility==='hidden').length")
  assert hidden==2,hidden
  p.mouse.up();p.wait_for_timeout(400);assert p.locator('.column').nth(2).locator('[data-mid]').count()==2
  assert db()['last']==now
  p.locator('[data-act=home]').click();p.locator('[data-act=resume]').click();assert db()['last']==now
  print(json.dumps({'w':width,'h':height,'cardW':round(card['width'],1),'singleMotion':len(motion),'threeDelays':[v[0] for v in timings],'flip':flips,'dragGroup':hidden,'resume':'pass'}))
  p.close()
 # Reduced motion: core actions still work, no slide WAAPI.
 p=b.new_page(viewport={'width':390,'height':844},reduced_motion='reduce');p.goto(url);p.locator('[data-act=quickfull]').click();p.locator('.tour-skip').click();p.locator('[data-act=stock]').click();assert p.locator('.playing').evaluate_all('es=>es.every(e=>e.getAnimations().length===0)');print('reduced-motion PASS')
 b.close()
s.shutdown()


from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[1]
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(root)));Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,**({'executable_path':os.environ['CHROME_BIN']} if os.environ.get('CHROME_BIN') else {}));p=b.new_page(viewport={'width':390,'height':844})
 errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(f'http://127.0.0.1:{s.server_port}/solitaire/');p.locator('[data-act=quickfull]').click();p.locator('.tour-skip').click()
 source=p.locator('.stock').bounding_box()['x'];p.locator('[data-act=stock]').click()
 el=p.locator('[data-src=waste]');x1=el.bounding_box()['x'];p.wait_for_timeout(70);x2=el.bounding_box()['x'];p.wait_for_timeout(180);x3=el.bounding_box()['x']
 assert source<=x1<x2<x3,(source,x1,x2,x3)
 print('draw actual visible horizontal positions',source,x1,x2,x3)
 p.locator('[data-act=undo]').click();assert p.locator('[data-src=waste]').count()==0;assert p.locator('body > .playing[aria-hidden=true]').count()==1
 p.wait_for_timeout(230);assert p.locator('body > .playing[aria-hidden=true]').count()==0
 p.locator('[data-act=home]').click();p.locator('[data-act=practice]').click()
 def move(src,des):
  before=p.locator('.hud').inner_text();p.locator(src).click();
  if p.locator('.hud').inner_text()==before:p.locator(des).click()
 move('[data-src="tableau"][data-i="0"]','[data-src="tableau"][data-i="1"]')
 p.wait_for_timeout(330)
 # mouse drag cancel returns both cards, no save change
 king=p.locator('[data-src=tableau][data-i="1"][data-k="0"]');r=king.bounding_box();p.mouse.move(r['x']+7,r['y']+7);p.mouse.down();p.mouse.move(r['x']+30,r['y']+40,steps=4)
 assert p.locator('.column [data-mid]').evaluate_all("els=>els.filter(e=>e.style.visibility==='hidden').length")==2
 p.evaluate("()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1}))");p.mouse.up();p.wait_for_timeout(200)
 assert p.locator('.column').nth(1).locator('[data-mid]').count()==2
 for _ in range(2):
  p.locator('[data-act=stock]').click();move('[data-src="waste"]','[data-zone="foundation"][data-index="3"]')
 for f,i in [(0,1),(0,0),(1,1)]:
  move('[data-src="tableau"][data-i="'+str(i)+'"]:last-child','[data-zone="foundation"][data-index="'+str(f)+'"]')
 assert p.locator('.tableau > div[aria-hidden=true] i').count()==36
 assert not p.locator('#sheet').is_visible()
 p.locator('#sheet[open]').wait_for()
 print('card undo/cancel + all 36 celebration particles + delayed result pass')
 assert not errors,errors
 b.close()
s.shutdown()
