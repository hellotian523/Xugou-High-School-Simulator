import * as T from 'three'
import {rooms,floorAt} from './campus.js'

const pi=Math.PI,metal=0x647478,paint=0xacc4bf,stone=0x7a7873
export function entranceHall(b,key,lamp,block){
  const {box,group,sign,plane,rod,cylinder,m}=b
  const hall=key==='hall',books=key==='books',office=key==='office'
  const {site}=rooms[key],stairs=rooms[key].entryStairs??rooms[key].stairs,low=.13-site[1]
  const pane=new T.MeshStandardMaterial({color:0xc5e6e6,metalness:.43,roughness:.13,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide})
  function plant(x,z){
    block(x,z,.542,.542)
    group(x,low,z,0,()=>{
      b.shade(0,0,1.38,1.179)
      cylinder(0,.279,0,.186,.558,0x934b35,.271)
      cylinder(0,.547,0,.284,.068,0xb96043)
      cylinder(0,.581,0,.247,.022,0x503931)
      for(let j=0;j<23;j++)group(0,0,0,j*2.4,()=>{
        const h=.41+.489*(1-j/23),r=.193+.264*j/23
        rod([0,.54,0],[r*.595,.588+h*.62,0],.008,0x4e7438)
        const leaf=new T.PlaneGeometry(1,1,12,2),p=leaf.attributes.position
        for(let i=0;i<p.count;i++){
          const t=p.getX(i)+.5,u=p.getY(i),bend=Math.sin(t*pi)
          p.setXYZ(i,r*(.29+.771*t),.581+h*(.376+.513*t+.303*bend)-.037*Math.abs(u),u*.132*bend)
        }
        leaf.computeVertexNormals()
        const mat=b.mat([0x44682e,0x376633,0x669647][j%3])
        mat.side=T.DoubleSide
        b.put(leaf,mat,0,0,0)
      })
    })
  }
  function door(x,z,yaw,width,h){
    group(x,low,z,yaw,()=>{
      const w=Math.min(1.28,width/2-.17),side=width/2-w
      const frame=hall?0xd3a145:metal
      box(0,h/2+1.31,0,width,h-2.62,.175,m.plaster)
      sign('安 全 出 口',0,2.795,.094,.955,.226,'#f5fffa','#187554','Microsoft YaHei',true)
      box(0,2.582,0,width,.091,.097,frame)
      plane(0,2.399,0,width,.329,pane)
      for(const d of [-1,1]){
        for(const a of [w,width/2])box(d*a,1.31,0,.075,2.625,.096,frame)
        plane(d*(w+side/2),1.127,0,side,2.211,pane)
        group(d*w,0,0,d*pi/2,()=>{
          const u=-d*w/2
          plane(u,1.139,0,w,2.19,pane)
          box(-d*w,1.13,0,.067,2.212,.081,frame)
          box(u,1.181,.057,w,.087,.011,0xa93a36)
          rod([-d*(w-.122),.804,.098],[-d*(w-.122),1.441,.098],.021,m.steel)
          for(const y of [.82,1.425])rod([-d*(w-.122),y,.092],[-d*(w-.122),y,.021],.014,m.steel)
          for(const y of [.116,2.182])box(u,y,0,w,.152,.087,frame)
        })
      }
      box(0,2.247,0,width,.083,.088,frame)
      box(0,.008,.757,2.329,.014,1.192,0x6c3b30)
      for(let k=-8;k<=8;k++)box(0,.019,.757+k*.063,2.303,.008,.021,0x875142)
    })
  }
  function wall(x,z,w,d,y,h){
    box(x,y+h/2,z,w,h,d,m.plaster)
    box(x,y+.566,z,w+.018,1.132,d+.018,hall||office?m.facade:paint)
    box(x,y+1.146,z,w+.036,.033,d+.036,metal)
    box(x,y+.069,z,w+.042,.138,d+.042,stone)
  }
  function landing(x,z,w,d,y,h){
    box(x,y-.078,z,w,.156,d,m.tile)
    box(x,y+h+.086,z,w,.172,d,m.plaster)
    box(x,y+h-.062,z,1.304,.127,.354,metal)
    box(x,y+h-.134,z,1.256,.022,.299,lamp)
    for(let i=-4;i<=4;i++)box(x+i*.133,y+h-.157,z,.012,.03,.316,m.trim)
  }
  function board(text,x,y,z,yaw,width=1.746){
    group(x,y,z,yaw,()=>{
      box(0,0,0,width,.491,.062,metal,.008)
      sign(text,0,.002,.033,width-.056,.433,'#fffcf4','#24545a')
    })
  }
  if(hall){
    plant(-2.953,22.668)
    plant(3.017,22.633)
    landing(0,21.211,7.506,4.422,0,4.05)
    for(const d of [-1,1])wall(d*3.708,21.166,.174,4.388,0,4.05)
    wall(-2.613,23.382,2.207,.163,0,4.05)
    wall(3.61,23.382,.205,.163,0,4.05)
    door(1,23.382,pi,5.016,4.05)
    box(0,3.664,19,7.46,.774,.158,m.plaster)
    board('← 取餐区　　就餐区 ↑',0,3.584,19.125,0,3.137)
    board('南  门',0,3.584,18.875,pi)
    board('节约粮食　按需取餐',-3.569,1.914,21.35,pi/2,2.652)
    for(const d of [-1,1]){
      box(d*3.311,.014,21.129,.086,.013,4.162,0x746452)
      for(let k=0;k<4;k++)group(d*2.517,.016,19.589+k*.896,d<0?0:pi,()=>{
        for(const t of [-1,1])box(.082*t,0,0,.228,.012,.048,0x476968).rotation.y=t*.645
      })
    }
    return
  }
  if(office){
    box(2.14,low-.078,0,4.28,.156,14.63,m.tile)
    box(2.14,3.421,0,4.28,.167,14.63,m.plaster)
    // Double-height hall with a recessed upper gallery around the stair opening.
    function rail(x,z,length,angle){
      group(x,0,z,angle,()=>{
        box(0,-.102,-.379,length,.246,.86,m.facade)
        box(0,-.232,.038,length,.056,.073,stone)
        for(const y of [.076,.943])box(0,y,0,length,.067,.069,metal)
        box(0,1.016,0,length,.081,.11,0x594439)
        const n=Math.ceil(length/.159)
        for(let i=0;i<=n;i++)box((i/n-.5)*length,.511,0,.028,.978,.033,0x405853)
      })
    }
    for(const d of [-1,1]){
      wall(.144,d*4.409,.17,5.814,low,3.68)
      if(d<0)wall(4.28,-4.41,.184,5.821,low,3.68)
      else{
        wall(4.28,1.715,.184,.43,low,3.68)
        wall(4.28,5.55,.184,3.54,low,3.68)
        box(4.28,low+3.07,2.855,.184,1.22,1.85,m.plaster)
      }
      wall(2.17,d*7.286,4.293,.166,low,3.68)
      box(2.14+d*2.051,1.642,-1.195,.166,3.472,12.24,m.facade)
      box(2.14,1.642,d*7.256,4.28,3.472,.165,m.facade)
      rail(2.14+d*1.286,-1.113,12.187,-d*pi/2)
      rail(2.14,d>0?4.971:-6.416,2.565,d>0?pi:0)
      for(const z of [-5.17,-2.592,0,2.592,5.17]){
        const x=2.14+d*.931
        box(x,3.297,z,.282,.079,.282,metal)
        box(x,3.247,z,.227,.03,.227,lamp)
      }
      plant(.75,d*6.654)
    }
    door(.059,0,pi/2,3,3.68)
    board('← 校史　　办公 ↑　　沙盘 →',4.167,low+3.02,0,-pi/2,2.806)
  }else if(books){
    plant(-19.902,-4.007)
    landing(-17.77,-2.946,5.35,3.452,low,3.751)
    wall(-17.77,-4.663,5.354,.172,low,3.751)
    group(-17.487,low,-4.548,0,()=>{
      box(0,1.749,.037,3.938,3.499,.094,0x1e504a)
      sign('徐沟中学图书馆',0,2.122,.105,3.284,.441,'#f7e5bb','','STKaiti')
      sign('XUGOU HIGH SCHOOL LIBRARY',0,1.717,.107,2.135,.097,'#e3d5ad')
      for(const s of [-1,1])for(let j=0;j<4;j++)
        box(s*(1.654+j*.11),1.754,.114,.068,3.506,.146,m.wood)
      box(0,.492,.436,3.682,.979,.628,m.wood)
      for(let j=-21;j<=21;j++)box(j*.083,.497,.771,.032,.904,.057,0x925f43)
      box(0,1.031,.446,3.851,.106,.747,m.limestone)
      box(0,.571,.806,1.729,.491,.059,0x1e504a)
      sign('咨 询 服 务',0,.574,.843,1.456,.334,'#ffefd2','','STKaiti')
      box(-.658,1.303,.433,.519,.358,.085,m.black)
      box(-.658,1.097,.443,.271,.054,.161,m.steel)
      for(let j=0;j<3;j++)box(1.074,1.11+j*.051,.419,.417,.049,.26,[0x894438,0xe2c16f,0x477978][j])
      for(const s of [-1,1]){
        cylinder(1.218*s,3.441,.692,.011,.609,m.steel)
        box(1.218*s,3.139,.692,.746,.087,.17,lamp)
      }
    })
    block(-17.487,-4.107,3.836,.787)
    for(const d of [-1,1])wall(-15.104,-2.946+d*1.36,.181,.723,low,3.751)
    box(-15.104,low+3.114,-2.946,.181,1.274,2.01,m.plaster)
    wall(-19.331,-1.223,2.205,.161,low,3.751)
    door(-20.442,-2.951,pi/2,3.407,3.751)
    board('阅览　↑　　借阅 2F  →',-15.244,low+2.857,-2.946,-pi/2,2.684)
  }
  const {start,flights,count,run,landing:gap}=stairs
  const length=count*run,w=books?3.123:3,h=books?3.752:3.36
  const delta=-low/flights,end=books?7.534:11.82
  group(books?-16.661:0,0,0,books?-pi/2:0,()=>{
    const height=t=>(books?floorAt(key,-16.661,t):floorAt(key,t,0))-site[1]
    for(let j=0;j<flights;j++){
      const a=start+j*(length+gap),b=a+length,c=j===flights-1?end:b+gap
      const base=height(a),y=height(b)
      for(let k=0;k<count;k++){
        const x=a+(k+.5)*run,floor=height(x)
        box(x,floor-.133,0,run+.002,.266,w,m.tile)
        box(x-run*.477,floor-.058,0,.019,.117,w-.103,stone)
        for(const dx of [.034,.063])box(x-run*.5+dx,floor+.005,0,.014,.013,w-.167,metal)
      }
      box((b+c)/2,y-.082,0,c-b,.164,w,m.tile)
      const mid=(a+b)/2
      box(mid,(base+y)/2+h+.082,0,Math.hypot(delta,length)+.052,.191,w+.03,m.plaster).rotation.z=Math.atan2(delta,length)
      box((b+c)/2,y+h+.08,0,c-b+.071,.19,w,m.plaster)
      box(mid,base+delta/2+h-.092,0,.321,.062,1.162,lamp).rotation.z=Math.atan2(delta,length)
      for(const d of [-1,1]){
        const z=d*w/2,rail=z-d*.183
        box(mid,(base+y)/2+h*.5,z,length+.001,h+delta+.084,.16,m.plaster)
        const closed=!books||j<flights-1||d===1
        if(closed)wall((b+c)/2,z,c-b,.16,y,h)
        for(const [dy,thick,color] of [[.578,1.155,office?m.facade:paint],[1.156,.036,metal],[.067,.142,stone]]){
          const trim=box(mid,base+delta/2+dy,z,length,thick,.185,color)
          trim.geometry.applyMatrix4(new T.Matrix4().makeShear(delta/length,0,0,0,0,0))
        }
        rod([a,base+.945,rail],[b,y+.945,rail],.035,m.wood)
        if(closed)rod([b,y+.945,rail],[c,y+.945,rail],.035,m.wood)
        for(const t of [a+.062,mid,b-.062]){
          const fy=height(t)
          rod([t,fy+.796,rail],[t,fy+.933,rail],.014,m.steel)
          rod([t,fy+.796,rail],[t,fy+.796,z],.014,m.steel)
        }
        if(closed)for(const f of [.12,.817])cylinder(b+(c-b)*f,y+.493,rail,.018,.91,metal)
      }
      const level=books||j===1?'2F':j===3?'3F':'↑'
      if(!office||j===0)board(level,(b+c)/2,y+1.968,w/2-.139,pi,Math.min(.819,c-b+.081))
      if(j===flights-1&&books){
        wall(end,0,.147,w,0,h)
        board('← 开架借阅室',end-.131,1.795,0,-pi/2,2.085)
      }
    }
  })
}
