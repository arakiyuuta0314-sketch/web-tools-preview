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
  {slot:0,x:0,y:0,guide:'指の上に浮くピースを光るマスへ。タップなら、ピースを選んで光る左のマスへ。'},
  {slot:1,x:6,y:6,guide:'右下の光る2マスに置きましょう。横一列がそろうと消えます。'},
  {slot:2,x:7,y:6,guide:'光る2マスに置いて、今度は縦一列を消しましょう。続けて消すとコンボ！'},
  {slot:0,x:2,y:0,guide:'3つ使うと、次の3つが出ます。新しいピースを光るマスに置きましょう。'},
  {slot:1,x:3,y:0,guide:'空いている光る2マスを埋めましょう。あと1つで一列がそろいます。'},
  {slot:2,x:5,y:0,guide:'最後のピースで横一列を完成させましょう。盤面が空になると全消しです。'}
];

const piece=(shape,color)=>({shape:shapes[shape],color});
export const tutorialNextHand=()=>[piece(0,2),piece(1,3),piece(3,5)];

export function tutorialSetup() {
  const board=empty();
  board.splice(48,6,1,1,2,2,3,3);
  for(let y=0;y<6;y++) board[y*8+7]=3;
  return {board,pieces:[piece(1,1),piece(1,4),piece(2,5)],proof:[]};
}
