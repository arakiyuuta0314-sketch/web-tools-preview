from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from pathlib import Path
import json,os,sys,tempfile
from playwright.sync_api import sync_playwright
ROOT=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
def test():
  server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT.parent)))
  Thread(target=server.serve_forever,daemon=True).start();origin='http://127.0.0.1:'+str(server.server_port)+'/'+ROOT.name+'/'
  runs=[]
  with sync_playwright() as pl:
    args={'headless':True,'args':['--no-sandbox']}
    if os.environ.get('CHROME_BIN'):args['executable_path']=os.environ['CHROME_BIN']
    b=pl.chromium.launch(**args)
    def hit(p,code):
      selector='[data-act="'+code+'"]'
      modal=p.locator('#sheet[open] '+selector)
      if code in ('full','short','random') and not modal.count() and not p.locator(selector).count():
        p.locator('[data-act="more"]').click();modal=p.locator('#sheet[open] '+selector)
      (modal.first if modal.count() else p.locator(selector).first).click()
    for w,h in [(320,568),(375,667),(390,844),(430,932),(1536,743)]:
      p=b.new_page(viewport={'width':w,'height':h});p.set_default_timeout(5500)
      p.goto(origin);p.get_by_role('heading',name='ソリティア日和').wait_for()
      def fits():
        assert p.evaluate('document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth')
        rect=p.locator('#ad').bounding_box();assert rect['y']+rect['height']<=h+.5
        cols=p.locator('.column')
        if cols.count():
          controls=p.locator('.controls').bounding_box()
          for c in cols.locator('.playing').all():
            r=c.bounding_box();assert r['y']+r['height']<=controls['y']+1,(w,h,r,controls)
          assert controls['y']+controls['height']<=rect['y']+.5
      # First regular deal: skippable guide overlays real elements without moving cards.
      key='app023-solitaire-hiyori-v1'
      snapshot=lambda: p.evaluate("k=>localStorage.getItem(k)",key)
      fits();p.screenshot(path=str(Path(tempfile.gettempdir())/('app023-window-home-'+str(w)+'.png')))
      hit(p,'full');hit(p,'count:3');p.locator('[data-act^="game:"]').first.click()
      tour=p.locator('#board-tour');assert tour.is_visible();assert tour.locator('h2').inner_text()=='まず、ここをめくる';before=snapshot()
      tour.locator('.tour-skip').click();assert not tour.is_visible() and before==snapshot()
      hit(p,'help');hit(p,'tour')
      for title in ('まず、ここをめくる','めくったカードを使う','赤と黒を重ねる','Aを見つけたらここへ','困ったらヒント'):
        assert tour.is_visible() and tour.locator('h2').inner_text()==title
        assert tour.locator('.rings rect').count()>=1;assert tour.locator('.tour-next').is_visible()
        note=tour.locator('.tour-note').bounding_box()
        assert note['x']>=0 and note['y']>=0 and note['x']+note['width']<=w+1 and note['y']+note['height']<=h+1
        rects=[r.bounding_box() for r in tour.locator('.rings rect').all()]
        assert all(note['y']+note['height']<=r['y']+1 or note['y']>=r['y']+r['height']-1 or note['x']+note['width']<=r['x']+1 or note['x']>=r['x']+r['width']-1 for r in rects), (w,h,title,note,rects)
        if title=='赤と黒を重ねる':p.screenshot(path=str(Path(tempfile.gettempdir())/('app023-window-guide-'+str(w)+'.png')))
        tour.locator('.tour-next').click()
      assert before==snapshot() and not tour.is_visible();hit(p,'stock');oldhud=p.locator('.hud').inner_text()
      p.screenshot(path=str(Path(tempfile.gettempdir())/('app023-window-play-'+str(w)+'.png')))
      hit(p,'home');hit(p,'practice');p.locator('[data-src="tableau"][data-i="0"]').click();p.locator('[data-src="tableau"][data-i="1"]').click();assert p.locator('.window-bird').get_attribute('data-react')=='reveal'
      hit(p,'home');just_before=snapshot();last_id=p.evaluate("k=>JSON.parse(localStorage.getItem(k)).last",key);hit(p,'quickpilot');assert p.evaluate("k=>JSON.parse(localStorage.getItem(k)).last",key)==last_id;hit(p,'home');fromhome=snapshot();hit(p,'help');hit(p,'tour');assert tour.is_visible();tour.locator('.tour-skip').click();assert fromhome==snapshot()
      hit(p,'resume');assert oldhud==p.locator('.hud').inner_text() and not tour.is_visible();p.reload();hit(p,'resume');assert oldhud==p.locator('.hud').inner_text() and not tour.is_visible();hit(p,'home')
      fits();hit(p,'full');hit(p,'count:3');assert p.locator('#sheet').evaluate('e=>e.scrollHeight<=e.clientHeight+1')
      if p.locator('#jump option').count()>1:p.locator('#jump').select_option(index=1);hit(p,'prev')
      hit(p,'close');hit(p,'short');hit(p,'close');hit(p,'practice');fits()
      p.locator('[data-src="tableau"][data-i="0"]').click();assert p.locator('.dest').count()>=1
      p.locator('[data-src="tableau"][data-i="1"]').click()
      p.locator('.playing.back').wait_for(state='detached');assert '1手' in p.locator('.hud').inner_text()
      hit(p,'undo');assert p.locator('.playing.back').count()==1
      hit(p,'hint');assert '青いカード' in p.locator('#notice').inner_text()
      p.locator('[data-src="tableau"][data-i="0"]').drag_to(p.locator('[data-src="tableau"][data-i="1"]'));p.wait_for_timeout(400)
      def move(src,des):
        before=p.locator('.hud').inner_text();p.locator(src).click();
        if p.locator('.hud').inner_text()==before:p.locator(des).click()
      for _ in range(2):
        hit(p,'stock');move('[data-src="waste"]','[data-zone="foundation"][data-index="3"]')
      for f,i in [(0,1),(0,0),(1,1)]:
        move('[data-src="tableau"][data-i="'+str(i)+'"]:last-child','[data-zone="foundation"][data-index="'+str(f)+'"]')
      p.get_by_role('heading',name='一局、完成！').wait_for();fits()
      hit(p,'home');hit(p,'daily');fits();hit(p,'stock');s0=p.evaluate("JSON.parse(localStorage.getItem('app023-solitaire-hiyori-v1')).last");snap=p.locator('.hud').inner_text()
      p.reload();hit(p,'resume');assert snap==p.locator('.hud').inner_text()
      hit(p,'undo');assert str(s0).startswith('day:');hit(p,'home');hit(p,'random');hit(p,'roll:3');fits();hit(p,'stock')
      assert p.locator('.peek').count()==2 and p.locator('[data-src="waste"]').count()==1
      hit(p,'stock');hit(p,'undo');hit(p,'hint');assert p.locator('#notice').inner_text()
      hit(p,'home');hit(p,'full');hit(p,'count:3');p.locator('[data-act^="game:"]').first.click();fits();hit(p,'hint');assert 'ヒント：' in p.locator('#notice').inner_text()
      hit(p,'home');hit(p,'short');hit(p,'count:1');p.locator('[data-act^="game:"]').first.click();fits();hit(p,'hint');assert 'ヒント：' in p.locator('#notice').inner_text()
      # Stress a visible 19-card column with six covered + a 13-card alternating sequence.
      p.evaluate("""()=>{const k='app023-solitaire-hiyori-v1',db=JSON.parse(localStorage.getItem(k)),r=db.runs[db.last];let a=[];for(let i=0;i<6;i++)a.push({id:26+i,up:false});for(let j=12;j>=0;j--)a.push({id:(j%2?13:0)+j,up:true});r.state.tableau=[a,[],[],[],[],[],[]];r.state.stock=[];r.state.waste=[];r.state.foundation=[[],[],[],[]];localStorage.setItem(k,JSON.stringify(db))}""")
      p.reload();hit(p,'resume');fits();r=p.locator('.column').first.bounding_box();p.mouse.move(r['x']+10,r['y']+10);p.mouse.down();p.wait_for_timeout(550);p.mouse.up()
      assert p.locator('#sheet').is_visible() and p.locator('#sheet').evaluate('e=>e.scrollHeight<=e.clientHeight+1')
      p.screenshot(path=str(Path(tempfile.gettempdir())/('app023-ui-'+str(w)+'.png')))
      runs.append({'width':w,'height':h,'ok':True});p.close()
    b.close()
  server.shutdown();print(json.dumps(runs))
if __name__=='__main__':test()
