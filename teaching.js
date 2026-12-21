import {entry,bench,lamp} from './details.js'
import {seeded} from './model.js'

const {PI,cos,sin}=Math
const motto=['为学生一生奠基','为民族未来负责']

function arcade(b,env,x,z,length,width,yaw=0,roof=false){
  const {m,box,group}=b
  group(x,0,z,yaw,()=>{
    const bays=Math.max(1,Math.round(length/4.46))
    for(let j=0;j<4;j++){
      const y=j*3.72
      box(0,y+3.573,0,width+.27,.292,length+.27,m.facade)
      for(const d of [-1,1]){
        box(d*width*.5,y+1.019,0,.141,.14,length,m.facade)
        box(d*width*.5,y+.522,0,.107,.83,length,m.facade)
        if(j===0)continue
        for(let i=0;i<bays;i++){
          const z=(i+.5-bays/2)*length/bays
          box(d*(width*.5+.064),y+.58,z,.065,.392,length/bays-.533,m.metalPanel)
        }
      }
    }
    for(let i=0;i<=bays;i++)for(const d of [-1,1]){
      const Z=(i/bays-.5)*length,X=d*width/2
      box(X,7.445,Z,.356,14.89,.41,m.facade)
      box(X,.331,Z,.389,.66,.452,m.granite)
    }
    if(roof){
      for(const d of [-1,1]){
        const slope=box(d*width*.276,15.43,0,width*.61,.184,length+1,m.terracotta)
        slope.rotation.z=-d*.34
        box(d*width*.564,14.963,0,.127,.24,length+1.06,m.trim)
      }
      box(0,15.946,0,.23,.22,length+1.24,0x99372c)
    }else box(0,14.948,0,width+.56,.138,length+.55,m.steel)
  })
  for(const d of [-1,1]){
    if(yaw)env.block(x,z+d*width*.5,length,.34)
    else env.block(x+d*width*.5,z,.34,length)
  }
}

