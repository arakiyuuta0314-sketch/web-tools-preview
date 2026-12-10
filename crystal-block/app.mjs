import {mountShell} from './shell.mjs';
import {localDay,shiftDay,consecutiveDays} from './calendar.mjs';
import {createGameAudio,motionEnabled,vibrate} from './game-feedback.mjs';
import {feedbackFor,mountCrystalEffects} from './crystal-effects.mjs?v=4';
import {empty,difficulties,cellsAt,place,hasMove,deal,puzzle,verify,alternative} from './engine.mjs';
import {tutorialVersion,tutorialSteps,tutorialSetup,tutorialNextHand} from './tutorial.mjs?v=4';

const key='app016-crystal-preview-v1';
let stored;
try { stored=JSON.parse(localStorage.getItem(key)); } catch {}
const defaults={difficulty:1,sound:true,vibration:true,motion:true};
const data={normal:null,best:[0,0,0],replay:0,stages:{},daily:{},tutorialVersion:0,tutorialPromptVersion:0,...stored,
  settings:{...defaults,...stored?.settings}};
const settings=data.settings;
let storageError=false;
function save() {
  try { localStorage.setItem(key,JSON.stringify(data)); }
  catch { storageError=true; }
}
const el=(tag,cls='',value='')=>{
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=value;
  return node;
};
const control=(label,run,cls='')=>{
  const button=el('button',cls,label);
  button.type='button';
  button.onclick=run;
  return button;
};
const slot=name=>document.querySelector('[data-slot="'+name+'"]');
const audio=createGameAudio();
function silence() { audio.stop(); vibrate(settings,0); }

const shell=mountShell({features:{undo:false,hint:false,retry:false},onAction:action});
shell.setBanner(34,{preview:true});
const logo=el('img');
logo.src='./logo.svg';
logo.alt='';
shell.set('logo',logo);
shell.set('brand','✦');
shell.set('title','クリスタルブロックパズル');
shell.set('subtitle','並べて消す、宝石のパズル。');

const board=el('div','crystal-board');
board.setAttribute('role','group');
board.setAttribute('aria-label','8×8の盤面');
const squares=Array.from({length:64},(_,i)=>{
  const button=control('',()=>commit(selected,i%8,i>>3),'square');
  button.dataset.cell=i;
  board.append(button);
  return button;
});
const fx=el('div','effects');
fx.setAttribute('aria-hidden','true');
const tray=el('div','tray');
tray.setAttribute('role','group');
tray.setAttribute('aria-label','ピース');
const guide=el('div','coach');
guide.setAttribute('role','status');
const stepCount=el('strong','coach-count');
const instruction=el('p');
guide.append(stepCount,instruction);
const gameArea=el('div','game-area');
gameArea.append(tray,guide);
shell.set('game-extra',gameArea);
slot('board').append(board,fx);
const effects=mountCrystalEffects(fx,settings,el);
function stopFeedback() { effects.reset(); silence(); }
document.addEventListener('visibilitychange',()=>{if(document.hidden) stopFeedback();});
window.addEventListener('pagehide',stopFeedback);
let game, selected=-1, drag=null, completion, screen, notice='';
const gameScreen=board.closest('[data-screen=game]');
const resumeButton=slot('play-detail').closest('button');
const learned=()=>data.tutorialVersion>=tutorialVersion;
const tutorialTarget=()=>game.mode==='tutorial'&&!game.tutorialBusy&&!game.end?
  tutorialSteps[game.played.length]:null;
const canUsePiece=i=>screen==='game'&&!game.end&&!!game.pieces[i]&&
  (game.mode!=='tutorial'||tutorialTarget()?.slot===i);

function home() {
  leaveGame();
  resumeButton.hidden=!data.normal;
  shell.set('play-detail',data.normal?difficulties[data.normal.difficulty]+' · '+data.normal.score.toLocaleString()+' 点':
    '');
  slot('tutorial-detail').hidden=learned();
  screen='home';
  shell.show(screen);
  if(!learned()&&(data.tutorial||data.normal)&&data.tutorialPromptVersion<tutorialVersion) {
    data.tutorialPromptVersion=tutorialVersion;
    save();
    dialog('あそびかたが新しくなりました','6ステップで置き方やコンボを練習できます。あとからホームでも試せます。',
      [choice('あそびかたを試す',()=>start('tutorial'),true),choice('あとで',close)]);
  }
}

