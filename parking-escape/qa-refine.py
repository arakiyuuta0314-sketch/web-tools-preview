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

def blockers(l,s):
 g=[-1]*36
 for i,c in enumerate(l['cars']):
  for t in range(c['len']):g[(c['lane']*6+s[i]+t) if c['axis']=='h' else ((s[i]+t)*6+c['lane'])]=i
 return {i for i in g[12+s[0]+2:18] if i>=0}
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,executable_path=os.environ.get('CHROME_BIN',r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'))
 p=b.new_page(viewport={'width':390,'height':844});p.goto(url)
 l=next(l for l in cat['levels'] if l['id']=='normal-pilot-3')
 start(p,l);pos=[c['pos'] for c in l['cars']]
 m=l['solution'][0];original=pos[m['i']]
 drag(p,l,pos,m)
 assert '近づいた' not in p.locator('#status').inner_text()
 drag(p,l,pos,{'i':m['i'],'to':original})
 assert '前に通った配置' in p.locator('#status').inner_text() and p.locator('#moves').inner_text()=='2'
 hit(p,'home')
 # Seed old storage, including previous hard trial IDs. They remain stored, but never applied to replaced layouts.
 data={'runs':{'hard-pilot-5':[{'i':1,'to':2}],'hard-pilot-6':[{'i':2,'to':2}]},'wins':{'easy-pilot-1':4,'hard-pilot-4':14},'last':'hard-pilot-6'}
 p.evaluate('(x)=>localStorage.setItem(x[0],JSON.stringify(x[1]))',[key,data]);p.reload()
 for num in [5,6]:
  l=next(l for l in cat['levels'] if l['id']==f'hard-pilot-{num}-r2')
  start(p,l);assert p.locator('#moves').inner_text()=='0';pos=[c['pos'] for c in l['cars']]
  for m in l['solution'][:-1]:
   prev=blockers(l,pos);drag(p,l,pos,m);now=blockers(l,pos);status=p.locator('#status').inner_text()
   assert '近づいた' not in status
   if now and len(now)!=len(prev):assert str(len(now))+'台になりました' in status,(prev,now,status)
   if now and len(now)==len(prev) and now!=prev:assert '入れ替わりました' in status
  assert p.locator('.gate.open').is_visible()
  drag(p,l,pos,l['solution'][-1]);p.locator('#sheet[open]').wait_for();hit(p,'home')
 db=getdb(p)
 for k,v in data['runs'].items():assert db['runs'][k]==v
 for k,v in data['wins'].items():assert db['wins'][k]==v
 assert 'hard-pilot-5-r2' in db['wins'] and 'hard-pilot-6-r2' in db['wins']
 print('neutral blocker count/swap, repeat notice, old save isolation, replacement hard05/06 real clears PASS')
 b.close()
s.shutdown()
