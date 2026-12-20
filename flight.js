import {anchors,places} from './campus.js'

const $=s=>document.querySelector(s)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const lightNames=['晨光','晴昼','夕照','晚自习','夜色']
export function birdView(stage,app,{freeze,walk,select,toast}){
  const overlay=$('#atlas'),hud=$('#hud')
  const pointers=new Map()
  let game=null
  const loc=$('#locator')
  let view=null,names=true,location,labelWidth=0,phase=0,span=0,dirty=true
  const pins=places.map(([name,detail],i)=>{
    const pin=document.createElement('button')
    pin.title='前往'+name+' · '+detail
    pin.className='pin'
    pin.textContent=name
    pin.onclick=()=>{end(false);select(i)}
    $('#pins').append(pin)
    return pin
  })
  function home(){
    const portrait=innerWidth/innerHeight
    view={angle:0,tilt:1.061,radius:Math.max(649,505/portrait),cx:10,cz:15}
    dirty=true
  }
  function open(point,lighting,session=null){
    if(view)return
    freeze()
    phase=lighting
    names=true
    game=session
    overlay.hidden=!!game;hud.hidden=true
    location=point
    if(game)view=game.view
    else home()
    update()
    stage.focus({preventScroll:true})
  }
  function end(back=true){
    pointers.clear();view=null
    overlay.hidden=true;hud.hidden=!!game;game=null
    stage.style.cursor='grab'
    if(back)walk()
    stage.focus({preventScroll:true})
  }
  function update(){
    dirty=true
    if(game)return
    $('#labels').textContent=names?'隐藏地名':'显示地名'
    $('#labels').setAttribute('aria-pressed',String(names))
    $('#hour').textContent=lightNames[phase]
    $('#overhead').textContent=view.tilt>1.53?'斜俯视':'正俯视'
    $('#pins').hidden=!names
    loc.hidden=!names
  }
  function zoom(k){
    view.radius=clamp(view.radius*k,59,Math.max(921,745*innerHeight/innerWidth))
    dirty=true
  }
  function center(x,z){
    view.cx=clamp(x,-178,204)
    view.cz=clamp(z,-265,204)
    dirty=true
  }
  function draw(state,time){
    const pose={...state,x:0,z:0,room:null,time,aerial:view,phase}
    app.render(pose)
    if(game)return
    if(!dirty&&labelWidth===innerWidth)return
    dirty=false;labelWidth=innerWidth
    $('#orient i').style.transform='rotate('+view.angle+'rad)'
    if(!names)return
    const small=innerWidth<650,hit=[]
    const place=(el,p,check)=>{
      const w=check?el.textContent.length*(small?12:14)+24:14
      if(!p||p.x<w/2+3||p.x>innerWidth-w/2-3||p.y<19||p.y>innerHeight-16||
        check&&((p.y<92&&(p.x<218||p.x>innerWidth-133))||
        p.y>innerHeight-(small?78:98)&&Math.abs(p.x-innerWidth/2)<207||
        p.x>innerWidth-108&&Math.abs(p.y-innerHeight/2)<130||
        hit.some(([x,y,width])=>Math.abs(p.x-x)<(width+w)/2+4&&Math.abs(p.y-y)<(small?34:37)))){
        el.hidden=true
        return
      }
      el.hidden=false
      el.style.left=p.x+'px';el.style.top=p.y+'px'
      hit.push([p.x,p.y,w])
    }
    place(loc,app.project(location.x,1,location.z),false)
    for(const i of [5,2,1,0,6,9,4,13,3,11,12,7,8,10,14,15])
      place(pins[i],app.project(...anchors[i]),true)
  }
  function takePhoto(){
    if(!view)return
    walk()
    stage.toBlob(blob=>{
      if(!blob)return toast('此浏览器暂不能导出照片')
      const link=document.createElement('a')
      link.href=URL.createObjectURL(blob)
      link.download='徐沟中学·鸟瞰·'+lightNames[phase]+'.png'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),5000)
    },'image/png')
  }
  $('#airShot').onclick=takePhoto
  $('#exitView').onclick=()=>end()
  $('#orient').onclick=()=>{home();update()}
  $('#farther').onclick=()=>zoom(1.222)
  $('#nearer').onclick=()=>zoom(.81)
  $('#hour').onclick=()=>{phase=(phase+1)%lightNames.length;update()}
  $('#labels').onclick=()=>{names=!names;update()}
  $('#overhead').onclick=()=>{
    view.tilt=view.tilt>1.53?1.061:1.5706
    if(view.tilt>1.53){view.angle=0;view.cz-=28}
    else view.cz+=28
    update()
  }
  const distance=()=>{
    const [a,b]=pointers.values()
    return Math.hypot(a.x-b.x,a.y-b.y)
  }
  function pointer(e){
    if(!view)return false
    const x=e.clientX,y=e.clientY,id=e.pointerId
    if(e.type==='pointerdown'){
      stage.setPointerCapture(id)
      pointers.set(id,{x,y,moved:false})
      if(pointers.size===2){
        span=distance()
        for(const point of pointers.values())point.moved=true
      }
      return true
    }
    const prev=pointers.get(id)
    if(!prev)return true
    if(e.type==='pointerup'||e.type==='pointercancel'){
      pointers.delete(id)
      if(!prev.moved&&e.type==='pointerup'){
        if(game?.tap(x,y))return true
        const pt=app.ground(x,y)
        if(pt)center(pt.x,pt.z)
      }
    }else if(e.type==='pointermove'){
      const dx=x-prev.x,dy=y-prev.y
      if(!prev.moved&&Math.hypot(dx,dy)<4)return true
      Object.assign(prev,{x,y,moved:true})
      if(pointers.size===2){
        const next=distance()
        if(next>9&&span>9)zoom(span/next)
        span=next
      }else{
        view.angle-=dx*.005
        view.tilt=clamp(view.tilt+dy*.004,.297,1.5706)
        update()
      }
    }
    return true
  }
  stage.addEventListener('wheel',e=>{
    if(!view||game&&document.querySelector('dialog').open)return
    e.preventDefault()
    zoom(Math.exp(clamp(e.deltaY*.0013,-.201,.201)))
  },{passive:false})
  function key(k){
    if(!view)return false
    const move={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]}[k]
    if(move){
      const a=view.angle,d=view.radius*.045
      center(view.cx+d*(move[0]*Math.cos(a)+move[1]*Math.sin(a)),view.cz+d*(-move[0]*Math.sin(a)+move[1]*Math.cos(a)))
    }
    if(k==='escape'||k==='f')end()
    else if(k==='home'){$('#orient').click()}
    else if(k==='+'||k==='=')zoom(.89)
    else if(k==='-')zoom(1.12)
    else if(k==='p')takePhoto()
    else if(k==='h')$('#labels').click()
    else if(k==='t')$('#hour').click()
    else if(k==='arrowleft'||k==='arrowright'){view.angle+=k==='arrowleft'?-.078:.078;dirty=true}
    else if(k==='arrowup'||k==='arrowdown'){view.tilt=clamp(view.tilt+(k==='arrowup'?.054:-.054),.297,1.5706);update()}
    else if(!move)return false
    return true
  }
  return {open,end,draw,pointer,key,zoom,clear:()=>pointers.clear(),get active(){return !!view},resize(){dirty=true}}
}
