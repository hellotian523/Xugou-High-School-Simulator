import {addWings,stairZone,onStairs,wingName,flights} from './wings.js'
// Origin at the plaza. North is -Z, east is +X. Positions are fitted to the
// published 2024 arrival plan and imagery, not survey measurements.
export const places=[
  ['学生公寓','四人、六人、八人间 · 医务室',90.5,-82,-.86,.337],
  ['田径场','400 米跑道 · 西侧主席台',-135,-117,-.584,.032],
  ['下沉广场','南侧升旗台 · 北侧雕塑',5,-1,-3.013,.203],
  ['学生餐厅','就餐大厅 · 打饭窗口',98,-71,.685,.154],
  ['图书馆','开架借阅室 · 天文天象馆',119,53.5,-.423,.366],
  ['南校门','西大街 · 弧形门架',0,231,0,.182],
  ['教师办公楼','双钟塔 · 中央通廊东门',0,163.1,0,.323],
  ['中楼','六班 · 两翼 24 间教室',-9,124,-.61,.235],
  ['北楼','高三教学区 · 实验楼',10.8,82,.64,.198],
  ['东花园','假山水池 · 彩绘长廊',90,109,.57,.073],
  ['艺术馆','西门朝向下沉广场 · 影剧院',61.8,-34.38,Math.PI/2,.196],
  ['体育中心','体育馆 · 游泳馆',-79,13,-1.07,.097],
  ['球场','篮排球 · 羽毛球 · 网球 · 单杠',-14,-80,-.54,.036],
  ['金河中学 · 红楼','教学楼南门 · 小操场',-111,137,-.414,.158],
  ['桃李园','南门东侧 · 林荫步道',35,184,1.2,.04],
  ['北校门','金川大街 · 北端林荫道',0,-249,0,.08]
]
// Elevated label anchors, separate from the player's arrival points.
export const anchors=[
  [57,24,-158],[-119,5,-169],[0,4,0],[123,16,-105],[105,19,25],
  [0,8,201],[0,24,146],[-32,18,100],[24,18,60],[113,8,86],[104,17,-35],
  [-130,17,-14],[-37,4,-136],[-132,21,84],[54,7,174],[0,7,-274]
]
// Walking tour from the street. Each point gives X, Z, heading and eye tilt.
export const approach=[
  [0,214,0,.225],[0,202,0,.048],[1,194,-.049,.12],[5.03,189,-.318,.105],
  [5.03,181.6,-.134,.179],[1.5,166,-.06,.262],[0,154,0,.186],
  [0,145,0,.034],[0,134,0,.053],[0,119,-.127,.067],[0,107,0,.044],
  [0,94,0,.062],[0,79,.084,.077],[0,66,0,.036],[-2.651,62,-.27,0],
  [-2.651,58,.149,0],[0,55.51,.693,0],[0,52.35,0,.024],
  [-3.7,49,-.52,.157],[-8,43,-.23,.093],[-8,39.7,0,.008],[-8,37.1,0,-.028]
]
export function clinicApproach(x,z){
  return x>56&&x<76&&z>=-69&&z< -58
}
export function zone(x,z){
  if(z>=199)return 5
  if(z< -240&&Math.abs(x)<12)return 15
  if(clinicApproach(x,z))return 0
  if(z< -61&&x>14&&x<56)return 0
  if(z< -66)return x< -66?1:x<3?12:x>92&&z> -143?3:0
  if(x< -74)return z<36?11:13
  if(z>160&&x>24)return 14
  if(x>71&&z<3||x>55&&z> -49&&z< -19.7)return 10
  if(x>71&&z>8&&z<43)return 4
  if(x>79&&z<155)return z<55?4:9
  if(z>128)return 6
  if(z>87)return 7
  if(z>=51)return 8
  return 2
}
export const field={x:-123,z:-176,r:36.5,half:42.195,width:1.22,lanes:8}
export const plaza={r:43.5,depth:.84,treads:6,width:.46,platformZ:70,platformR:40,flagZ:36.5,spireZ:-36.5}
export const northSteps={start:51.48,end:55.92,half:8.04,run:.364,rise:.122,count:3}
export const arcadeDoors=[79.75,119.35]
// Six treads are visible in the east arcade. The west flight is still unverified.
export const arcadeSteps={start:1.64,run:.298,rise:.143,east:6,west:4}
export function bridgeDeck(x){
  return 1.675*Math.max(0,1-((x-106)/13)**2)
}
// Two flights with a resting platform on the front of the sports centre.
export const gymSteps={start:3.13,run:.24,count:11,rest:.77}
// Two side-by-side courts and the east nets are visible in the hall views.
// Fit their lines to the existing shell. The spans have not been surveyed.
export const mainCourt={xs:[-17.85,-7.15],z:-7.335,depth:36.57,halfLength:14,halfWidth:5.18,overhang:1.589,freeThrow:5.8}
export const practiceDoor={x:-36.44,z:-25.82,face:0,north:true,half:.93,depth:1.2}
const rimZ=mainCourt.z-mainCourt.halfLength+mainCourt.overhang
export function gymStairHeight(z){
  const {start,run,count,rest}=gymSteps,span=run*count,t=Math.abs(z)-start
  return (rooms.gym.site[1]+rooms.gym.height)*.5*(Math.max(0,Math.min(1,t/span))+Math.max(0,Math.min(1,(t-span-rest)/span)))
}
export function groundHeight(x,z){
  if(x< -183||x>213||z< -277||z>233||z>201&&Math.abs(x)>64||z< -273&&Math.abs(x)>6)return null
  if(Math.abs(z-88)<1.47&&Math.abs(x-106)<13)return bridgeDeck(x)
  if(x< -162&&x> -170&&z< -54&&z> -58){
    const [cx,h,cz]=rooms.gym.site,dist=cz+practiceDoor.z-z,dx=Math.abs(x-cx-practiceDoor.x)
    if(dist>=-1e-7&&dist<2.32&&dx<2.33)return h*Math.min(1,(2.32-dist)/1.89,(2.33-dx)/.68)
  }
  if(x>12&&z< -88||x< -87&&x>=-91.44&&z>10&&z<26)for(const p of porches){
    const dz=p.east?x-p.x:z-p.z,dx=Math.abs(p.east?z-p.z:x-p.x)
    if(dz>=0&&dz<p.depth&&dx<p.half)return .13*Math.min(1,(p.depth-dz)/.84,(p.half-dx)/.84)
  }
  if(x>79.689&&x<=83.042&&Math.abs(z+34.38)<10.2)
    return .868*Math.min(1,(x-79.689)/2.016,(10.2-Math.abs(z+34.38))/1.2)
  if(x>=-92.17&&x<=-89.23&&Math.abs(z+29)<10.95)return gymStairHeight(z+29)
  // Interpolate between tread centres, including the exposed sides.
  if(z>=91.4-1e-7&&z<94.91&&Math.abs(x+132)<5.611)
    return rooms.jinhe.site[1]*Math.min(1,(94.91-z)/1.36,(5.611-Math.abs(x+132))/.984)
  if(x>=-98.39-1e-7&&x< -95&&Math.abs(z-71)<7.44)
    return rooms.jinhe.site[1]*Math.min(1,(-95-x)/1.28,(7.44-Math.abs(z-71))/.96)
  if(Math.abs(Math.abs(x)-66.448)<1.656&&z>55.55&&z<141.61){
    const gap=Math.min(...arcadeDoors.map(at=>Math.abs(z-at)))
    const {start,run,rise,east,west}=arcadeSteps
    return rise*Math.max(0,Math.min(x>0?east:west,(gap-start)/run))
  }
  const v=x-field.x+51.877,u=Math.abs(z-field.z)
  if(v>=-3.54&&v<=3.658&&u<10.2){
    if(u>8.9)return Math.min(2.596,.084+2.58*(3.658-v)/4.44)
    if(v<=3.46)return 2.6145
  }
  const {start,end,half,run,rise,count}=northSteps
  if(z>=start&&z<=end&&Math.abs(x)<half)
    return rise*Math.min(count,(z-start)/run,(end-z)/run,(half-Math.abs(x))/run)
  const r=Math.hypot(x,z)
  const span=plaza.width*plaza.treads
  if(r<plaza.r+span){
    const stage=Math.hypot(x,z-plaza.platformZ)-plaza.platformR
    if(stage<=0)return 0
    return -plaza.depth*Math.min(1,(plaza.r+span-r)/span,stage/span)
  }
  if(x> -171&&x< -75&&z> -266&&z< -86)return .048*Math.min(1,(x+171)/.25)
  return 0
}
// Enter the home straight after rounding the south bend.
export function lane(metres,lane=3){
  const {x,z,r,half,width}=field
  const radius=r+(lane-.5)*width,turn=Math.max(0,20-metres)/radius
  return {x:x+radius*Math.cos(turn),z:z+half+radius*Math.sin(turn)-Math.max(0,metres-20),yaw:turn}
}
export const spots={
  board:{x:-8,z:34.8,y:2.31,name:'分班榜'},
  school:{x:-23,z:108,y:2.8,name:'中楼 · 高一（6）班',radius:3.7},
  office:{x:5.34,z:138.67,y:2.81,name:'办公楼',radius:2.64,west:true},
  jinhe:{x:-132,z:91.4,y:2.41,name:'红楼 · 金河中学教学楼',radius:3.1},
  friend:{x:7,z:13,id:1,name:'叶小满',angle:-.58},
  math:{x:-5.3,z:35.8,id:2,name:'陈默',angle:-1.14},
  cat:{x:36.73,z:30.09,cat:true,y:.69,name:'小橘',angle:-1.06},
  arch:{x:106,z:88,y:.9,name:'桥上的暗记',radius:2.4},
  field:{x:-97,z:-135,y:1.6,name:'田径场'},
  captain:{x:-94,z:-133,id:4,name:'高远',angle:-.4},
  water:{x:-167,z:-150,y:.62,name:'蓝色水壶',item:'water'},
  hall:{x:123,z:-92,y:3.5,name:'学生餐厅',radius:3.4},
  roomie:{x:128,z:-86,id:3,name:'苏禾',angle:-.3},
  books:{x:82.8,z:25.1,y:3.39,name:'图书馆',radius:3.4,west:true},
  arts:{x:83.015,z:-34.38,y:3.12,name:'艺术馆',radius:3.2,west:true},
  labs:{x:34.774,z:67.96,y:2.81,name:'实验楼',radius:3.1},
  gym:{x:-91.44,z:-29,y:2.92,name:'体育馆',radius:3.1,east:true},
  pool:{x:-91.44,z:14.6,y:2.92,name:'游泳馆',radius:3.1,east:true},
  east:{x:23,z:107.96,y:2.81,name:'中楼东翼',radius:3.1},
  senior:{x:-34.774,z:67.96,y:2.81,name:'高三教学区',radius:3.1},
  clinic:{x:65,z:-68.83,y:2.79,name:'医务室',radius:3.1},
  poet:{x:109,z:43,id:5,name:'程雨',angle:-.25},
  leaf:{x:91,z:42,y:.56,name:'银杏书签',item:'leaf'},
  dorm:{x:49,z:-98.52,y:3.11,name:'学生公寓',radius:3.4},
  rest:{x:23,z:-88,y:1.3,name:'树下长椅'},
  note:{x:37,z:-89,y:.62,name:'旧照片',item:'note'},
  entrance:{x:0,z:201,y:3.7,name:'南校门',radius:5}
}
// Classroom X points north, classroom Z east. Both views share the same courtyard.
export const wing={x:-31,z:101.9,floor:3.72,stairZ:8,foot:-3.6,top:3.0}
export const upperWest=[null,[2414,2413],[2401,2402]]
export const westBays=[5.66,16]
export const westAnnex=[
  [[-29.567,7.437,'年级办公室'],[-20.68,10.34,'自习室'],[-10.34,10.34,'研讨室'],[0,10.34,'阅览室'],[16,10.34,'教室']],
  [[-29.567,7.437,'年级办公室']],
  [[-27.637,11.25,'备课室'],[-16.387,11.25,'自习室'],[-5.137,11.25,'资料室']],
  [[-27.637,11.25,'年级办公室'],[-16.387,11.25,'教室'],[-5.137,11.25,'自习室']]
]
export function schoolHeight(x,z,level=1){
  if(level&&z>21.17)return wing.floor*(level+flightRise(rooms.school.stairs,x,z))
  if(level||z<6.5||z>9.5||x>3.61)return wing.floor*level
  return wing.floor*Math.max(0,Math.min(1,(x-wing.foot)/(wing.top-wing.foot)))
}
export function schoolZone(x,z,level=0){
  if(x<4.48){
    const bay=westAnnex[level].find(([u,d])=>Math.abs(z-u)<=d/2)
    if(bay)return '西翼'+'一二三四'[level]+'层 · '+bay[2]
    if(z>21.17)return '中楼西翼 · 楼梯间'
  }
  if(!level)return x>4.48?'中楼一层 · 外廊':x<wing.foot?'中楼一层 · 门厅':'中楼 · 楼梯间'
  if(level>1)return '西翼'+'一二三四'[level]+'层 · '+(x>4.48?'外廊':upperWest[level-1][z<10.83?0:1]+' 班')
  if(x>4.48)return '中楼二层 · 外廊'
  if(z>=10.8)return '美术教室'
  if(z>5.18)return x<wing.foot?'中楼一层 · 门厅':'中楼 · 楼梯间'
  if(z< -15.51)return '物理教室'
  if(z< -5.18)return '地理教室'
  return '高一（6）班'
}
export function inWing(x,z,level=0){
  if(x>7.528||z>25.51||z< -32.91||level<0||level>3)return false
  if(!level){
    if(z>21.17&&x<4.42)return false
    if(z>5.17&&z<10.83){
      if(x>=4.42)return true
      if(x>=-5.44&&z<10.437&&(z>=10.128||x< -4.21&&z>=9.28))return true
      return z>6.65&&z<9.35&&x>=-6.21&&x<3.6
    }
    return x>=-4.059
  }
  if(z>21.17&&x<4.42){
    const {start,turn,mid}=rooms.school.stairs,d=mid-z
    if(x< -1.344||Math.abs(d)>1.46)return false
    if(x>=start)return x>=start+.33||(level>1||d>.31)&&(level<3||d<-.31)
    if(Math.abs(d)<.44&&x>turn)return false
    return d>=0?level<3:level>1
  }
  if(level===1&&z>5.165&&z<10.8)return x>=4.22||x>=3.6&&z>6.65&&z<9.35
  return x>=-4.059
}
export const jinheHeight=3.72
// Heights relative to the open stacks. The two top landings meet the existing roof drums.
// The origin stays at the lending desk so older saved camera coordinates remain valid.
export const libraryFloors=[-4.15,0,4.6745,9.349,12.603]
export const westRooms=['阅览室','书法教室','生物教室','计算机教室']
// The music room's staff and the playable keys use the same three phrases.
export const songs=[[0,1,2,3],[2,3,4,3,2],[3,2,1,2,0]]
export const studios=[
  [-20.85,-9.7,'舞蹈练功房'],[-9.7,-2.2,'琴房'],[-2.2,9.8,'乐队演奏室'],[9.8,20.85,'画室']
]
// The house faces east. The aisle, seat feet and eye follow this same rake.
export function artsRise(x,z){
  if(z>14.5)return 0
  if(x< -13.6)return Math.abs(z)<2.3?Math.max(0,Math.min(1.6,(x+18.4)*.5)):0
  if(x<8.65)return Math.min(1.6,(8.65-x)*(1.6/20.2))
  return Math.max(0,Math.min(.9,(x-10.1)*.5))
}
export const labRooms=[[-23.16,'仪器陈列室'],[-10.26,'通用技术教室'],[10.26,'化学实验室'],[23.16,'生物实验室']]
// West to east within each floor, from the school’s 2024 registration map.
export const eastClasses=[[2424,2423,2422,2421,2420],[2415,2416,2417,2418,2419],
  [2412,2411,2410,2409,2408],[2403,2404,2405,2406,2407]]
