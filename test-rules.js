import assert from 'node:assert/strict'
import {challenge,readRecords,stages} from './challenges.js'
import {schoolRecords,ending,shotAt} from './school-records.js'
import {rooms} from './campus.js'

const records=readRecords({badges:[1,false,'yes'],palette:1,rush:-1,stars:[null,-1,'3']})
assert.deepEqual(records,{badges:[false,false,false],palette:0,rush:0,endless:0,stars:[0,0,0]})
const parts=Array.from({length:24},(_,i)=>({site:{key:'block'+(i%4)}}))
const game=(mode,i=0)=>challenge(mode,i,records,parts.length)
const rush=game('rush')
rush.hit(parts[0],0);rush.hit(parts[1],2600)
assert.equal(rush.score,225)
rush.tick(5201)
assert.equal(rush.combo,0)
rush.hit(parts[2],59999)
rush.hit(parts[3],60000);rush.tick(60000)
assert(rush.done&&records.rush===325)
game('rush').tick(60001)
assert.equal(records.rush,325)

for(const [i,{count,budget}] of stages.entries()){
  for(let stars=3;stars>=0;stars--){
    const run=game('targets',i)
    run.wave(0,parts,()=>0)
    assert.equal(new Set(run.targets).size,count)
    const extra=budget-count-stars+1
    for(const p of parts.slice(count,count+extra))run.hit(p,0)
    for(const p of run.targets.slice())run.hit(p,0)
    assert(run.done)
    assert.equal(run.stars,stars)
    assert.equal(records.stars[i],3)
  }
}
const medals=game('medals')
parts.slice(0,12).forEach((p,i)=>medals.hit(p,i*300))
assert(medals.done&&records.badges.every(Boolean))
assert.equal(readRecords({...records,palette:2}).palette,2)
assert.equal(game('medals').badges.length,0)

const run=game('endless')
let t=0
for(let round=0;round<18;round++){
  run.wave(t,parts,()=>.5)
  assert.equal(run.targets.length,Math.min(6,2+Math.floor(round/2)))
  assert.equal(run.deadline-t,Math.max(13000,30000-1300*round))
  if(round===1||round===8){
    t=run.deadline
    run.tick(t);run.tick(t+1)
    assert.equal(run.misses,round===1?1:2)
    run.wave(t,parts,()=>.1)
  }
  for(const p of run.targets.slice())run.hit(p,t+=200)
  assert.equal(records.endless,round+1)
  assert(!run.done)
}
run.wave(t,parts,()=>0);run.tick(run.deadline)
assert(run.done&&run.misses===3&&run.rounds===18)

const old={done:true,items:['star','fish'],stats:[68,92,70],log:['完成']}
const club=schoolRecords(old)
assert.deepEqual(club.ending,ending(old))
assert.deepEqual(schoolRecords({...old,stats:[10,0,0],club}).ending,club.ending)
const invalid={photos:{0:'javascript:alert(1)',friend:'data:image/jpeg;base64,evil"',extra:'x'},relay:-7,hoops:'5'}
assert.deepEqual(schoolRecords({club:invalid}),{photos:{},hoops:0,relay:0})
const atRim=shotAt(1.22,0)
const rim=rooms.gym.spots.gym
assert(Math.abs(atRim.y-3.05)<1e-6&&Math.hypot(atRim.x-rim.x,atRim.z-rim.z)<1e-6)
assert(Math.abs(shotAt(0,0).z+15.535)<1e-6,'release at the painted free-throw line')
assert(shotAt(1.45,.106).y<3&&shotAt(1.45,.107).z>atRim.z)
assert(shotAt(1.22,-.4).x<rim.x&&shotAt(1.22,.4).x>rim.x)
console.log('PASS: four challenges, streaks, deadlines, three strikes, rewards, legacy saves and ball flight')
