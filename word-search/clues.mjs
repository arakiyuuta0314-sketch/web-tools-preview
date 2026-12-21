import {line} from './engine.mjs?_previewAsset=12';
export function clueText(t,difficulty){const n=[...t.text].length;return difficulty==='easy'?t.text[0]+'○'.repeat(n-1):difficulty==='normal'?'○'.repeat(n):''}
export function hintStep(level,count){const steps=level==='easy'?['location','full']:level==='normal'?['initial','location','full']:['length','initial','location','full'];return steps[Math.min(Math.max(1,count),steps.length)-1]}
export function bonusAt(p,entries,a,b){const q=line(a,b,p.size);return entries.find(t=>t.paths.some(c=>c.length===q.length&&(c.every((v,i)=>v===q[i])||c.every((v,i)=>v===q[q.length-1-i]))))||null}