export const eastBays=[[-22.67,13.8],[-3.105,9.33],[6.225,9.33],[15.555,9.33],[24.885,9.33]]
export const eastDoorInsets=[1.802,1.045]
export const seniorBays=[[-23.16,12.9,'高三教室'],[-10.26,12.9,'高三自习室'],[10.26,12.9,'答疑室'],[23.16,12.9,'年级办公室']]
export const rostrum={depth:2.168,width:6.625,rise:.158}
const eastViews={entry:['中楼东翼南门厅',-11.774,6.974,-.038,.017]}
for(const [level,row] of eastClasses.entries()){
  eastViews['floor'+level]=['东翼'+'一二三四'[level]+'层外廊',-14.636,5.413,1.449,-.021,level]
  for(const [j,name] of row.entries()){
    const [x,width]=eastBays[j]
    eastViews['class'+name]=name===2421?[name+' 班',x-width/2+.887,-1.42,Math.PI/2,-.051,level]
      :[name+' 班',x-width/2+.887,1.862,Math.PI-1.994,-.083,level]
  }
}
const westViews={}
for(const level of [1,2]){
  westViews['floor'+level]=['西翼'+'二三四'[level]+'层外廊',6.78,23.42,-.165,-.028,level]
  for(const [j,name] of upperWest[level].entries())
    westViews['class'+name]=[name+' 班',0,westBays[j]+4.47,0,-.107,level]
}
export const rooms={
  east:{name:'中楼东翼',site:[34.774,.13,100],bounds:[-29.12,-6.21,29.12,7.52],
    stairs:{start:-13.42,run:.295,count:11,landing:1.92,turn:-9.786},
    views:eastViews,spots:{
      east:{x:-17.355,z:-1.42,y:1.66,name:'一层 · 2424 班黑板',stand:[-18.512,-1.42],level:0},
      eastStudy:{x:9.344,z:-1.42,y:.868,name:'二层 · 2417 班讲台',stand:[8.303,-1.42],level:1},
      eastWall:{x:.028,z:-1.42,y:1.675,name:'三层 · 2411 班黑板',stand:[-.968,-1.42],level:2},
      eastWindow:{x:-17.355,z:-1.42,y:1.69,name:'四层 · 2403 班黑板',stand:[-18.512,-1.42],level:3}
    }},
  senior:{name:'高三教学区',site:[-34.774,.13,60],bounds:[-29.12,-6.21,29.12,7.52],
    views:{
      entry:['高三教学区南门厅',0,6.97,0,-.01],
      study:['高三自习室',-4.694,-1.76,-2.046,-.111],
      room:['高三教室',-21.684,1.413,-Math.PI/2,-.055],
      window:['高三教室南窗',-17.647,4.661,-1.128,-.104],
      tutorial:['答疑室',15.733,-1.829,-2.019,-.11],
      office:['年级办公室',28.586,-1.825,-2.134,-.123]
    },spots:{
      senior:{x:-15.122,z:1.42,y:1.528,name:'自习室黑板',stand:[-13.637,1.42]},
      revision:{x:-28.024,z:1.42,y:1.652,name:'高三复习提纲',stand:[-26.547,1.42]},
      tutorial:{x:5.408,z:1.42,y:1.15,name:'小组答疑台',stand:[6.791,1.42]},
      seniorOffice:{x:18.307,z:1.42,y:1.336,name:'年级资料柜',stand:[19.68,1.42]}
    }},
  clinic:{name:'医务室',site:[65,.13,-75.221],bounds:[-8.12,-5.528,17.39,5.562],
    stairs:flights(1.96,0,1,11,.273,1.8),levels:2,height:3.822,
    views:{
      entry:['医务室南门厅',0,5.13,0,-.068],
      desk:['登记处',-.231,.741,.411,-.114],
      wait:['候诊区',7.792,.219,-.494,-.092],
      office:['校医办公室',-2.769,3.979,-.661,-.136],
      beds:['观察室',9.543,2.742,.787,-.091],
      floor1:['二层 · 护理走廊',2.183,-3.76,1.465,-.078,1],
      supplies:['护理用品室',-3.365,-1.57,-2.44,-.08,1],
      ward:['休息室',11.54,2.485,2.19,-.105,1],
      nurse:['值班室',-3.13,2.15,-.894,-.111,1],
      health:['健康教育室',10.071,-1.994,.98,-.088,1]
    },spots:{
      clinic:{x:.327,z:-2.863,y:1.095,name:'值班登记台',stand:[.327,-1.414]},
      beds:{x:13.528,z:-3.842,y:.979,name:'观察室隔帘',stand:[13.528,-1.879]},
      wait:{x:6.725,z:-3.876,y:.918,name:'候诊座椅',stand:[6.725,-2.414]}
    }},
  labs:{name:'北楼 · 实验楼',site:[34.774,.13,60],bounds:[-29.28,-6.24,29.28,7.52],
    views:{
      entry:['实验楼南门厅',0,6.94,0,-.019],
      gallery:['实验楼北廊',3.18,-5.47,1.741,-.039],
      chemistry:['化学实验室',5.028,.845,1.727,-.128],
      tech:['通用技术教室',-15.64,3.86,1.248,-.111],
      biology:['生物实验室',17.93,-1.948,1.996,-.11],
      optics:['仪器陈列室',-28.49,-1.821,2.013,-.124]
    },spots:{
      labs:{x:14.66,z:1.4,y:1.05,name:'化学演示台',stand:[13.17,1.4],radius:1.86},
      drawingDesk:{x:-5.86,z:1.4,y:1.24,name:'技术制图台',stand:[-7.35,1.4],radius:1.86},
      lens:{x:27.56,z:1.4,y:1.15,name:'显微观察台',stand:[26.07,1.4],radius:1.86},
      apparatus:{x:-18.76,z:1.4,y:1.29,name:'光学仪器展柜',stand:[-20.25,1.4],radius:1.86}
    }},
  gym:{name:'体育馆',site:[-129.6,.13,-29],bounds:[-38.85,-25.24,36.89,24.26],
    stairs:flights(29.46,-5.84,1,12,.28,1.96),levels:2,height:4.2,
    entrances:[...[-10,10].map(z=>({x:37.46,z,face:1,half:.59,depth:1.05,level:1})),
      {x:35.3,z:17.84,face:1,half:1.13,depth:1.32},practiceDoor],
    views:{
      entry:['体育馆东门厅',36.19,0,-Math.PI/2,.089],
      court:['篮球场边',-.955,-1.106,-1.571,.096],
      baseline:['篮架下',mainCourt.xs[1],rimZ+2.84,0,.456],
      honours:['体育生光荣榜',22.18,.47,-1.34,.02],
      badminton:['羽毛球馆',32.51,21.224,-1.267,.159],
      practice:['体育生训练馆',-30.16,8.61,-.115,.089],
      stores:['器材室',19.42,-3.4,-.438,-.083],
      office:['体育组办公室',21.11,4.1,-1.98,-.053],
      lobby:['体育中心大厅',31.87,3.56,-1.75,-.022],
      training:['健身房',29.9,-15.1,.054,-.073],
      table:['乒乓球区',29.83,2.11,-2.023,-.105,1],
      chess:['棋类活动室',24.1,-14.2,-.69,-.155,1],
      archive:['体育教研室',23.8,-15.54,-.4,-.17],
      landing:['体育馆二层外梯口',35.75,9.82,-.88,-.058,1]
    },spots:{
      gym:{x:mainCourt.xs[1],z:rimZ,y:3.05,name:'篮球架',stand:[mainCourt.xs[1],rimZ+2.071],radius:2.42},
      doubles:{x:19.2,z:5.78,y:.929,name:'乒乓球台',stand:[19.2,3.63],radius:2.48,level:1},
      bike:{x:26.1,z:-17.3,y:.93,name:'健身单车',stand:[27.5,-17.3],radius:1.94}
    }},
  pool:{name:'游泳馆',site:[-129.6,.13,17.8],bounds:[-36.89,-19.28,36.89,19.28],
    entrances:[{x:38.16,z:3.2,face:1,half:.82,depth:2.03}],
    views:{
      entry:['游泳馆东门厅',36.19,-3.2,-1.928,.052],
      side:['东门厅南入口',36.19,3.2,-1.21,.018],
      lobby:['泳池前厅',31.543,-6.811,-2.77,.016],
      blocks:['出发台',21.92,8.07,-1.097,-.117],
      lanes:['泳池长边',-15.17,12.28,1.093,-.064],
      turn:['转身端',-34.79,-4.31,1.846,-.067],
      deck:['池畔看台',-2.55,-14.937,-2.867,.014]
    },spots:{
      pool:{x:19.412,z:1.25,y:.708,name:'四号出发台',stand:[21.26,1.25],radius:2.23},
      lifeguard:{x:-6,z:-12.34,y:1.51,name:'救生观察椅',stand:[-4.32,-12.34],radius:2.03},
      turns:{x:-31,z:-3.75,y:.13,name:'转身标志线',stand:[-32.64,-3.75],radius:2.02}
    }},
  arts:{name:'艺术馆',site:[104,.868,spots.arts.z],bounds:[-20.56,-14.12,20.56,26.02],
    views:{
      entry:['艺术馆西门厅',-19.98,0,Math.PI/2,.135],
      house:['影剧院后排',-12.61,0,Math.PI/2,.022],
      aisle:['观众席中段',-1.71,0,Math.PI/2,.123],
      stage:['从舞台看观众席',13.63,4.25,-1.39,-.014],
      dance:['舞蹈练功房',-19.39,19.583,2.026,-.063],
      piano:['琴房',-3.364,22.636,-2.607,-.216],
      band:['乐队演奏室',-1.056,19.643,2.134,-.128],
      drawing:['画室',11.124,19.696,2.109,-.16]
    },spots:{
      arts:{x:13.13,z:0,y:1.49,name:'舞台话筒',stand:[14.27,0],radius:1.81},
      artsGuide:{x:-17.81,z:4.88,y:1.57,name:'艺术馆导览牌',stand:[-17.81,3.52],radius:2.23},
      barre:{x:-10.14,z:22.11,y:1.08,name:'练功把杆',stand:[-11.72,22.11],radius:2.13},
      keys:{x:-4.92,z:25.1,y:.78,name:'钢琴琴键',stand:[-4.92,23.64],radius:2.07},
      score:{x:4.06,z:19.75,y:1.11,name:'指挥谱架',stand:[4.06,18.63],radius:1.87},
      sketch:{x:16.76,z:23.48,y:1.17,name:'静物画板',stand:[15.27,23.48],radius:1.95}
    }},
  jinhe:{name:'金河中学 · 红楼',site:[-132,.54,71],bounds:[-32.94,-19.79,32.94,19.928],units:[],
    entrances:[{x:33.61,z:0,face:1,half:.69,depth:1.23}],
    stairs:{start:20,run:.3,count:11,landing:1.9,turn:23.715},
    views:{
      entry:['红楼一层门厅',0,18.32,0,.025],
      eastEntry:['红楼东门',31.98,0,-1.571,.045],
      atrium:['一层采光中庭',-13.56,-5.384,1.756,.221],
      exhibition:['中庭习作展',-7.86,-2.69,0,-.067],
      reading:['一层阅览室',-6.11,11.996,-2.125,-.076],
      gallery:['二层回廊',-13.7,9.24,1.176,.128,1],
      class:['二层教室',13.158,12.283,-2.046,-.085,1],
      writing:['二层书法教室',-6.11,11.996,-2.11,-.073,1],
      science:['三层生物教室',-6.11,11.996,-2.042,-.091,2],
      it:['四层计算机教室',-6.11,11.996,-2.067,-.11,3],
      outlook:['四层南窗',-2.4,19.857,3.118,-.326,3]
    },spots:{
      jinhe:{x:5.01,z:15.72,y:1.758,name:'黑板上的几何题',stand:[6.684,15.72],radius:2.9,level:1},
      directory:{x:-4.61,z:15.2,y:1.68,name:'红楼导览牌',stand:[-2.32,15.2],radius:2.69},
      copybook:{x:-12.614,z:15.72,y:1.035,name:'临帖台',stand:[-11.55,15.72],radius:1.94,level:1},
      specimen:{x:-12.615,z:15.72,y:1.29,name:'显微镜',stand:[-11.55,15.72],radius:1.86,level:2},
      terminal:{x:-12.615,z:15.72,y:1.277,name:'教师机',stand:[-11.55,15.72],radius:1.86,level:3},
      overlook:{x:-2.4,z:20.705,y:1.442,name:'窗边的小操场',stand:[-2.4,19.851],radius:2.72,level:3}
    }},
  office:{name:'办公楼',site:[5.55,4.01,138.67],bounds:[-60,-6.906,48.9,15.2],units:[],height:3.88,levels:5,
    entryStairs:{start:4.28,flights:2,count:11,run:.265,landing:1.3},
    link:{a:[11.45,0],b:[11.99,0],axis:'x',at:11.64,cross:0,width:1.2,eastOnly:true},
    stairs:flights(-15.24,-3.56,-1,11,.293,1.93),
    views:{
      entry:['办公楼一层门厅',.89,0,1.57,.122],
      model:['一层校园沙盘',2.169,1.538,Math.PI,-.333],
      display:['校史展廊',2.21,-2.072,.105,-.049],
      gallery:['二层荣誉廊',11.89,-.41,1.459,-.035,1],
      staff:['教师办公室',13.54,2.249,-2.114,-.137,1],
      meeting:['教研室',13.628,-2.256,-1.138,-.064,1]
    },spots:{
      office:{x:18.46,z:0,y:1.619,name:'荣誉陈列柜',stand:[15.78,0],radius:2.82,level:1},
      history:{x:3.897,z:-4.31,y:1.628,name:'校史展板',stand:[1.346,-4.31],radius:3},
      planner:{x:10.38,z:4.084,y:.837,name:'备课本',stand:[11.94,4.084],radius:1.91,level:1},
      seminar:{x:5.053,z:-4.382,y:1.96,name:'教研投影',stand:[6.875,-4.382],radius:2.112,level:1}
    }},
  school:{name:'中楼',bounds:[-6.21,-27.91,7.528,25.51],
    stairs:{start:3.35,run:.295,count:11,landing:1.86,turn:-.25,dir:-1,mid:23.55},
    views:{
      entry:['一楼门厅',-5.51,8,Math.PI/2,.24],
      hall:['二层外廊',6.486,7.216,-.099,-.048],
      seat:['六班后排',0,4.47,0,-.113],
      lab:['地理教室',1.185,-13.921,-2.966,-.095],
      dome:['透明天球仪',.187,-11.545,-3.13,-.173],
      physics:['物理教室',3.44,-16.68,-.605,-.104],
      studio:['美术教室',3.47,19.768,-.628,-.105],
      ...westViews
    },spots:{
    school:{x:0,z:-3.17,y:1.62,name:'讲台',stand:[0,-1.207]},
    westGuide:{x:-4.96,z:6.545,y:1.69,name:'西翼楼层索引',stand:[-4.96,8.44],radius:2.35},
    bulletin:{x:-3.46,z:-4.83,y:1.84,name:'值日表',stand:[-3.429,-3.016],radius:1.94},
    math:{x:2.29,z:-2.14,id:2,name:'陈默',angle:-.77,stand:[1.167,-2.546],radius:1.85},
    window:{x:-3.47,z:1.3,y:1.21,name:'窗边座位',stand:[-4.037,1.289],radius:1.27},
    globe:{x:-1.467,z:-13.52,y:1.563,name:'地理教室 · 地球仪',stand:[.064,-13.284]},
    pendulum:{x:0,z:-23.64,y:1.43,name:'单摆演示台',stand:[0,-21.87],radius:2.08},
    easel:{x:0,z:13.52,y:1.18,name:'静物写生台',stand:[0,15.48],radius:2.24},
    westMath:{x:0,z:.83,y:1.86,name:'三层 · 2414 班黑板',stand:[0,3.32],level:1},
    westProse:{x:0,z:11.17,y:1.86,name:'三层 · 2413 班黑板',stand:[0,13.66],level:1},
    westGraph:{x:0,z:.83,y:1.86,name:'四层 · 2401 班黑板',stand:[0,3.32],level:2},
    westPoem:{x:0,z:11.17,y:1.86,name:'四层 · 2402 班黑板',stand:[0,13.66],level:2}
  }},
  books:{name:'图书馆 · 开架借阅室',site:[103.5,4.28,27.86],bounds:[-21,-17.75,19.01,7.12],
    units:[],levels:5,firstFlight:1,
    link:{a:[-16.661,5.77],b:[-16.661,6.54],axis:'z',at:6.02,cross:-16.661,width:1.44},
    eastLink:{a:[7.16,-15.12],b:[7.16,-15.81],at:-15.41,start:-8.89,count:26},
    entryStairs:{start:-1.22,flights:2,count:12,run:.252,landing:1.192},
    stairs:{start:-13.1,mid:-13.222,turn:-9.19,count:13,run:.274,landing:1.66},
    views:{
      entry:['图书馆西门厅',-19.21,-2.76,2.029,.031],
      floor0:['一层 · 图书长廊',-13,-2.92,1.57,-.043,0],
      foyer:['开架书库',.78,6.96,-.54,-.111,1],
      shelves:['书架之间',-1.187,2.582,-1.624,-.057,1],
      reading:['临窗阅览区',2.84,5.788,.728,-.136,1],
      digital:['电子阅览区',3.12,-2.675,.891,-.165,1],
      north:['图书馆北楼梯',-14.217,-4.31,0,.042,1],
      floor2:['三层 · 研读长廊',-14.205,-6.93,Math.PI,-.028,2],
      bridge:['天文连廊',-14.05,-10.49,Math.PI,.016,3],
      dome:['球幕厅',-14.007,-2.073,Math.PI,.091,3],
      dipper:['北斗七星',-14.007,.225,Math.PI,.623,3],
      triangle:['夏季大三角',-14.007,2.686,0,.561,3],
      observatory:['天文观测室',-17.53,-11.081,-.427,-.035,4],
      finder:['寻星镜',-17.33,-12.51,-1.174,-.199,4],
      desk:['借阅台',.372,-1.718,-.052,-.082,1]
    },spots:{
    books:{x:0,z:-5.98,y:1.43,name:'借阅处',stand:[0,-4.265]},
    archive:{x:-1.96,z:3.46,y:1.65,name:'校史书架',stand:[-.69,3.46],radius:1.65},
    poem:{x:-1.96,z:-3.42,y:1.58,name:'诗集',stand:[-.69,-3.42],radius:1.65},
    catalog:{x:4.54,z:-4.925,y:1.13,name:'电子检索台',stand:[4.55,-3.16],radius:2.16},
    listening:{x:8.408,z:-4.96,y:1.16,name:'视听座位',stand:[8.41,-3.16],radius:2.16},
    stars:{x:-14.007,z:1.431,y:1.391,name:'天象仪',stand:[-14.007,-.406],radius:2.2,level:3},
    scope:{x:-18.511,z:-13.222,y:1.595,name:'折射望远镜',stand:[-17.361,-11.931],radius:2.1,level:4}
  }},
  hall:{name:'学生餐厅 · 就餐大厅',site:[122,.13,-115.31],bounds:[-22,-22.64,24.015,22.97],
    stairs:flights(17.781,8.3,1,12,.293,1.971),levels:3,height:4.293,
    views:{
      entry:['餐厅南门厅',1,22.14,-.279,-.068],
      foyer:['就餐大厅',-3.971,16.59,-.295,-.104],
      counter:['取餐长廊',-9.66,12.037,-.43,-.106],
      table:['窗边餐桌',8.95,-.33,.698,-.209],
      seats:['从窗口看大厅',-11.318,1.012,1.056,-.089],
      kitchen:['一层 · 后厨',-16.754,15.183,-.156,-.105],
      wash:['一层 · 洗手区',16.636,16.555,.495,-.1],
      floor1:['二层 · 就餐大厅',15.491,12.833,-.894,-.05,1],
      window2:['二层 · 取餐区',-10.702,7.2,-.67,-.09,1],
      kitchen2:['二层 · 后厨',-16.75,-13.6,-2.76,-.079,1],
      dining2:['二层 · 备餐间',-9.62,-17.32,-.77,-.047,1],
      floor2:['三层 · 就餐大厅',4,-7.545,-2.156,-.069,2],
      window3:['三层 · 取餐区',-10.7,7.2,-.61,-.09,2],
      kitchen3:['三层 · 后厨',-16.75,9.035,-.203,-.087,2],
      dining3:['三层 · 备餐间',-9.62,-17.32,-.77,-.047,2]
    },spots:{
    hall:{x:-12.87,z:0,y:1.68,name:'打饭窗口',stand:[-11.02,0]},
    menu:{x:-12.87,z:7.68,y:2.14,name:'今日菜单',stand:[-10.86,7.68]},
    roomie:{x:-9.87,z:-7.9,id:3,name:'苏禾',angle:.17,stand:[-9.89,-6.21]},
    vinegar:{x:-5.38,z:2.34,y:.885,name:'陈醋小碟',stand:[-5.39,.665],radius:2.11}
  }},
  dorm:{
    views:{
      foyer:['八人间',0,2.721,0,-.1],
      six:['六人间',4.66,2.727,-.059,-.12],
      four:['四人间',-4.6,2.73,.018,-.106],
      study:['窗下书桌',-4.612,-1.219,.018,-.483],
      bunk:['床铺与行李',.621,.151,-2.115,-.265],
      corridor:['公寓走廊',-5.889,4.87,1.359,-.036]
    },spots:{
    dorm:{x:0,z:-2.52,y:1.12,name:'我的书桌',stand:[0,-1.017],radius:1.98},
    bed:{x:-1.457,z:1.304,y:1.28,name:'我的床铺 · 1-302-1',stand:[-.084,1.304],radius:1.76},
    journal:{x:1.316,z:-.514,y:1.26,name:'宿舍留言簿',stand:[.128,-.514],radius:1.56}
  }}
}

