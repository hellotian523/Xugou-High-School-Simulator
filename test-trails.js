import assert from 'node:assert/strict'
import {spots,groundHeight} from './campus.js'
import {schoolRecords} from './school-records.js'
import {afterSchool} from './after-school.js'
import {trails,startTrail,guideTrail,answerTrail,pointsFor} from './trails.js'

const reload=club=>schoolRecords({club:JSON.parse(JSON.stringify(club))})
const club=schoolRecords({})
const life=afterSchool({state:()=>({club})})
assert(!('trail' in club))
assert.equal(startTrail(club,'0'),null)
assert.equal(guideTrail(club),false)
assert.equal(answerTrail(club,0),null)
assert.deepEqual(trails.map(t=>t.stops.map(s=>s.key)),[
  ['board','friend','cat'],['books','poet','arch'],['pool','gym','captain']
])
for(const [route,{stops}] of trails.entries()){
  const run=startTrail(club,route)
  assert.equal(life.trailStop(),stops[0])
  run.paused=true
  assert.equal(life.trailStop(),null)
  assert.equal(life.trailStatus(),null)
  assert.equal(life.trailGuide(),false)
  assert.equal(life.trailHelp(),false)
  assert.equal(life.visitTrail(stops[0].key),false)
  assert.equal(run.guided,false)
  delete run.paused
  assert.equal(guideTrail(club),true)
  assert.equal(guideTrail(club),false)
  assert.equal(pointsFor(run),80)
  assert.equal(answerTrail(club,-1),null)
  assert.equal(answerTrail(club,(stops[0].answer+1)%3).correct,false)
  assert.equal(pointsFor(run),60)
  run.paused=true
  assert.deepEqual(reload(club),club)
  assert.equal(answerTrail(club,stops[0].answer),null)
  delete run.paused
  for(const [i,stop] of stops.entries()){
    assert(spots[stop.key]&&!spots[stop.key].item)
    const {x,y,z}=spots[stop.key]
    assert(groundHeight(x,z)!==null&&(y??1.92)>0,stop.title+' 的互动点应在可行走区域上方')
    assert.equal(new Set(stop.options).size,3)
    assert.equal(run.index,i)
    const result=answerTrail(club,stop.answer)
    assert.deepEqual(result,{correct:true,points:i?100:60,score:60+100*i,finished:i===2,record:i===2})
    assert.deepEqual(reload(club),club)
  }
  assert.equal(club.trail.run,null)
  assert.equal(club.trail.best[route],260)
  for(const mistakes of [18,0,0]){
    const replayBest=club.trail.best[route]
    const replay=startTrail(club,route)
    for(let n=0;n<mistakes;n++)answerTrail(club,(stops[0].answer+1)%3)
    assert.equal(pointsFor(replay),mistakes?40:100)
    assert.deepEqual(reload(club),club)
    const last=stops.map(stop=>answerTrail(club,stop.answer)).at(-1)
    assert.equal(last.record,replayBest<last.score)
    assert.equal(last.score,mistakes?240:300)
    assert.equal(club.trail.best[route],mistakes?260:300)
  }
}

const run=startTrail(club,1)
for(const bad of [{route:-1},{route:3},{index:3},{score:20},{index:1,score:39},
  {index:1,score:70},{index:1,score:120},{guided:1},{misses:-1},{misses:.5}]){
  const saved=reload({trail:{best:[300,80,270],run:{...run,...bad}}})
  assert.deepEqual(saved.trail,{best:[300,0,0],run:null})
}
assert.deepEqual(reload({trail:{best:'300',run:null}}).trail,{best:[0,0,0],run:null})
console.log('PASS: 9 stops, hints, retries, high scores, pause, resume and save validation')