function leaveGame() {
  clearTimeout(completion);
  resetDrag();
  stopFeedback();
}

function detail(title,body) {
  leaveGame();
  screen='detail';
  shell.set('detail-title',title);
  shell.set('detail-body',body);
  shell.show(screen);
}

function start(mode,difficulty=settings.difficulty,id='') {
  const seed=mode==='normal'?Date.now().toString(36)+'-'+Math.random().toString(36).slice(2):mode+'-'+id;
  let setup;
  if(mode==='normal') {
    const board=empty();
    setup={board,...deal(board,difficulty,seed+':0')};
  } else if(mode==='tutorial') {
    setup=tutorialSetup();
  } else {
    setup=puzzle(difficulty,seed);
    if(!verify(setup.board,setup.pieces,setup.proof,{fullClear:true})) throw new Error('Invalid puzzle');
  }
  const state={...setup,mode,difficulty,id,seed,round:0,score:0,combo:0,played:[]};
  snapshot(state);
  if(mode==='normal') { data.normal=state; save(); }
  enter(state);
}
function snapshot(state) {
  const {board,pieces,proof,combo,score,round}=state;
  state.snapshot={board,pieces,proof,combo,score,round};
}
function enter(state) {
  leaveGame();
  game=state;
  selected=-1;
  notice='';
  screen='game';
  gameScreen.classList.toggle('tutorial',game.mode==='tutorial');
  shell.set('game-title',({
    normal:'通常 · '+difficulties[game.difficulty],stage:'全消し '+game.id.split('-')[1],
    daily:game.id.replaceAll('-',' / '),replay:'再挑戦',tutorial:'あそびかた'
  })[game.mode]);
  render();
  shell.show(screen);
}

function render(scoreChanged=false) {
  const tutorial=game.mode==='tutorial';
  const target=tutorialTarget();
  const highlights=target?cellsAt(game.pieces[target.slot].shape,target.x,target.y):[];
  const score=el('div',scoreChanged&&!document.hidden&&motionEnabled(settings)?'score-pop':'',game.score.toLocaleString());
  score.prepend(el('small','','スコア'));
  const status=el('div','meter-right');
  if(game.combo>1) status.append(el('strong','combo',game.combo+' コンボ'));
  status.append(el('small','',game.mode==='normal'?'ベスト '+data.best[game.difficulty].toLocaleString():
    game.mode==='replay'?'再挑戦ベスト '+data.replay.toLocaleString():'残り '+game.board.filter(Boolean).length+' マス'));
  const meter=slot('game-status');
  meter.replaceChildren(score,status);
  squares.forEach((square,i)=>{
    const color=game.board[i];
    square.className='square'+(color?' gem c'+color:'')+
      (highlights.includes(i)?' target':'');
    square.disabled=tutorial&&i!==highlights[0];
    square.setAttribute('aria-label',(i>>3)+1+'行 '+(i%8+1)+'列 '+(color?'配置済み':'空き'));
  });
  tray.replaceChildren(...Array.from({length:3},(_,i)=>{
    const piece=game.pieces[i];
    const button=control('',()=>select(i),'piece');
    button.setAttribute('aria-label','ピース '+(i+1)+(piece?'、'+piece.shape.length+'マス':'、配置済み'));
    button.setAttribute('aria-pressed',String(i===selected));
    button.disabled=!canUsePiece(i);
    if(target?.slot===i) button.classList.add('target-piece');
    if(piece) {
      button.append(mini(piece));
      button.onpointerdown=e=>beginDrag(e,i);
    } else button.append(el('span','vacancy','·'));
    return button;
  }));
  guide.hidden=!tutorial;
  if(tutorial) {
    const index=game.played.length-(game.tutorialBusy||game.end?1:0);
    stepCount.textContent=(index+1)+' / '+tutorialSteps.length;
    instruction.textContent=target?target.guide:notice;
  }
  updateMessage();
}
function mini(piece) {
  const element=el('span','mini');
  for(const [x,y] of piece.shape) {
    const cell=el('i','gem c'+piece.color);
    cell.style.gridArea=(y+1)+' / '+(x+1);
    element.append(cell);
  }
  return element;
}
function updateMessage() {
  slot('message').textContent=notice||(selected<0?'ピースをドラッグ、またはタップで選択':'盤面をタップして配置（ピースの左上が基準）');
}
function select(i) {
  if(!canUsePiece(i)) return;
  selected=selected===i?-1:i;
  notice='';
  [...tray.children].forEach((b,index)=>b.setAttribute('aria-pressed',String(index===selected)));
  updateMessage();
}