function addUnit(room,level,code,kind,x,z,w,d,entry){
  const label=code+' · '+kind,[u,v,dx,dz]=entry
  room.units.push({level,code,kind,label,x,z,w,d,entry})
  const yaw=Math.atan2(dx,-dz)+Math.sign((x-u)*-dz+(z-v)*dx)*.41
  room.views['unit'+code]=[label,u+dx*1.03,v+dz*1.03,yaw,-.106,level]
}
const library=rooms.books
for(const spot of Object.values(library.spots))spot.level??=1
for(const level of [0,2]){
  const base=(level+1)*100
  const south=level?['研读室','参考阅览室','视听教室','自习室']:['报刊阅览室','图书阅览室','自习室','读者活动室']
  south.forEach((kind,i)=>{
    const x=(i-1.5)*7.55
    addUnit(library,level,base+i+1,kind,x,3.01,7.55,9.04,[x,-1.51,0,1])
  })
  const north=level?['资料室','研讨室','编目室']:['采编室','办公室','图书整理室']
  north.forEach((kind,i)=>{
    const x=-12.84+(i+.5)*8.4
    addUnit(library,level,base+i+5,kind,x,-6.01,8.4,3.04,[x,-4.49,0,-1])
  })
}
for(let l=0;l<4;l++){
  const base=(l+1)*100
  addUnit(library,l,base+8,['期刊库','过刊室','地方文献室','天文资料室'][l],-17.75,-13.222,4.42,8.1,[-15.54,-13.222,-1,0])
  addUnit(library,l,base+9,['图书库','文献阅览室','研究室','教师阅览室'][l],11.84,-13.17,6.5,8.38,l===3?[8.59,-16.28,1,0]:[13.36,-8.98,0,-1])
}
// The atrium and exterior bays are known. The partitions behind the gallery doors are inferred.
for(let l=0;l<4;l++){
  const base=(l+1)*100
  for(let k=-2;k<=2;k++){
    const w=Math.abs(k)===2?8.61:7.62
    addUnit(rooms.jinhe,l,base+k+4,'教室',k*7.62+Math.sign(k)*(w-7.62)/2,-15.66,w,8.9,[k*7.62,-11.21,0,-1])
  }
  for(const s of [-1,1]){
    const n=base+(s<0?7:12)
    addUnit(rooms.jinhe,l,n,'自习室',s*26.67,-15.66,13.26,8.9,[s*21.235,-11.21,0,-1])
    addUnit(rooms.jinhe,l,n+1,'教室',s*26.67,15.66,13.26,8.9,[s*21.235,11.21,0,1])
    addUnit(rooms.jinhe,l,n+2,s<0?'备课室':'办公室',s*17.22,15.66,5.64,8.9,[s*17.28,11.21,0,1])
    for(const t of [-1,1]){
      const gap=s>0?2.137:0
      addUnit(rooms.jinhe,l,n+(t<0?3:4),'教室',s*27.865,t*(11.21+gap)/2,10.87,11.21-gap,[s*22.43,t*7.57,s,0])
    }
  }
  addUnit(rooms.jinhe,l,base+17,l?'资料室':'东门厅',29.3,0,8,4.274,[26.66,-2.137,0,1])
}

