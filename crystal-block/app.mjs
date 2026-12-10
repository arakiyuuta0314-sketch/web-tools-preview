import {mountShell} from './shell.mjs';
import {localDay,shiftDay,consecutiveDays} from './calendar.mjs';
import {createGameAudio,motionEnabled,vibrate} from './game-feedback.mjs';
import {empty,shapes,difficulties,cellsAt,place,hasMove,deal,puzzle,verify,alternative} from './engine.mjs';

const key='app016-crystal-preview-v1';
let stored;
try { stored=JSON.parse(localStorage.getItem(key)); } catch {}
const defaults={difficulty:1,sound:true,vibration:true,motion:true};
const data={normal:null,best:[0,0,0],replay:0,stages:{},daily:{},tutorial:false,...stored,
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
document.addEventListener('visibilitychange',()=>{ if(document.hidden) silence(); });
window.addEventListener('pagehide',silence);

const shell=mountShell({features:{undo:false,hint:false,retry:false},onAction:action});
shell.setBanner(34,{preview:true});
const logo=el('img');
logo.src='./logo.svg';
logo.alt='';
shell.set('logo',logo);
for (const [name,value] of Object.entries({
  brand:'✦',title:'クリスタルブロックパズル',subtitle:'並べて消す、宝石のパズル。',
  'stages-title':'全消しチャレンジ','stages-description':'3つのピースで盤面を空に',
  'classic-title':'通常プレイ','classic-description':'難易度を選ぶ','daily-title':'今日のパズル',
  'daily-description':'日替わりの全消し問題','records-title':'自己記録'
})) shell.set(name,value);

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
const guide=el('p','coach');
const gameArea=el('div','game-area');
gameArea.append(tray,guide);
shell.set('game-extra',gameArea);
slot('board').append(board,fx);
let game, selected=-1, drag=null, completion, screen, notice='';

function home() {
  leaveGame();
  shell.set('play-label',data.normal?'つづきから':'プレイ');
  shell.set('play-detail',data.normal?difficulties[data.normal.difficulty]+' · '+data.normal.score.toLocaleString()+' 点':
    data.tutorial?difficulties[settings.difficulty]:'まずは操作を試す');
  screen='home';
  shell.show(screen);
}

function leaveGame() {
  clearTimeout(completion);
  resetDrag();
  fx.replaceChildren();
  silence();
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
    const board=empty();
    board.splice(48,6,1,1,2,2,3,3);
    setup={board,pieces:[{shape:shapes[1],color:4}],proof:[{slot:0,x:6,y:6}]};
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
  shell.set('game-title',({
    normal:'通常 · '+difficulties[game.difficulty],stage:'全消し '+game.id.split('-')[1],
    daily:game.id.replaceAll('-',' / '),replay:'再挑戦',tutorial:'あそびかた'
  })[game.mode]);
  render();
  shell.show(screen);
}

function render() {
  const score=el('div','',game.score.toLocaleString());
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
      (game.mode==='tutorial'&&!color&&(i===54||i===55)?' target':'');
    square.setAttribute('aria-label',(i>>3)+1+'行 '+(i%8+1)+'列 '+(color?'配置済み':'空き'));
  });
  tray.replaceChildren(...Array.from({length:3},(_,i)=>{
    const piece=game.pieces[i];
    const button=control('',()=>select(i),'piece');
    button.setAttribute('aria-label','ピース '+(i+1)+(piece?'、'+piece.shape.length+'マス':'、配置済み'));
    button.setAttribute('aria-pressed',String(i===selected));
    button.disabled=!piece||!!game.end;
    if(piece) {
      button.append(mini(piece));
      button.onpointerdown=e=>beginDrag(e,i);
    } else button.append(el('span','vacancy','·'));
    return button;
  }));
  guide.hidden=game.mode!=='tutorial';
  guide.textContent=game.end?'':'光る2マスにピースを置いて、横一列を消しましょう。';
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
  if(!game.pieces[i]||game.end) return;
  selected=selected===i?-1:i;
  notice='';
  [...tray.children].forEach((b,index)=>b.setAttribute('aria-pressed',String(index===selected)));
  updateMessage();
}