function beginDrag(event,i) {
  if(!canUsePiece(i)||drag||!event.isPrimary||event.button!==0) return;
  drag={i,id:event.pointerId,startX:event.clientX,startY:event.clientY};
  event.currentTarget.classList.add('held');
  event.currentTarget.setPointerCapture(event.pointerId);
}
function getAim(event) {
  const {left,top,width,height}=squares[0].getBoundingClientRect();
  const step=squares[1].getBoundingClientRect().left-left;
  const piece=game.pieces[drag.i];
  const w=1+Math.max(...piece.shape.map(([x])=>x));
  const h=1+Math.max(...piece.shape.map(([,y])=>y));
  const lift=event.pointerType==='mouse'?0:height*1.4;
  const x=Math.round((event.clientX-left-width/2)/step-(w-1)/2);
  const y=Math.round((event.clientY-top-height/2-lift)/step-(h-1)/2);
  const cells=cellsAt(piece.shape,x,y);
  return {x,y,cells,valid:cells.every(i=>i>=0&&!game.board[i])};
}
function clearGhost() {
  squares.forEach(s=>s.classList.remove('ghost','invalid'));
}
function resetDrag() {
  if(drag) tray.children[drag.i]?.classList.remove('held');
  drag=null;
  clearGhost();
}
let suppressClick=false;
tray.addEventListener('click',event=>{
  if(suppressClick && event.detail!==0) { event.stopImmediatePropagation(); suppressClick=false; }
},true);
tray.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId) return;
  if(!drag.moved && Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)<7) return;
  drag.moved=true;
  const {cells,valid}=getAim(event);
  clearGhost();
  if(game.mode==='tutorial'&&(!valid||!cells.every(i=>squares[i].classList.contains('target')))) return;
  cells.forEach(i=>{ if(i>=0) squares[i].classList.add(valid?'ghost':'invalid'); });
});
tray.addEventListener('pointerup',event=>{
  if(drag?.id!==event.pointerId) return;
  if(!drag.moved) { resetDrag(); return; }
  const i=drag.i, aim=getAim(event);
  resetDrag();
  suppressClick=true;
  setTimeout(()=>{suppressClick=false;},0);
  commit(i,aim.x,aim.y);
});
tray.addEventListener('pointercancel',resetDrag);
tray.addEventListener('lostpointercapture',event=>{ if(drag?.id===event.pointerId) resetDrag(); });

function commit(i,x,y) {
  if(!canUsePiece(i)) return;
  const target=tutorialTarget();
  if(target&&(x!==target.x||y!==target.y)) return;
  const result=place(game.board,game.pieces[i],x,y,game.combo);
  if(!result) {
    notice='ここには置けません。';
    updateMessage();
    return;
  }
  const color=game.pieces[i].color;
  const {board,combo,points}=result;
  game.board=board;
  game.combo=combo;
  game.score+=points;
  game.played.push({slot:i,x,y});
  game.pieces=game.pieces.map((piece,index)=>index===i?null:piece);
  const usedAll=!game.pieces.some(Boolean);
  if(target) {
    game.tutorialBusy=true;
  } else if(game.mode==='normal') {
    data.best[game.difficulty]=Math.max(data.best[game.difficulty],game.score);
    if(usedAll) {
      const next=deal(board,game.difficulty,game.seed+':'+String(++game.round));
      if(next) {
        Object.assign(game,next,{played:[]});
        snapshot(game);
      } else game.end='no-deal';
    } else if(!hasMove(board,game.pieces)) game.end='blocked';
    data.normal=game.end?null:game;
  } else {
    if(usedAll) game.end=game.goal==='hand'||result.allClear?'clear':'remaining';
    else if(!hasMove(board,game.pieces)) game.end='blocked';
    if(game.end==='clear' && game.mode==='stage') data.stages[game.id]=Math.max(game.score,data.stages[game.id]||0);
    if(game.end==='clear' && game.mode==='daily') data.daily[game.id]=Math.max(game.score,data.daily[game.id]||0);
    if(game.mode==='replay') data.replay=Math.max(game.score,data.replay);
  }
  if(!target) save();
  selected=-1;
  notice=result.allClear?'全消し！ +'+points:result.lines?result.lines+' ライン消去 · +'+points:'+'+points+' 点';
  if(target) notice=result.allClear?'全消し！ 盤面が空になりました。':
    combo>1?'縦一列が消えて、'+combo+'コンボ！':result.rows.length?'横一列が消えました！':'空きマスに置けました。';
  render(true);
  const feedback=feedbackFor(result);
  if(!document.hidden) {
    void audio.play(settings,feedback.notes,{gap:feedback.gap,duration:feedback.tail,volume:feedback.volume});
    vibrate(settings,feedback.buzz);
  }
  const delay=effects.show(result,feedback,color);
  if(target) completion=setTimeout(()=>advanceTutorial(usedAll),Math.max(delay,350));
  else if(game.end) completion=setTimeout(outcome,delay);
}

