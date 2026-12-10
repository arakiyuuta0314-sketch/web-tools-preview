import {empty, puzzle, random, shapes} from './engine.mjs';
import {catalog} from './stage-catalog.mjs?v=7';

export const stageCounts = Object.freeze(catalog.map(entries => entries.length+3));
export const stageTotal = stageCounts.reduce((sum,count) => sum+count,0);
export const stageId = (difficulty,number) => difficulty+'-'+number;

export function stageAddress(id) {
  const match = /^([0-2])-([1-9][0-9]*)$/.exec(id);
  if (!match || match[0]!==id) return null;
  const difficulty = Number(match[1]), number = Number(match[2]);
  return number<=stageCounts[difficulty] ? {difficulty,number} : null;
}

export function nextStage(id) {
  const address = stageAddress(id);
  if (!address) return null;
  const {difficulty,number} = address;
  if (number<stageCounts[difficulty]) return stageId(difficulty,number+1);
  return difficulty+1<stageCounts.length ? stageId(difficulty+1,1) : null;
}

export function stageProgress(scores) {
  const cleared = stageCounts.map(() => 0);
  for (const [id,score] of Object.entries(scores)) {
    const address = stageAddress(id);
    if (address && Number.isFinite(score) && score>0) cleared[address.difficulty]++;
  }
  return cleared;
}

export function stagePuzzle(id) {
  const address = stageAddress(id);
  if (!address) return null;
  const {difficulty,number} = address;
  if (number<=3) return puzzle(difficulty,'stage-'+id);
  const packed = catalog[difficulty][number-4];
  const occupied = BigInt('0x'+packed.slice(0,16));
  const pick = random('app016-stage-color:'+id);
  const boardColor = 1+pick(5);
  const board = empty().map((_,i) => occupied & (1n << BigInt(i)) ? boardColor : 0);
  const pieces = [], proof = [];
  for (let step=0; step<3; step++) {
    const move = parseInt(packed.slice(16+step*2,18+step*2),36);
    const slot = Number(packed[22+step]);
    const cell = move%64;
    pieces[slot] = {shape:shapes[move>>6],color:1+(boardColor+step)%5};
    proof.push({slot,x:cell%8,y:cell>>3});
  }
  return {board,pieces,proof};
}
