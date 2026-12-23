
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[1]
cat=json.loads((root/'solitaire'/'pilot23-catalog.json').read_text(encoding='utf-8'))
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(root)));Thread(target=s.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{s.server_port}/solitaire/'
key='app023-solitaire-hiyori-v1'
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,**({'executable_path':os.environ['CHROME_BIN']} if os.environ.get('CHROME_BIN') else {}))
 for width,height in [(320,568),(375,667),(390,844),(430,932),(1536,743)]:
  p=b.new_page(viewport={'width':width,'height':height});errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url);p.locator('[data-act=quickfull]').click();p.locator('.tour-skip').click()
  db=lambda:p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key)
  p.locator('[data-act=home]').click();p.locator('[data-act=practice]').click()
  # Q has two valid choices. Tapping alone selects, second tap to foundation is explicit.
  src=p.locator('[data-src=tableau][data-i="0"]');src.click()
  assert db()['runs']['practice']['state']['moves']==0 and p.locator('.chosen').count()
  src.click()
  # Depending on keyboard/mouse detail, a rapid repeat sends to foundation if legal.
  assert db()['runs']['practice']['state']['moves']==1
  p.wait_for_timeout(350);p.locator('[data-act=undo]').click()
  p.wait_for_timeout(230)
  # Now choose K destination with two taps.
  p.locator('[data-src=tableau][data-i="0"]').click();p.locator('[data-src=tableau][data-i="1"]').click()
  assert db()['runs']['practice']['state']['moves']==1
  p.wait_for_timeout(350)
  # tap unique waste-to-foundation action
  p.locator('[data-act=stock]').click();p.wait_for_timeout(200);before=db()['runs']['practice']['state']['moves'];p.locator('[data-src=waste]').click()
  if db()['runs']['practice']['state']['moves']==before:p.locator('[data-zone=foundation][data-index="3"]').click()
  assert db()['runs']['practice']['state']['moves']==before+1
  p.locator('[data-act=home]').click();p.locator('[data-act=quickpilot]').click()
  d=cat[0];run=lambda:db()['runs'][d['id']]
  assert run()['state']['moves']==0
  assert p.evaluate('document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth')
  # Exact certified prefix via UI, including drag only when desired action differs from an equivalent default.
  for a in d['solution'][:d['autoAt']]:
   st=run()['state'];expected=p.evaluate("async ([s,a])=>{const e=await import('./engine.mjs?_previewAsset=6');return e.apply(s,a)}",[st,a])
   if a['type'] in ('draw','recycle'):p.locator('[data-act=stock]').click()
   else:
    src=p.locator('[data-src="'+a['from']+'"][data-i="'+str(a['fromIndex'])+'"][data-k="'+str(a['cardIndex'])+'"]')
    dst=p.locator('[data-zone="'+a['to']+'"][data-index="'+str(a['toIndex'])+'"]')
    src.click(position={'x':6,'y':4})
    if run()['state']['moves']==st['moves']:dst.click()
   after=run()['state']
   assert after==expected,(width,a,st['moves'],after['moves'])
   p.wait_for_timeout(340)
  assert p.locator('[data-act=batch]').is_visible()
  n=len(run()['history']);p.locator('[data-act=batch]').click();p.wait_for_timeout(300);assert len(run()['history'])>n
  assert p.locator('[data-act=skipbatch]').is_visible()
  assert p.evaluate('document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth')
  p.locator('[data-act=skipbatch]').click();p.locator('#sheet[open]').wait_for()
  assert sum(map(len,run()['state']['foundation']))==52 and len(run()['history'])==len(d['solution'])
  assert run()['state']['moves']==len(d['solution'])
  assert p.evaluate("async ([d,r])=>{const e=await import('./engine.mjs?_previewAsset=6');let s=d.initial;for(const a of r.history){s=e.apply(s,a);if(!s)return false}return JSON.stringify(s)===JSON.stringify(r.state)}",[d,run()])
  p.locator('#sheet [data-act=nextdeal]').click();assert p.locator('.hud h2').inner_text()!=d['title']
  assert not errors,errors
  print(json.dumps({'width':width,'height':height,'oneTap':'pass','doubleTap':'pass','pilot':d['id'],'manual':d['autoAt'],'batch':len(d['solution'])-d['autoAt'],'history':'pass','next':'pass'}))
  p.close()
 b.close()
s.shutdown()


