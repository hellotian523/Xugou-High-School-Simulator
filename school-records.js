import {mainCourt,rooms} from './campus.js'
import {readTrail} from './trails.js'

export const topics=[
  ['南门晨光','南校门',5,0,201,7],
  ['穹顶之下','图书馆穹顶',4,89.49,29.29,18],
  ['舞台之外','艺术馆',10,83,-34,7]
]

export const classmates={
  captain:['接力棒的温度','田径场见！最后一棒交给我，第一棒留给你。','第三天的号码布被风吹起一角。高远在背面画了交接区，画了两个小人，一个是你。','听到你的脚步，我就知道该伸手了。'],
  friend:['银杏色的底片','给摄影社交一幅作品吧。冲洗照片的那一刻，我们一起看。','叶小满把底片举向窗户。金色的阳光穿过小小的方框，你们轮流用手指比出取景框。','相册里最值得留下的，是举着相机的人。'],
  math:['哪颗星最亮','今晚去球幕厅吧。我们一人认一幅星图。','陈默收起演算纸，从背面展开一张连线图。纸上的小点，一颗一颗和穹顶上的星星对上了。','以后抬头看到这片星空，记得我们一起连过的线。'],
  roomie:['最后一球','我在体育馆帮你捡球。来投进三球，庆祝我们认识吧！','苏禾抱着篮球坐在场边。计分牌已经熄灭，她还记得最后一球落入篮网的声音。','我数到三，你就投。三、二……好球！'],
  poet:['老照片的回声','帮我把来历查清楚吧。广播里缺的正是这段故事。','程雨把旧照片压在广播稿下面。红灯亮起，她先说了你的名字，然后才开始读那几个年份。','这一段校园往事，有你一半的声音。']
}

export function ending(s){
  const friends=['thanks','photo','fish'].filter(k=>s.items.includes(k)).length
  return {friends,knowledge:s.stats[1],mood:s.stats[2],count:s.items.length,days:s.log.length}
}

export function schoolRecords(s){
  const raw=s.club||{},photos={}
  for(const k of ['0','1','2',...Object.keys(classmates)]){
    const url=raw.photos?.[k]
    if(typeof url==='string'&&url.length<120000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(url))photos[k]=url
  }
  const valid=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
  const club={photos,hoops:valid(raw.hoops,100)?raw.hoops:0,relay:valid(raw.relay,3600000)?raw.relay:0}
  if(raw.trail&&typeof raw.trail==='object'&&!Array.isArray(raw.trail))club.trail=readTrail(raw.trail)
  if(s.done){
    const e=raw.ending
    club.ending=e&&valid(e.friends,3)&&valid(e.knowledge,100)&&valid(e.mood,100)&&
      valid(e.count,s.items.length+2)&&valid(e.days,s.log.length)?e:ending(s)
  }
  return club
}

// Face the north basket. Lateral error increases to the shooter's right.
export function shotAt(t,offset){
  const hoop=rooms.gym.spots.gym,flight=1.22,v=4.9*flight+(hoop.y-1.88)/flight
  const distance=mainCourt.freeThrow-mainCourt.overhang
  const hit=Math.abs(offset)<=.106
  const height=1.88+v*t-4.9*t*t
  if(!hit&&t>flight){
    const u=t-flight
    return {x:hoop.x+offset*(1+3*u),y:hoop.y+1.61*u-4.9*u*u,z:hoop.z+u*2.12,spin:t*6}
  }
  const f=Math.min(t/flight,1)
  return {x:hoop.x+offset*f,y:Math.max(.12,height),z:hoop.z+distance*(1-f),spin:t*6}
}