export const officeBays=[24.61,30.32,36.02,41.59,48.31,54.95]
export function officeFront(t){
  return 8.73+(Math.min(t,41.59)-22.8)*Math.tan(Math.PI/20)+Math.max(0,t-41.59)*Math.tan(15.4*Math.PI/180)
}
for(let level=0;level<5;level++){
  const room=rooms.office
  let code=(level+1)*100
  function place(kind,a,b,near,far){
    const x=(a+b)/2
    addUnit(room,level,++code,kind,x,(near+far)/2,Math.abs(a-b),Math.abs(far-near),[x,near,0,Math.sign(far-near)])
  }
  room.views['west'+level]=['西区'+'一二三四五'[level]+'层门厅',-13.487,.07,-1.55,-.051,level]
  place('办公室',-30.16,-20.69,-1.46,-7.28)
  place('备课室',-30.16,-21.32,1.46,7.28)
  place(level%2?'会议室':'办公室',-21.32,-11.1,1.46,7.28)
  if(level>=2){
    for(const s of [-1,1]){
      place('办公室',0,9.53,s*1.46,s*7.28)
      place(s<0?'备课室':'资料室',9.53,19.06,s*1.46,s*7.28)
    }
  }else if(!level){
    place('值班室',4.28,11.84,-3.71,-7.28)
    place('办公室',11.84,19.06,1.76,7.28)
  }
  if(level===4)continue
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const a=officeBays[j],b=officeBays[j+1],front=officeFront(a)
    place(['办公室','备课室','办公室','会议室','资料室'][(level+j+(side>0?1:0))%5],
      side*a-5.55,side*b-5.55,front-7.29,officeFront((a+b)/2))
  }
}
const west=rooms.school
west.firstFlight=1
west.bounds[1]=-32.91
west.link={a:[3.31,8],b:[4.02,8],axis:'x',at:3.6,cross:8,width:1.35}
for(const [key,v] of Object.entries(west.views))if(key!=='entry')v[5]=(v[5]||0)+1
for(const [key,o] of Object.entries(west.spots))if(key!=='westGuide')o.level=(o.level||0)+1
for(const [l,row] of westAnnex.entries()){
  west.views['wing'+l]=['西翼'+'一二三四'[l]+'层西廊',6.311,-28.76,3.12,-.05,l]
  for(const [i,[z,d,kind]] of row.entries()){
    const number=(l+1)*100+i+1
    west.views['unit'+number]=[number+' · '+kind,3.631,z+d/2-1.54,-.854,-.093,l]
  }
}
for(const key of ['labs','senior']){
  const room=rooms[key]
  room.stairs=flights(-1.54,0,1,11,.267,1.83)
  room.bays=key==='labs'?labRooms:seniorBays
  room.upper=key==='labs'?[null,
    ['物理实验室','电学实验室','实验准备室','物理仪器室'],
    ['生物实验室','标本室','化学实验室','化学准备室'],
    ['计算机教室','信息技术教室','通用技术教室','备课室']]:
    [null,['高三教室','高三自习室','高三教室','答疑室'],
    ['高三教室','高三教室','高三自习室','年级办公室'],
    ['高三教室','高三教室','小组研讨室','资料室']]
  for(let l=1;l<4;l++){
    room.views['floor'+l]=[(l+1)+' 层 · 北廊',-2.59,-5.18,1.623,-.04,l]
    room.bays.forEach(([x],i)=>{
      const code=(l+1)*100+i+1
      room.views['unit'+code]=[code+' · '+room.upper[l][i],x+4.587,-2.978,-2.127,-.086,l]
    })
  }
}
addWings(rooms,spots)
// The track-side and portico views show the windows, not the entrance or interior layout.
rooms.roundHouse={parentKey:'stand',name:'操场南侧圆窗房',site:[-99.92,.13,-81.55],bounds:[-6.54,-2.66,6.54,2.66],
  views:{entry:['圆窗房门口',6.13,0,-Math.PI/2,-.041],duty:['圆窗房 · 北窗',-.89,1.74,.207,-.032]},spots:{}}
