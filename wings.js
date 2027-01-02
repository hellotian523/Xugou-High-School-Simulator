// A single plan drives walls, level names, windows, doors and map stops.
// Positions use the 2024 arrival map. Room subdivisions are inferred.
export const apartments=[
  [1,49,-105,69.43],[2,49,-139,69.43],[3,49,-173,69.43],
  [4,122,-173,50.386],[5,49,-207,69.43],[6,122,-207,50.386],
  [7,32.786,-241,36.83],[8,68.016,-241,30.92],[9,122,-241,50.386]
]
export const apartmentKey=id=>id===1?'dorm':'house'+id
export const services=[
  ['northWing0','水房',170,-112,24.445,56,1,['开水间','盥洗间','储物间','设备间']],
  ['northWing1','洗衣房',170,-169,24.445,28,1,['洗衣间','晾衣间','收发室','整理间']],
  ['northWing2','锅炉房',170,-223,24.445,37,1,['锅炉间','设备间','值班室','维修间']],
  ['eastWing0','小三楼',176,59,22.457,15.96,3,['办公室','资料室','会议室','值班室']],
  ['eastWing1','东库房',176,85,22.457,16.41,1,['器材库','物资库','维修间','收发室']],
  ['eastWing2','车库',176,113,22.457,17.52,1,['车库','维修间','值班室','工具间']],
  ['eastWing3','花房',176,140,22.457,17.886,1,['育苗间','温室','工具间','花卉间']],
  ['hospital','医院宿舍',176,169,22.457,15.6,3,['宿舍','宿舍','值班室','盥洗间']],
  ['staff','教工公寓',199,126,19.24,14.92,4,['宿舍','宿舍','宿舍','盥洗间']],
  ['store','北库房',35.925,-75.221,41.72,12.141,2,['物资库','器材库','维修间','收发室']]
]
export function flights(start,mid,dir=-1,count=10,run=.26,landing=1.94){
  return {start,mid,dir,count,run,landing,turn:start+dir*(count*run+.41)}
}
function makeWing(key,name,x,z,w,d,levels,names,id,previous){
  const dorm=!!id,home=id===1,offset=home?-25.24:0,shift=dorm?2.73:0
  const left=offset-w/2,right=left+w,back=shift-d/2,front=back+d
  const hall=dorm?4.36:0,north=hall-1.13,south=hall+1.13
  const height=dorm?3.238:3.822
  const stairs=levels>1?flights(left+4.87,north-1.91):null
  const site=[x-offset,.13,z-shift],bounds=[left+.44,back+.45,right-.44,front-.45]
  const views={entry:[name+'一层门厅',offset,front-.89,0,-.046,0]}
  const cells=[]
  for(let level=0;level<levels;level++){
    const prefix=(level+1)+' 层',y=level*height
    views['floor'+level]=[prefix+' · 走廊',offset,hall,-Math.PI/2,-.045,level]
    const sample=home&&level===2
    let number=sample?4:1
    function row(a,b,side,n,special=false){
      const w=(b-a)/n,z0=side===1?back:south,z1=side===1?north:front
      const d=z1-z0,z=(z0+z1)/2
      for(let i=0;i<n;i++){
        const x=a+(i+.5)*w,index=special?i+1:number++,code=(level+1)*100+index
        const kind=dorm?(special?['四人间','八人间','六人间'][i]:w<3.26?'盥洗间':
          side<0&&i===n-1?(x<offset?'盥洗间':'卫生间'):side<0||w<3.65?'四人间':(index+id)%3?'六人间':'八人间')
          :key==='store'&&code===107?'校园超市':key==='store'&&code===108?'银行服务点'
          :names[(index-1+level)%names.length]
        const label=(dorm?id+'-':'')+code+' · '+kind
        const view='unit'+code
        cells.push({x,z,w,d,level,side,y,kind,code,label,special,view})
        views[view]=[label,x,z+side*(d/2-.69),side===1?0:Math.PI,-.096,level]
      }
    }
    const a=stairs?left+7.28:left
    if(sample){
      row(-6.9,6.9,1,3,true)
      row(a,-6.9,1,Math.round((-6.9-a)/4.24))
      row(6.9,right,1,1)
    }else row(a,right,1,dorm?Math.ceil((right-a)/4.12):Math.max(2,Math.round((right-a)/7.68)))
    const n=dorm?Math.ceil((w-4.16)/7.28):Math.max(1,Math.round((w-4.16)/17))
    row(left,offset-2.08,-1,n)
    row(offset+2.08,right,-1,n)
    if(sample)for(const [v,data] of Object.entries(previous.views))if(v!=='entry')views[v]=[...data.slice(0,5),level]
  }
  const spots=previous?.spots??{}
  if(home)for(const o of Object.values(spots))o.level=2
  return {key,name,site,levels,bounds,stairs,height,views,spots,cells,
    plan:{left,right,back,front,north,south,hall,offset,id}}
}
export function addWings(rooms,spots){
  function install(room){
    const {key,name,site,plan:{offset,front}}=room
    rooms[key]=room
    spots[key]={name:key==='dorm'?'学生公寓':name,x:site[0]+offset,z:site[2]+front+.11,y:2.88,radius:3.12}
  }
  for(const [id,x,z,w] of apartments){
    const key=apartmentKey(id)
    const room=makeWing(key,id+' 号公寓',x,z,w,12.07,5,null,id,rooms[key])
    if(id===5){
      room.interiorUnknown=true
      room.facadeCells=room.cells
      room.cells=[]
      room.views=Object.fromEntries(Object.entries(room.views).filter(([view])=>view==='entry'||view.startsWith('floor')))
      room.views.entry=[room.name+'入口内侧（内部布局未知）',...room.views.entry.slice(1)]
      for(let level=0;level<room.levels;level++)room.views['floor'+level]=[room.name+' · '+(level+1)+' 层（内部布局未知）',...room.views['floor'+level].slice(1)]
    }
    install(room)
  }
  for(const args of services)install(makeWing(...args))
}
export function stairZone(stairs,x,z){
  const {start,mid=0,dir=1,run,count,landing}=stairs
  const t=(x-start)*dir
  return t>0&&t<run*count+landing&&Math.abs(z-mid)<1.86
}
export function onStairs(room,x,z,level){
  const {dir=1,mid=0,turn,start,count,run,landing}=room.stairs
  const dz=(z-mid)*dir
  if(Math.abs(dz)>1.47||Math.abs(dz)<.44&&(x-turn)*dir<0||(x-start)*dir>run*count+landing-.38)return false
  return dz>=0?level<room.levels-1:level>0
}
export function wingName(room,x,z,level){
  const {hall,left,north,offset}=room.plan
  const title=room.name+' · '+(level+1)+' 层'
  if(Math.abs(z-hall)<=1.13)return title+'走廊'
  if(z<north&&room.stairs&&x<left+7.28)return title+'楼梯间'
  if(z>hall&&Math.abs(x-offset)<2.08)return title+'门厅'
  return room.cells.find(c=>c.level===level&&Math.abs(z-c.z)<=c.d/2&&Math.abs(x-c.x)<=c.w/2)?.label??title
}
