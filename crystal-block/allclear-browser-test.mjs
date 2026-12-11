import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {decodeStage,stages} from './allclear-stages.mjs';
import {bank as baseline} from './allclear-bank-v23.mjs';
import {move,start} from './allclear-game.mjs';
import {clearSweep} from './crystal-effects.mjs';
import {dragOffset,pieceGeometry} from './placement.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require('C:/Users/User/source/repos/number-match-puzzle-ios/node_modules/playwright-core');
const executablePath='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const activeIds=new Set(stages.map(stage=>stage.id));
const oldIds=baseline.map(record=>decodeStage(record).id);
const archivedId=oldIds.find(id=>id>=1000 && !activeIds.has(id));
const retainedStage=stages.find((stage,index)=>stage.size===8 && oldIds.includes(stage.id) &&
  oldIds.indexOf(stage.id)!==index);
assert(retainedStage && archivedId!==undefined);
const first=stages[0];
function findFailure(game,status) {
  for (let slot=0;slot<game.pieces.length;slot++) {
    for (let i=0;i<game.board.length;i++) {
      const x=i%game.size,y=Math.floor(i/game.size);
      const turn=move(game,slot,x,y);
      if (!turn) continue;
      const step={slot,x,y};
      if (turn.game.status===status) return [step];
      if (turn.game.status==='playing') {
        const tail=findFailure(turn.game,status);
        if (tail) return [step,...tail];
      }
    }
  }
}
const leftoverRoute=findFailure(start(first),'leftover');
const failureStatus=leftoverRoute?'leftover':'blocked';
const failureRoute=leftoverRoute ?? findFailure(start(first),failureStatus);
assert(failureRoute);
let witnessGame=start(first), finalEffect;
for (const {slot,x,y} of first.route) {
  ({game:witnessGame,effect:finalEffect}=move(witnessGame,slot,x,y));
}
const {schedule,intersections}=clearSweep(finalEffect,first.size);
const expectedDuration=Math.max(520,...Array.from(schedule.values(),lag=>lag+350),
  ...Array.from(intersections.values(),lag=>lag+330));
