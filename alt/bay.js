import * as T from './three.module.min.js'
import {RoundedBoxGeometry} from './rounded.js'
const $=id=>document.getElementById(id), {sin,cos,PI}=Math, V=T.Vector3
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b)
let seed=187
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(44,1,.13,850)
const renderer=new T.WebGLRenderer({canvas:$('city'),antialias:true})
function size(){
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
 renderer.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight
 cam.updateProjectionMatrix()
}
size();onresize=size
const paper=new T.Color(0xfaf8ef), sky=new T.Color(0x92d8eb), mist=new T.Color(0xffefd2)
scene.background=paper.clone()
scene.fog=new T.FogExp2(paper,0.006)
const sun=new T.DirectionalLight(0xffe1b0,2.04)
sun.position.set(-55,73,38)
scene.add(new T.HemisphereLight(0xfffaff,0xc5aeae,1.94),sun)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
sun.shadow.mapSize.set(2048,2048)
sun.shadow.camera.left=sun.shadow.camera.bottom=-150
sun.shadow.camera.right=sun.shadow.camera.top=150
sun.shadow.camera.far=500
sun.shadow.bias=-.00035
sun.shadow.normalBias=.09
sun.position.set(-136,192,12)
sun.target.position.set(0,0,-78)
scene.add(sun.target)
sun.castShadow=true
sun.shadow.autoUpdate=false
let baked=false
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,1),pole=new T.CylinderGeometry(1,1,1,10)
function mesh(parent,geo,color,x,y,z){
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.42}))
 m.position.set(x,y,z);parent.add(m);return m
}
// Enamel two-door with chrome trim and a cream roof.
const car=new T.Group(),wheels=[]
scene.add(car)
const teal=0x08c9bb, chrome=0xe1e9db, rubber=0x182334,glass=0x214154
function part(x,y,z,w,h,d,col,r=.04){
 return mesh(car,new RoundedBoxGeometry(w,h,d,2,r),col,x,y,z)
}
part(0,.49,0,1.87,.38,3.76,0x048f8a,.18)
part(0,.78,0,1.94,.62,3.89,teal,.23)
part(0,1.24,.14,1.69,.89,2.4,glass,.32)
part(0,1.65,.15,1.56,.15,2.12,0xfff2cc,.17)
part(0,1.045,0,1.87,.037,3.57,chrome)
part(0,.32,0,1.77,.17,3.35,rubber)
part(0,.76,1.956,.49,.19,.03,0xffedb3)
part(0,.76,-1.95,1.05,.26,.04,rubber)
for(const s of [-1,1]){
 part(0,.53,s*1.927,1.89,.119,.125,chrome)
 part(s*.8,1.32,.34,.11,.62,.095,teal)
 part(s*.74,1.33,1.15,.13,.62,.146,teal).rotation.x=-.32
 part(s*.75,1.34,-.88,.112,.65,.11,chrome).rotation.x=.32
 part(s*.96,1.19,-.72,.23,.134,.15,teal)
 part(s*.974,.928,.15,.036,.04,.185,chrome)
 part(s*.69,.82,1.938,.35,.145,.056,0xf14224)
 for(const z of [-1.22,1.22]){
  const wheel=new T.Group()
  car.add(wheel);wheel.position.set(.905*s,.41,z);wheels.push(wheel)
  for(const [r,d,c,offset] of [[.405,.25,rubber,0],[.264,.03,chrome,.13],[.196,.04,glass,.14],[.14,.07,chrome,.15]]){
   mesh(wheel,new T.CylinderGeometry(r,r,d,32),c,s*offset,0,0).rotation.z=PI/2
  }
  for(let j=0;j<6;j++)mesh(wheel,new T.SphereGeometry(.022),0xfff1c9,s*.17,.17*sin(j*PI/3),.17*cos(j*PI/3))
 }
 for(const [r,c,d] of [[.181,chrome,-1.9],[.139,0xffffdf,-1.934]])
  mesh(car,new T.CylinderGeometry(r,r,.09,24),c,s*.69,.83,d).rotation.x=PI/2
}
for(let i=-4;i<=4;i++)part(i*.107,.76,-1.98,.025,.19,.025,chrome)
const shade=document.createElement('canvas');shade.width=shade.height=128
const ctx=shade.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
grad.addColorStop(0,'#102435ba');grad.addColorStop(.58,'#20263179');grad.addColorStop(1,'#26263100')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const shadow=new T.Mesh(new T.PlaneGeometry(4.5,6.7),new T.MeshBasicMaterial({transparent:true,map:new T.CanvasTexture(shade),depthWrite:false}))
shadow.rotation.x=-PI/2;shadow.position.set(.13,.055,0);car.add(shadow)