function block(b,env,x,z,width,labs,middle){
  const {m,box,group,sign,cylinder}=b
  const facade=m.facade
  const d=Math.sign(x)
  group(x,0,z,0,()=>{
    box(0,7.46,1.53,width,14.92,10.2,facade)
    box(0,14.943,0,width+.83,.334,14.37,m.facade)
    box(0,15.127,0,width-.23,.063,13.21,m.masonry)
    for(const edge of [-1,1]){
      // The north parapet sits behind the two rooftop motto boards.
      const edgeZ=!middle&&edge<0?-6.46:edge*6.764
      box(0,15.31,edgeZ,width+.18,.41,.227,facade)
      box(0,15.542,edgeZ,width+.38,.071,.328,m.trim)
      box(edge*(width*.5-.021),15.31,0,.212,.41,13.305,facade)
      box(edge*(width*.5-.021),15.542,0,.304,.071,13.266,m.trim)
    }
    box(0,.324,1.53,width+.14,.65,10.35,m.granite)
    const bays=15,bay=width/bays
    for(const side of [-1,1]){
      group(0,0,side*6.683,side===1?0:PI,()=>{
        if(side<0&&middle){
          for(let f=0;f<4;f++){
            const y=f*3.72
            box(0,y+3.565,-1.62,width,.31,3.4,m.facade)
            box(0,y+.354,.005,width,.708,.172,m.facade)
            box(0,y+.714,.005,width,.046,.246,m.granite)
            for(const h of [.813,.963,1.119])box(0,y+h,0,width,.04,.04,m.steel)
            env.ribbon(b,0,y+1.954,-3.06,width-.74,1.836,bays,f)
            for(let i=0;i<bays;i++){
              const u=bay*(i-(bays-1)/2)
              box(u,y+2,-3.013,.38,2.06,.087,m.plaster)
              box(u,y+1.022,-.016,.049,.719,.061,m.steel)
              if(i%3===1){
                box(u,y+1.292,-2.966,1.29,2.617,.104,0x40565b)
                box(u,y+1.77,-2.894,.866,.687,.042,m.window)
              }
            }
          }
          for(let i=0;i<=bays;i++){
            const X=(i-bays/2)*bay
            box(X,7.404,0,.456,14.81,.465,m.facade)
            box(X,7.406,-3,.617,14.812,.296,m.facade)
          }
          return
        }
        if(side<0)box(0,7.45,-1.582,width,14.9,3.05,m.facade)
        for(let f=0;f<4;f++){
          const y=2.076+3.72*f
          env.ribbon(b,0,y,0,width-.77,2.101,bays,f+(labs?1:0))
          box(0,y-1.106,.011,width-.308,.162,.47,m.facade)
          box(0,y+1.594,.06,width+.414,.178,.768,m.facade)
          box(0,y+1.462,.24,width+.198,.089,.293,m.granite)
          box(0,y+1.115,.045,width-.467,.093,.366,m.trim)
        }
        for(let i=0;i<=bays;i++){
          const X=(i-bays/2)*bay
          box(X,7.449,.044,i%3?.984:1.36,14.916,i%3?.199:.347,facade)
          if(!middle)box(X,1.863,.189,1.199,3.71,.076,m.terracotta)
        }
        for(const l of [-1,1])for(let f=0;f<4;f++){
          if(!middle&&side<0)continue
          b.part('Condenser',bay*5.5*l,f*3.72+1.157,.371)
        }
      })
      group(side*(width*.5+.044),0,0,side*PI/2,()=>{
        for(let f=0;f<4;f++){
          env.ribbon(b,0,2.04+3.72*f,0,6.63,2.069,2,f)
          for(const X of [-3.34,0,3.34])box(X,2.05+3.72*f,.01,.474,2.19,.134,m.facade)
        }
      })
    }
    if(!middle){
      box(0,15.8,-6.75,width-.2,1.885,.207,m.red)
      const phrase=motto[d>0?0:1].split('').join('　')
      sign(phrase,d*16-x,15.84,-6.89,17,1.52,'#ffe6a4','','Microsoft YaHei',true).rotation.y=PI
      for(let i=-7;i<=7;i++)box(i*bay,15.83,-6.44,.057,2.051,.051,m.steel)
    }
    const offset=middle?d*23-x:0
    const title=middle?(d<0?'中楼  ·  西':'中楼  ·  东'):labs?'实 验 楼':'高三教学区'
    box(offset,7.564,7.03,7.69,15.127,1.64,m.facade)
    for(const side of [-1,1]){
      box(offset+side*3.541,9.741,7.926,.38,10.396,.236,m.trim)
      box(offset+side*3.296,9.741,7.869,.073,10.396,.087,m.granite)
    }
    for(const f of [1,2,3]){
      const y=f*3.72+2.18
      env.ribbon(b,offset,y,7.868,5.89,2.066,3,1)
      box(offset,y-1.091,7.918,6.139,.124,.421,m.trim)
      box(offset,y+1.082,7.899,6.139,.107,.36,m.facade)
      for(let i=-1;i<=1;i++)box(offset+i*1.91,y,7.936,.059,2.086,.082,m.steel)
    }
    entry(b,offset,7.91,5.08,title)
    box(offset,15.77,4.03,7.78,1.42,7.68,m.facade)
    box(offset,16.56,4.03,8.12,.22,7.96,m.trim)
    box(offset,16.382,7.883,7.858,.101,.139,m.granite)
    if(middle&&d<0){
      box(offset+4.12,1.95,7.04,.887,.451,.096,0x245374)
      sign('高一（6）班',offset+4.12,1.95,7.098,.809,.29,'#f1f5f9')
    }
    for(const X of [-width*.37,width*.37]){
      box(X,15.92,0,4.91,1.517,3.44,m.facade)
      box(X,16.716,0,5.07,.102,3.592,m.trim)
      for(let j=0;j<3;j++){
        const u=X-1.3+j*1.3
        cylinder(u,16.972,0,.318,.674,m.steel,.364,10)
        cylinder(u,17.304,0,.374,.144,m.granite,.374,10)
        cylinder(u,17.434,0,.498,.144,m.steel,.06,10)
      }
    }
    for(const side of [-1,1]){
      const X=side*(width/2-1.066)
      cylinder(X,7.516,6.96,.07,14.96,m.steel,.07,9)
    }
  })
  env.block(x,z,width+.91,14.213)
  env.block(middle?d*23:x,z+7.39,7.73,1.14)
  for(const side of [-1,1])env.block((middle?d*23:x)+side*3.02,z+9.45,.43,.43)
}

function cloister(b,env,z){
  const {box,group,m,sign}=b
  group(0,0,z,0,()=>{
    box(0,9.287,0,10.4,11.146,13.453,m.facade)
    for(const d of [-1,1]){
      box(d*4.848,1.88,0,.622,3.76,13.19,m.facade)
      group(0,0,d*6.84,d>0?0:PI,()=>{
        box(0,9.369,0,8.407,11.163,.63,m.wallGlass)
        for(let i=-3;i<=3;i++)box(i*1.179,9.409,.376,.059,11.123,.112,m.steel)
        for(let i=0;i<7;i++)box(0,3.935+i*1.767,.389,8.545,.07,.13,m.steel)
        box(0,3.705,.623,10.689,.453,1.438,m.facade)
        if(z===60&&d<0){
          box(0,6.986,.68,10.34,6.15,.72,m.steel)
          box(0,6.986,1.05,9.925,5.787,.068,m.led)
          sign('徐 沟 中 学',0,8.86,1.112,6.894,1.45,'#ffa65d','','STKaiti',true)
          sign(motto[0]+'，',.54,7.16,1.112,9,1.31,'#ffdfaa','','Microsoft YaHei',true)
          sign(motto[1],0,5.62,1.112,7.9,1.31,'#ffdfaa','','Microsoft YaHei',true)
        }else sign(z>80?'中　楼':'北　楼',0,4.727,.443,4.386,1.012,'#f7dfbe','','STKaiti')
      })
      env.block(d*4.848,z,.632,13.2)
    }
    for(let i=-2;i<=2;i++)box(0,3.559,i*2.44,2.54,.11,.314,m.light)
    box(0,15.162,0,10.953,.532,14.145,m.facade)
    box(0,15.471,0,11.195,.117,14.463,m.steel)
    box(0,0,0,9.165,.054,13.799,m.tile)
  })
}

