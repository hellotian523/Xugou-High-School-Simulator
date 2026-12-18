// Origin at the plaza. North is -Z, east is +X. Positions are fitted to the
// published 2024 arrival plan and imagery, not survey measurements.
export const places=[
  ['学生公寓','公寓区 · 四人、六人、八人间',90.5,-82,-.86,.337],
  ['田径场','400 米跑道 · 西侧主席台',-135,-117,-.584,.032],
  ['下沉广场','南侧升旗台 · 北侧雕塑',5,-1,-3.013,.203],
  ['学生餐厅','就餐大厅 · 打饭窗口',98,-71,.685,.154],
  ['图书馆','双穹顶 · 开架借阅室',119,53.5,-.423,.366],
  ['南校门','西大街 · 弧形门架',0,231,0,.182],
  ['教师办公楼','双钟塔 · 中央通廊东门',0,163.1,0,.323],
  ['中楼','教学楼 · 六班与学科教室',-9,124,-.61,.235],
  ['北楼','高三教学区 · 实验楼',10.8,82,.64,.198],
  ['东花园','假山水池 · 彩绘长廊',90,109,.57,.073],
  ['艺术馆','西门朝向下沉广场 · 影剧院',61.8,-34.38,Math.PI/2,.196],
  ['体育中心','体育馆 · 游泳馆',-79,13,-1.07,.097],
  ['球场','篮球 · 排球 · 羽毛球',-14,-80,-.54,.036],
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
  [0,94,0,.062],[0,79,.084,.077],[0,66,0,.036],[0,53,0,.024],
  [-3.7,49,-.52,.157],[-8,43,-.23,.093],[-8,39.7,0,.008],[-8,37.1,0,-.028]
]
export function zone(x,z){
  if(z>=199)return 5
  if(z< -240&&Math.abs(x)<12)return 15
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
export function bridgeDeck(x){
  return 1.675*Math.max(0,1-((x-106)/13)**2)
}
export function groundHeight(x,z){
  if(x< -183||x>213||z< -277||z>233||z>201&&Math.abs(x)>64||z< -273&&Math.abs(x)>6)return null
  if(Math.abs(z-88)<1.47&&Math.abs(x-106)<13)return bridgeDeck(x)
  const r=Math.hypot(x,z)
  const span=plaza.width*plaza.treads
  if(r<plaza.r+span){
    const stage=Math.hypot(x,z-plaza.platformZ)-plaza.platformR
    if(stage<=0)return 0
    return -plaza.depth*Math.min(1,(plaza.r+span-r)/span,stage/span)
  }
  if(x> -171&&x< -75&&z> -266&&z< -86)return .048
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
  field:{x:-97,z:-135,y:1.6,name:'田径场'},
  captain:{x:-94,z:-133,id:4,name:'高远',angle:-.4},
  water:{x:-167,z:-150,y:.62,name:'蓝色水壶',item:'water'},
  hall:{x:123,z:-92,y:3.5,name:'学生餐厅',radius:3.4},
  roomie:{x:128,z:-86,id:3,name:'苏禾',angle:-.3},
  books:{x:82.8,z:25.1,y:3.39,name:'图书馆',radius:3.4,west:true},
  arts:{x:83.015,z:-34.38,y:3.12,name:'艺术馆',radius:3.2,west:true},
  poet:{x:109,z:43,id:5,name:'程雨',angle:-.25},
  leaf:{x:91,z:42,y:.56,name:'银杏书签',item:'leaf'},
  dorm:{x:49,z:-97,y:3.11,name:'学生公寓',radius:3.4},
  rest:{x:23,z:-88,y:1.3,name:'树下长椅'},
  note:{x:37,z:-89,y:.62,name:'旧照片',item:'note'},
  entrance:{x:0,z:201,y:3.7,name:'南校门',radius:5}
}
// Classroom X points north, classroom Z east. Both views share the same courtyard.
export const wing={x:-31,z:101.9,floor:3.72,stairZ:8,foot:-3.6,top:3.0}
export function schoolHeight(x,z){
  if(z<5.18||z>10.84)return wing.floor
  return wing.floor*Math.max(0,Math.min(1,(x-wing.foot)/(wing.top-wing.foot)))
}
export function schoolZone(x,z){
  if(x>4.48)return '中楼二层 · 外廊'
  if(z>=10.8)return '美术教室'
  if(z>5.18)return x<wing.foot?'中楼一层 · 门厅':'中楼 · 楼梯间'
  if(z< -15.51)return '物理教室'
  if(z< -5.18)return '地理教室'
  return '高一（6）班'
}
export function inWing(x,z){
  const stairs=z>6.65&&z<9.35
  if(z< -27.91||z>23.55||x>7.528||x<(stairs?-6.21:-4.059))return false
  return stairs||z<=5.165||z>=10.8||x>=4.22
}
export const jinheHeight=3.72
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
export const rooms={
  arts:{name:'艺术馆',site:[104,.13,spots.arts.z],bounds:[-20.56,-14.12,20.56,26.02],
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
  jinhe:{name:'金河中学 · 红楼',site:[-132,.13,71],bounds:[-19.61,-10.76,24.79,19.928],
    stairs:{start:20,run:.3,count:11,landing:1.9},
    views:{
      entry:['红楼一层门厅',0,18.32,0,.025],
      atrium:['一层采光中庭',-6.29,6.05,.66,.528],
      reading:['一层阅览室',-6.11,11.996,-2.125,-.076],
      gallery:['二层回廊',18.43,4.58,-1.38,.18,1],
      class:['二层教室',13.158,12.283,-2.046,-.085,1],
      writing:['二层书法教室',-6.11,11.996,-2.11,-.073,1],
      science:['三层生物教室',-6.11,11.996,-2.042,-.091,2],
      it:['四层计算机教室',-6.11,11.996,-2.067,-.11,3],
      outlook:['四层南窗',.092,19.857,3.118,-.326,3]
    },spots:{
      jinhe:{x:5.01,z:15.72,y:1.758,name:'黑板上的几何题',stand:[6.684,15.72],radius:2.9,level:1},
      directory:{x:-4.61,z:15.2,y:1.68,name:'红楼导览牌',stand:[-2.32,15.2],radius:2.69},
      copybook:{x:-12.614,z:15.72,y:1.035,name:'临帖台',stand:[-11.55,15.72],radius:1.94,level:1},
      specimen:{x:-12.615,z:15.72,y:1.29,name:'显微镜',stand:[-11.55,15.72],radius:1.86,level:2},
      terminal:{x:-12.615,z:15.72,y:1.277,name:'教师机',stand:[-11.55,15.72],radius:1.86,level:3},
      overlook:{x:0,z:20.565,y:1.442,name:'窗边的小操场',stand:[0,19.851],radius:2.72,level:3}
    }},
  office:{name:'办公楼',site:[5.55,4.01,138.67],bounds:[.3,-6.906,18.64,6.906],
    stairs:{start:4.28,flights:2,count:11,run:.265,landing:1.3},
    views:{
      entry:['办公楼一层门厅',.89,0,1.57,.122],
      display:['校史展廊',2.21,-.949,.066,-.049],
      gallery:['二层荣誉廊',11.89,-.41,1.459,-.035],
      staff:['教师办公室',13.54,2.249,-2.114,-.137],
      meeting:['教研室',13.628,-2.256,-1.138,-.064]
    },spots:{
      office:{x:18.46,z:0,y:1.619,name:'荣誉陈列柜',stand:[15.78,0],radius:2.82},
      history:{x:3.897,z:-4.31,y:1.628,name:'校史展板',stand:[.993,-4.31],radius:3},
      planner:{x:10.38,z:4.084,y:.837,name:'备课本',stand:[11.94,4.084],radius:1.91},
      seminar:{x:5.053,z:-4.382,y:1.96,name:'教研投影',stand:[6.875,-4.382],radius:2.112}
    }},
  school:{name:'中楼',bounds:[-6.21,-27.91,7.528,23.55],
    views:{
      entry:['一楼门厅',-5.51,8,Math.PI/2,.24],
      hall:['二层外廊',6.486,7.216,-.099,-.048],
      seat:['六班后排',0,4.47,0,-.113],
      lab:['地理教室',3.36,-6.02,-.57,-.082],
      physics:['物理教室',3.44,-16.68,-.605,-.104],
      studio:['美术教室',3.47,19.768,-.628,-.105]
    },spots:{
    school:{x:0,z:-3.17,y:1.62,name:'讲台',stand:[0,-1.207]},
    bulletin:{x:-3.46,z:-4.83,y:1.84,name:'值日表',stand:[-3.429,-3.016],radius:1.94},
    math:{x:2.29,z:-2.14,id:2,name:'陈默',angle:-.77,stand:[1.167,-2.546],radius:1.85},
    window:{x:-3.47,z:1.3,y:1.21,name:'窗边座位',stand:[-4.037,1.289],radius:1.27},
    globe:{x:-.26,z:-13.39,y:1.42,name:'地理教室 · 地球仪',stand:[-.33,-11.69]},
    pendulum:{x:0,z:-23.64,y:1.43,name:'单摆演示台',stand:[0,-21.87],radius:2.08},
    easel:{x:0,z:13.52,y:1.18,name:'静物写生台',stand:[0,15.48],radius:2.24}
  }},
  books:{name:'图书馆 · 开架借阅室',site:[103.5,4.28,27.86],bounds:[-20.01,-7.12,14.7,7.12],
    stairs:{start:-1.22,flights:2,count:12,run:.252,landing:1.192},
    views:{
      entry:['图书馆西门厅',-19.21,-2.76,2.029,.031],
      foyer:['开架书库',.78,6.96,-.54,-.111],
      shelves:['书架之间',-1.187,2.582,-1.624,-.057],
      reading:['临窗阅览区',2.84,5.788,.728,-.136],
      digital:['电子阅览区',3.12,-2.675,.891,-.165],
      desk:['借阅台',.372,-1.718,-.052,-.082]
    },spots:{
    books:{x:0,z:-5.98,y:1.43,name:'借阅处',stand:[0,-4.265]},
    archive:{x:-1.96,z:3.46,y:1.65,name:'校史书架',stand:[-.69,3.46],radius:1.65},
    poem:{x:-1.96,z:-3.42,y:1.58,name:'诗集',stand:[-.69,-3.42],radius:1.65},
    catalog:{x:4.54,z:-4.925,y:1.13,name:'电子检索台',stand:[4.55,-3.16],radius:2.16},
    listening:{x:8.408,z:-4.96,y:1.16,name:'视听座位',stand:[8.41,-3.16],radius:2.16}
  }},
  hall:{name:'学生餐厅 · 就餐大厅',site:[122,.13,-115.31],bounds:[-14.6,-18.7,14.6,22.97],
    views:{
      entry:['餐厅南门厅',1,22.14,-.279,-.068],
      foyer:['就餐大厅',-3.971,16.59,-.295,-.104],
      counter:['取餐长廊',-9.66,12.037,-.43,-.106],
      table:['窗边餐桌',8.95,-.33,.698,-.209],
      seats:['从窗口看大厅',-11.318,1.012,1.056,-.089]
    },spots:{
    hall:{x:-12.87,z:0,y:1.68,name:'打饭窗口',stand:[-11.02,0]},
    menu:{x:-12.87,z:7.68,y:2.14,name:'今日菜单',stand:[-10.86,7.68]},
    roomie:{x:-9.87,z:-7.9,id:3,name:'苏禾',angle:.17,stand:[-9.89,-6.21]},
    vinegar:{x:-5.38,z:2.34,y:.885,name:'陈醋小碟',stand:[-5.39,.665],radius:2.11}
  }},
  dorm:{name:'学生公寓',site:[74.24,6.65,-107.73],bounds:[-27.71,-2.89,6.58,8.74],
    stairs:{start:-22.43,flights:4,count:10,run:.276,landing:1.36},
    views:{
      entry:['公寓一层门厅',-25.24,7.966,.357,-.049],
      foyer:['八人间',0,2.721,0,-.1],
      six:['六人间',4.66,2.727,-.059,-.12],
      four:['四人间',-4.6,2.73,.018,-.106],
      corridor:['公寓走廊',-5.889,4.87,1.359,-.036]
    },spots:{
    dorm:{x:0,z:-2.52,y:1.12,name:'我的书桌',stand:[0,-1.017],radius:1.98},
    bed:{x:-1.457,z:1.304,y:1.28,name:'我的床铺 · 1-302-1',stand:[-.084,1.304],radius:1.76},
    journal:{x:1.316,z:-.514,y:1.26,name:'宿舍留言簿',stand:[.128,-.514],radius:1.56}
  }}
}

export function outside(o,offset=o===spots.arts?2.94:4){
  return o.west?[o.x-offset,o.z]:[o.x,o.z+offset]
}
export function roomName(key,x,z,level=0){
  if(key==='school')return schoolZone(x,z)
  if(key==='arts'){
    if(z>17.45)return '艺术馆 · '+studios.find(([,end])=>x<=end)[2]
    if(z>14.5)return '艺术馆 · 南廊'
    if(x< -13.6)return '艺术馆 · 西门厅'
    return x<11.9?'影剧院 · 观众席':'影剧院 · 舞台'
  }
  if(key==='jinhe'){
    const floor='红楼'+'一二三四'[level]+'层 · '
    if(x>20)return '红楼 · 东楼梯'
    if(z>11.2)return floor+(x< -4.8?westRooms[level]:x>4.8?'教室':level?'南窗':'门厅')
    return floor+(!level&&Math.abs(x)<16.2&&Math.abs(z)<8?'采光中庭':'回廊')
  }
  if(key==='office'){
    if(x<4.28)return z< -2?'办公楼一层 · 校史展廊':'办公楼一层 · 门厅'
    if(Math.abs(z)>1.56)return z>0?'办公楼二层 · 教师办公室':'办公楼二层 · 教研室'
    return x<11.41?'办公楼 · 楼梯间':'办公楼二层 · 荣誉廊'
  }
  if(key==='dorm'&&x< -6.9)return x< -22.43?'学生公寓 · 一层门厅':x< -15?'学生公寓 · 一至二层':'学生公寓 · 二至三层'
  if(key==='books'&&x< -15.1)return z< -1.22?'图书馆 · 西门厅':'图书馆 · 阅览室楼梯'
  if(key==='hall'&&z>19)return '学生餐厅 · 南门厅'
  if(key==='dorm')return '学生公寓 · '+(z>3.23?'走廊':x< -2.3?'四人间':x>2.3?'六人间':'八人间')
  if(key==='hall'&&x< -8.3)return '学生餐厅 · 取餐区'
  if(key==='books'&&x>3&&z< -2.58)return '图书馆 · 电子阅览区'
  if(key==='books'&&x>2.67)return '图书馆 · 阅览区'
  return rooms[key].name
}
export function inRoom(key,x,z,level=0){
  if(key==='school')return inWing(x,z)
  const [x1,z1,x2,z2]=rooms[key].bounds
  if(x<x1||x>x2||z<z1||z>z2)return false
  if(key==='arts'){
    if(z>14.5)return true
    if(x>17.78||x>=11.9&&Math.abs(z)>10.77)return false
    if(x>10.1&&x<12.2&&(Math.abs(z)<8.71||Math.abs(z)>10.64))return false
    return true
  }
  if(key==='jinhe'){
    const a=Math.abs(x),b=Math.abs(z)
    if(x>19.61){
      if(b>1.515||b<.512&&x<23.715)return false
      return z>=0?level<3:level>0
    }
    if(level&&a<16.59&&b<8.51)return false
    if(z>11.2&&a>14.0)return false
    if(!level&&z>18.44&&a>1.02&&a<4.8)return false
    return true
  }
  if(key==='office')return x<=3.86||x>=11.82||Math.abs(z)<=1.053||x>=4.69&&Math.abs(z)>1.94
  if(key==='hall')return z<=18.62||Math.abs(x)<3.25
  if(key==='books'){
    if(x>=-14.7)return true
    if(z>=6.356)return x>=-17.81
    if(z< -4.268||x> -15.53)return false
    return z< -1.654||x>=-17.81
  }
  return (x>=-6.58&&z<=5.2)||(x< -6.58&&z>=3.68&&z<=5.12)||(x<=-22.84&&z>5.12)
}

// One continuous height profile drives the treads, handrails, eye and click ray.
// Crossing the middle of the return landing changes which gallery the flight serves.
export function nextLevel(p,x,z){
  const level=p.level||0
  if(p.room!=='jinhe'||x<23.715)return level
  return level+(p.z>=0&&z<0?1:p.z<0&&z>=0?-1:0)
}
export function floorAt(key,x,z,level=0){
  if(key==='school')return schoolHeight(x,z)
  const room=rooms[key]
  if(!room)return groundHeight(x,z)
  if(key==='arts')return room.site[1]+artsRise(x,z)
  const stairs=room.stairs
  if(key==='jinhe'){
    const t=Math.max(0,Math.min(1,(x-stairs.start)/(stairs.count*stairs.run)))
    return room.site[1]+jinheHeight*(level+(z>=0?.5:-.5)*t)
  }
  if(!stairs||key==='books'&&x>=-15.1)return room.site[1]
  if(key==='office'&&Math.abs(z)>1.56)return x<4.28?.13:room.site[1]
  const {start,flights,count,run,landing}=stairs
  const length=count*run
  let rise=0
  for(let i=0;i<flights;i++){
    const distance=(key==='books'?z:x)-start-i*(length+landing)
    rise+=Math.max(0,Math.min(1,distance/length))
  }
  return .13+(room.site[1]-.13)*rise/flights
}
