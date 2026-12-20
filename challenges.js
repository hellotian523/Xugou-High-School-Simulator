export const modes={
  free:'自由破坏',rush:'限时积分赛',targets:'目标关卡',medals:'成就挑战',endless:'无尽模式'
}
export const stages=[
  {name:'初试身手',count:3,budget:6},
  {name:'追逐光点',count:5,budget:8},
  {name:'星火满园',count:7,budget:9}
]
export const medals=[
  ['一鼓作气','打出 4 连击'],
  ['漫游家','点亮 4 处不同建筑'],
  ['收藏家','单局击碎 12 段']
]

export function readRecords(data){
  const best=x=>Number.isSafeInteger(x)&&x>0?x:0
  const badges=medals.map((_,i)=>data?.badges?.[i]===true)
  const palette=best(data?.palette)
  return {rush:best(data?.rush),endless:best(data?.endless),badges,
    stars:stages.map((_,i)=>Math.min(3,best(data?.stars?.[i]))),
    palette:palette<=2&&palette<=badges.filter(Boolean).length?palette:0}
}

// All times are elapsed milliseconds of active play, independent of animation.
export function challenge(mode,level,records,total){
  const stage=stages[level],marked=mode==='targets'||mode==='endless'
  const run={mode,level,total,targets:[],score:0,combo:0,hits:0,misses:0,rounds:0,
    deadline:mode==='rush'?60000:Infinity,last:-Infinity,done:false,stars:0,badges:[]}
  const visited=new Set()
  function wave(time,parts,random){
    const n=mode==='targets'?stage.count:Math.min(6,2+Math.floor(run.rounds/2))
    run.targets=[]
    const choices=parts.slice()
    for(let i=0;i<n&&choices.length;i++){
      const [p]=choices.splice(Math.floor(random()*choices.length),1)
      run.targets.push(p)
    }
    if(mode==='endless')run.deadline=time+Math.max(13000,30000-run.rounds*1300)
  }
  function tick(time){
    if(run.done)return
    if(time-run.last>2600)run.combo=0
    if(time<run.deadline)return
    if(mode==='rush'){
      records.rush=Math.max(records.rush,run.score)
      run.done=true
    }
    if(mode==='endless'){
      run.misses++
      run.targets=[]
      run.deadline=Infinity
      run.done=run.misses===3
    }
  }
  function hit(part,time){
    if(run.done||time>=run.deadline)return
    run.hits++
    run.combo=time-run.last<=2600?run.combo+1:1
    run.last=time
    if(mode==='rush'){
      run.score+=100+25*Math.min(8,run.combo-1)
      run.done=run.hits===run.total
      if(run.done)records.rush=Math.max(records.rush,run.score)
    }
    if(mode==='medals'){
      visited.add(part.site.key)
      const earned=[run.combo>=4,visited.size>=4,run.hits>=12]
      earned.forEach((ok,i)=>{
        if(ok)run.badges[i]=records.badges[i]=true
      })
      run.done=run.badges.filter(Boolean).length===medals.length||run.hits===run.total
    }
    if(!marked)return
    const i=run.targets.indexOf(part)
    if(i>=0)run.targets.splice(i,1)
    if(mode==='targets'){
      const left=stage.budget-run.hits
      if(!run.targets.length){
        run.stars=Math.min(3,1+left)
        records.stars[level]=Math.max(records.stars[level],run.stars)
      }
      run.done=!!run.stars||left===0
    }else if(!run.targets.length){
      run.rounds++
      records.endless=Math.max(records.endless,run.rounds)
    }
  }
  return Object.assign(run,{tick,hit,wave,marked})
}
