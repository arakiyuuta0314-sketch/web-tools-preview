import {empty,shapes} from './engine.mjs';

export const tutorialVersion=4;

export function tutorialOnLaunch(data) {
  if(data.tutorialVersion>=tutorialVersion||data.onboardingDisposition==='completed'||
    data.onboardingDisposition==='skipped') return 'home';
  if(data.normal||data.tutorial||data.tutorialVersion>0||data.tutorialPromptVersion>0) {
    return data.tutorialPromptVersion>=tutorialVersion?'home':'offer';
  }
  return 'start';
}

export const tutorialSteps=[
  {slot:0,x:0,y:0,title:'ピースを置く',guide:'光るピースを実線の枠へドラッグして離します。タップならピースを選び、実線の枠をタップして下見します。'},
  {slot:1,x:6,y:6,line:'row',title:'横一列をそろえる',guide:'光るピースを右下の枠へ。横一列が埋まると消えます。'},
  {slot:2,x:7,y:6,line:'column',title:'縦一列でコンボ',guide:'光るピースを右端の枠へ。続けて列を消すとコンボです。'},
  {slot:0,x:2,y:0,line:'row',title:'新しいピースを置く',guide:'通常プレイでは3つ置くと次の3つが出ます。光るピースを上の枠へ。'},
  {slot:1,x:3,y:0,line:'row',title:'上の列を埋める',guide:'光るピースを上の枠へ。あと1ピースで一列がそろいます。'},
  {slot:2,x:5,y:0,line:'row',title:'全消しを完成させる',guide:'最後のピースを上の枠へ。盤面が空になると全消しです。'}
];

const piece=(shape,color)=>({shape:shapes[shape],color});
export const tutorialNextHand=()=>[piece(0,2),piece(1,3),piece(3,5)];

export function tutorialSetup() {
  const board=empty();
  board.splice(48,6,1,1,2,2,3,3);
  for(let y=0;y<6;y++) board[y*8+7]=3;
  return {board,pieces:[piece(1,1),piece(1,4),piece(2,5)],proof:[]};
}