function garden(b,env,x,z,name){
  const {m,box,sign,rod,ball,group,cylinder}=b
  const rand=seeded(name.charCodeAt(0))
  for(let j=0;j<3;j++){
    const X=x+(j-1)*16
    box(X,.136,z,12,.276,10,m.masonry)
    box(X,.287,z,11.6,.061,9.55,m.lawn)
    for(let i=0;i<6;i++)env.hedges.push([X-5+i*2,z+4,1.21+rand()*.292])
    if(name==='竹苑'){
      for(let i=0;i<17;i++){
        const dx=X+rand()*8-4,dz=z+rand()*4-2
        const h=4+rand()*3.6,l=rand()-.5
        rod([dx,.3,dz],[dx+l,h,dz],.057,0x56753a,.028,7)
        for(let k=0;k<5;k++){
          const y=h*(.38+k*.146),theta=k*2.57+rand()*PI
          const end=[dx+l+.81*cos(theta),y+.38,dz+.81*sin(theta)]
          rod([dx+l*y/h,y,dz],end,.018,0x547739,.009,4)
          for(let f=-1;f<=1;f++){
            const leaf=ball(end[0]+f*.09,end[1]+f*.064,end[2],.086,0x54792a,5)
            leaf.scale.set(.72,4.265,.52);leaf.rotation.set(theta*.4,.311,f*.77)
          }
        }
      }
    }else{
      env.tree(X+1.73,z-.01,6.94+rand()*3)
      env.tree(X-3.46,z-2.19,5+rand()*2.1)
    }
    // Raised beds have continuous paths both in front and behind.
    env.block(X,z,11.9,9.91)
  }
  group(x,0,z+5.569,0,()=>{
    box(0,.531,0,2.43,1.056,.529,m.masonry,.186)
    sign(name,0,.604,.277,1.72,.706,'#8b1714','','STXingkai')
  })
  env.block(x,z+5.59,2.37,.561)
  bench(b,x-12.5,z+5.95)
  env.block(x-12.5,z+5.95,2.09,.543)
}

export function westClassrooms(b,env){
  block(b,env,-34.774,100,59.59,false,true)
  return b.root
}

export function northLabs(b,env){
  block(b,env,34.774,60,59.59,true,false)
}
export function eastClassrooms(b,env){
  block(b,env,34.774,100,59.59,false,true)
}
export function seniorClassrooms(b,env){
  block(b,env,-34.774,60,59.59,false,false)
}

export function teaching(b,env){
  const {m,box}=b
  for(const z of [100,60])cloister(b,env,z)
  for(const [z,l] of [[79.798,26.342],[119.12,24.82]]){
    // Upper bridges span both gardens. The ground-floor openings on the sides
    // are deliberately kept clear for the walk from lobby to classrooms.
    b.group(0,0,z,0,()=>{
      box(0,.009,0,8.55,.023,l,m.tile)
      for(let j=1;j<=4;j++){
        box(0,j*3.72-.115,0,8.546,.235,l,m.facade)
        if(j<4)for(const d of [-1,1])box(d*4.046,j*3.72+.507,0,.211,1.052,l,m.facade)
      }
      for(let i=0;i<6;i++)for(const d of [-1,1]){
        const Z=(i-2.5)*(l/5.75)
        box(d*4.061,7.442,Z,.432,14.886,.479,m.facade)
        env.block(d*4.061,z+Z,.44,.49)
      }
      for(const d of [-1,1]){
        box(d*2.261,15.585,0,4.871,.187,l+.476,m.terracotta).rotation.z=-d*.305
        box(d*4.514,14.858,0,.234,.176,l+.68,m.trim)
      }
      box(0,16.316,0,.259,.237,l+.52,0xa24734)
      for(let j=-2;j<=2;j++)box(0,3.411,j*4.787,1.384,.134,.301,m.light)
    })
    for(const d of [-1,1]){
      const north=z<96
      const name=north?d<0?'梅园':'兰园':d<0?'菊园':'竹苑'
      garden(b,env,d*36,north?79.31:119.55,name)
      lamp(b,env,d*8.5,z)
    }
  }
  for(const d of [-1,1]){
    arcade(b,env,d*66.448,96.18,79.21,3.35)
    arcade(b,env,d*59.48,134.131,14.07,3.35,PI/2)
    for(const z of [52,100,135]){
      box(d*66.4,7.767,z,4.908,15.534,5.546,m.facade)
      box(d*66.4,15.606,z,5.171,.171,5.796,m.trim)
      env.block(d*66.4,z,4.901,5.531)
    }
  }
}