spots.roundHouse={name:rooms.roundHouse.name,x:rooms.roundHouse.site[0]+7.18,z:rooms.roundHouse.site[2],y:2.28,radius:2.35,east:true}
for(const side of [-1,1]){
  const key=side<0?'podiumNorth':'podiumSouth',name=side<0?'看台器材室':'看台准备室'
  const x=field.x-51.877,z=field.z+side*4.45
  rooms[key]={parentKey:'stand',name,site:[x,.13,z],bounds:[-3.096,-3.972,3.16,3.972],
    views:{entry:[name+'门口',2.784,side*.82,-Math.PI/2,-.021,0],
      duty:[name+' · 内侧',1.087,-2.583,-1.965,-.189,0]},spots:{}}
  spots[key]={name,x:x+3.824,z:z+side*.82,y:2.11,radius:2.18,east:true}
}
for(const side of [-1,1]){
  const key=side<0?'gateWest':'gateEast',name=side<0?'南门西值班室':'南门东值班室'
  const x=7.614*1.099*side,z=199.29
  rooms[key]={booth:side,parentKey:'entrance',name,site:[x,.13,z],bounds:[-2.18,-1.444,2.18,1.391],
    views:{entry:[name+'门口',-1.733*side,0,side*Math.PI/2,-.072,0],
      duty:[name+' · 值班桌',.041*side,.913,side*.596,-.177,0]},spots:{}}
  spots[key]={name,x:5.2*1.099*side,z,y:2.62,radius:2.19,west:side>0,east:side<0}
}
for(const [key,room] of Object.entries(rooms)){
  room.key=key
  room.levels??=room.stairs?.turn?4:1
  const o=spots[key],face=o.west?-1:o.east?1:0
  const {x,z}=localPose(key,o)
  const [,ex,ez]=room.views.entry
  room.door={x,z,face,half:key==='books'?.78:.82,depth:Math.max(.66,Math.hypot(ex-x,ez-z)+.06)}
}
export function outside(o,offset=o===spots.arts?2.94:4){
  return o.west?[o.x-offset,o.z]:o.east?[o.x+offset,o.z]:[o.x,o.z+offset]
}
export function roomName(key,x,z,level=0){
  if(rooms[key].interiorUnknown)return rooms[key].name+' · '+(level+1)+' 层（内部布局未知）'
  const unit=rooms[key].units?.find(u=>u.level===level&&Math.abs(u.x-x)<u.w/2&&Math.abs(u.z-z)<u.d/2)
  if(unit)return (key==='books'?'图书馆':rooms[key].name)+' · '+unit.label
  if(rooms[key].plan)return wingName(rooms[key],x,z,level)
  if(key==='clinic'&&level){
    if(x>-1.18&&x<9.1)return '医务室二层 · 护理走廊'
    return '医务室二层 · '+(x<0?z>1.23?'值班室':z< -1.23?'护理用品室':'西廊':
      z>1.23?'休息室':z< -1.23?'健康教育室':'东廊')
  }
  if(key==='hall'){
    const title='学生餐厅 · '+'一二三'[level]+'层'
    if(x< -15)return title+'后厨'
    if(level&&z< -15.22&&x< -3)return title+'备餐间'
    if(x>15)return title+(z>13?'洗手区':'楼梯厅')
    if(level)return title+(x< -8.3?'取餐区':'就餐大厅')
  }
  if(key==='school')return schoolZone(x,z,level)
  if(key==='clinic')return '医务室 · '+(x< -2.19?'校医办公室':x>8.72?'观察室':x>3.27?'候诊区':z>2?'南门厅':'登记处')
  if(key==='east'){
    const floor='东翼'+'一二三四'[level]+'层 · '
    if(z>3.73&&z<=6.16)return floor+'外廊'
    if(Math.abs(x+11.77)<4)return x> -13.42&&Math.abs(z)<1.86?'中楼东翼 · 楼梯间':floor+(level?'楼厅':'南门厅')
    const col=eastBays.findIndex(([u,w])=>Math.abs(x-u)<w/2+.001)
    return floor+eastClasses[level][col]+' 班'
  }
  if((key==='senior'||key==='labs')&&level){
    const room=rooms[key],i=x< -16.71?0:x<0?1:x<16.71?2:3
    const name=z< -3.73?'北廊':Math.abs(x)<3.81?'楼梯厅':(level+1)*100+i+1+' · '+room.upper[level][i]
    return room.name+' '+(level+1)+' 层 · '+name
  }
  if(key==='senior')return z< -3.73?'高三教学区 · 北廊':Math.abs(x)<3.81?'高三教学区 · 南门厅':seniorBays[x< -16.71?0:x<0?1:x<16.71?2:3][2]
  if(key==='labs'){
    if(z< -3.73)return '实验楼 · 北廊'
    if(Math.abs(x)<3.81)return '实验楼 · 南门厅'
    return labRooms[x< -16.71?0:x<0?1:x<16.71?2:3][1]
  }
  if(key==='gym'){
    if(stairZone(rooms.gym.stairs,x,z))return '体育馆 · 楼梯'
    if(level)return '体育馆 · '+(z< -11.2?'棋类活动室':'乒乓球区')
    return '体育馆 · '+(x< -27?'体育生训练馆':z>10.95?'羽毛球馆':x<14?'篮球主馆':z< -13.35?x>24.65?'健身房':'体育教研室':
      x<22&&z< -1.9?'器材室':x<22&&z>1.9?'体育组办公室':x<22?'光荣榜通道':'东门厅')
  }
  if(key==='pool')return '游泳馆 · '+(x>27?'东门厅':x>=19?'出发端':x<=-31?'转身端':'池畔')
  if(key==='arts'){
    if(z>17.45)return '艺术馆 · '+studios.find(([,end])=>x<=end)[2]
    if(z>14.5)return '艺术馆 · 南廊'
    if(x< -13.6)return '艺术馆 · 西门厅'
    return x<11.9?'影剧院 · 观众席':'影剧院 · 舞台'
  }
  if(key==='jinhe'){
    const floor='红楼'+'一二三四'[level]+'层 · '
    if(x>20&&x<25.3&&Math.abs(z)<2.137)return '红楼 · 东楼梯'
    if(z>11.2)return floor+(x< -4.8?westRooms[level]:x>4.8?'教室':level?'南窗':'门厅')
    return floor+(!level&&Math.abs(x)<16.2&&Math.abs(z)<8?'采光中庭':'回廊')
  }
  if(key==='office'){
    const title='办公楼'+'一二三四五'[level]+'层 · '
    if(stairZone(rooms.office.stairs,x,z))return title+'西楼梯'
    if(x< -11.1)return title+'西区'
    if(x<0)return title+'中央连廊'
    if(x>=19.06||level>=2)return title+'东区'
    if(x<4.28)return level?title+'南廊':z< -2?'办公楼一层 · 校史展廊':'办公楼一层 · 门厅'
    if(!level&&Math.abs(z)>1.5||!level&&x>11.82)return title+'东廊'
    if(Math.abs(z)>1.56)return z>0?'办公楼二层 · 教师办公室':'办公楼二层 · 教研室'
    return x<11.41?'办公楼 · 楼梯间':'办公楼二层 · 荣誉廊'
  }
  if(key==='books'){
    if(level===4&&x< -15.6)return '天文天象馆 · 观测室'
    if(level===3&&x<0&&z> -11.392)return z< -2.45?'天文天象馆 · 连廊':'天文天象馆 · 球幕厅'
    if(x>5.8&&z< -7.53)return '图书馆 · 东区'
    if(z< -7.53)return level?'图书馆 · 北楼梯':'图书馆 · 北厅'
    if(x< -15.1)return z< -1.22?'图书馆 · 西门厅':'图书馆 · 阅览室楼梯'
    if(level!==1)return level?'图书馆 · 三层长廊':'图书馆 · 一层长廊'
  }
  if(key==='hall'&&z>19)return '学生餐厅 · 南门厅'
  if(key==='hall'&&x< -8.3)return '学生餐厅 · 取餐区'
  if(key==='books'&&x>3&&z< -2.58)return '图书馆 · 电子阅览区'
  if(key==='books'&&x>2.67)return '图书馆 · 阅览区'
  return rooms[key].name
}
export function inRoom(key,x,z,level=0){
  const room=rooms[key]
  if(!room||!(level>=0&&level<room.levels))return false
  if(threshold(room,x,z,level))return true
  if(key==='school')return inWing(x,z,level)
  const [x1,z1,x2,z2]=rooms[key].bounds
  if(x<x1||x>x2||z<z1||z>z2)return false
  if(room.plan){
    if(room.interiorUnknown)return true
    if(!room.stairs)return true
    const {left,north}=room.plan
    if(z<north&&x<left+7.28){
      if(x>=room.stairs.start)return z>=room.stairs.mid-1.44
      return onStairs(room,x,z,level)
    }
    return true
  }
  if(key==='labs'||key==='senior'){
    if(stairZone(room.stairs,x,z))return onStairs(room,x,z,level)
    return z<=6.16||Math.abs(x)<=3.41
  }
  if(key==='east'){
    if(x> -13.42&&x< -8.11&&Math.abs(z)<1.867){
      if(Math.abs(z)>1.464||Math.abs(z)<.44&&x<rooms.east.stairs.turn)return false
      return z>=0?level<3:level>0
    }
    return z<=6.16||Math.abs(x+11.774)<=3.41
  }
  if(key==='gym'){
    if(stairZone(room.stairs,x,z))return onStairs(room,x,z,level)
    if(level)return x>=14.42&&z<=10.51
    return !(x< -27&&z>14.96||x>34.54&&z>10.95)
  }
  if(key==='pool'||room.parentKey)return true
  if(key==='clinic'||key==='hall'){
    return !stairZone(room.stairs,x,z)||onStairs(room,x,z,level)
  }
  if(key==='arts'){
    if(z>14.5)return true
    if(x>17.78||x>=11.9&&Math.abs(z)>10.77)return false
    if(x>10.1&&x<12.2&&(Math.abs(z)<8.71||Math.abs(z)>10.64))return false
    return true
  }
  if(key==='jinhe'){
    const a=Math.abs(x),b=Math.abs(z)
    if(x>19.61&&x<25.296&&b<2.137){
      if(b>1.515||b<.512&&x<23.715)return false
      return z>=0?level<3:level>0
    }
    if(level&&a<16.59&&b<8.51)return false
    if(!level&&z>18.44&&a>1.02&&(a<1.8||z>19.78&&a<4.8))return false
    return true
  }
  if(key==='office'){
    const t=Math.abs(x+5.55)
    if(t>24.61)return level<4&&z<officeFront(t)-.44&&z>officeFront(t)-11.85
    if(z>6.906)return false
    if(stairZone(room.stairs,x,z))return onStairs(room,x,z,level)
    if(!level&&x<.3&&x> -11.51)return false
    if(level===1&&x<4.28&&x>=0)return z>5.18
    if(level<2&&x>=3.86&&x<11.82&&Math.abs(z)<1.944)
      return Math.abs(z)<=1.053&&(level===1?x>=room.link.at:x<room.link.at)
    return true
  }
  if(key==='books'){
    if(level<=3&&x>6.23&&x<=14.72&&z< -7.12){
      if(z> -8.98)return level<3||z<=-7.94
      if(level>=2&&x<=8.29)return level===2?z>room.eastLink.at:z<=room.eastLink.at
      return z>=-16.93
    }
    if(level>=3||z< -7.12){
      const {start,mid,turn,run,count,landing}=rooms.books.stairs,d=z-mid
      if(level===3&&z> -11.392&&x> -15.54)return Math.hypot(x+14.007,z-1.431)<=3.6||
        (z<=-1.9&&Math.abs(x+14.007)<.54)
      if(level<4&&x<=-15.54)return x>=-19.55&&Math.abs(d)<3.64
      if(!level&&x>=start)return false
      if(x>=start){
        if(x>start+count*run+landing-.35||Math.abs(d)>1.465||Math.abs(d)<.44&&x<turn)return false
        return d>=0?level<4:level>1
      }
      if(x>=-15.1&&Math.abs(d)<=1.465)return true
      if(level===4)return Math.hypot(x+18.511,d)<=2.38||x>=-16.3&&Math.abs(d)<.48
      if(x>=-15.54&&Math.abs(d)<.47)return true
      return d>1.46&&Math.abs(x+14.205)<.51
    }
    if(x< -20.01)return false
    if(x>14.69)return false
    // Plaster ends at -15.020. Keep a 31 cm buffer, off the 18 cm navigation grid.
    if(x>=-14.71)return true
    if(!level&&z>=-4.268&&z<=-1.654)return true
    if(level===2||x< -17.81||z< -1.66)return false
    if(level===1&&z>=6.356)return true
    return x<=-15.53&&(level===1?z>=room.link.at:z<room.link.at)
  }
  return false
}