function advanceTutorial(usedAll) {
  game.tutorialBusy=false;
  if(game.played.length===tutorialSteps.length) {
    game.end='clear';
    data.tutorialVersion=tutorialVersion;
    save();
    outcome();
    return;
  }
  if(usedAll) game.pieces=tutorialNextHand();
  notice='';
  render();
}

const close=()=>shell.overlay.close();
function dialog(title,content,buttons,onEscape=close) {
  close();
  shell.overlay.open({title,content,buttons,onEscape});
}
const choice=(label,run,primary=false)=>({label,run,primary});
function outcome() {
  if(screen!=='game'||!game.end) return;
  const current=game;
  if(current.mode==='tutorial') {
    const summary=el('div','tutorial-summary');
    summary.append(el('p','','横・縦の列をそろえて消し、続けて消すとコンボ。盤面が空になれば全消しです。'),
      el('p','','通常プレイでは、3つ置くと次の3つが出ます。残りのピースをどこにも置けなくなると終了です。'));
    dialog('練習クリア！',summary,[choice('ホームへ',home,true)],home);
    return;
  }
  const fullClear=current.mode!=='normal'&&current.goal!=='hand';
  const prior=current.end!=='clear'&&alternative(current.snapshot,current.played,fullClear);
  const reason={
    clear:current.goal==='hand'?'3つすべてのピースを配置しました。':'盤面のクリスタルをすべて消しました。',
    blocked:'残ったピースを置ける空きがありません。',
    'no-deal':'3つのピースを置ける新しい組み合わせがありません。',
    remaining:current.board.filter(Boolean).length+' マス残りました。'
  }[current.end];
  const content=el('div','result',reason);
  content.append(el('strong','result-score',current.score.toLocaleString()+' 点'));
  if(prior) content.append(el('p','analysis',fullClear?'今回の3ピースには、全消しできる別の置き方がありました。':'最後の配布には、3つすべてを置ける別の置き方がありました。'));
  const buttons=[choice('ホームへ',home,!prior)];
  if(prior) buttons.unshift(choice('同じ場面を再挑戦',()=>enter({
    ...current,...prior,mode:'replay',score:0,played:[],end:null,goal:fullClear?'clear':'hand'
  }),true));
  if(current.mode==='stage'||current.mode==='daily') buttons.push(choice('最初から',()=>start(current.mode,current.difficulty,current.id)));
  dialog(current.end==='clear'?'クリア！':'プレイ終了',content,buttons,home);
}

