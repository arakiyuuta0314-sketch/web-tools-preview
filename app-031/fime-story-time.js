'use strict';
globalThis.FIMETime=Object.freeze({
 start:540, limit:day=>day===7?660:1080,
 format:m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),
 cost(id){
  if(id==='morning-newspaper')return 25;
  if(id==='morning-escort')return 75;
  if(id==='cross'||id==='return'||id==='SC-EX03a')return 60;
  if(id.startsWith('bye:'))return 60;
  if(id.startsWith('SC-AP-'))return 150;
  if(['SC-D5-E2','SC-FS-02','SC-FS-03','SC-FS-04'].includes(id))return 120;
  if(['SC-D5-E3','SC-IN-01','SC-HR-S8','SC-HR-S1〜S6','SC-HR-S7'].includes(id))return 105;
  if(['EP-01','EP-08','SC-HD-01','SC-HR-E2'].includes(id))return 45;
  if(['SC-D1-E1','SC-D1-E2','SC-D2-E1','SC-D4-E1','SC-D6-E1'].includes(id))return 75;
  return 70;
 },
 canFit(day,minute,id){return Number.isInteger(minute)&&minute>=this.start&&minute<=this.limit(day)&&(id==='rest'||minute+this.cost(id)<=this.limit(day))},
 advanceTest(day,minute,id){if(!Number.isInteger(minute)||minute<this.start||minute>this.limit(day))throw Error('Invalid clock');return id==='rest'?this.limit(day):Math.min(this.limit(day),minute+this.cost(id))},
 advance(day,minute,id){if(!this.canFit(day,minute,id))throw Error('Action exceeds exploration time');return id==='rest'?this.limit(day):minute+this.cost(id)}
});