// One continuous height profile drives the treads, handrails, eye and click ray.
// Crossing the middle of the return landing changes which gallery the flight serves.
export function isLanding(room,x,z){
  const stairs=room?.stairs
  if(!stairs?.turn)return false
  const {dir=1,mid=0,start,turn,count,run,landing}=stairs
  return (x-turn)*dir>=0&&(x-start)*dir<count*run+landing&&Math.abs(z-mid)<1.6
}
export function nextLevel(p,x,z){
  const level=p.level||0
  if(rooms[p.room]?.interiorUnknown)return level
  const east=rooms[p.room]?.eastLink
  if(east&&x>6.23&&x<=8.29&&Math.abs(z-east.at)<.86){
    if(level===2&&p.z>east.at&&z<=east.at)return 3
    if(level===3&&p.z<=east.at&&z>east.at)return 2
  }
  const link=rooms[p.room]?.link
  if(link&&level<2){
    const {axis,at,cross,width}=link
    const next=axis==='x'?x:z
    if(Math.abs((axis==='x'?z:x)-cross)<width&&Math.abs(next-at)<.81){
      if(!level&&p[axis]<at&&next>=at)return 1
      if(level===1&&p[axis]>=at&&next<at)return 0
    }
  }
  if(!isLanding(rooms[p.room],x,z))return level
  const {dir=1,mid=0}=rooms[p.room].stairs
  return level+Number((p.z-mid)*dir>=0)-Number((z-mid)*dir>=0)
}
function flightRise({dir=1,mid=0,start,count,run},x,z){
  const t=Math.max(0,Math.min(1,(x-start)*dir/(count*run)))
  return ((z-mid)*dir>=0?.5:-.5)*t
}
export function floorAt(key,x,z,level=0){
  const room=rooms[key]
  if(!room)return groundHeight(x,z)
  if(key==='arts')return room.site[1]+artsRise(x,z)
  if(key==='pool'||!level&&(room.plan?.id||key==='hall')&&threshold(room,x,z))return room.site[1]
  if(key==='jinhe'&&!level&&threshold(room,x,z))return room.site[1]
  const passage=!level&&key!=='school'&&threshold(room,x,z)
  if(passage){
    if(passage.north)return room.site[1]
    const {x:u,z:v,face}=passage
    return .13*Math.min(1,Math.max(0,(face?(u-x)*face:v-z)/.55))
  }
  if(key==='school')return schoolHeight(x,z,level)
  if(key==='office'&&(level||x<4.28||Math.abs(z)>1.56||x>11.82)){
    const rise=stairZone(room.stairs,x,z)?flightRise(room.stairs,x,z):0
    return .13+room.height*(level+rise)
  }
  if(room.plan||key==='clinic'||key==='hall'||key==='gym'){
    const rise=room.stairs&&!room.interiorUnknown&&stairZone(room.stairs,x,z)?flightRise(room.stairs,x,z):0
    return room.site[1]+room.height*(level+rise)
  }
  if(key==='senior'&&!level||key==='east'){
    const bays=key==='east'?eastBays:seniorBays
    for(let i=0;i<(key==='east'?bays.length:2);i++){
      const [cx,w]=bays[i],dx=key==='east'?cx+w/2-x:x-(cx-w/2)
      if(dx<0||dx>w)continue
      const edge=Math.min(rostrum.depth-dx,rostrum.width/2-Math.abs(z-(key==='east'?-1.42:1.42)))
      return room.site[1]+level*jinheHeight+rostrum.rise*Math.max(0,Math.min(1,.5+edge/.28))
    }
  }
  if(key==='books'&&(level||x>=-15.1||z< -7.12)){
    const {stairs}=room,base=libraryFloors[level]
    if(level===2&&x>6.23&&x<=8.29&&z<room.eastLink.start){
      const {at,start}=room.eastLink
      return room.site[1]+base+Math.min(1,(start-z)/(start-at))*(libraryFloors[3]-base)
    }
    if(!level||!stairZone(stairs,x,z))return room.site[1]+base
    const rise=flightRise(stairs,x,z)
    return room.site[1]+base+Math.abs(rise)*(libraryFloors[level+Math.sign(rise)]-base)
  }
  const stairs=room.entryStairs??room.stairs
  if(key==='labs'||key==='senior')return room.site[1]+jinheHeight*(level+(stairZone(stairs,x,z)?flightRise(stairs,x,z):0))
  if(stairs?.turn){
    const rise=key==='east'&&(x> -8.11||Math.abs(z)>1.867)||
      key==='jinhe'&&(x>25.296||Math.abs(z)>2.137)?0:flightRise(stairs,x,z)
    return room.site[1]+jinheHeight*(level+rise)
  }
  if(!stairs||key==='books'&&x>=-15.1)return room.site[1]
  const {start,flights,count,run,landing}=stairs
  const length=count*run
  let rise=0
  for(let i=0;i<flights;i++){
    const distance=(key==='books'?z:x)-start-i*(length+landing)
    rise+=Math.max(0,Math.min(1,distance/length))
  }
  return .13+(room.site[1]-.13)*rise/flights
}

