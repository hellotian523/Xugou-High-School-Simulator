// Origin at the plaza. North is -Z, east is +X. Positions are fitted to the
// published 2024 arrival plan and imagery, not survey measurements.
export const places=[
  ['学生公寓','1 至 9 号楼 · 留言簿',34,-86,.65,.23],
  ['田径场','400 米跑道 · 东看台',-94.7,-103,.214,.032],
  ['下沉广场','南侧升旗台 · 北侧雕塑',5,-1,-3.013,.203],
  ['学生餐厅','校园风味 · 打饭窗口',109,-72,.42,.185],
  ['图书馆','穹顶 · 借阅室',82,49,.61,.24],
  ['南校门','西大街 · 弧形门架',0,231,0,.182],
  ['教师办公楼','校训石 · 双钟塔',0,198.6,0,.221],
  ['中楼','高一教室 · 菊园与竹苑',-9,124,-.61,.235],
  ['北楼','高三教学区 · 实验楼',10.8,82,.64,.198],
  ['东花园','假山水池 · 彩绘长廊',90,109,.57,.073],
  ['艺术馆','艺术馆 · 馆间小花园',87,-7,.55,.156],
  ['体育中心','体育馆 · 游泳馆',-79,13,-1.07,.097],
  ['球场','篮球 · 排球 · 羽毛球',-14,-80,-.54,.036],
  ['金河校区','西侧教学楼 · 小操场',-107,168,-.38,.045],
  ['桃李园','南门东侧 · 林荫步道',35,184,1.2,.04],
  ['北校门','金川大街 · 北端林荫道',0,-249,0,.08]
]
// Elevated label anchors, separate from the player's arrival points.
export const anchors=[
  [57,24,-158],[-119,5,-169],[0,4,0],[123,16,-105],[105,19,25],
  [0,8,201],[0,24,146],[-32,18,100],[24,18,60],[113,8,86],[104,17,-35],
  [-130,17,-14],[-37,4,-136],[-133,11,115],[54,7,174],[0,7,-274]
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
  if(x>79&&z<155)return z<3?10:z<53?4:9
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
  friend:{x:7,z:13,id:1,name:'叶小满',angle:-.58},
  math:{x:-5.3,z:35.8,id:2,name:'陈默',angle:-1.14},
  cat:{x:36.73,z:30.09,cat:true,y:.69,name:'小橘',angle:-1.06},
  field:{x:-97,z:-135,y:1.6,name:'田径场'},
  captain:{x:-94,z:-133,id:4,name:'高远',angle:-.4},
  water:{x:-167,z:-150,y:.62,name:'蓝色水壶',item:'water'},
  hall:{x:123,z:-92,y:3.5,name:'学生餐厅',radius:3.4},
  roomie:{x:128,z:-86,id:3,name:'苏禾',angle:-.3},
  books:{x:104,z:37,y:3.5,name:'图书馆',radius:3.4},
  poet:{x:109,z:43,id:5,name:'程雨',angle:-.25},
  leaf:{x:91,z:42,y:.56,name:'银杏书签',item:'leaf'},
  dorm:{x:49,z:-97,y:3.5,name:'学生公寓',radius:3.4},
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
  if(z>5.18)return x<wing.foot?'中楼一层 · 门厅':'中楼 · 楼梯间'
  if(z< -5.18)return '地理教室'
  return '高一（6）班'
}
export const schoolViews={
  foyer:[-5.51,8,Math.PI/2,.161],
  hall:[6.486,7.216,-.099,-.048],
  seat:[0,4.47,0,-.113],
  lab:[3.36,-6.02,-.57,-.082]
}
export function inWing(x,z){
  const stairs=z>6.65&&z<9.35
  if(z< -19.81||z>17.48||x>7.528||x<(stairs?-6.21:-4.059))return false
  return stairs||z<=5.165||z>=10.8||x>=4.22
}
export function routeToClass(x,z){
  return [
    x<4.66?[5.92,8,Math.PI/2,.153]:[5.92,z,0,-.05],
    [5.92,4.57,0,-.05],[5.92,3.69,-1.33,-.085],[4.032,3.69,-1.61,-.1],
    [4.032,4.483,-1.53,-.16],[0,4.483,-.27,-.079],[0,-1.207,0,.013]
  ]
}
export const rooms={
  school:{name:'高一（6）班',spots:{
    school:{x:0,z:-3.17,y:1.62,name:'讲台'},
    bulletin:{x:-3.46,z:-4.83,y:1.84,name:'值日表'},
    math:{x:2.29,z:-2.14,id:2,name:'陈默',angle:-.77},
    window:{x:-3.47,z:1.3,y:1.21,name:'窗边座位'},
    globe:{x:-.26,z:-13.39,y:1.42,name:'地理教室 · 地球仪'},
    exit:{x:-6.09,z:8,y:1.7,name:'走出教学楼',radius:.39}
  }},
  books:{name:'借阅室',spots:{
    books:{x:0,z:-3.2,y:1.5,name:'借阅处'},
    archive:{x:-3.23,z:-3.8,y:2.4,name:'校史书架'},
    poem:{x:3.21,z:-3.8,y:2.4,name:'诗集'}
  }},
  hall:{name:'餐厅窗口',spots:{
    hall:{x:0,z:-3.35,y:1.65,name:'打饭窗口'},
    menu:{x:-2.86,z:-3.35,y:1.68,name:'今日菜单'},
    roomie:{x:2.46,z:-1.5,id:3,name:'苏禾',angle:-.88},
    vinegar:{x:3.01,z:1.27,y:1.16,name:'陈醋小碟'}
  }},
  dorm:{name:'学生寝室',spots:{
    dorm:{x:0,z:-3.13,y:1.57,name:'我的书桌'},
    bed:{x:-2.75,z:-1.96,y:1.53,name:'我的床铺'},
    journal:{x:2.7,z:-1.92,y:1.51,name:'宿舍留言簿'}
  }}
}