function list() { return el('div','detail-list'); }
function stages() {
  const body=list();
  difficulties.forEach((name,d)=>{
    body.append(el('h2','',name));
    for(let n=1;n<=3;n++) {
      const id=d+'-'+n;
      body.append(control('ステージ '+n+(data.stages[id]?' · ✓ '+data.stages[id]+' 点':''),()=>start('stage',d,id)));
    }
  });
  detail('全消しチャレンジ',body);
}
function calendar(offset=0) {
  const today=localDay(), now=new Date();
  const month=new Date(now.getFullYear(),now.getMonth()+offset,1);
  const first=localDay(month), body=list(), nav=el('div','month-nav'), grid=el('div','calendar');
  const next=control('›',()=>calendar(offset+1));
  next.disabled=offset>=0;
  next.setAttribute('aria-label','翌月');
  const prev=control('‹',()=>calendar(offset-1));
  prev.setAttribute('aria-label','前月');
  nav.append(prev,el('strong','',month.getFullYear()+'年 '+(month.getMonth()+1)+'月'),next);
  for(const label of '日月火水木金土') grid.append(el('small','',label));
  for(let i=0;i<month.getDay();i++) grid.append(el('span'));
  for(let day=0;day<31;day++) {
    const date=shiftDay(first,day);
    if(date.slice(0,7)!==first.slice(0,7)) break;
    const button=control(String(day+1)+(data.daily[date]?' ✓':''),()=>start('daily',1,date));
    button.disabled=date>today;
    button.setAttribute('aria-label',date+(data.daily[date]?' クリア済み':''));
    if(date===today) button.setAttribute('aria-current','date');
    grid.append(button);
  }
  body.append(nav,grid);
  detail('デイリーカレンダー',body);
}
function records() {
  const body=list();
  body.append(el('h2','','通常プレイ'));
  difficulties.forEach((name,i)=>body.append(el('p','kit-panel',name+' · '+data.best[i].toLocaleString()+' 点')));
  body.append(el('h2','','達成状況'),
    el('p','kit-panel','全消しチャレンジ · '+Object.keys(data.stages).length+' / 9'),
    el('p','kit-panel','デイリー · '+Object.keys(data.daily).length+' 日クリア'),
    el('p','kit-panel','デイリー連続 · '+consecutiveDays(localDay(),date=>!!data.daily[date])+' 日'),
    el('p','kit-panel','再挑戦ベスト · '+data.replay.toLocaleString()+' 点'));
  if(storageError) body.append(el('p','kit-panel','このブラウザーでは記録を保存できません。'));
  detail('自己記録',body);
}
function preferences() {
  const body=list();
  for(const [id,label] of [['sound','効果音'],['vibration','振動'],['motion','アニメーション']]) {
    const row=el('label','kit-panel preference'), input=el('input');
    input.type='checkbox';
    input.checked=settings[id];
    input.onchange=()=>{ if(!input.checked) silence(); settings[id]=input.checked; save(); };
    row.append(label,input);
    body.append(row);
  }
  body.append(el('small','','効果音と振動は、対応する端末で動作します。'),
    control('あそびかたを試す',()=>start('tutorial')));
  detail('設定',body);
}
function chooseDifficulty() {
  dialog('通常プレイ','難易度を選んでスタート。',
    difficulties.map((label,d)=>choice(label,()=>{
      const begin=()=>{
        settings.difficulty=d;
        start('normal',d);
      };
      if(!data.normal) {
        begin();
        return;
      }
      dialog('新しく始めますか？','新しく始めると、途中の盤面は上書きされます。',
        [choice('新しく始める',begin,true),choice('戻る',chooseDifficulty)],chooseDifficulty);
    },d===settings.difficulty)).concat(choice('閉じる',close)));
}

function action(name) {
  if(screen==='game'&&game.mode==='tutorial'&&name!=='home'&&name!=='pause') return;
  switch(name) {
    case 'play':
      if(data.normal) enter(data.normal);
      break;
    case 'classic': chooseDifficulty(); break;
    case 'tutorial': start('tutorial'); break;
    case 'stages': stages(); break;
    case 'daily': start('daily',1,localDay()); break;
    case 'calendar': calendar(); break;
    case 'records': records(); break;
    case 'settings': preferences(); break;
    case 'pause':
      resetDrag();
      if(game.end) break;
      if(game.tutorialBusy) silence();
      else stopFeedback();
      dialog('一時停止',game.mode==='normal'?'通常プレイの盤面は保存されます。':'ホームに戻ると、このプレイは終了します。',
        [choice('続ける',close,true),choice('ホームへ',home)]);
      break;
    case 'back':
    case 'home': home(); break;
  }
}
home();