// Keep the player's world-space pose when the coordinate system changes.
export function worldPose({room,x,z,yaw=0,pitch=0}){
  if(room==='school')return {x:wing.x+z,z:wing.z-x,yaw:yaw-Math.PI/2,pitch}
  const site=rooms[room]?.site
  return {x:x+(site?.[0]||0),z:z+(site?.[2]||0),yaw,pitch}
}
export function localPose(room,{x,z,yaw=0,pitch=0},level=0){
  if(room==='school')return {room,x:wing.z-z,z:x-wing.x,yaw:yaw+Math.PI/2,pitch,level}
  const site=rooms[room]?.site
  return {room,x:x-(site?.[0]||0),z:z-(site?.[2]||0),yaw,pitch,level}
}
function threshold({door,key,entrances},x,z,level=0){
  for(let i=-1;i<(entrances?.length||0);i++){
    const point=i<0?door:entrances[i]
    if((point.level||0)!==level)continue
    const face=key==='school'?-1:point.face
    const depth=face?(point.x-x)*face:point.north?z-point.z:point.z-z
    if(depth>=-1e-7&&depth<=point.depth&&Math.abs(face?z-point.z:x-point.x)<point.half)return point
  }
}
export const portals=Object.values(rooms).flatMap(({key,door,entrances=[]})=>
  [door,...entrances].map(p=>({...p,...worldPose({...p,room:key}),key})))
