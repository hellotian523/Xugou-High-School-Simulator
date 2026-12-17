export const places=[
  ['学生公寓','寝室与留言簿',-120,17,0,.13],
  ['田径场','跑道与看台',-55,24,-.44,.01],
  ['下沉广场','教学楼与分班榜',-4.3,29,.084,.133],
  ['学生餐厅','食堂与点心',68,17,0,.076],
  ['图书馆','阅览室与校史',118,17,0,.117],
  ['双钟楼校门','校园入口',0,72,0,.292]
]
export function zone(x,z=0){
  if(Math.abs(x)<35&&z>38)return 5
  return x<-97?0:x<-47?1:x<45?2:x<94?3:4
}
export const courtRise=.56
// Keep the eye at a steady height as it crosses the stair treads.
export function groundHeight(x,z){
  if(z>=32)return courtRise*Math.min(1,(z-32)/1.68)
  if(z>=-12.54)return 0
  if(x>=-94&&x<=-49.7&&z>=-64)return .035
  const main=Math.abs(x)<4.25
  if(!main&&Math.min(Math.abs(x+120),Math.abs(x-68),Math.abs(x-118))>4.25)return null
  if(z<(main?-19.88:-16.17))return null
  return .145*Math.min(6,Math.max(0,((main?-13.54:-12.75)-z)/.385))
}
// The painted track has a 1440 px straight on a 1536 × 3072 texture.
export function lane(metres,lane=3){
  const r=512+lane*36,rx=r*46/1536,rz=r*95/3072
  const bend=Math.max(0,57-metres)/((rx+rz)/2)
  return {x:-72+rx*Math.cos(bend),z:-20+720*95/3072+rz*Math.sin(bend)-Math.max(0,metres-57),yaw:bend}
}
export const spots={
  board:{x:-11,z:11,y:2.75,name:'分班榜'},
  school:{x:0,z:-19.5,y:2.8,name:'教学楼',radius:4.6},
  friend:{x:4,z:17,id:1,name:'叶小满',angle:-.76},
  math:{x:-8.45,z:12.65,id:2,name:'陈默',angle:-1.95},
  cat:{x:16.42,z:10.17,cat:true,y:.69,name:'小橘',angle:-1.06},
  field:{x:-61,z:23,y:1.6,name:'田径场'},
  captain:{x:-57.1,z:19.6,id:4,name:'高远',angle:-.4},
  water:{x:-94,z:12,y:.62,name:'蓝色水壶',item:'water'},
  hall:{x:68,z:-16,y:3.5,name:'学生餐厅',radius:3.4},
  roomie:{x:73,z:-5,id:3,name:'苏禾',angle:-.3},
  books:{x:118,z:-16,y:3.5,name:'图书馆',radius:3.4},
  poet:{x:123,z:-5,id:5,name:'程雨',angle:-.25},
  leaf:{x:105,z:0,y:.56,name:'银杏书签',item:'leaf'},
  dorm:{x:-120,z:-16,y:3.5,name:'学生公寓',radius:3.4},
  rest:{x:-103,z:6,y:1.3,name:'树下长椅'},
  note:{x:-130,z:2,y:.62,name:'旧照片',item:'note'},
  entrance:{x:0,z:50,y:3.7,name:'双钟楼校门',radius:5}
}
export const rooms={
  school:{name:'高一（6）班',spots:{
    school:{x:0,z:-3.17,y:1.62,name:'讲台'},
    bulletin:{x:-3.46,z:-4.83,y:1.84,name:'值日表'},
    math:{x:2.24,z:-1.8,id:2,name:'陈默',angle:-.77},
    window:{x:-3.62,z:1.6,y:1.72,name:'窗边座位'}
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