from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
root=Path(__file__).resolve().parents[1];cat=json.loads((root/'solitaire'/'pilot23-catalog.json').read_text(encoding='utf-8'))
class H(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=str(root)));Thread(target=s.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{s.server_port}/solitaire/'
key='app023-solitaire-hiyori-v1'
with sync_playwright() as w:
 b=w.chromium.launch(headless=True,**({'executable_path':os.environ['CHROME_BIN']} if os.environ.get('CHROME_BIN') else {}))
 def setup(d,reduced='no-preference'):
  p=b.new_page(viewport={'width':390,'height':844},reduced_motion=reduced);p.goto(url)
  if d['drawCount']==1:p.locator('[data-act=quickpilot]').click()
  else:
   p.locator('[data-act=more]').click();p.locator('#sheet [data-act=pilot]').click();p.locator('[data-act="count:3"]').click();p.locator('[data-act="game:'+d['id']+'"]').first.click()
  return p
 def read(p,d):return p.evaluate("([k,id])=>JSON.parse(localStorage.getItem(k)).runs[id]",[key,d['id']])
 def play_prefix(p,d):
  unique=0
  for a in d['solution'][:d['autoAt']]:
   st=read(p,d)['state'];exp=p.evaluate("async ([s,a])=>{const e=await import('./engine.mjs?_previewAsset=6');const moves=e.legalActions(s).filter(x=>x.type==='move'&&x.from===a.from&&x.fromIndex===a.fromIndex&&x.cardIndex===a.cardIndex);return {state:e.apply(s,a),count:moves.length}}",[st,a])
   if a['type'] in ('draw','recycle'):p.locator('[data-act=stock]').click()
   else:
    src=p.locator('[data-src="'+a['from']+'"][data-i="'+str(a['fromIndex'])+'"][data-k="'+str(a['cardIndex'])+'"]')
    dst=p.locator('[data-zone="'+a['to']+'"][data-index="'+str(a['toIndex'])+'"]')
    src.click(position={'x':6,'y':4})
    after=read(p,d)['state']
    if after['moves']==st['moves']:dst.click()
    else:
     if exp['count']==1:unique+=1
   assert read(p,d)['state']==exp['state'],(d['id'],a)
   p.wait_for_timeout(340 if not p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches") else 10)
  assert p.locator('[data-act=batch]').is_visible()
  return unique
 d=next(d for d in cat if d['drawCount']==3);p=setup(d);n=play_prefix(p,d);assert n>=1
 p.screenshot(path=str(Path(__import__('tempfile').gettempdir())/'app023-pilot-auto-ready.png'))
 p.locator('[data-act=batch]').click();p.wait_for_timeout(210);p.locator('[data-act=home]').click();st=read(p,d);p.wait_for_timeout(400);assert read(p,d)==st
 p.locator('[data-act=resume]').click();p.locator('[data-act=batch]').click();p.wait_for_timeout(220);p.evaluate("()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden}")
 st=read(p,d);p.wait_for_timeout(350);assert read(p,d)==st and p.locator('[data-act=batch]').is_visible()
 p.locator('[data-act=batch]').click();p.wait_for_timeout(225);p.reload();p.locator('[data-act=resume]').click();st=read(p,d);p.wait_for_timeout(350);assert read(p,d)==st
 p.locator('[data-act=batch]').click();p.locator('[data-act=skipbatch]').click();p.locator('#sheet[open]').wait_for();assert sum(map(len,read(p,d)['state']['foundation']))==52
 assert p.evaluate("async ([d,r])=>{const e=await import('./engine.mjs?_previewAsset=6');let s=d.initial;for(const a of r.history){s=e.apply(s,a);if(!s)return false}return JSON.stringify(s)===JSON.stringify(r.state)}",[d,read(p,d)])
 print('advanced pilot',d['id'],'unique taps',n,'home/hidden/reload batch safe, full history pass')
 p.close()
 d=cat[0];p=setup(d,'reduce');n=play_prefix(p,d);p.locator('[data-act=batch]').click();p.locator('#sheet[open]').wait_for();assert not p.locator('.clear-celebration').count();print('reduced motion batch completed immediately',n)
 p.close()
 # Real hint chooses a source; click highlighted destination directly.
 p=b.new_page();p.goto(url);p.locator('[data-act=quickfull]').click();p.locator('.tour-skip').click();p.locator('[data-act=hint]').click();assert p.locator('.chosen').count()
 target=p.locator('[data-zone].hintmark');assert target.count()==1;target.click();db=p.evaluate("k=>JSON.parse(localStorage.getItem(k))",key);assert db['runs'][db['last']]['state']['moves']==1
 print('hint target one-click actual move PASS')
 # synthetic all-facing state that cannot finish with foundation-only moves
 p.evaluate("k=>{const db=JSON.parse(localStorage.getItem(k)),r=db.runs[db.last];r.state={stock:[],waste:[],foundation:[[],[],[],[]],tableau:[Array.from({length:52},(_,id)=>({id,up:true})),[],[],[],[],[],[]],moves:0,drawCount:1};r.history=[];localStorage.setItem(k,JSON.stringify(db))}",key)
 p.reload();p.locator('[data-act=resume]').click();assert p.locator('[data-act=batch]').count()==0;print('all-face but no pure foundation proof: batch absent PASS')
 b.close()
s.shutdown()
