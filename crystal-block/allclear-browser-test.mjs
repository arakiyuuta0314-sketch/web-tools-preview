import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {stages} from './allclear-stages.mjs';
import {dragOffset,pieceGeometry} from './placement.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require('C:/Users/User/source/repos/number-match-puzzle-ios/node_modules/playwright-core');
const executablePath='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const types={html:'text/html',css:'text/css',mjs:'text/javascript',svg:'image/svg+xml'};
const server=createServer(async (req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const file=path==='/crystal-block/'?'index.html':path.match(/^\/crystal-block\/([\w.-]+)$/)?.[1];
  const type=types[file?.split('.').at(-1)];
  if (!type) { res.writeHead(404).end(); return; }
  try {
    const content=await readFile(new URL('./'+file,import.meta.url));
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(content);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject));
let browser;
try {
  browser=await chromium.launch({executablePath,headless:true});
  const url='http://127.0.0.1:'+server.address().port+'/crystal-block/';
  for (const viewport of [{width:320,height:568},{width:390,height:844}]) {
    const context=await browser.newContext({viewport,isMobile:true,hasTouch:true});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{if(response.status()>=400) errors.push(response.url());});
    const play=page.locator('#play');
    const button=id=>page.locator('[data-action='+id+']');
    const piece=slot=>page.locator('[data-piece="'+slot+'"]');
    const cell=index=>page.locator('[data-cell="'+index+'"]');
    const choose=async number=>{
      await button('stages').tap();
      await visibleFit('#stage-picker');
      await page.locator('button[data-stage="'+number+'"]').tap();
    };
    const visibleFit=async selector=>{
      assert(await page.locator(selector).isVisible());
      const fitting=await page.locator(selector).evaluate(root=>{
        const nodes=[root,...(root.shadowRoot||root).querySelectorAll('button,.crystal-board')].filter(node=>node.getClientRects().length);
        return document.documentElement.scrollHeight<=innerHeight &&
          document.documentElement.scrollWidth<=innerWidth && scrollY===0 && nodes.every(node=>{
            const rect=node.getBoundingClientRect();
            return rect.left>=-.5 && rect.top>=-.5 && rect.right<=innerWidth+.5 && rect.bottom<=innerHeight+.5;
          });
      });
      assert(fitting,'Visible layout exceeds viewport: '+selector);
    };
    const tapMove=async (stage,{slot,x,y})=>{
      const {anchorX}=pieceGeometry(stage.pieces[slot].shape);
      await piece(slot).tap();
      assert.equal(await piece(slot).getAttribute('aria-pressed'),'true');
      await cell(y*stage.size+x+anchorX).tap();
    };
    const dragMove=async (stage,{slot,x,y},touch)=>{
      const source=await piece(slot).boundingBox();
      const first=await cell(0).boundingBox();
      const right=await cell(1).boundingBox();
      const below=await cell(stage.size).boundingBox();
      const grid={width:first.width,height:first.height,stepX:right.x-first.x,stepY:below.y-first.y};
      const offset=dragOffset(grid,stage.pieces[slot].shape,touch);
      const origin={x:source.x+source.width/2,y:source.y+source.height/2};
      const target={x:first.x+x*grid.stepX+offset.x,y:first.y+y*grid.stepY+offset.y};
      if (touch) {
        const cdp=await context.newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[origin]});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[target]});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await cdp.detach();
      } else {
        await page.mouse.move(origin.x,origin.y);
        await page.mouse.down();
        await page.mouse.move(target.x,target.y,{steps:8});
        await page.mouse.up();
      }
    };

    await page.goto(url);
    await visibleFit('#home');
    assert(await play.isHidden());
    assert.equal(await page.locator('#home img').evaluate(img=>img.naturalWidth>0),true);
    await button('stage-select').tap();
    await visibleFit('#stage-picker');
    await button('back').tap();
    await visibleFit('#home');
    await button('play').tap();
    await visibleFit('#play');
    assert.equal(await play.getAttribute('data-stage'),'1');
    await page.evaluate(()=>localStorage.setItem('app016-crystal-endless-v1','legacy'));
    await tapMove(stages[0],{slot:0,x:0,y:0});
    assert.equal(await play.getAttribute('data-status'),'leftover');
    const boardBeforeHome=await page.locator('.square').evaluateAll(cells=>cells.map(cell=>cell.className));
    await button('home').tap();
    await visibleFit('#home');
    await button('stage-select').tap();
    await button('back').tap();
    await button('play').tap();
    assert.equal(await play.getAttribute('data-stage'),'1');
    assert.equal(await play.getAttribute('data-status'),'leftover');
    assert.deepEqual(await page.locator('.square').evaluateAll(cells=>cells.map(cell=>cell.className)),boardBeforeHome);
    await button('undo').tap();
    assert.equal(await play.getAttribute('data-status'),'playing');
    assert(await piece(0).isEnabled());
    await dragMove(stages[0],stages[0].route[0],viewport.width===320);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    assert.equal(await page.locator('.effects .nova').count(),3);
    await visibleFit('#play');
    await button('next').tap();
    await page.waitForFunction(()=>document.querySelector('#play').dataset.stage==='2',null,{timeout:1500}).catch(error=>{throw new Error(JSON.stringify(errors),{cause:error});});
    assert.equal(await play.getAttribute('data-stage'),'2');
    await tapMove(stages[1],stages[1].route[0]);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    await button('restart').tap();
    assert.equal(await play.getAttribute('data-status'),'playing');
    assert(await button('undo').isDisabled());
    await page.reload();
    await visibleFit('#home');
    assert.equal(await page.locator('[data-slot=stages-description]').textContent(),'2 / 15 クリア');
    await button('play').tap();
    assert.equal(await play.getAttribute('data-stage'),'3');
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('app016-crystal-allclear-v1'))),[0,1]);
    assert.equal(await page.evaluate(()=>localStorage.getItem('app016-crystal-endless-v1')),'legacy');
    await button('stages').tap();
    assert.equal(await page.locator('button[data-cleared=true]').count(),2);
    await button('resume').tap();
    await choose(6);
    assert.equal(await page.locator('.square').count(),36);
    await visibleFit('#play');
    for (const turn of stages[5].route) await tapMove(stages[5],turn);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    await button('home').tap();
    await button('play').tap();
    assert.equal(await play.getAttribute('data-stage'),'3');
    await button('home').tap();
    await button('stage-select').tap();
    await page.locator('button[data-stage="4"]').tap();
    assert.equal(await play.getAttribute('data-stage'),'4');
    await choose(15);
    const final=stages.at(-1);
    assert.equal(await page.locator('.square').count(),64);
    assert.equal(await page.locator('.piece:enabled').count(),5);
    await visibleFit('#play');
    for (const turn of final.route.slice(0,2)) await tapMove(final,turn);
    await button('undo').tap();
    await button('undo').tap();
    assert.equal(await page.locator('.piece:enabled').count(),5);
    for (const turn of final.route) await tapMove(final,turn);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    assert(await button('next').isHidden());
    await visibleFit('#play');
    await choose(2);
    assert.equal(await play.getAttribute('data-stage'),'2');
    await page.evaluate(()=>localStorage.setItem('app016-crystal-allclear-v1',
      JSON.stringify(Array.from({length:15},(_,i)=>i))));
    await page.reload();
    await visibleFit('#home');
    assert.equal(await page.locator('[data-slot=stages-description]').textContent(),'15 / 15 クリア');
    await button('play').tap();
    await visibleFit('#stage-picker');
    assert.equal(await page.locator('button[data-cleared=true]').count(),15);
    await button('back').tap();
    await visibleFit('#home');
    assert.deepEqual(errors,[]);
    await context.close();
    console.log(viewport.width+'x'+viewport.height+': viewport fit, tap, '+(viewport.width===320?'touch':'mouse')+
      ' drag, clear effects, Next, home navigation, board resumption, selection, failure recovery, undo, restart and saved progress passed.');
  }
} finally {
  await browser?.close();
  server.close();
}