// A continuous hill surface shared by streets, buildings and wheels.
const height=z=>16+13*smooth(4,91,-z)-28*smooth(94,175,-z)
const phase={value:0},time={value:0}
const groups=new Map(),dummy=new T.Object3D()
function add(g,x,y,z,w,h,d,color,rot=0,tilt=0){
 if(!groups.has(g))groups.set(g,[])
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(tilt,rot,0);dummy.updateMatrix()
 groups.get(g).push([dummy.matrix.clone(),color])
}
const box=(...args)=>add(cube,...args)
function ground(w,d,x,z,col,dy=0){
 const g=new T.PlaneGeometry(w,d,1,Math.ceil(d))
 g.rotateX(-PI/2);g.translate(x,dy,z)
 const p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,height(p.getZ(i))+dy)
 g.computeVertexNormals()
 const m=mesh(scene,g,col,0,0,0)
 m.material=new T.MeshLambertMaterial({color:col});m.receiveShadow=true
 return m
}
const land=ground(760,297,0,-54,0xa0bd78,-.035)
const streets=[],asphalt=0x56616c
const cols=[-96,-48,0,48,96],rows=[36,-12,-60,-108,-156,-192]
for(const x of cols)streets.push(ground(12,252,x,-78,asphalt))
for(const z of rows)streets.push(ground(205,12,0,z,asphalt,.009))
const grid=new T.GridHelper(26,26,0x648d90,0x9cafae)
grid.position.y=16.075;grid.material.fog=true;grid.material.transparent=true;grid.material.depthWrite=false;scene.add(grid)
const ocean=mesh(scene,new T.PlaneGeometry(1300,1300),0x45b6bd,0,0,0)
ocean.rotation.x=-PI/2
ocean.material=new T.ShaderMaterial({uniforms:{clock:time,progress:phase},vertexShader:`
varying vec3 v;
void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
fragmentShader:`varying vec3 v;uniform float clock,progress;
void main(){
float d=distance(cameraPosition,v);
float a=sin(v.z*5.+sin(v.x*.78+clock)+clock*1.6)+sin(v.z*1.4+v.x*.32-clock);
float light=pow(max(0.,a*.5),7.);
vec3 sea=mix(vec3(.038,.34,.42),vec3(.1,.62,.58),.5+.25*a)+light*.6;
gl_FragColor=vec4(mix(vec3(.95,.93,.86),sea,smoothstep(70.,140.,progress)*(1.-smoothstep(80.,500.,d))),1.);
#include <colorspace_fragment>
}`})
const ivory=0xfff2d6, dark=0x284559,red=0xe54523
function tree(x,z,k){
 const y=height(z)
 add(pole,x,y+2*k,z,.16*k,4*k,.16*k,0x664938)
 for(let j=0;j<3;j++)add(ball,x+(j-1)*.74*k,y+(4.8-Math.abs(j-1))*k,z,1.36*k,2*k,1.34*k,[0x486745,0x84a648,0x64874b][j])
 add(ball,x+.75*k,y+.04,z,2.3*k,.04,1.4*k,0x647358)
}
const paints=[0xe79271,0x71abac,0xf7c674,0x95b8ce,0xc899ac,0xa9c594,0xf4d4ab]
for(let c=0;c<4;c++)for(let r=0;r<5;r++){
 const x=cols[c]+24,z=(rows[r]+rows[r+1])/2,depth=rows[r]-rows[r+1]-13
 for(const s of [-1,1]){
  const face=x+s*15
  for(let j=0;j<(r===4?2:4);j++){
   const Z=z+(j-(r===4?.5:1.5))*8.2
   if(r===4&&c===1)continue
   const y=height(Z),h=7+Math.floor(rand()*3)*3,paint=paints[Math.floor(rand()*paints.length)]
   box(face-s*5,y+h/2-1.6,Z,10,h+3.2,7.7,paint)
   box(face-s*5,y+h,Z,10.5,.38,8,ivory)
   box(face-s*5,y+h+.24,Z,9.95,.22,7.53,0x665359)
   box(face-s*7,y+h+.6,Z+2,.9,1.9,.9,0xa65e46)
   box(face+s*.1,y+1.48,Z+2.1,.24,3,1.45,dark)
   for(let n=0;n<3;n++)box(face+s*(.96-n*.26),y+.17+n*.21,Z+2.1,.6,.48,1.8,ivory)
   for(let f=0;f<h-1;f+=3){
    box(face+s*.51,y+f+1.8,Z-1,1.1,2.84,3.88,paint)
    box(face+s*.55,y+f+3.18,Z-1,1.3,.21,4.14,ivory)
    for(let i=-1;i<=1;i++){
     box(face+s*1.1,y+f+1.87,Z-1+i*1.14,.12,1.94,1.04,ivory)
     box(face+s*1.19,y+f+1.87,Z-1+i*1.14,.09,1.68,.83,rand()<.14?0xffce78:dark)
     box(face+s*1.25,y+f+2.15,Z-1+i*1.14,.04,.08,.86,ivory)
    }
    if(f)box(face+s*.08,y+f+1.85,Z+2.1,.22,1.84,1.34,dark)
    for(const t of [-1,1])for(let i=0;i<3;i++)box(face-s*(2+i*3),y+f+1.9,Z+t*3.87,1.4,1.7,.1,dark)
   }
   if(j%2===0)tree(face+s*2.25,Z+3,.82+rand()*.48)
  }
 }
 for(let k=-depth/2;k<depth/2;k++){
  const Z=z+k+.5
  box(x,height(Z)-.11,Z,35.7,.5,1.06,0xdcc6a9,0,-Math.atan((height(Z+.5)-height(Z-.5))))
 }
}
for(const x of cols)for(let z=40;z>-192;z-=4){
 if(rows.some(r=>Math.abs(z-r)<7))continue
 const a=-Math.atan((height(z+1)-height(z-1))/2)
 box(x,height(z)+.04,z,.13,.03,2,0xffdf92,0,a)
 if(z%16===0)for(const s of [-1,1]){
 const X=x+s*5.8,Y=height(z)
 add(pole,X,Y+2.4,z,.077,4.8,.077,dark)
 add(ball,X,Y+4.95,z,.27,.36,.27,ivory)
 box(X,Y+5.3,z,.5,.11,.5,dark)
 }
}
for(const z of rows)for(let x=-98;x<=98;x+=4){
 if(cols.some(c=>Math.abs(c-x)<7))continue
 box(x,height(z)+.05,z,2,.03,.14,ivory)
}
for(const z of rows.slice(1,-1))for(const x of cols.slice(1,-1))for(let k=-4;k<=4;k++)
 box(x+k,height(z+5)+.08,z+5,.56,.04,1.7,ivory,0,-Math.atan((height(z+6)-height(z+4))/2))
// Golden Gate, headlands and a working waterfront.
for(let i=0;i<40;i++){
 const x=-580+rand()*1160
 add(ball,x,-22,-495+rand()*45,90,47+rand()*60,80,0x849880)
}
for(let x=-224;x<=224;x+=4){
 box(x+62,17,-324,4.1,2,11,red)
 for(const z of [-329,-319]){
  
  const y=Math.abs(x)<96?21+40*(x/96)**2:61-42*(Math.abs(x)-96)/128
  box(x+62,(y+17)/2,z,.25,y-17,.25,red)
  const m=new T.Object3D()
  const slope=Math.abs(x)<96?80*x/(96*96):-Math.sign(x)*42/128
  m.position.set(x+62,y,z);m.rotation.z=Math.atan(slope);m.scale.set(4.2*Math.hypot(1,slope),.76,.76);m.updateMatrix()
  groups.get(cube).push([m.matrix.clone(),red])
 }
}
for(const x of [-96,96]){
 box(x+62,2,-324,9,6,20,0xa09781)
 for(const z of [-330,-318])box(x+62,31,z,3.6,64,2.8,red)
 for(const y of [12,23,35,48,59])box(x+62,y,-324,3,2.2,12,red)
}
for(let x=-98;x<=100;x+=4){
 box(x,1.52,-201,.13,1.18,.13,dark)
 box(x,2.1,-201,4,.1,.1,dark)
}
for(let i=0;i<5;i++){
 const x=36+i*13
 box(x,1,-215,8,.5,27,0xa47555)
 for(let k=0;k<6;k++)box(x+rand()*5-2,2+k%2*2,-208-3*k,3,2,5,[red,teal,0xf0b140][k%3])
}
for(let i=0;i<24;i++)tree(-110+rand()*24,-172-rand()*12,.8+rand())
for(let i=0;i<60;i++)tree(-11-rand()*22,-166-rand()*16,.5+rand()*.45)
const clouds=[]
for(let i=0;i<15;i++){
 const cloud=new T.Group()
 for(let j=0;j<6;j++){
  const puff=mesh(cloud,ball,0xfff7e4,(j-3)*11,rand()*4,rand()*4)
  puff.scale.set(17,4+rand()*9,12)
 }
 scene.add(cloud)
 cloud.position.set(-330+i*45,48+rand()*55,-405+rand()*60)
 clouds.push(cloud)
}
const boats=[],birds=[]
for(let i=0;i<23;i++){
 const b=new T.Group();scene.add(b)
 mesh(b,new T.SphereGeometry(1,10,6),ivory,0,.21,0).scale.set(3,.65,1)
 const sail=new T.BufferGeometry()
 sail.setAttribute('position',new T.Float32BufferAttribute([0,1,0,0,8,0,2.6,1,0,-.25,1,0,-2.1,1,0,-.25,6,0],3))
 sail.computeVertexNormals()
 mesh(b,sail,i%6?ivory:red,0,0,0).material.side=T.DoubleSide
 b.position.set(rand()*196-98,0,-213-rand()*93);boats.push(b)
}
for(let i=0;i<9;i++){
 const bird=new T.Group();scene.add(bird)
 for(const s of [-1,1])mesh(bird,ball,ivory,s*.55,0,0).scale.set(.67,.083,.23)
 birds.push(bird)
}
const tram=new T.Group()
scene.add(tram)
function coach(y,w,h,d,col){mesh(tram,cube,col,0,y,0).scale.set(w,h,d)}
coach(.93,7,1.45,2.3,0x9e3524);coach(2.3,6.9,1.36,2.18,dark);coach(3,7.5,.22,2.65,ivory)
for(let i=-3;i<=3;i++)mesh(tram,cube,0xe9a345,i,2.3,0).scale.set(.12,1.58,2.32)
for(const s of [-1,1])box(0,height(-60+s*.76)+.08,-60+s*.76,202,.045,.12,0x353537)
// Curbside cars and the tree-lined eastern approach.
for(const x of [-96,-48,0,48,96]){
 for(let r=0;r<4;r++){
  const z=rows[r]-21
  const lane=x+(r%2?4.76:-4.76)
  const paint=paints[Math.floor(rand()*paints.length)]
  const tilt=-Math.atan((height(z+1)-height(z-1))*.5)
  const y=height(z)
  box(lane,y+.62,z,1.65,.83,3.74,paint,0,tilt)
  box(lane,y+1.18,z,1.46,.64,2.14,dark,0,tilt)
  box(lane,y+1.48,z,1.5,.12,2.18,ivory,0,tilt)
  for(const s of [-1,1])for(const end of [-1,1])
   add(ball,lane+s*.78,height(z+end*1.23)+.34,z+end*1.23,.16,.36,.36,rubber)
  add(ball,lane,y+.055,z,1.38,.047,2.55,0x333b40,0,tilt)
 }
}
for(let z=-184;z<42;z+=7){
 tree(105+rand()*2,z,1+rand()*.68)
 tree(-106,z,1+rand())
}
for(let i=0;i<45;i++)tree(rand()*200-100,47+rand()*32,.9+rand())

for(const [geo,list] of groups){
 const material=new T.MeshLambertMaterial()
 material.onBeforeCompile=shader=>{
  shader.uniforms.distanceDriven=phase
  shader.vertexShader='uniform float distanceDriven;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    vec4 world=instanceMatrix*vec4(transformed,1.);
    float base=16.+13.*smoothstep(4.,91.,-world.z)-28.*smoothstep(94.,175.,-world.z);
    float start=clamp(2.+abs(world.z)*.43+abs(world.x)*.14,3.,78.);
    world.y=mix(base-1.,world.y,smoothstep(start,start+20.,distanceDriven));
    vec4 mvPosition=modelViewMatrix*world;
    gl_Position=projectionMatrix*mvPosition;
  `)
  shader.fragmentShader='uniform float distanceDriven;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   diffuseColor.rgb=mix(vec3(.91,.89,.82),diffuseColor.rgb,smoothstep(22.,80.,distanceDriven));
  `)
 }
 const obj=new T.InstancedMesh(geo,material,list.length)
 list.forEach(([m,col],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,new T.Color(col))})
 obj.castShadow=obj.receiveShadow=true;scene.add(obj)
}
groups.clear()
// Public-domain 2016 San Francisco footprints, compressed on the eastern horizon.
fetch('sf.json').then(r=>r.json()).then(rows=>{
 const vertices=[],colors=[]
 for(const [h,ring] of rows){
  const pts=ring.map(([x,y])=>new T.Vector2(113+x,y-98))
  const col=new T.Color([0x90acb8,0xd8c7ad,0xb1bac5,0x648899][pts.length%4])
  function push(p,y){vertices.push(p.x,y,p.y);colors.push(col.r,col.g,col.b)}
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length]
   push(a,0);push(a,h);push(b,h);push(a,0);push(b,h);push(b,0)
  }
  for(const tri of T.ShapeUtils.triangulateShape(pts,[]))for(const i of tri)push(pts[i],h)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 skyline=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));scene.add(skyline)
})
let skyline
const stops=[
 [0,-34,'Pacific Heights',0],[0,-83,'Hilltop',1],[48,-192,'Financial District',2],
 [96,-112,'Market Street',3],[85,-192,'The Port',4],[-48,-60,'The Mission',5],[-48,-192,'The Marina',6]
]
const route=new T.CatmullRomCurve3([[0,0],[0,-100],[0,-167],[0,-186],[6,-192],[36,-192],[87,-192],[96,-184],[96,-116],[96,-68],[89,-60],[0,-60],[-40,-60],[-48,-67],[-48,-155],[-48,-186],[-42,-192],[-10,-192]].map(([x,z])=>new V(x,0,z)),false,'catmullrom',.16)
route.arcLengthDivisions=1500
const length=route.getLength(),keys=new Set()
let compression=1,x=0,z=0,yaw=0,view=0,speed=0,t=0,travel=160,path=0,auto=false,active=false,pointer=null,steer=0,gas=0,last=0,paused=false,ac,gain,osc
const go=$('go'),tour=$('tour'),stop=$('stop'),stick=$('stick')
function begin(guided){
 if(!active){active=true;document.body.className='play';tour.hidden=$('reset').hidden=false}
 if(auto&&!guided)speed=Math.min(speed,8)
 auto=guided;paused=false;tour.textContent=auto?'Pause':'Take tour'
}
function toggle(){
 if(!auto){
  let best=Infinity
  for(let i=0;i<length;i+=2){
   const d=route.getPointAt(i/length).distanceTo(car.position.clone().setY(0))
   if(d<best){best=d;path=i}
  }
  if(best>4||path>=length-2){path=0;x=z=yaw=view=0}
  begin(true)
 }else{paused=!paused;tour.textContent=paused?'Resume':'Pause'}
}
tour.onclick=toggle
go.disabled=false;go.textContent='Take a drive  →';go.onclick=()=>begin(true)
$('reset').onclick=()=>location.reload()
if(matchMedia('(pointer:fine)').matches)$('help').textContent='Or use arrow keys to drive'
function release(){keys.clear();pointer=null;stick.hidden=true;steer=gas=0}
window.onblur=release
onkeydown=e=>{
 if($('panel').open)return
 const k=e.key.toLowerCase()
 if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){
  e.preventDefault();begin(false);keys.add(k)
 }
}
onkeyup=e=>keys.delete(e.key.toLowerCase())
const canvas=$('city')
canvas.onpointerdown=e=>{
 if(pointer)return
 canvas.setPointerCapture(e.pointerId)
 pointer=e;stick.style.left=e.clientX+'px';stick.style.top=e.clientY+'px';stick.hidden=false
}
canvas.onpointermove=e=>{
 if(e.pointerId!==pointer?.pointerId)return
 const dx=e.clientX-pointer.clientX,dy=pointer.clientY-e.clientY
 if(Math.hypot(dx,dy)>5)begin(false)
 steer=clamp(dx/54,-1,1);gas=clamp(dy/56,-1,1)
 stick.firstChild.style.transform='translate('+steer*26+'px,'+(-gas*26)+'px)'
}
canvas.onlostpointercapture=release
$('panel').addEventListener('close',release)
$('audio').onclick=()=>{
 if(!ac){
  ac=new AudioContext();gain=ac.createGain();gain.gain.value=0;gain.connect(ac.destination)
  osc=ac.createOscillator();osc.type='triangle';osc.connect(gain);osc.start()
 }
 if($('audio').textContent==='Sound off'){ac.resume();$('audio').textContent='Sound on'}
 else{ac.suspend();$('audio').textContent='Sound off'}
}
function valid(x,z){
 return Math.abs(x)<102&&z>=-198&&z<=42&&(cols.some(c=>Math.abs(x-c)<5.6)||rows.some(r=>Math.abs(z-r)<5.6))
}
function tick(dt){
 t+=dt;const ox=x,oz=z
 if(active&&auto&&!paused){
  path=Math.min(length,path+dt*Math.min(15,7+path*.09,4+(path-165)**2*.014))
  const p=route.getPointAt(path/length),d=route.getTangentAt(path/length)
  x=p.x;z=p.z;yaw=Math.atan2(d.x,-d.z)
  if(path>=length){auto=false;tour.textContent='Take tour';speed=0}
 }else if(active&&!auto){
  const key=(a,b)=>Number(keys.has(a)||keys.has(b))
  const drive=gas+key('w','arrowup')-key('s','arrowdown')
  speed+=(clamp(drive,-.52,1)*17-speed)*(1-Math.exp(-dt*4))
  yaw+=(steer+key('d','arrowright')-key('a','arrowleft'))*dt*1.96*(speed<-.4?-1:1)
  const X=x+sin(yaw)*speed*dt,Z=z-cos(yaw)*speed*dt
  if(valid(X,z))x=X
  if(valid(x,Z))z=Z
 }
 const moved=Math.hypot(x-ox,z-oz)
 travel+=moved
 if(auto)speed=moved/dt
 if(gain){
  gain.gain.setTargetAtTime($('panel').open?0:.013+Math.abs(speed)*.002,ac.currentTime,.1)
  osc.frequency.setTargetAtTime(44+Math.abs(speed)*3,ac.currentTime,.1)
 }
 const reveal=smooth(0,9,travel),color=smooth(23,85,travel),bay=smooth(70,151,travel)
 phase.value=travel;time.value=t
 grid.visible=travel<24;grid.material.opacity=.35*(1-smooth(0,24,travel))
 land.material.color.copy(paper).lerp(new T.Color(0x9eb676),color)
 streets.forEach(m=>m.material.color.copy(paper).lerp(new T.Color(0xd3d3c8),reveal).lerp(new T.Color(asphalt),color))
 scene.background.copy(paper).lerp(sky,color)
 scene.fog.color.copy(paper).lerp(mist,color)
 scene.fog.density=.029*(1-color)+.0029
 if(skyline){skyline.visible=color>0;skyline.scale.y=color}
 ocean.visible=bay>0
 clouds.forEach(c=>{c.visible=bay>0;c.position.x+=dt*.85})
 const dusk=smooth(265,520,travel)
 scene.background.lerp(new T.Color(0xffb283),dusk)
 scene.fog.color.lerp(new T.Color(0xffbe89),dusk)
 sun.color.set(0xffefcb).lerp(new T.Color(0xff9255),dusk)
 boats.forEach((b,i)=>{b.visible=bay>0;b.position.y=.16*sin(t*2+i);b.rotation.z=.085*sin(t+i);b.position.x+=dt*.9;if(b.position.x>116)b.position.x=-116})
 birds.forEach((b,i)=>{
  b.visible=bay>0;b.position.set(18*sin(t*.24+i*.43),14+i+sin(t*.83+i),-194-i*5+12*cos(t*.33+i))
  b.children.forEach((wing,j)=>wing.rotation.z=(j?1:-1)*sin(t*5+i)*.39)
 })
 tram.visible=color>.25;tram.position.set((t*6+52)%200-100,height(-60),-60)
 car.position.set(x,height(z)+.035,z)
 car.rotation.order='YXZ';car.rotation.y=-yaw
 car.rotation.x=Math.atan((height(z-1)-height(z+1))*.5)*cos(yaw)
 car.rotation.z=Math.atan((height(z+1)-height(z-1))*.5)*sin(yaw)
 wheels.forEach(w=>w.rotation.x-=moved/.4)
 view+=Math.atan2(sin(yaw-view),cos(yaw-view))*(1-Math.exp(-dt*5))
 const intro=1-reveal
 const panorama=auto?smooth(84,113,path)*(1-smooth(158,186,path)):0
 const angle=view-2.24*intro
 const dist=(11.8+Math.max(0, .66/cam.aspect-1)*8)*intro+reveal*(cam.aspect<.9?11:12.5)
 const slope=(height(z-3)-height(z+3))/6*cos(view)
 const aim=new V(x+sin(view)*reveal*4,height(z)+1+intro*(cam.aspect>1?.09:.35)+reveal*(slope*2+panorama*.5-.38),z-cos(view)*reveal*4)
 cam.position.set(x-sin(angle)*dist,height(z)+4.65+reveal*(.75-slope*1.8-panorama*1.15),z+cos(angle)*dist)
 aim.y+=panorama*1.15
 // Keep the chase view clear of corner buildings on tight turns.
 let clearance=1
 const line=cam.position.clone().sub(car.position)
 if(reveal===1){
  for(let i=1;i<=32;i++){
   const k=i/32
   if(!valid(x+line.x*k,z+line.z*k)){
    clearance=Math.max(.49,k)
    break
   }
  }
 }
 compression+=(clearance-compression)*(1-Math.exp(-dt*(clearance<compression?12:3)))
 if(compression<.999){
  cam.position.copy(car.position).addScaledVector(line,compression)
  cam.position.y=Math.max(cam.position.y,car.position.y+4.3)
  aim.lerp(car.position,.65*(1-compression))
 }
 cam.lookAt(aim)
 if(!baked&&travel>52){sun.shadow.needsUpdate=true;baked=true}
 sun.shadow.intensity=.48*smooth(52,77,travel)
 if(travel<7){
  grid.visible=true
  grid.material.depthTest=true
  grid.material.opacity=.19*(1-smooth(0,7,travel))
  grid.renderOrder=0
 }else grid.visible=false
 if(active){
  const near=stops.find(([a,b])=>Math.hypot(x-a,z-b)<15)
  $('place').textContent=near?.[2]||(z<-163?'Bayfront':z<-65?'The hills':'Bay Drive')
  stop.hidden=!near
  if(near){stop.textContent=entries[near[3]].querySelector('h3').textContent+'  →';stop.onclick=()=>openWork(near[3])}
 }
 renderer.render(scene,cam)
}
function loop(now){
 const dt=clamp((now-last)/1000,.001,.08);last=now
 if(!$('panel').open&&!document.hidden)tick(dt)
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
