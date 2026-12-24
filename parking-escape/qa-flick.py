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
  assert p.locator('#blockers').count()==1 and p.locator('.goal').inner_text().find('最短')>=0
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
 for width,height in [(320,568),(390,844),(430,932)]:
  p=b.new_page(viewport={'width':width,'height':height},has_touch=True,is_mobile=True);p.goto(url);hit(p,'tutorial');l=cat['tutorial'];goal=p.locator('.car[data-i="0"]')
  c=p.context.new_cdp_session(p)
  def ts(x,y):c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  def tm(x,y):c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]})
  def end(t='touchEnd'):c.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[]})
  r=goal.bounding_box();x=r['x']+r['width']*.85;y=r['y']+r['height']/2;board=p.locator('.arena').bounding_box();cell=board['width']/6
  # Same short swipe cannot escape while blocked.
  ts(x,y);p.wait_for_timeout(25);tm(x+30,y);end();assert p.locator('#moves').inner_text()=='0';p.wait_for_timeout(150)
  pos=[v['pos'] for v in l['cars']];m=l['solution'][0];r1=p.locator('.car[data-i="1"]').bounding_box();xx=r1['x']+r1['width']/2;yy=r1['y']+r1['height']/2
  ts(xx,yy);tm(xx,yy+(m['to']-pos[1])*cell);end();assert p.locator('#moves').inner_text()=='1';assert p.locator('.gate.open').is_visible()
  for dx,dy,hold,why in [(5,0,0,'tap'),(12,0,0,'short'),(30,31,0,'diagonal'),(30,0,170,'held release'),(25,0,300,'held short')]:
   ts(x,y);p.wait_for_timeout(25);tm(x+dx,y+dy);p.wait_for_timeout(hold) if hold else None;end()
   assert p.locator('#moves').inner_text()=='1',(width,why,p.locator('#moves').inner_text())
   assert not p.locator('#sheet[open]').count();p.wait_for_timeout(150);assert abs(goal.bounding_box()['x']-r['x'])<1
  # Slow continuous drag (not simply a stationary hold) cancels too.
  ts(x,y)
  for k in range(1,7):
   p.wait_for_timeout(45);tm(x+5*k,y)
  end();assert p.locator('#moves').inner_text()=='1';p.wait_for_timeout(150)
  # Quick right then return to start must cancel.
  ts(x,y);p.wait_for_timeout(25);tm(x+30,y);tm(x,y);end();assert p.locator('#moves').inner_text()=='1';p.wait_for_timeout(150)
  ts(x,y);p.wait_for_timeout(25);tm(x+30,y);end('touchCancel');assert p.locator('#moves').inner_text()=='1';p.wait_for_timeout(150)
  # A light 30 px horizontal flick, much less than the full 3-cell drag.
  ts(x,y);p.wait_for_timeout(25);tm(x+30,y);end()
  assert p.locator('#moves').inner_text()=='2',(width,p.locator('#status').inner_text())
  assert p.locator('.exitcar').count()==1 and p.locator('.arena.departure').count()==1
  p.wait_for_timeout(70)
  assert p.locator('.exitcar').evaluate('e=>{const r=e.getBoundingClientRect(),a=e.parentElement.getBoundingClientRect();return r.x>a.x && r.x<a.right}')
  p.screenshot(path=str(out/f'app025-b8-flick-{width}.png'))
  p.locator('.exit-celebrate').wait_for();p.screenshot(path=str(out/f'app025-b8-stamp-{width}.png'))
  if width==390:hit(p,'skip-exit')
  p.locator('#sheet[open]').wait_for();p.wait_for_timeout(260);assert getdb(p)['wins'][l['id']]==2;layout(p,width,height)
  print(width,'blocked/tap/short/diagonal/hold/return/cancel; light 30px flick; acceleration and stamp; exact 2 moves PASS')
  p.close()
 p=b.new_page(viewport={'width':390,'height':844});p.goto(url);hit(p,'tutorial');l=cat['tutorial'];pos=[v['pos'] for v in l['cars']];drag(p,l,pos,l['solution'][0]);goal=p.locator('.car[data-i="0"]');r=goal.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
 p.mouse.move(x,y);p.mouse.down();p.wait_for_timeout(25);p.mouse.move(x+30,y);p.mouse.up();assert p.locator('#moves').inner_text()=='2';p.locator('#sheet[open]').wait_for();assert getdb(p)['wins'][l['id']]==2
 print('mouse quick 30px flick PASS')
 b.close()
s.shutdown()