function beginDrag(event,i) {
  if(drag||!event.isPrimary||event.button!==0) return;
  drag={i,id:event.pointerId,startX:event.clientX,startY:event.clientY};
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
  if(screen!=='game'||game.end||!game.pieces[i]) return;
  const result=place(game.board,game.pieces[i],x,y,game.combo);
  if(!result||(game.mode==='tutorial'&&(x!==6||y!==6))) {
    notice=game.mode==='tutorial'?'光るマスを選んでください。':'ここには置けません。';
    updateMessage();
    return;
  }
  const {board,combo,points}=result;
  game.board=board;
  game.combo=combo;
  game.score+=points;
  game.played.push({slot:i,x,y});
  game.pieces=game.pieces.map((piece,index)=>index===i?null:piece);
  const usedAll=!game.pieces.some(Boolean);
  if(game.mode==='normal') {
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
    if(game.end==='clear' && game.mode==='tutorial') data.tutorial=true;
    if(game.end==='clear' && game.mode==='stage') data.stages[game.id]=Math.max(game.score,data.stages[game.id]||0);
    if(game.end==='clear' && game.mode==='daily') data.daily[game.id]=Math.max(game.score,data.daily[game.id]||0);
    if(game.mode==='replay') data.replay=Math.max(game.score,data.replay);
  }
  save();
  selected=-1;
  notice=result.allClear?'全消し！ +'+points:result.lines?result.lines+' ライン消去 · +'+points:'+'+points+' 点';
  render();
  if(!document.hidden) {
    void audio.play(settings,result.allClear?[523,659,784,1047]:result.lines?[659,880]:[440]);
    vibrate(settings,result.allClear?[18,35,20]:result.lines?18:8);
  }
  const delay=animate(result);
  if(game.end) completion=setTimeout(outcome,delay);
}

function animate(result) {
  if(!motionEnabled(settings)) return 240;
  for(const i of result.cells) {
    const square=squares[i];
    square.classList.remove('land');
    requestAnimationFrame(()=>square.classList.add('land'));
  }
  for(const {i,color} of result.cleared) {
    const group=el('span','breaking c'+color);
    group.style.gridArea=((i>>3)+1)+' / '+(i%8+1);
    group.style.setProperty('--lag',((i%8+(i>>3))*15)+'ms');
    group.append(el('i','gem flash'));
    for(let n=0;n<3;n++) group.append(el('i','fragment f'+n));
    fx.append(group);
    setTimeout(()=>group.remove(),780);
  }
  if(result.lines) {
    const text=el('div','burst'+(result.allClear?' all-clear':''),
      result.allClear?'✦ 全消し ✦':result.combo>1?result.combo+' コンボ':result.lines+' ライン');
    text.append(el('small','','+'+result.points+' 点'));
    fx.append(text);
    setTimeout(()=>text.remove(),1050);
  }
  return result.allClear?1100:result.lines?870:290;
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
  const fullClear=current.mode!=='normal'&&current.goal!=='hand';
  const prior=current.end!=='clear'&&current.mode!=='tutorial'&&alternative(current.snapshot,current.played,fullClear);
  const reason={
    clear:current.goal==='hand'?'3つすべてのピースを配置しました。':'盤面のクリスタルをすべて消しました。',
    blocked:'残ったピースを置ける空きがありません。',
    'no-deal':'3つのピースを置ける新しい組み合わせがありません。',
    remaining:current.board.filter(Boolean).length+' マス残りました。'
  }[current.end];
  const content=el('div','result',reason);
  if(current.mode!=='tutorial') content.append(el('strong','result-score',current.score.toLocaleString()+' 点'));
  if(prior) content.append(el('p','analysis',fullClear?'今回の3ピースには、全消しできる別の置き方がありました。':'最後の配布には、3つすべてを置ける別の置き方がありました。'));
  const buttons=[choice('ホームへ',home,!prior)];
  if(prior) buttons.unshift(choice('同じ場面を再挑戦',()=>enter({
    ...current,...prior,mode:'replay',score:0,played:[],end:null,goal:fullClear?'clear':'hand'
  }),true));
  if(current.mode==='stage'||current.mode==='daily') buttons.push(choice('最初から',()=>start(current.mode,current.difficulty,current.id)));
  dialog(current.mode==='tutorial'?'操作をマスター':current.end==='clear'?'クリア！':'プレイ終了',content,buttons,home);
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
function action(name) {
  switch(name) {
    case 'play':
      if(data.normal) enter(data.normal);
      else start(data.tutorial?'normal':'tutorial');
      break;
    case 'classic':
      dialog('通常プレイ',data.normal?'新しく始めると、途中の盤面は上書きされます。':'難易度を選んでスタート。',
        difficulties.map((label,d)=>choice(label,()=>{
          settings.difficulty=d;
          start('normal',d);
        },d===settings.difficulty)).concat(choice('閉じる',close)));
      break;
    case 'stages': stages(); break;
    case 'daily': start('daily',1,localDay()); break;
    case 'calendar': calendar(); break;
    case 'records': records(); break;
    case 'settings': preferences(); break;
    case 'pause':
      resetDrag();
      silence();
      if(game.end) break;
      dialog('一時停止',game.mode==='normal'?'通常プレイの盤面は保存されます。':'ホームに戻ると、このプレイは終了します。',
        [choice('続ける',close,true),choice('ホームへ',home)]);
      break;
    case 'back':
    case 'home': home(); break;
  }
}
home();