export const porches=portals.filter(p=>rooms[p.key].plan?.id||p.key==='hall')
  .map(({key,x,z})=>({x,z,half:key==='hall'?5.61:2.65,depth:key==='hall'?3.28:2.45}))
porches.push({east:true,x:spots.pool.x,z:rooms.pool.site[2],half:6.28,depth:3.83})
function entranceAt(x,z,range=1.5){
  for(const o of portals){
    const depth=o.face?(x-o.x)*o.face:o.north?o.z-z:z-o.z
    if(depth>=-1e-7&&depth<=range&&Math.abs(o.face?z-o.z:x-o.x)<o.half)return o
  }
}
export function approachDoor(x,z,range){return entranceAt(x,z,range)?.key}
export function walkStep(s,dx,dz,free){
  const {room,x,z,yaw,pitch}=s
  const p={room,x:x+dx,z:z+dz,yaw,pitch,level:nextLevel(s,x+dx,z+dz)}
  if(!room){
    const door=entranceAt(x,z,Math.hypot(dx,dz)+1e-6)
    if(door){
      const q=localPose(door.key,p,door.level)
      if(threshold(rooms[door.key],q.x,q.z,q.level)&&free(door.key,q.x,q.z,q.level))return q
    }
  }else if(threshold(rooms[room],x,z,p.level)){
    const q=localPose(null,worldPose(p))
    if(approachDoor(q.x,q.z)===room&&free(null,q.x,q.z,0))return q
  }
  if(free(room,p.x,p.z,p.level))return p
  if(!dx||!dz)return {room,x,z,yaw,pitch,level:s.level||0}
  const shift=walkStep(s,dx,0,free)
  return shift.room===room?walkStep(shift,0,dz,free):shift
}
export function restorePose(s){
  const room=rooms[s.room]
  let {level,x,z}=s
  const legacy=![2,3,4].includes(s.layout)
  if(legacy&&s.room==='books'&&(level>0||x>=-15.1||z>=room.link.at))level=(level||0)+1
  if(legacy&&s.room==='office'&&(x>=room.link.at||x>=4.28&&Math.abs(z)>1.56))level=1
  if(legacy&&s.room==='school'&&(level>0||x>=3.6||z<5.17||z>10.83))level=(level||0)+1
  if(!Number.isInteger(level)||level<0||level>=(room?.levels??1))level=0
  if(s.layout!==3&&s.layout!==4&&s.room==='gym'&&!level){
    const view=x< -27?'training':z< -13.35?x<14?'practice':'archive':null
    if(view)[,x,z]=room.views[view]
  }
  if(legacy&&s.room==='dorm'){
    if(x>=-6.58)level=2
    else if(x< -22.84&&z>=5.12)level=0
    else{
      level=x< -15?1:2
      z=room.plan.hall
    }
  }
  // Earlier east-wing saves placed the gallery on the opposite side of the same classrooms.
  if(s.room==='east'&&s.layout!==4){
    const bay=eastBays.find(([cx,w])=>Math.abs(x-cx)<w/2)
    if(bay&&z>=-4.12)return {x:2*bay[0]-x,z:-z,yaw:(s.yaw||0)+Math.PI,level,layout:4}
    if(z< -3.73)return {x,z:-z,yaw:Math.PI-(s.yaw||0),level,layout:4}
  }
  return {x,z,level,layout:4}
}
