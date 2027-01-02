export const trails=[
  {
    title:'新生报到',desc:'叶小满留了半张合影，去找找没入镜的那位新同学。',
    finish:'合影的空白处多了一个爪印。六班的第一张合照，终于到齐了。',
    stops:[
      {
        key:'board',title:'新生分班榜',clue:'国旗下，找写着「高一新生分班公示」的榜',
        question:'榜上五张名单从左到右按班号依次排开，第一张是四班。你在正中间那张看到了自己的名字，分到了几班？',
        options:['高一（5）班','高一（6）班','高一（7）班'],answer:1,
        hint:'正中间是第三张，从四班开始往右数两张。',
        note:'名字旁边夹着半张合影。背后写着「摄影社，叶小满」。'
      },
      {
        key:'friend',title:'叶小满的书签',clue:'往北找摄影社的叶小满',
        question:'小满递来一枚银杏书签。「相册密码是班号后面接学号。」你是六班 26 号，该填哪三位？',
        options:['266','602','626'],answer:2,hint:'班号 6 放在最前面，后面跟着两位学号 26。',
        note:'小满把另半张照片拼上。长椅底下露出了半截橘色尾巴。'
      },
      {
        key:'cat',title:'小橘的爪印',clue:'广场东边，长椅旁有条橘尾巴',
        question:'长椅旁传来「喵」的一声，小橘伸出前爪。它能盖个什么章？',
        options:['猫爪印','银杏叶印','篮球印'],answer:0,hint:'看刚刚伸向照片的那只爪子。',
        note:'小橘踩了一下照片，又在你鞋边团成了一个小圆球。'
      }
    ]
  },
  {
    title:'墨香寻迹',desc:'广播站要播出一封没有落款的来信，顺着纸上的年份找出它的来处。',
    finish:'午间广播响了。「写信的同学，如果你还记得那座桥，今天也有人在那里读你的信。」',
    stops:[
      {
        key:'books',title:'没有落款的来信',clue:'双穹顶下，停在图书馆西门',
        question:'来信提到徐沟中学创办的那一年。检索台里该先查哪一份？',
        options:['《徐中校史》','《登鹳雀楼》','夏季大三角星图'],answer:0,
        hint:'创办、迁建这些大事会按年份写进学校的历史。',
        note:'你抄下三行字。1862 年金河书院创立，1946 年徐中创办，2002 年迁建新校园。'
      },
      {
        key:'poet',title:'广播稿上的年份',clue:'图书馆东南，找广播站程雨',
        question:'信末写着「徐中创办五十六年后，我们搬进了新校园」。程雨查到迁建在 2002 年，创办是哪一年？',
        options:['1862 年','1946 年','2002 年'],answer:1,
        hint:'从迁建年份往前推 56 年，先减 50，再减 6。',
        note:'程雨把信翻到背面。一座拱桥下画着四颗小圆点，下面还有一块大肉垫。'
      },
      {
        key:'arch',title:'东花园石桥',clue:'沿路向南，登上东花园的拱桥',
        question:'信上的图案有四个小趾印，下面一块肉垫。桥栏内侧的哪枚暗记能对上？',
        options:['一片银杏叶','一枚五角星','一只猫爪'],answer:2,
        hint:'想想小橘踩过纸面会留下什么形状。',
        note:'两枚印记严丝合缝。你在稿纸末尾补上了「东花园石桥」。'
      }
    ]
  },
  {
    title:'运动接力',desc:'高远把接力口诀拆成三段。沿体育中心往北走，给最后一棒捎个口信。',
    finish:'「看准，踩稳，交棒！」高远接住最后一棒，冲过终点又一路小跑回来和你击掌。',
    stops:[
      {
        key:'pool',title:'泳池边的暗号',clue:'体育中心南侧，找游泳馆东门',
        question:'高远在纸条上画了个向北的箭头。站在游泳馆东门外，面朝正东，要怎么转才能朝北？',
        options:['右转 90°','转身 180°','左转 90°'],answer:2,hint:'在上北下南的地图上，东在右边。面朝右边时，北方就在你的左手边。',
        note:'第一句是「看准」。出门向北，隔壁球场传来了拍球声。'
      },
      {
        key:'gym',title:'苏禾的投篮题',clue:'从泳馆往北，到体育馆东门',
        question:'苏禾在罚球线旁等你。单轮投进三球就能拿称号，已经进了两球，还差几球？',
        options:['一球','两球','三球'],answer:0,hint:'目标是三球，已经进的两球都算数。',
        note:'「踩稳！」苏禾指着罚球线。她说高远在田径场等你，认准那只蓝色水壶。'
      },
      {
        key:'captain',title:'最后一棒',clue:'再往北，跑道东侧找高远',
        question:'高远说「第一棒留给你，最后一棒交给我」。谁负责冲过终点？',
        options:['苏禾','高远','第一棒的你'],answer:1,hint:'最后一棒才冲线，听听高远说的「交给我」。',
        note:'你把第三句「交棒」写在号码布背面，和高远一起喊出了整句口诀。'
      }
    ]
  }
]

const inRange=(n,list)=>Number.isInteger(n)&&n>=0&&n<list.length
const validScore=(n,count)=>Number.isInteger(n)&&n%20===0&&n>=40*count&&n<=100*count

export function readTrail(raw){
  const best=trails.map(({stops},i)=>{
    const n=Array.isArray(raw.best)&&raw.best[i]
    return validScore(n,stops.length)?n:0
  })
  const {route,index,score,guided,misses,paused}=raw.run||{}
  const valid=inRange(route,trails)&&inRange(index,trails[route].stops)&&validScore(score,index)&&
    typeof guided==='boolean'&&Number.isSafeInteger(misses)&&misses>=0
  const run=valid?{route,index,score,guided,misses}:null
  if(run&&paused===true)run.paused=true
  return {best,run}
}

export function startTrail(club,route){
  if(!inRange(route,trails))return null
  club.trail??=readTrail({})
  const run={route,index:0,score:0,guided:false,misses:0}
  club.trail.run=run
  return run
}

export function guideTrail(club){
  const run=club.trail?.run
  if(!run||run.paused||run.guided)return false
  run.guided=true
  return true
}

export function pointsFor(run){
  return Math.max(40,100-20*(run.misses+Number(run.guided)))
}

export function answerTrail(club,option){
  const run=club.trail?.run
  if(!run||run.paused)return null
  const {route,index}=run
  const stops=trails[route].stops,stop=stops[index]
  if(!inRange(option,stop.options))return null
  if(option!==stop.answer){
    if(run.misses<Number.MAX_SAFE_INTEGER)run.misses++
    return {correct:false,points:0,score:run.score,finished:false,record:false}
  }
  const points=pointsFor(run),score=run.score+points
  const finished=index+1===stops.length
  const record=finished&&score>club.trail.best[route]
  if(record)club.trail.best[route]=score
  if(finished)club.trail.run=null
  else Object.assign(run,{index:index+1,score,guided:false,misses:0})
  return {correct:true,points,score,finished,record}
}