const types={html:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',svg:'image/svg+xml',json:'application/json'};
const server=createServer(async (req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const shared=path==='/preview-updater.js';
  const file=shared?'preview-updater.js':path==='/crystal-block/'?'index.html':path.match(/^\/crystal-block\/([\w.-]+)$/)?.[1];
  const type=types[file?.split('.').at(-1)];
  if (!type) { res.writeHead(404).end(); return; }
  try {
    const content=await readFile(new URL((shared?'../':'./')+file,import.meta.url));
    res.writeHead(200,{'Content-Type':type+'; charset=utf-8'}).end(content);
  } catch { res.writeHead(404).end(); }
});
await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject));
let browser;
try {
  browser=await chromium.launch({executablePath,headless:true});
  const url='http://127.0.0.1:'+server.address().port+'/crystal-block/';
  const {version,build}=JSON.parse(await readFile(new URL('./preview-version.json',import.meta.url),'utf8'));
  for (const viewport of [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:430,height:932}]) {
    const context=await browser.newContext({viewport,isMobile:true,hasTouch:true});
    const page=await context.newPage();
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('response',response=>{if(response.status()>=400) errors.push(response.url());});
    const play=page.locator('#play');
    const result=page.locator('#clear-result');
    const button=id=>page.locator('[data-action='+id+']');
    const piece=slot=>page.locator('[data-piece="'+slot+'"]');
    const cell=index=>page.locator('[data-cell="'+index+'"]');
    const tier=size=>page.locator('button[data-size="'+size+'"]');
    const stageButton=number=>page.locator('button[data-stage="'+number+'"]');
    const pageNext=selector=>page.locator(selector+' [data-direction="1"]');
    const pagePrev=selector=>page.locator(selector+' [data-direction="-1"]');
    const returnHome=async()=>{
      await button('stages').tap();
      await visibleFit('#stage-picker');
      assert(await button('resume').isHidden());
      await button('home').tap();
      await visibleFit('#home');
    };
    const choose=async number=>{
      if (await play.isVisible()) await returnHome();
      await visibleFit('#home');
      await tier(stages[number-1].size).tap();
      while(!await stageButton(number).count()) {
        const first=Number(await page.locator('button[data-stage]').first().getAttribute('data-stage'));
        await (number<first?pagePrev('#stage-pages'):pageNext('#stage-pages')).tap();
      }
      await visibleFit('#stage-picker');
      await stageButton(number).tap();
    };
    const visibleFit=async selector=>{
      assert(await page.locator(selector).isVisible());
      const fitting=await page.locator(selector).evaluate(root=>{
        const nodes=[root,...root.querySelectorAll('button,h1,.crystal-board,[data-preview-version]')].filter(node=>node.getClientRects().length);
        return document.documentElement.scrollHeight<=innerHeight &&
          document.documentElement.scrollWidth<=innerWidth && scrollY===0 && nodes.every(node=>{
            const rect=node.getBoundingClientRect();
            return rect.left>=-.5 && rect.top>=-.5 && rect.right<=innerWidth+.5 && rect.bottom<=innerHeight+.5 &&
              (!node.matches('button:not(.square,.piece)')||rect.height>=44);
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
    const readProgress=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('app016-crystal-allclear-v1')));

    await page.goto(url);
    await visibleFit('#play');
    assert.equal(await play.getAttribute('data-stage'),'practice');
    if(viewport.width===320) {
      const practiceStage={size:4,pieces:[{shape:[[0,0]]},{shape:[[0,0]]}]};
      assert(await piece(1).isDisabled());
      assert(await cell(2).isDisabled());
      assert(await button('undo').isHidden());
      const tapRaw=async locator=>{
        const rect=await locator.boundingBox();
        await page.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);
      };
      await tapRaw(piece(1));
      assert.equal(await piece(1).getAttribute('aria-pressed'),'false');
      const note=await play.locator('.message').boundingBox();
      const source=await piece(0).boundingBox();
      assert(note.y>=source.y+source.height);
      await piece(0).tap();
      await tapRaw(cell(2));
      assert.equal(await piece(0).getAttribute('aria-pressed'),'true');
      await cell(3).tap();
      assert.equal(await page.locator('.square[data-filled=true]').count(),3);
      assert.equal(await readProgress(),null);
      await page.reload();
      await visibleFit('#play');
      assert.equal(await page.locator('.square[data-filled=true]').count(),6);
      await tapMove(practiceStage,{slot:0,x:3,y:0});
      await dragMove(practiceStage,{slot:1,x:3,y:2},true);
      assert.equal(await page.locator('.square[data-filled=true]').count(),3);
      await dragMove(practiceStage,{slot:1,x:3,y:1},true);
      assert.equal(await play.getAttribute('data-status'),'cleared');
      assert.equal(await page.locator('.square[data-filled=true]').count(),0);
      assert(await result.isHidden());
      assert(await button('practice-skip').isDisabled());
      assert(await play.locator('.effects .fragment').count()>0);
      await page.keyboard.press('Escape');
      await result.waitFor();
      assert(await result.locator('#result-stage').isVisible());
      assert.equal(await result.locator('h2').textContent(),'全消しクリア！');
      assert.equal(await result.locator('#result-stage').textContent(),'練習');
      assert.equal(await result.locator('#result-pieces').textContent(),'使用ピース 2 / 2');
      for(const selector of ['#result-tier','#result-progress','#result-complete','.result-links'])
        assert(await result.locator(selector).isHidden());
      assert.equal(await button('next').textContent(),'ホームへ');
      await visibleFit('#clear-result');
      await page.keyboard.press('Escape');
      assert(await result.isVisible());
      await button('next').tap();
      await page.locator('#home-coach').waitFor({timeout:3000});
      await visibleFit('#home-coach');
      assert(await page.locator('#home').evaluate(home=>home.inert));
      await tapRaw(tier(4));
      assert(await page.locator('#stage-picker').isHidden());
      for(let i=0;i<3;i++) await button('coach-next').tap();
      assert(await page.locator('#home-coach').isHidden());
      assert.equal(await readProgress(),null);
      await page.reload();
      await visibleFit('#home');
      await button('how-to').tap();
      await button('practice-start').tap();
      assert.equal(await play.getAttribute('data-stage'),'practice');
      await page.emulateMedia({reducedMotion:'reduce'});
      for(const [slot,index] of [[0,3],[1,7]]) {
        await piece(slot).press('Enter');
        assert(await cell(index).evaluate(node=>node===document.activeElement));
        await cell(index).press('Enter');
      }
      assert(await result.isVisible());
      assert.equal(await result.evaluate(node=>getComputedStyle(node).animationName),'none');
      assert(await button('next').evaluate(node=>node===document.activeElement));
      await page.keyboard.press('Enter');
      await page.locator('#home-coach').waitFor();
      await button('coach-close').tap();
      assert.equal(await readProgress(),null);
      await page.emulateMedia({reducedMotion:'no-preference'});
      await button('how-to').tap();
      await button('practice-start').tap();
    }
    await button('practice-skip').tap();
    await page.reload();
    await visibleFit('#home');
    assert.equal(await page.title(),'全消しブロックパズル');
    assert.equal(await page.locator('#home h1').textContent(),await page.title());
    assert.equal(await page.locator('[data-preview-version]').textContent(),version+' · Build '+build);
    assert.equal(await page.locator('meta[name=preview-build]').getAttribute('content'),String(build));
    assert(await play.isHidden());
    assert.equal(await page.locator('#home img').evaluate(img=>img.naturalWidth>0),true);
    const logo=await page.locator('#home .kit-logo img').boundingBox();
    const title=await page.locator('#home h1').boundingBox();
    const leftTier=await tier(4).boundingBox();
    const rightTier=await tier(8).boundingBox();
    const progress=await page.locator('.home-progress').boundingBox();
    const resume=await button('resume').boundingBox();
    const howTo=await button('how-to').boundingBox();
    const records=await button('records').boundingBox();
    const footer=await page.locator('[data-preview-version]').boundingBox();
    assert(logo.y<title.y && title.y<logo.y+logo.height && title.y+title.height<progress.y);
    assert(progress.y+progress.height<=leftTier.y && leftTier.y===rightTier.y && leftTier.x<rightTier.x);
    assert(leftTier.y+leftTier.height<=resume.y && resume.width===progress.width);
    assert(resume.y+resume.height<=howTo.y && howTo.y===records.y && howTo.x<records.x);
    assert(howTo.y+howTo.height<=footer.y);
    assert.equal(await page.locator('#difficulty-options progress').count(),3);
    await button('how-to').tap();
    await visibleFit('#how-to');
    assert.match(await page.locator('#how-to ol').textContent(),/盤面を空に/);
    await page.locator('#how-to button[type=submit]').tap();
    assert(await page.locator('#how-to').isHidden());
    assert(await button('how-to').evaluate(node=>node===document.activeElement));
    await button('records').tap();
    await visibleFit('#records');
    assert.equal(await page.locator('#records li').count(),20);
    assert.equal(await page.locator('#records [data-cleared=true]').count(),0);
    await pageNext('#record-pages').tap();
    assert.equal(await page.locator('#record-pages span').textContent(),'21–40');
    assert.equal(await page.locator('#records li').count(),20);
    await page.locator('#record-tiers button').nth(1).tap();
    assert.equal(await page.locator('#record-pages span').textContent(),'251–270');
    await page.locator('#records button[type=submit]').tap();
    assert(await button('records').evaluate(node=>node===document.activeElement));
    await tier(4).tap();
    await visibleFit('#stage-picker');
    assert.equal(await page.locator('button[data-stage]').count(),20);
    assert(await pagePrev('#stage-pages').isDisabled());
    await pageNext('#stage-pages').tap();
    assert.equal(await page.locator('#stage-pages span').textContent(),'21–40');
    await pagePrev('#stage-pages').tap();
    assert.equal(await page.locator('#stage-pages span').textContent(),'1–20');
    assert(await button('resume').isHidden());
    await button('home').tap();
    await visibleFit('#home');
    assert(await tier(4).evaluate(node=>node===document.activeElement));
    await button('resume').tap();
    await visibleFit('#play');
    assert(await page.locator('[data-preview-version]').isHidden());
    assert.equal(await play.getAttribute('data-stage'),'1');
    await page.evaluate(()=>localStorage.setItem('app016-crystal-endless-v1','legacy'));
    for (const turn of failureRoute) await tapMove(first,turn);
    assert.equal(await play.getAttribute('data-status'),failureStatus);
    const boardBeforeHome=await page.locator('.square').evaluateAll(cells=>cells.map(cell=>cell.className));
    await button('stages').tap();
    await stageButton(1).tap();
    assert.equal(await play.getAttribute('data-status'),failureStatus);
    await returnHome();
    await button('resume').tap();
    assert.equal(await play.getAttribute('data-stage'),'1');
    assert.equal(await play.getAttribute('data-status'),failureStatus);
    assert.deepEqual(await page.locator('.square').evaluateAll(cells=>cells.map(cell=>cell.className)),boardBeforeHome);
    await page.reload();
    await button('resume').tap();
    assert.equal(await play.getAttribute('data-status'),failureStatus);
    assert.deepEqual(await page.locator('.square').evaluateAll(cells=>cells.map(cell=>cell.className)),boardBeforeHome);
    await button('undo').tap();
    await page.reload();
    await button('resume').tap();
    assert.equal(await play.getAttribute('data-status'),'playing');
    for (const _ of failureRoute.slice(1)) await button('undo').tap();
    assert(await button('undo').isDisabled());
    if(viewport.width===320) {
      await tapMove(first,first.route[0]);
      await button('restart').tap();
      await page.reload();
      await button('resume').tap();
      assert(await button('undo').isDisabled());
      assert.deepEqual((await readProgress()).current,{stageId:first.id,moves:[]});
      await tapMove(first,first.route[0]);
      await returnHome();
      await button('how-to').tap();
      await button('practice-start').tap();
      await button('practice-skip').tap();
      await button('resume').tap();
      assert(await button('undo').isEnabled());
      await button('undo').tap();
    }
    assert.equal(await play.getAttribute('data-status'),'playing');
    assert(await piece(0).isEnabled());
    await page.evaluate(()=>{
      const play=document.querySelector('#play');
      const dialog=document.querySelector('#clear-result');
      const effects=play.querySelector('.effects');
      const observer=new MutationObserver(()=>{
        if(play.dataset.status==='cleared'&&!window.clearTiming) {
          const fragments=[...effects.querySelectorAll('.fragment,.sparkle')];
          window.clearTiming={
            started:performance.now(),
            duration:Math.max(...effects.getAnimations({subtree:true}).map(animation=>animation.effect.getComputedTiming().endTime)),
            fragments:fragments.length,
            extras:effects.querySelectorAll('.nova,.starburst,.starlight,.burst').length,
            openDuringEffects:dialog.open
          };
          requestAnimationFrame(()=>{
            window.clearTiming.fragmentsActive=fragments.some(fragment=>
              fragment.getAnimations().some(animation=>animation.playState==='running'));
            window.clearTiming.openDuringEffects||=dialog.open;
          });
        }
        if(dialog.open) {
          window.clearTiming.delay=performance.now()-window.clearTiming.started;
          window.clearTiming.fragmentsAtOpen=effects.querySelectorAll('.fragment,.sparkle').length;
          observer.disconnect();
        }
      });
      observer.observe(play,{attributes:true,attributeFilter:['data-status']});
      observer.observe(dialog,{attributes:true,attributeFilter:['open']});
    });
    for (const turn of first.route.slice(0,-1)) await tapMove(first,turn);
    await dragMove(first,first.route.at(-1),viewport.width===320);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    assert(await button('undo').isDisabled());
    assert(await button('restart').isDisabled());
    assert(await button('stages').isDisabled());
    await button('next').evaluate(node=>node.click());
    assert.equal(await play.getAttribute('data-stage'),'1');
    await visibleFit('#play');
    await result.waitFor();
    const timing=await page.evaluate(()=>window.clearTiming);
    assert.equal(timing.duration,expectedDuration);
    assert(timing.fragments>0&&timing.fragmentsActive);
    assert.equal(timing.openDuringEffects,false);
    assert.equal(timing.fragmentsAtOpen,0);
    assert.equal(timing.extras,0);
    assert(timing.delay>=timing.duration-20&&timing.delay<=timing.duration+50,JSON.stringify(timing));
    await result.evaluate(node=>Promise.all(node.getAnimations().map(animation=>animation.finished)));
    await visibleFit('#clear-result');
    const bounds=await result.boundingBox();
    assert(Math.abs(bounds.x+bounds.width/2-viewport.width/2)<1);
    assert(Math.abs(bounds.y+bounds.height/2-viewport.height/2)<1);
    assert.equal(await result.locator('h2').textContent(),'全消しクリア！');
    assert.equal(await result.locator('#result-stage').textContent(),'ステージ 1');
    assert.equal(await result.locator('#result-pieces').textContent(),`使用ピース ${first.pieces.length} / ${first.pieces.length}`);
    assert.equal(await result.locator('#result-tier').textContent(),'初級 1 / 250 クリア');
    assert(await result.locator('#result-progress').isVisible());
    assert.deepEqual(await result.locator('#result-progress').evaluate(node=>[node.value,node.max]),[1,250]);
    assert(await result.locator('#result-complete').isHidden());
    assert(await button('next').evaluate(node=>node===document.activeElement));
    await page.keyboard.press('Escape');
    assert(await result.isVisible());
    await page.keyboard.press('Tab');
    assert(await button('result-stages').evaluate(node=>node===document.activeElement));
    await button('next').tap();
    await page.waitForFunction(()=>document.querySelector('#play').dataset.stage==='2',null,{timeout:1500}).catch(error=>{throw new Error(JSON.stringify(errors),{cause:error});});
    assert.equal(await play.getAttribute('data-stage'),'2');
    for (const turn of stages[1].route) await tapMove(stages[1],turn);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    await button('result-stages').click();
    await visibleFit('#stage-picker');
    assert.equal(await stageButton(2).getAttribute('data-cleared'),'true');
    assert(await stageButton(2).evaluate(node=>node===document.activeElement));
    await stageButton(2).tap();
    assert.equal(await play.getAttribute('data-status'),'playing');
    assert(await button('undo').isDisabled());
    await page.reload();
    await visibleFit('#home');
    assert.equal(await page.locator('[data-slot=challenge-progress]').textContent(),'2 / 1000 クリア');
    assert.equal(await tier(4).locator('progress').getAttribute('value'),'2');
    assert.equal(await tier(6).locator('progress').getAttribute('value'),'0');
    await button('records').tap();
    await visibleFit('#records');
    assert.deepEqual(await page.locator('#records [data-cleared=true]').allTextContents(),['✓ 1','✓ 2']);
    await page.keyboard.press('Escape');
    assert(await page.locator('#records').isHidden());
    await button('resume').tap();
    assert.equal(await play.getAttribute('data-stage'),'3');
    assert.deepEqual(await readProgress(),{completed:stages.slice(0,2).map(stage=>stage.id),archived:[],
      current:{stageId:stages[2].id,moves:[]}});
    assert.equal(await page.evaluate(()=>localStorage.getItem('app016-crystal-endless-v1')),'legacy');
    await button('stages').tap();
    assert.equal(await page.locator('button[data-cleared=true]').count(),2);
    await stageButton(3).tap();
    const medium=stages.find(stage=>stage.size===6);
    await choose(stages.indexOf(medium)+1);
    assert.equal(await page.locator('.square').count(),36);
    await visibleFit('#play');
    for (const turn of medium.route) await tapMove(medium,turn);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    await button('result-home').tap();
    await visibleFit('#home');
    await button('resume').tap();
    assert.equal(await play.getAttribute('data-stage'),'3');
    await choose(4);
    assert.equal(await play.getAttribute('data-stage'),'4');
    const final=stages.at(-1);
    let hardClears=0;
    for (const length of [6,7]) {
      const dense=stages.find(stage=>stage.size===8 && stage!==final && stage.pieces.length===length);
      assert(dense);
      await choose(stages.indexOf(dense)+1);
      await visibleFit('#play');
      const trayGeometry=await page.locator('.tray').evaluate(tray=>({
        columns:getComputedStyle(tray).gridTemplateColumns.split(' ').length,
        rows:new Set([...tray.children].map(piece=>piece.getBoundingClientRect().top)).size,
        hitAreas:[...tray.children].every(piece=>piece.offsetHeight>=44 && piece.offsetWidth>=44),
        boardBeforeTray:document.querySelector('.crystal-board').getBoundingClientRect().bottom<=
          tray.getBoundingClientRect().top,
      }));
      assert.deepEqual(trayGeometry,{columns:Math.ceil(length/2),rows:2,
        hitAreas:true,boardBeforeTray:true});
      const dragIndex=dense.route.findIndex(({slot})=>slot>=trayGeometry.columns);
      for (const [index,turn] of dense.route.entries()) {
        if (index===dragIndex) await dragMove(dense,turn,viewport.width===320);
        else await tapMove(dense,turn);
      }
      await result.waitFor();
      assert.equal(await play.getAttribute('data-status'),'cleared');
      await visibleFit('#clear-result');
      await button('result-home').tap();
      hardClears++;
    }
    await choose(1000);
    assert.equal(await page.locator('.square').count(),64);
    assert.equal(await page.locator('.piece:enabled').count(),final.pieces.length);
    await visibleFit('#play');
    for (const turn of final.route.slice(0,2)) await tapMove(final,turn);
    await button('undo').tap();
    await button('undo').tap();
    assert.equal(await page.locator('.piece:enabled').count(),final.pieces.length);
    for (const turn of final.route) await tapMove(final,turn);
    assert.equal(await play.getAttribute('data-status'),'cleared');
    await result.waitFor();
    assert.equal(await button('next').textContent(),'ステージ一覧へ');
    assert.equal(await result.locator('#result-pieces').textContent(),'使用ピース '+final.pieces.length+' / '+final.pieces.length);
    assert.equal(await result.locator('#result-tier').textContent(),'上級 '+(hardClears+1)+' / 400 クリア');
    assert(await result.locator('#result-complete').isHidden());
    await page.keyboard.press('Enter');
    await visibleFit('#stage-picker');
    assert(await stageButton(1000).evaluate(node=>node===document.activeElement));
    assert(await pageNext('#stage-pages').isDisabled());
    if(viewport.width===320) {
      for(const number of [20,250]) {
        await page.evaluate(ids=>localStorage.setItem('app016-crystal-allclear-v1',JSON.stringify(ids)),
          stages.slice(0,number-1).map(stage=>stage.id));
        await page.reload();
        await button('resume').tap();
        assert.equal(await play.getAttribute('data-stage'),String(number));
        const current=stages[number-1];
        for(const turn of current.route) await tapMove(current,turn);
        await result.waitFor();
        await button('next').tap();
        assert.equal(await play.getAttribute('data-stage'),String(number+1));
        await button('stages').tap();
        assert.equal(await page.locator('#stage-pages span').textContent(),
          number===20?'21–40':'251–270');
        assert(await stageButton(number+1).evaluate(node=>node===document.activeElement));
      }
    }
    const oldSave=viewport.width===320
      ? {completed:[archivedId,retainedStage.id],archived:[]}
      : [archivedId,retainedStage.id];
    await page.evaluate(saved=>localStorage.setItem('app016-crystal-allclear-v1',JSON.stringify(saved)),oldSave);
    await page.reload();
    assert.equal(await page.locator('[data-slot=challenge-progress]').textContent(),'1 / 1000 クリア');
    assert.equal(await tier(8).locator('progress').getAttribute('value'),'1');
    assert.deepEqual(await readProgress(),{completed:[retainedStage.id],archived:[archivedId]});
    if (viewport.width===320) {
      await page.evaluate(()=>localStorage.removeItem('app016-crystal-tutorial-v1'));
      const valid={completed:[retainedStage.id],archived:[archivedId]};
      for(const current of [
        {stageId:archivedId,moves:[]},
        {stageId:first.id,moves:[[0,99,99]]},
        {stageId:first.id,moves:[null]},
        {stageId:first.id,moves:first.route.map(({slot,x,y})=>[slot,x,y])}
      ]) {
        await page.evaluate(saved=>localStorage.setItem('app016-crystal-allclear-v1',JSON.stringify(saved)),
          {...valid,current});
        await page.reload();
        await visibleFit('#home');
        assert.deepEqual(await readProgress(),valid);
        assert.equal(await page.locator('#resume-stage').textContent(),'ステージ 1');
      }
      await page.evaluate(()=>localStorage.setItem('app016-crystal-allclear-v1','{invalid'));
      await page.reload();
      assert.equal(await play.getAttribute('data-stage'),'practice');
      await button('practice-skip').tap();
      await page.evaluate(saved=>localStorage.setItem('app016-crystal-allclear-v1',JSON.stringify(saved)),valid);
      await page.reload();
      const retainedNumber=stages.indexOf(retainedStage)+1;
      await choose(retainedNumber);
      await button('stages').tap();
      assert.equal(await stageButton(retainedNumber).getAttribute('data-cleared'),'true');
    }
    await page.evaluate(completed=>{
      const key='app016-crystal-allclear-v1';
      localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)),completed}));
    },stages.slice(0,-1).map(stage=>stage.id).concat(Array.isArray(oldSave)?[]:[archivedId]));
    await page.reload();
    await tier(8).tap();
    assert.equal(await page.locator('#stage-pages span').textContent(),'981–1000');
    assert.equal(await stageButton(1000).getAttribute('data-cleared'),'false');
    assert.equal(await page.locator('button[data-cleared=true]').count(),19);
    await button('home').tap();
    await button('resume').tap();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>{
      const play=document.querySelector('#play');
      const observer=new MutationObserver(()=>{
        if(play.dataset.status!=='cleared') return;
        window.reducedClear={
          open:document.querySelector('#clear-result').open,
          effects:play.querySelectorAll('.clear-effects > *, .placement-effects > *').length
        };
        observer.disconnect();
      });
      observer.observe(play,{attributes:true,attributeFilter:['data-status']});
    });
    for (const turn of final.route) await tapMove(final,turn);
    await result.waitFor();
    assert.deepEqual(await readProgress(),{completed:stages.map(stage=>stage.id),archived:[archivedId]});
    assert.deepEqual(await page.evaluate(()=>window.reducedClear),{open:true,effects:0});
    assert.equal(await result.evaluate(node=>getComputedStyle(node).animationName),'none');
    assert.equal(await result.locator('#result-tier').textContent(),'上級 400 / 400 クリア');
    assert(await result.locator('#result-complete').isVisible());
    assert.match(await result.locator('#result-complete').textContent(),/1000/);
    await visibleFit('#clear-result');
    await button('result-home').tap();
    await visibleFit('#home');
    assert.equal(await page.locator('[data-slot=challenge-progress]').textContent(),'1000 / 1000 クリア');
    assert(await button('resume').isHidden());
    for(const [size,count] of [[4,250],[6,350],[8,400]]) {
      assert.equal(await tier(size).locator('progress').getAttribute('value'),String(count));
      await tier(size).tap();
      await visibleFit('#stage-picker');
      assert.equal(await page.locator('button[data-cleared=true]').count(),20);
      await button('home').tap();
    }
    await button('records').tap();
    await visibleFit('#records');
    assert.equal(await page.locator('#records [data-cleared=true]').count(),20);
    await page.locator('#records button[type=submit]').tap();
    await visibleFit('#home');
    assert.deepEqual(errors,[]);
    await context.close();
    console.log(viewport.width+'x'+viewport.height+': viewport fit, tap, '+(viewport.width===320?'touch':'mouse')+
      ' drag, six- and seven-piece trays, clear effects, Next, home navigation, board resumption, '+
      'selection, failure recovery, undo, restart and saved progress passed.');
  }

  const context=await browser.newContext();
  const page=await context.newPage();
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>localStorage.setItem('app016-crystal-tutorial-v1','done'));
  let remote=build-1, fail=false, navigations=0, latestHTML=false, hold;
  let checks=0;
  const nonces=new Set();
  const html=await readFile(new URL('./index.html',import.meta.url),'utf8');
  await page.route('**/crystal-block/**', async route=>{
    const request=route.request(), target=new URL(request.url());
    if (target.pathname.endsWith('/preview-version.json')) {
      checks++;
      const nonce=target.searchParams.get('_check');
      assert(nonce && !nonces.has(nonce));
      nonces.add(nonce);
      if (hold) await hold;
      if (fail) await route.abort();
      else await route.fulfill({json:{build:remote}});
    } else if (request.isNavigationRequest()) {
      navigations++;
      if (latestHTML && target.searchParams.has('_previewBuild')) {
        await route.fulfill({contentType:'text/html',body:html
          .replace('name="preview-build" content="'+build+'"','name="preview-build" content="'+remote+'"')
          .replace(' · Build '+build+'</small>',' · Build '+remote+'</small>')});
      } else await route.continue();
    } else await route.continue();
  });
  const manifestResponse=()=>page.waitForResponse(response=>response.url().includes('/preview-version.json'));
  const launch=async suffix=>{
    await Promise.all([manifestResponse(),page.goto(url+suffix)]);
  };
  const notice=page.locator('#preview-update');
  const retained='?mode=qa&tag=a%20b&tag=c#home';
  await launch('?stale=1');
  assert.equal(navigations,1);
  assert(await notice.isHidden());
  remote=build+1;
  await page.goto(url+retained);
  await page.waitForURL(value=>value.searchParams.get('_previewBuild')===String(remote));
  await notice.getByText('更新版を読み込めませんでした').waitFor();
  assert.equal(navigations,3);
  assert(page.url().endsWith('#home'));
  assert(page.url().includes('?mode=qa&tag=a%20b&tag=c&_previewBuild='));
  assert(await notice.getByRole('button',{name:'更新',exact:true}).isHidden());
  await launch('?loop=1');
  await notice.getByText('更新版を読み込めませんでした').waitFor();
  assert.equal(navigations,4);

  remote++;
  latestHTML=true;
  await page.goto(url+retained);
  await page.waitForFunction(expected =>
    document.querySelector('meta[name=preview-build]').content===String(expected) &&
    !location.search.includes('_previewBuild'),remote);
  assert.equal(page.url(),url+retained);
  assert.equal(navigations,6);

  remote++;
  let release;
  hold=new Promise(resolve=>{release=resolve;});
  await page.goto(url+'?active=1');
  await page.locator('[data-action=resume]').click();
  const board=page.locator('#play');
  assert(await board.isVisible());
  const {slot,x,y}=first.route[0];
  const {anchorX}=pieceGeometry(first.pieces[slot].shape);
  await page.locator('[data-piece="'+slot+'"]').click();
  await page.locator('[data-cell="'+(y*first.size+x+anchorX)+'"]').click();
  assert(await page.locator('[data-action=undo]').isEnabled());
  release();
  hold=null;
  await notice.getByRole('button',{name:'更新',exact:true}).waitFor();
  assert.equal(navigations,7);
  assert(await board.isVisible());
  await notice.getByRole('button',{name:'更新',exact:true}).click();
  await page.waitForFunction(expected =>
    document.querySelector('meta[name=preview-build]').content===String(expected) &&
    !location.search.includes('_previewBuild'),remote);
  assert.equal(navigations,8);
  await page.locator('[data-action=resume]').click();
  assert(await page.locator('[data-action=undo]').isEnabled());
  assert.equal(await page.locator('[data-piece="'+slot+'"]').isDisabled(),true);
  await page.locator('[data-action=stages]').click();
  await page.locator('[data-action=home]').click();

  remote++;
  await Promise.all([manifestResponse(),page.reload()]);
  await notice.getByRole('button',{name:'更新',exact:true}).waitFor();
  assert.equal(navigations,9);
  await notice.getByRole('button',{name:'更新通知を閉じる'}).click();
  remote++;
  await Promise.all([
    manifestResponse(),
    page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))),
  ]);
  await notice.getByRole('button',{name:'更新',exact:true}).waitFor();
  assert.equal(navigations,9);
  for (const [target,event] of [['window','focus'],['document','visibilitychange']]) {
    await notice.getByRole('button',{name:'更新通知を閉じる'}).click();
    remote++;
    await Promise.all([
      manifestResponse(),
      page.evaluate(([target,event])=>globalThis[target].dispatchEvent(new Event(event)),[target,event]),
    ]);
    await notice.getByRole('button',{name:'更新',exact:true}).waitFor();
    assert.equal(navigations,9);
  }
  fail=true;
  const failed=page.waitForEvent('requestfailed', {predicate:request=>request.url().includes('/preview-version.json')});
  await page.goto(url+'?offline=1');
  await failed;
  assert(await notice.isHidden());
  assert.equal(navigations,10);
  assert(checks>=10);
  await context.close();
  console.log('Preview updates: stale response, reload guard, newer build, query/hash preservation, active play, manual update, resume and network failure passed.');
} finally {
  await browser?.close();
  server.close();
}
