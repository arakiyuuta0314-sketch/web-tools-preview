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
  assert p.locator('.goal').inner_text().find('出口')>=0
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
 p=b.new_page(viewport={'width':390,'height':844});p.goto(url);hit(p,'tutorial');l=cat['tutorial'];m=l['solution'][0];c=p.locator('.car[data-i="1"]');r=c.bounding_box();board=p.locator('.arena').bounding_box();cell=board['width']/6;delta=(m['to']-l['cars'][1]['pos'])*cell
 x=r['x']+r['width']/2;y=r['y']+r['height']/2
 p.mouse.move(x,y);p.mouse.down();p.mouse.move(x,y+delta*.82,steps=4)
 assert p.locator('.snap-preview').is_visible() and '2マス' in p.locator('#status').inner_text()
 p.mouse.up();assert p.locator('#moves').inner_text()=='1'
 # browser animation object persists until the 125 ms snap completes
 a=c.evaluate("e=>e.getAnimations().map(a=>({duration:a.effect.getTiming().duration,playState:a.playState}))")
 assert any(x['duration']==125 for x in a),a
 p.wait_for_timeout(160);assert c.evaluate("e=>getComputedStyle(e).transform")== 'none'
 assert p.locator('.gate.open').is_visible()
 pos=[l['cars'][0]['pos'],m['to']]
 m=l['solution'][1];car=p.locator('.car[data-i="0"]');r=car.bounding_box();x=r['x']+r['width']*.86;y=r['y']+r['height']/2;delta=(m['to']-pos[0])*cell
 def reach(q):p.mouse.move(x+delta*q,y,steps=5)
 # No auto launch, count, or completion before release even at exit.
 p.mouse.move(x,y);p.mouse.down();reach(.9)
 assert car.evaluate('e=>{const a=e.parentElement.getBoundingClientRect();const r=e.getBoundingClientRect();return r.x>a.x+a.width*4/6 && r.x<a.right}')
 assert p.locator('#moves').inner_text()=='1' and not p.locator('#sheet[open]').count()
 p.screenshot(path=str(out/'app025-b5-crossing-390.png'))
 p.wait_for_timeout(180);p.mouse.up();assert p.locator('#moves').inner_text()=='1';p.wait_for_timeout(180)
 assert abs(car.bounding_box()['x']-r['x'])<1
 # At the exact two-cell in-board stop (before the gate), no partial commit.
 p.mouse.move(x,y);p.mouse.down();reach(2/3)
 assert '送り出そう' in p.locator('#status').inner_text()
 p.wait_for_timeout(180);p.mouse.up();assert p.locator('#moves').inner_text()=='1';p.wait_for_timeout(180)
 assert abs(car.bounding_box()['x']-r['x'])<1
 # Full exit, then pull back: no hidden clear or extra move.
 p.mouse.move(x,y);p.mouse.down();reach(1)
 assert car.evaluate('e=>e.getBoundingClientRect().x>=e.parentElement.getBoundingClientRect().right-.5')
 assert p.locator('#moves').inner_text()=='1' and not p.locator('#sheet[open]').count()
 reach(0);p.mouse.up();assert p.locator('#moves').inner_text()=='1'
 # Full exit and release: one committed move, no second drag.
 p.wait_for_timeout(180);p.mouse.move(x,y);p.mouse.down();reach(1)
 assert p.locator('#moves').inner_text()=='1'
 p.mouse.up();assert p.locator('#moves').inner_text()=='2'
 p.locator('#sheet[open]').wait_for();assert getdb(p)['wins'][l['id']]==2
 print('snap 125ms; crossing during held drag; partial release and full-exit retreat cancel; one release one move PASS')
 b.close()
s.shutdown()
