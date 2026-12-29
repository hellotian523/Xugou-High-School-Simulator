import {Matrix4} from 'three'
import {jinheHeight as height} from './campus.js'

const rail=0x215142,wood=0x713b27,north=-6.644

// The same landing connects two flights. The west flight climbs towards -Z.
export function teachingStairs(b,stair,level,block,lamp,glass){
  const {box,rod,plane,sign,cylinder,m}=b
  const {x,start,turn,west,east,count,last}=stair
  const main=last===3,half=height/2,span=start-turn,run=span/count,rise=half/count
  const width=east-west,mid=(west+east)/2,depth=start-north,back=north+.16
  if(!m.stairTile){
    m.stairTile=m.facade.clone()
    m.stairTile.color.setHex(0xe8dec5)
    m.stairTile.userData.tile=1.42
  }
  const skirt=m.stairTile
  for(const edge of [west+.08,east-.08]){
    const z=(north+start)/2
    box(edge,half,z,.16,height,depth,main&&edge>x?m.facade:m.plaster)
    block(edge,z,.16,depth)
  }
  block(mid,north+.08,width,.16)
  if(main){
    box(mid,half,north+.08,width-.32,height,.16,m.plaster)
    box(west+.08,1.725,start-.117,.368,3.45,.258,m.facade)
    box(west+.08,1.913,start+.029,.261,.269,.038,m.granite)
    sign(String(level+1),west+.08,1.913,start+.051,.233,.239,'#f8faff','#142f55','Georgia')
    if(!level)binBay(b,x,east-.16,start)
  }else{
    // View 62 has a tall opening over the landing and a second sill above it.
    const panel=width-.32,opening=panel-.64,z=north+.08,windowX=mid-.12
    const sill=half+.3,windowHeight=level?height-.27-sill:2.36,base=level?sill+2.36-height:0
    box(mid,(sill+base)/2,z,panel,sill-base,.16,m.plaster)
    const y=sill+windowHeight/2
    // The east jamb sits inside the end pier of the retained north elevation.
    box(mid-panel/2+.1,y,z,.2,windowHeight,.16,m.plaster)
    box(mid+panel/2-.22,y,z,.44,windowHeight,.16,m.plaster)
    plane(windowX,y,z,opening,windowHeight,glass)
    for(let i=-2;i<=2;i++)box(windowX+i*opening/4,y,z,.049,windowHeight,.091,rail)
    for(const h of [0,.68,1])box(windowX,sill+h*windowHeight,z,opening,.055,.091,rail)
    box(windowX,sill,back,opening+.123,.068,.284,m.granite)
    if(!level){
      box((x+east)/2,1.725,start-.08,east-x,3.45,.16,m.plaster)
      box((x+east)/2,.577,start+.012,east-x,1.154,.024,skirt)
      box((x+east)/2,.061,start+.029,east-x,.122,.018,m.granite)
    }
  }
  if(level===last){
    const from=west+.16,to=x+.09,posts=Math.ceil((to-from)/.138)
    for(const h of [.155,1.04])rod([from,h,start],[to,h,start],h>1?.042:.024,h>1?wood:rail)
    for(let j=1;j<posts;j++)box(from+j*(to-from)/posts,.52,start,.026,1.04,.026,rail)
    cylinder(mid,3.39,(start+turn)/2,.19,.12,lamp)
    return
  }
  const landing=turn-back
  box(mid,half-.13,back+landing/2,width-.32,.26,landing,m.tile)
  box(mid,half+.076,back+.014,width-.32,.152,.028,m.granite)
  if(main)box(mid,half+.572,back+.009,width-.32,1.144,.018,skirt)
  for(const side of [-1,1]){
    const wall=side<0?west+.16:east-.16,post=x+side*.09,handle=wall-side*.134
    const y0=side<0?0:height,inner=x+side*.041,cx=(inner+wall)/2,w=Math.abs(inner-wall)
    const slope=new Matrix4().makeShear(0,0,0,0,0,side*half/span)
    function sloped(u,h,a,c,material){
      box(u,(y0+half)/2+h,(start+turn)/2,a,c,span,material).geometry.applyMatrix4(slope)
    }
    sloped(cx,-.144,w,.238,m.plaster)
    sloped(wall-side*.01,.56,.02,1.15,skirt)
    box(wall-side*.01,half+.56,back+landing/2,.02,1.15,landing,skirt)
    for(let j=0;j<count;j++){
      const z=start-(j+.5)*run,y=y0-side*rise*(j+.5),top=y+rise/2
      box(cx,top-.12,z,w,.16,run,m.granite)
      box(cx,top-.021,z,w+.008,.042,run,m.tile)
      for(const t of [.028,.059])box(cx,top+.001,z-side*(run/2-t),w-.04,.003,.012,m.black)
      box(wall-side*.024,top+rise/2,z,.048,rise,run,m.granite)
      for(const t of [-.25,.25]){
        const h=y+side*t*rise+1.04
        box(post,(top+h)/2,z+t*run,.028,h-top,.028,rail)
      }
      if(j%3===0)rod([wall,y+1.032,z],[handle,y+1.032,z],.026,rail)
    }
    for(const [u,h,r,color] of [[post,1.04,.044,wood],[post,.204,.023,rail],[handle,1.04,.037,wood]]){
      rod([u,y0+h,start],[u,half+h,turn],r,color)
    }
    rod([handle,half+1.04,turn],[handle,half+1.04,turn-.26],.037,wood)
    rod([handle,half+1.04,turn-.26],[wall,half+1.04,turn-.26],.037,wood)
    for(const [y,z] of [[y0,start],[half,turn]])box(post,y+.52,z,.064,1.04,.064,rail)
  }
  rod([x-.09,half+1.04,turn],[x+.09,half+1.04,turn],.044,wood)
}

// The return flight passes above the bins. Its clearance is handled by the stair
// movement bounds, so a full-height collision box here would block that flight.
function binBay(b,x,east,start){
  const {box,sign,m}=b,w=(east-x)/3
  box(x+w*1.5,.575,start-1.09,w*3,1.15,.14,m.stairTile)
  box(x+w*1.5,1.16,start-1.09,w*3,.048,.18,m.granite)
  for(let i=0;i<3;i++){
    const u=x+w*(i+.5),z=start-.43,color=i?0x354353:0x13636c
    for(const a of [-1,1])for(const d of [-1,1])box(u+a*.25,.079,z+d*.21,.063,.158,.077,m.black)
    box(u,.557,z,w-.149,.88,.61,color)
    box(u,1.025,z,w-.087,.082,.674,color)
    box(u,1.038,z+.341,.29,.045,.067,m.black)
    sign(i?'其他垃圾':'可回收物',u,.723,z+.309,.423,.158,'#20282e','#e9ece9')
  }
}
