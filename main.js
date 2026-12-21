import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const $=s=>document.querySelector(s),canvas=$('canvas'),pi=Math.PI
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,100)
camera.position.z=2000;camera.far=5000
function group(p){let g=new T.Group();p.add(g);return g}
const world=group(scene),watch=group(world),face=group(watch),bezel=group(watch),hands=group(watch),movement=group(watch),back=group(watch)
function texture(size,paint){
 const c=document.createElement('canvas');c.width=size;c.height=size;paint(c.getContext('2d'),size)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
const env=texture(256,(c,s)=>{c.scale(.25,.25);s=1024
 let g=c.createLinearGradient(0,0,0,s)
 ;['#666','#fff','#111','#aaa','#181818','#fff','#444','#fff'].forEach((v,i)=>g.addColorStop(i/7,v))
 c.fillStyle=g;c.fillRect(0,0,s,s)
 for(let [x,w,v] of [[30,150,'#111'],[200,130,'white'],[355,40,'#080808'],[470,100,'white'],[605,88,'#101010'],[740,60,'#fff'],[817,120,'#222'],[940,55,'white']]){
 c.fillStyle=v;c.fillRect(x,220,w,600)}
})
env.mapping=T.EquirectangularReflectionMapping;scene.environment=env
function light(x,y,z,i){const l=new T.DirectionalLight(0xfffaf3,i);l.position.set(x,y,z);scene.add(l)}
light(-4,6,3,2.4);light(4,2,-3,3);light(2,-3,2,.65)
const mat=(color,metalness=.92,roughness=.24)=>new T.MeshStandardMaterial({color,metalness,roughness})
const steel=mat(0xe4e3df),chrome=mat(0xffffff,1,.1),dark=mat(0x484848),black=mat(0x141414,.2,.6),rubber=mat(0x1d1e20,0,.68),white=mat(0xefeee4,.18),red=mat(0xff3915,.12),gold=mat(0xd7a859)
function mesh(p,geo,m,x=0,y=0,z=0){let a=new T.Mesh(geo,m);p.add(a);a.position.set(x,y,z);return a}
function disc(p,r,h,z,m,x=0,y=0){return mesh(p,new T.CylinderGeometry(r,r,h,r<.12?28:128).rotateX(pi/2),m,x,y,z)}
function ring(p,points,m){
 const path=[...points,points[0]].map(([r,z])=>new T.Vector2(r,z))
 return mesh(p,new T.LatheGeometry(path,160).rotateX(pi/2),m)
}
function box(p,w,h,d,m,x,y,z,r=.01){return mesh(p,w<.08?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,1,r),m,x,y,z)}
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
function batch(root){
 const bins=new Map()
 root.updateMatrixWorld(true)
 root.traverse(o=>{
 if(!o.isMesh)return
 const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 g.applyMatrix4(o.matrixWorld)
 if(!bins.has(o.material))bins.set(o.material,[])
 bins.get(o.material).push(g)
 })
 root.clear()
 bins.forEach((list,m)=>mesh(root,mergeGeometries(list),m))
}
function polar(p,i,n){const g=group(p);g.rotation.z=-2*pi*i/n;return g}
function shape(p,dots,z,depth,m,b=.005){
 let s=new T.Shape(dots.map(([x,y])=>new T.Vector2(x,y)))
 return mesh(p,new T.ExtrudeGeometry(s,{depth,bevelSegments:2,bevelThickness:b,bevelSize:b}),m,0,0,z)
}
const brushed=mat(0xe1e2e3,.84,.35)
brushed.map=texture(512,(c,n)=>{
 c.fillStyle='#eee';c.fillRect(0,0,n,n)
 for(let i=0;i<12000;i++){
 c.fillStyle=Math.random()>.5?'#ffffff66':'#292e3621'
 c.fillRect(Math.random()*n,Math.random()*n-75,.8,Math.random()*150)
 }
 let g=c.createLinearGradient(0,0,0,n)
 ;['#000b','#0000','#fff3','#0000','#0009'].forEach((v,i)=>g.addColorStop(i/4,v))
 c.fillStyle=g;c.fillRect(0,0,n,n)
})
const inner=mat(0x919397,.79,.38)
const body=group(watch),band=group(watch)
ring(body,[[1.52,-.35],[1.87,-.35],[1.98,-.25],[1.98,.16],[1.93,.21],[1.52,.21]],chrome)
ring(body,[[1.53,.18],[1.96,.18],[1.96,.23],[1.53,.23]],black)
for(let sign of [-1,1]){
 for(let side of [-1,1]){
 const g=group(body);g.scale.set(side,sign,1)
 const outline=[[1.07,1.27],[1.79,.65],[1.67,1.19],[1.51,1.88],[1.355,2.38],[1.07,2.38]]
 let lug=shape(g,outline,.04,.45,steel,.037)
 lug.rotation.x=-.285
 shape(g,outline,.522,.005,brushed,.006).rotation.x=-.285
 }
 const path=new T.CatmullRomCurve3([[1.58,-.056],[2.25,-.11],[3.14,-.38],[3.84,-1.06],[4,-2.14],[3.72,-3.3],[2.92,-4.24],[1.64,-4.89],[0,-5.03]].map(([y,z])=>new T.Vector3(0,y*sign,z)))
 const step=path.getLength()/12
 function link(i,x,w,h,depth){
 const t=i/12,pos=path.getPointAt(t),v=path.getTangentAt(t)
 const g=group(band);g.position.copy(pos);g.position.x=x
 g.rotation.x=Math.atan2(sign*v.z,sign*v.y)
 const block=box(g,w,h,depth,brushed,0,0,0,.059)
 block.material=[chrome,chrome,dark,dark,brushed,inner]
 // Separate polished edges from satin tops before batching
 const a=block.geometry.attributes
 for(const part of block.geometry.groups){
 let geo=new T.BufferGeometry()
 for(const name in a){let attr=a[name];let dim=attr.itemSize;geo.setAttribute(name,new T.BufferAttribute(attr.array.slice(part.start*dim,(part.start+part.count)*dim),dim))}
 mesh(g,geo,block.material[part.materialIndex])
 }
 g.remove(block)
 if(x){
 let pin=disc(g,.082,.009,0,dark,Math.sign(x)*w/2,0);pin.rotation.y=pi/2
 disc(g,.07,.012,0,steel,Math.sign(x)*w/2,0).rotation.y=pi/2
 box(g,.015,.11,.015,dark,Math.sign(x)*(w/2+.006),0,0)
 }
 }
 for(let i=0;i<12;i++){
 let w=1.04-.206*Math.min(1,Math.max(0,i-1)/5)
 for(let side of [-1,1])link(i+.5,side*(w+.414)/2,w-.425,step-.024,.322)
 link(i,0,.808,step-.016,.353)
 }
}
box(band,.81,.76,.35,brushed,0,0,-5.03,.04)
box(band,1.76,2.23,.29,brushed,0,0,-5.13,.09)
box(band,1.8,.47,.33,steel,0,.9,-5.14,.055)
batch(band)
for(let side of [-1,1])shape(body,[[1.74,side*.33],[2.155,side*.36],[2.10,side*.54],[1.77,side*.79]],-.246,.366,steel,.038)
const crown=group(body);crown.rotation.y=pi/2;crown.position.set(1.95,0,-.045)
disc(crown,.298,.36,.15,steel);disc(crown,.262,.034,.34,chrome)
for(let i=0;i<44;i++)box(polar(crown,i,44),.028,.045,.268,chrome,0,.3,.165)
function coronet(c,x,y,size){
 c.save();c.translate(x,y);c.scale(size/100,size/100)
 c.beginPath();c.moveTo(-30,32)
 for(let i=-2;i<=2;i++){c.lineTo(i*24,-42+5*i*i);if(i<2)c.lineTo(i*16+8,11)}
 c.lineTo(30,32);c.quadraticCurveTo(0,51,-30,32);c.fill()
 for(let i=-2;i<=2;i++){c.beginPath();c.arc(i*24,-42+5*i*i,5.6,0,2*pi);c.fill()}
 c.globalCompositeOperation='destination-out';c.beginPath();c.ellipse(0,30,23,5,0,0,pi*2);c.fill();c.restore()
}
const logo=texture(256,c=>{c.fillStyle='#fff';coronet(c,128,112,162);for(let i=-1;i<=1;i++){c.beginPath();c.arc(128+34*i,202,8,0,pi*2);c.fill()}})
function plane(p,size,z,map,metal=.12){
 let m=mat(0xffffff,metal,.3);m.map=map;m.transparent=true;m.depthWrite=false
 return mesh(p,new T.PlaneGeometry(size,size),m,0,0,z)
}
plane(crown,.49,.359,logo,.6)
ring(back,[[.02,-.68],[1.28,-.68],[1.46,-.57],[1.57,-.54],[1.74,-.39],[1.74,-.31],[.02,-.31]],steel)
disc(back,1.25,.04,-.675,brushed)
for(let i=0;i<120;i++)box(polar(back,i,120),.051,.095,.086,chrome,0,1.50,-.534)
batch(back)
ring(bezel,[[1.50,.225],[1.977,.225],[2.013,.27],[2.013,.42],[1.99,.45],[1.52,.45]],steel)
for(let i=0;i<120;i++){
 const g=polar(bezel,i,120)
 box(g,.077,.089,.171,chrome,0,2.003,.344,.014)
}
batch(bezel)
const ceramic=mat(0x090b0d,.17,.19)
ring(bezel,[[1.536,.44],[1.982,.44],[1.966,.463],[1.567,.523],[1.536,.516]],ceramic)
ring(bezel,[[1.446,.19],[1.546,.19],[1.55,.517],[1.518,.54],[1.476,.5]],steel)
const insert=texture(2048,(c,s)=>{
 c.translate(s/2,s/2);c.fillStyle='#f1f0eb';c.textAlign='center';c.font='bold 131px Arial'
 for(let i=0;i<60;i++){
 if(!i){c.beginPath();c.moveTo(-80,-959);c.lineTo(80,-959);c.lineTo(0,-807);c.fill()}
 else if(i%10===0)c.fillText(i,0,-834)
 else if(i%5===0)c.fillRect(-21,-955,42,150)
 else if(i<15)c.fillRect(-8,-955,16,75)
 c.rotate(pi/30)
 }
})
const insertGeo=new T.RingGeometry(1.57,1.965,256,1)
const attr=insertGeo.attributes.position
for(let i=0;i<attr.count;i++){
 let x=attr.getX(i),y=attr.getY(i)
 attr.setZ(i,.527-(Math.hypot(x,y)-1.567)*.15)
 insertGeo.attributes.uv.setXY(i,.5+x/4,.5+y/4)
}
mesh(bezel,insertGeo,new T.MeshStandardMaterial({map:insert,transparent:true,metalness:.18,roughness:.36,depthWrite:false}))
const lume=mat(0x1d626b,.15,.4)
disc(bezel,.087,.038,.517,chrome,0,1.786)
mesh(bezel,new T.SphereGeometry(.061,32,12),lume,0,1.786,.533)
const glass=mat(0xb3d1db,.54,.145)
glass.transparent=true;glass.opacity=.055;glass.depthWrite=false
const crystal=group(watch);disc(crystal,1.515,.055,.561,glass).renderOrder=4
ring(crystal,[[1.51,.535],[1.516,.54],[1.516,.584],[1.51,.59]],glass)
const engraving=texture(2048,(c,s)=>{
 c.translate(s/2,s/2);c.textAlign='center';c.font='bold 22px Arial'
 c.fillStyle='#24272b'
 for(let i=0;i<60;i++){
 if(!i)coronet(c,0,-972,25)
 else c.fillText('ROLEX'[(i-1)%5],0,-965)
 c.rotate(pi/30)
 }
})
const wall=new T.RingGeometry(1.45,1.488,240)
const pos=wall.attributes.position
for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),y=pos.getY(i)
 pos.setZ(i,.225+6.6*(Math.hypot(x,y)-1.45))
 wall.attributes.uv.setXY(i,.5+x/3.1,.5+y/3.1)
}
mesh(bezel,wall,new T.MeshBasicMaterial({map:engraving,transparent:true,opacity:.67,depthWrite:false,side:T.DoubleSide}))
const dial=texture(2048,(c,s)=>{
 c.translate(s/2,s/2);c.scale(s/1000,s/1000)
 const g=c.createLinearGradient(-340,-410,320,350)
 g.addColorStop(0,'#26282b');g.addColorStop(.52,'#0b0c0e');g.addColorStop(1,'#030406')
 c.fillStyle=g;c.fillRect(-500,-500,1000,1000)
 for(let i=0;i<4600;i++){c.fillStyle='rgba(195,216,231,'+(Math.random()*.038)+')';c.fillRect(0,0,.28,500);c.rotate(pi/2300)}
 const vignette=c.createRadialGradient(0,0,368,0,0,488)
 vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#000d');c.fillStyle=vignette;c.fillRect(-500,-500,1000,1000)
 c.fillStyle='#fffcf5';c.textAlign='center'
 for(let i=0;i<60;i++){
 const major=i%5===0
 c.fillRect(major?-5:-2.3,-470,major?10:4.6,major?17:29)
 c.rotate(pi/30)
 }
 function text(t,y,font){c.font=font;c.fillText(t,0,y)}
 coronet(c,0,-268,62)
 text('ROLEX',-204,'bold 55px Georgia, serif')
 text('OYSTER PERPETUAL',-170,'bold 25px Arial')
 text('SUBMARINER',183,'bold 29px Arial')
 text('1000ft = 300m',218,'bold 30px Georgia, serif')
 text('SUPERLATIVE CHRONOMETER',253,'bold 20px Arial')
 text('OFFICIALLY CERTIFIED',279,'bold 20px Arial')
 text('SWISS      MADE',455,'bold 15px Arial');coronet(c,0,449,17)
})
disc(face,1.495,.102,.136,black)
const dialMat=new T.MeshBasicMaterial({map:dial})
mesh(face,new T.CircleGeometry(1.495,192),dialMat,0,0,.189)
for(let i=0;i<12;i++){
 let g=polar(face,i,12)
 if(!i){
 shape(g,[[-.156,1.32],[.156,1.32],[0,.971]],.191,.046,chrome)
 shape(g,[[-.12,1.295],[.12,1.295],[0,1.029]],.238,.006,lume)
 }else if(i%3===0){
 box(g,.159,.35,.052,chrome,0,1.147,.218,.019)
 box(g,.123,.312,.014,lume,0,1.147,.244,.006)
 }else{
 disc(g,.123,.054,.219,chrome,0,1.184)
 disc(g,.101,.012,.248,lume,0,1.184)
 }
}
const contact=texture(512,(c,s)=>{
 c.scale(s/3,s/3);c.translate(1.5,1.5)
 c.shadowBlur=6;c.shadowColor='black';c.shadowOffsetX=4;c.shadowOffsetY=6
 c.rotate(-.89);c.fillRect(-.072,-.76,.144,.8);c.beginPath();c.arc(0,-.7,.185,0,2*pi);c.fill()
 c.rotate(.89+pi/3);c.fillRect(-.059,-1.29,.118,1.29)
})
const shade=mesh(face,new T.PlaneGeometry(3,3),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false}),0,0,.191)
const hour=polar(hands,-1.7,12),minute=polar(hands,10,60),sec=polar(hands,0,60)
const handMetal=mat(0xd0d2d3,.96,.2)
box(hour,.128,.735,.035,handMetal,0,.318,.298)
box(hour,.079,.364,.01,lume,0,.323,.32)
shape(hour,[[-.083,.72],[0,1.024],[.083,.72]],.29,.032,handMetal)
disc(hour,.182,.047,.306,handMetal,0,.691)
disc(hour,.155,.01,.332,lume,0,.691)
for(let i=0;i<3;i++){let g=polar(hour,i,3);g.position.y=.691;box(g,.024,.166,.012,handMetal,0,.077,.342)}
shape(minute,[[-.051,-.073],[-.051,1.181],[0,1.374],[.051,1.181],[.051,-.073]],.363,.022,handMetal)
box(minute,.066,1.011,.012,lume,0,.668,.393)
box(sec,.022,2.035,.014,handMetal,0,.371,.431)
for(const [y,r] of [[1.016,.093],[-.576,.068]]){
 disc(sec,r,.023,.441,handMetal,0,y);disc(sec,r-.016,.008,.457,lume,0,y)
}
disc(hands,.079,.194,.373,handMetal);disc(hands,.041,.018,.476,dark);disc(hands,.022,.01,.49,steel)
const wheels=[]
function gear(x,y,r,z,count){
 let wheel=group(movement);wheels.push(wheel);wheel.position.set(x,y,z)
 ring(wheel,[[r*.76,0],[r,0],[r,.039],[r*.76,.039]],gold)
 for(let i=0;i<count;i++)box(polar(wheel,i,count),r*3/count,.058,.035,gold,0,r,.02)
 for(let i=0;i<6;i++)box(polar(wheel,i,6),.04,r*.8,.036,gold,0,r*.39,.018)
 disc(wheel,.09,.07,.032,chrome);disc(wheel,.052,.022,.077,mat(0x951743,.45))
}
// Calibre display: a layered train, balance bridge, winding rotor and jeweled bearings.
const plate=group(movement),bridges=group(movement),cock=group(movement),rotor=group(movement)
const ruby=mat(0xb10750,.44,.17),springBlue=mat(0x2359ae,.66,.23),satin=mat(0xdcdde1,.79,.34)
satin.map=texture(512,(c,n)=>{
 c.fillStyle='#eee';c.fillRect(0,0,n,n)
 for(let y=0;y<18;y++)for(let x=0;x<14;x++){
 let a=x*40+20*(y%2),b=y*30
 let grad=c.createConicGradient(0,a,b)
 for(let i=0;i<=6;i++)grad.addColorStop(i/6,i%2?'#b4b5b6':'#f9f9f9')
 c.fillStyle=grad;c.beginPath();c.arc(a,b,24,0,2*pi);c.fill()
 }
})
satin.map.wrapS=satin.map.wrapT=T.RepeatWrapping
function sector(parent,inner,outer,start,end,z,d,material){
 const s=new T.Shape()
 s.absarc(0,0,outer,start,end,false)
 s.absarc(0,0,inner,end,start,true)
 s.closePath()
 return mesh(parent,new T.ExtrudeGeometry(s,{depth:d,curveSegments:60,bevelSegments:2,bevelSize:.008,bevelThickness:.008}),material,0,0,z)
}
function screw(p,x,y,z,r=.074,jewel=false){
 disc(p,1.24*r,.016,z,dark,x,y)
 disc(p,1.13*r,.02,z+.01,chrome,x,y)
 disc(p,r,.024,z+.021,jewel?gold:steel,x,y)
 if(jewel){
 disc(p,r*.72,.024,z+.033,ruby,x,y)
 disc(p,r*.25,.021,z+.049,chrome,x,y)
 }else box(p,r*1.72,.014,.006,dark,x,y,z+.034).rotation.z=3*x-4*y
}
function arcText(parent,label,radius,angle,startZ,size,color='#b28135'){
 const map=texture(1024,(c,n)=>{
 c.translate(n/2,n/2);c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=color;c.font='bold '+size*320+'px Arial'
 const letters=Array.from(label),step=size*.8/radius
 c.rotate(angle-step*(letters.length-1)/2)
 for(let letter of letters){c.fillText(letter,0,-radius*320);c.rotate(step)}
 })
 const o=plane(parent,3.2,startZ,map,.23);o.material.alphaTest=.2;return o
}
disc(plate,1.49,.12,-.26,steel)
disc(plate,1.435,.04,-.184,satin)
ring(plate,[[1.452,-.21],[1.5,-.21],[1.496,.01],[1.46,.03]],chrome)
for(let i=0;i<42;i++){
 const a=i*pi/21
 disc(plate,.046,.02,-.158,dark,1.334*Math.cos(a),1.334*Math.sin(a))
}
gear(0,0,.49,-.126,54);gear(.685,.53,.344,-.115,38);gear(-.815,.26,.33,-.105,36)
gear(.73,-.395,.306,-.089,34);gear(-.47,-.82,.422,-.104,46)
gear(-.98,-.38,.29,-.084,32);gear(.27,-.95,.36,-.104,40)
const wheelDepth=wheels.map(o=>o.position.z)
for(const wheel of wheels){
 let at=wheel.position.clone();wheel.position.set(0,0,0);batch(wheel);wheel.position.copy(at)
}
sector(bridges,1.12,1.428,-3.98,.96,-.095,.116,steel)
sector(bridges,.775,1.092,-2.14,.86,-.082,.121,satin)
sector(bridges,.39,.739,-1.89,.63,-.069,.126,steel)
sector(bridges,.56,1.09,2.38,4,-.067,.111,brushed)
for(let i=0;i<12;i++){
 const a=-3.76+i*.41
 screw(bridges,1.292*Math.cos(a),1.292*Math.sin(a),.036,.072,i%4===0)
}
for(const [x,y] of [[-.94,.16],[-.81,-.41],[.7,-.52],[.96,-.04],[.52,.38],[-.1,-.58],[.18,-.88]])screw(bridges,x,y,.07,.07,true)
arcText(bridges,'3230',1.28,1.03,.064,.107)
arcText(bridges,'GENEVA  SWISS',.936,1.49,.061,.071)
const balance=group(movement),hair=group(movement)
balance.position.set(-.11,.847,.008)
hair.position.copy(balance.position)
ring(balance,[[.438,0],[.481,0],[.484,.052],[.44,.063]],gold)
for(let i=0;i<4;i++){
 let g=polar(balance,i,4)
 box(g,.046,.45,.042,gold,0,.226,.007)
 disc(g,.038,.06,.045,chrome,0,.417)
}
const spiral=[]
for(let i=0;i<=740;i++){
 const a=i*.108,r=.044+.338*i/740
 spiral.push(new T.Vector3(Math.sin(a)*r,Math.cos(a)*r,.062))
}
mesh(hair,new T.TubeGeometry(new T.CatmullRomCurve3(spiral),740,.0072,6,false),springBlue)
disc(hair,.068,.11,.08,gold)
shape(cock,[[-1.13,.77],[-.82,1.05],[-.56,.958],[-.3,.96],[-.11,1.016],[.12,.93],[.41,.958],[.68,1.12],[.92,.887],[.51,.765],[.13,.787],[-.09,.68],[-.38,.744],[-.83,.716]],.111,.062,steel,.016)
screw(cock,-.11,.847,.187,.134,true)
screw(cock,-.89,.864,.184,.078)
screw(cock,.69,.936,.184,.076)
screw(cock,-.674,.84,.184,.057,true)
sector(rotor,1.125,1.424,-pi,0,.19,.085,brushed)
sector(rotor,.875,1.118,-pi,0,.187,.066,steel)
sector(rotor,.58,.673,-pi,0,.186,.06,steel)
sector(rotor,.34,.97,-pi,-pi+.25,.181,.07,steel)
sector(rotor,.34,.97,-.25,0,.181,.07,steel)
disc(rotor,.397,.102,.219,steel)
disc(rotor,.301,.104,.229,dark)
for(let i=0;i<19;i++){const a=i*pi*2/19;disc(rotor,.035,.038,.286,chrome,.252*Math.cos(a),.252*Math.sin(a))}
disc(rotor,.215,.043,.284,chrome)
disc(rotor,.159,.044,.296,steel)
disc(rotor,.112,.03,.31,dark)
box(rotor,.185,.054,.035,chrome,0,0,.327)
arcText(rotor,'CHRONOMETER    ♛    PERPETUAL',.992,pi,.269,.082)
batch(plate);batch(bridges);batch(cock);batch(rotor)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const glowMap=texture(128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#2fdfff87');g.addColorStop(.4,'#21dfff44');g.addColorStop(1,'#08caff00')
 c.fillStyle=g;c.fillRect(0,0,128,128)
})
const glow=new T.SpriteMaterial({map:glowMap,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
for(let i=0;i<12;i++){
 const a=i*pi/6,spot=new T.Sprite(glow)
 spot.position.set(1.16*Math.sin(a),1.16*Math.cos(a),.265)
 spot.scale.setScalar(.54);face.add(spot)
}
lume.emissive.set(0x4af2ff)
const rim=new T.DirectionalLight(0xc8eeff,.83)
rim.position.set(-2,4,-3);scene.add(rim)
const lights=scene.children.filter(o=>o.isLight).map(l=>[l,l.intensity])
// Sapphire rim, crown tube and threads are independently movable.
ring(crystal,[[1.503,.534],[1.522,.542],[1.522,.585],[1.51,.592]],chrome)
const glintMap=texture(512,(c,n)=>{
 const g=c.createLinearGradient(0,n*.3,n,n*.69)
 ;['#b6d2e044','#ffffff18','#ffffffcc','#cde4f333','#86acbc55','#e9faff22'].forEach((v,i)=>g.addColorStop([0,.31,.38,.53,.82,1][i],v))
 c.fillStyle=g;c.fillRect(0,0,n,n)
})
const glint=mesh(crystal,new T.CircleGeometry(1.508,128),new T.MeshBasicMaterial({map:glintMap,transparent:true,depthWrite:false}),0,0,.594)
disc(crown,.052,1.23,-.637,steel)
disc(crown,.158,.45,-.198,steel)
for(let i=0;i<10;i++)disc(crown,.173,.018,-i*.04,chrome)
const driver=group(band),pin=group(band)
for(const [r,len,z,m] of [[.031,.54,.255,chrome],[.075,.46,.74,steel],[.151,.89,1.39,dark],[.167,.17,1.91,chrome]])disc(driver,r,len,z,m)
for(let j=0;j<12;j++)disc(driver,.16,.023,1.07+j*.053,steel)
box(driver,.089,.014,.067,chrome,0,0,-.023)
disc(pin,.055,1.94,-.98,steel);disc(pin,.078,.042,0,chrome);box(pin,.114,.017,.007,dark,0,0,.023)
driver.rotation.y=pin.rotation.y=pi/2
const clamp=T.MathUtils.clamp,mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep,V=T.Vector3
function staticBatch(obj){
 const p=obj.position.clone(),q=obj.quaternion.clone()
 obj.position.setScalar(0);obj.quaternion.identity();batch(obj)
 obj.position.copy(p);obj.quaternion.copy(q)
}
staticBatch(crown);staticBatch(driver);staticBatch(balance)
// One draw per finish on static sub-assemblies. The hands, jewels and light sprites stay independent.
const staticFace=group(face)
for(const component of [...face.children]){
 if(component!==staticFace&&!component.isSprite&&component!==shade)staticFace.add(component)
}
batch(staticFace)
batch(body)
staticBatch(bezel)
staticBatch(hour);staticBatch(minute);staticBatch(sec)

const pivots=new Map([
 [band,[0,0,-2.36]],[crystal,[0,0,.567]],[bezel,[0,0,.4]],[hands,[0,0,.38]],[face,[0,0,.19]],
 [crown,[1.95,0,-.045]],[body,[0,0,0]],[back,[0,0,-.55]],[movement,[0,0,0]]
])
const rigs=[]
// These wrappers preserve each component's exact assembled transform.
for(const [part,xyz] of pivots){
 const root=group(world),pivot=new V(...xyz)
 root.add(part);part.position.sub(pivot)
 rigs.push({part,root,pivot,order:rigs.length+3})
}
// Ambient detail follows scroll position, including the pressure and timing tests.
const shots=[
 ['Submariner','',null,null,'Rolex · Ref. 124060'],
 ['Свет в темноте','Голубое свечение Chromalight помогает считывать время под водой.',face,[1.16,0,.254],'Люминесцентные метки'],
 ['Устройство часов','Раздвигаем слои корпуса, чтобы увидеть посадку каждой детали.',body,[1.4,1.22,0],'Разборка'],
 ['Браслет Oyster','Выкручиваем винт и освобождаем звено стального браслета.',pin,[0,0,0],'Шлицевой винт'],
 ['Стекло','В скользящем свете осматриваем кромку сапфира. Здесь заметны даже мелкие сколы.',crystal,[-.82,.992,.582],'Сапфир'],
 ['Безель','Поворачиваем кольцо на четверть оборота. Каждый щелчок соответствует половине минуты.',bezel,[0,1.78,.53],'Cerachrom'],
 ['Стрелки','Проверяем зазор между стрелками, проводя минутную над часовой.',hands,[0,0,.472],'Центральная ось'],
 ['Циферблат','Под увеличением проверяем печать минутной шкалы и посадку каждого индекса.',face,[0,1.125,.25],'Минутная шкала'],
 ['Головка','Отвинчиваем головку Triplock и проверяем резьбу заводной трубки.',crown,[0,0,.354],'Triplock'],
 ['Корпус','Проверяем геометрию ушек и плоскости, к которым прилегают уплотнения.',body,[1.32,-1.89,-.06],'Oystersteel'],
 ['Крышка','Шлицы по краю помогают снять крышку, не оставляя следов на стали.',back,[0,1.48,-.56],'Резьбовое соединение'],
 ['Калибр 3230','Поворот ротора передаёт энергию на заводную пружину. Запаса хода хватает примерно на 70 часов.',movement,[0,0,.33],'Автоподзавод'],
 ['Ротор','Снимаем ротор с центрального подшипника, открывая доступ к мостам калибра.',rotor,[.245,0,.29],'Шарикоподшипник'],
 ['Передача','Поднимаем мосты. Зубчатые колёса передают энергию от барабана к спуску.',wheels[0],[0,0,.084],'Колёсная система'],
 ['Баланс','Спираль возвращает баланс к центру. Рабочая частота калибра — четыре колебания в секунду.',hair,[.17,.071,.068],'Спираль Parachrom'],
 ['Сборка калибра','Возвращаем мосты и ротор, затем проверяем свободное вращение.',movement,[0,0,.32],'Автоподзавод'],
 ['В корпус','Устанавливаем механизм, закрываем крышку и возвращаем заводную головку.',body,[1.4,1.22,0],'Обратная сборка'],
 ['Установка стрелок','Возвращаем циферблат и ставим стрелки в положение «12 часов».',hands,[0,0,.443],'Совмещение'],
 ['Установка стекла','Прессуем стекло с прокладкой, ставим безель и присоединяем браслет.',crystal,[.74,1.28,.56],'Герметизация'],
 ['Установка времени','Выдвигаем головку и переводим стрелки. После настройки завинчиваем головку до упора.',crown,[0,0,.35],'Проверка хода'],
 ['Испытание','При проверке давлением мастер следит за герметичностью. Заявленная водозащита модели — 300 метров.',body,[1.8,0,.08],'Проверка корпуса'],
 ['Submariner','',null,null,'Rolex · Ref. 124060']
]
const sceneEl=$('#scene'),stage=$('#stage'),story=$('#story'),main=$('main'),intro=main.innerHTML,zoom=$('#zoom'),out=zoom.innerHTML
let dirty=true,w,h,extent,scale,mobile,centerX,centerY,base,focus=false,fx=0,current=-1,progress=0,target=0,last=0,px,drag=false,y=0
const total=shots.length-1, introLength=1.86
function read(){target=clamp(window.scrollY/extent,0,1)*(total+introLength)-introLength}
function measure(){
 dirty=true;w=sceneEl.clientWidth;h=sceneEl.clientHeight
 mobile=matchMedia('(max-aspect-ratio:9/10)').matches
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(2350000/(w*h))))
 renderer.setSize(w,h,false)
 Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()
 const rect=stage.getBoundingClientRect()
 centerY=h/2-(stage.offsetTop+rect.height*.475)
 centerX=stage.offsetLeft+rect.width/2-w/2
 base=Math.min(rect.width*(mobile?.91:.94),rect.height*.92)
 scale=Math.min(rect.width/7.42,rect.height/8.85)
 extent=Math.max(1,story.offsetHeight-h)
 read()
}
measure();progress=target
window.addEventListener('scroll',read,{passive:true})
new ResizeObserver(measure).observe(sceneEl)
canvas.onpointerdown=a=>{if(!a.isPrimary)return;drag=true;px=a.clientX;canvas.setPointerCapture(a.pointerId)}
canvas.onpointermove=a=>{if(drag&&a.isPrimary){y+=(a.clientX-px)*.011;px=a.clientX}}
canvas.onlostpointercapture=()=>drag=false
canvas.ondblclick=()=>{dirty=true;y=0}
zoom.onclick=()=>{
 focus=!focus;document.body.classList.toggle('focus',focus)
 zoom.setAttribute('aria-label',focus?'Вернуться':'Крупный план')
 zoom.innerHTML=focus?'<svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg>':out
 y=0
}
window.addEventListener('keydown',a=>{if(a.key==='Escape'&&focus&&!$('dialog').open)zoom.click()})
const point=new V(),line=$('#line'),guide=$('#line path'),dots=line.querySelectorAll('circle')
function caption(n,p){
 const [title,copy,part,xyz,tag]=shots[n]
 if(current!==n){
  current=n
  const caliber=n>=11&&n<=15
  $('#spec').dataset.mode=caliber?'calibre':'watch'
  $('#spec').innerHTML=(caliber?'Фото калибра':'Характеристики')+' <span>+</span>'
  document.body.classList.toggle('inspect',!!part)
  main.innerHTML=part?'<small>'+tag+'</small><h1>'+title+'</h1><p>'+copy+'</p>':intro
  $('#prompt').textContent=!n?'Листайте для разборки':n===total?'Дальше — коллекция':(n<15?'Разборка':n<19?'Сборка':'Контроль')+' · '+String(n).padStart(2,'0')+' / 20'
 }
 const fade=reduced?1:smooth(.5-Math.abs(p-n),0,.22)
 main.style.opacity=.53+.47*fade
 $('#track div').style.transform='scaleX('+(progress+introLength)/(total+introLength)+')'
 if(n===0)$('#prompt').textContent=progress<-.05?'Обзор 360° · Листайте вниз':'Листайте для разборки'
 if(!part||focus){line.style.opacity=0;return}
 point.fromArray(xyz);part.localToWorld(point);point.project(camera)
 const ax=(1+point.x)*w/2,ay=(1-point.y)*h/2
 const endX=mobile?w*.5:w*.447,endY=mobile?stage.offsetTop+stage.offsetHeight-5:h*.46
 const elbowX=mobile?ax:endX+Math.min(44,w*.05),elbowY=mobile?endY-21:endY
 guide.setAttribute('d','M'+ax+' '+ay+' L'+elbowX+' '+elbowY+' L'+endX+' '+endY)
 for(const dot of dots){dot.setAttribute('cx',ax);dot.setAttribute('cy',ay)}
 line.style.opacity=fade*.84
}
const poses=[
 // dimension, pitch, yaw, roll, pivot offset
 [4.1,-.04,-.05,0],[4.1,-.04,-.05,0],null,
 [5.4,-.23,-.83,-.53,.61,2.52,2.12],
 [3.65,-.42,-.33,.16],[4.67,-.24,-.37,-.18],[3.25,.04,-.14,-.13],
 [3.34,-.03,.04,.03],[1.76,-.28,-.77,.25,-.28,0,0],
 [5.52,-.26,-.57,-.26],[3.93,.27,-2.84,-.38],
 [3.49,-.18,-.21,.04],[3.49,-.37,.13,.12],[3.38,-.16,-.17,.08],
 [1.36,-.25,-.05,.05,-.11,.847,.56],[3.72,.15,.23,0]
]
const assemblyOffset=[-.4,4.35,3.35,2.24,1.14,0,0,-3.14,-1.53]
const rot=new T.Euler(0,0,0,'YXZ')
const dest=()=>({q:new T.Quaternion(),pos:new V(),size:1})
const A=dest(),B=dest()
function pose(o,n,r,t){
 const {order,pivot,part}=r
 const exploded=n===2||n>=16&&n<=18
 const solo=n>=3&&n<=15,macro=n===1||n===19
 const view=poses[n]
 const tilt=Math.sin(t*.66)*.067*smooth(progress,0,.8)
 o.pos.copy(pivot)
 if(solo){
  const active=n>10?part===movement:n===order
  if(!active){
   o.pos.set((order<n?-1:1)*.52*base,-.04*base,0);o.size=0
   o.q.setFromEuler(rot.set(.3,-1.35,-.2));return
  }
  const [dimension,a,b,c,x=0,ty=0,z=0]=view
  o.pos.set(-x,-ty,-z)
  o.size=base/dimension
  o.q.setFromEuler(rot.set(a+tilt*.46,b+tilt+y,c))
 }else{
  let expansion=assemblyOffset[order-3]
  if(n===16&&[crown,movement,back].includes(part))expansion*=.5
  if(n===17)expansion=part===crystal?2.54:part===bezel?1.48:part===hands?.34:part===band?-.3:0
  if(n===18)expansion=part===crystal?.23:part===bezel?.14:0
  if(exploded){
   o.pos.z+=expansion
   if(part===crown)o.pos.x+=n===2?1.36:n===16?.61:0
  }
  if(n===19&&part===crown)o.pos.x+=.22
  const spread=n===2||n===16?1:n===17?.6:n===18?.18:0
  const d=n===20?.58:n===21?.27:.4
  o.q.setFromEuler(rot.set(macro?-.055:-.16-spread*.14,(macro?-.063:-d-spread*.69)+y+tilt,-(macro?.025:.405-.24*spread)))
  o.size=macro?base/(n===1?4.8:5.8):mix(scale,Math.min(scale*.79,base/11.2),spread)
  if(macro)o.pos.z-=.36
  if(part===movement)o.pos.z-=.31
 }
 o.pos.applyQuaternion(o.q).multiplyScalar(o.size)
 if(!solo&&!macro)o.pos.x-=o.size*(n===20?.9:.47)
}
// Fine engraved curves move only while the scroll position changes.
const etching=$('#engraving')
const strokes=Array.from({length:15},(_,j)=>{
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 path.setAttribute('opacity',.4+.55*Math.sin(j/14*pi))
 etching.append(path)
 return path
})
let previousPhase=-1
function sweep(p){
 const phase=reduced?0:p
 if(Math.abs(phase-previousPhase)<.002)return
 previousPhase=phase
 const angle=phase*.86
 const wave=Math.sin(angle)*46
 const x=394+Math.sin(angle*.47)*89
 for(let j=0;j<strokes.length;j++){
  const a=j-7
  const lift=6*a+Math.cos(angle+a*.095)*22
  const y=141+lift*.28+wave*.34
  strokes[j].setAttribute('d',`M-20 ${114+lift} C${x*.31} ${231+wave-lift} ${x*.58} ${y-lift} ${x} ${y} S${x+267} ${y+lift*.92} 795 ${70-lift*.56} S1040 ${43+wave} 1230 ${125+lift}`)
 }
}
const stageStyle=stage.style
const meter=$('.meter'),traces=meter.querySelectorAll('path')
function timing(t,amount){
 meter.style.opacity=amount*.48
 if(amount<=.005)return
 for(let j=0;j<2;j++){
  const path=[]
  for(let i=0;i<180;i++){
   const k=i*.27+t*4
   path.push((i?'L':'M')+(i*3.35)+' '+(191+18*j+Math.sin(k)*9+Math.pow(Math.cos(k),28)*38*(j?1:-1)))
  }
  traces[j].setAttribute('d',path.join(''))
 }
}
const bubbles=group(world)
const bead=new T.MeshPhysicalMaterial({color:0xbce9ff,roughness:.08,metalness:.65,transparent:true,opacity:.46})
const beadMesh=new T.InstancedMesh(new T.SphereGeometry(1,12,8),bead,54)
bubbles.add(beadMesh)
const beadMatrix=new T.Matrix4()
function animate(p,t,dt,spin){
 const n=Math.floor(p),next=Math.min(total,n+1),sub=p-n,u=smooth(sub,.075,.925)
 const s=(a,b)=>smooth(p,a,b),pulse=(a,b,c,d)=>s(a,b)-s(c,d)
 const inspect=pulse(.15,.95,1.1,1.86)+pulse(6.32,6.92,7.15,7.75)
 const light=1-.82*inspect
 for(const [l,power] of lights)l.intensity=power*light*.71
 scene.environmentIntensity=(.64+.16*pulse(10,11,15,16))*light
 scene.environmentRotation.y=.25*Math.sin(t*.4)+p*.24
 dialMat.color.setScalar(1-.49*inspect)
 lume.emissiveIntensity=.76+.62*inspect
 glow.opacity=.83+.17*inspect
 sweep(p)
 stageStyle.setProperty('--turn',((p*21+t*1.6)%360)+'deg')
 stageStyle.setProperty('--drift',(Math.sin(p*.7)*3)+'%')
 const tool=s(2.68,3.28)
 driver.position.set(.995+tool*.93+(1-pulse(2.38,2.83,3.18,3.59))*.37,2.48,-.16)
 pin.position.copy(driver.position);pin.position.x=.99+tool*.93
 driver.rotation.x=pin.rotation.x=tool*12
 driver.visible=pin.visible=p>2.3&&p<3.7
 driver.scale.setScalar(pulse(2.31,2.7,3.3,3.68))
 driver.rotation.order=pin.rotation.order='XYZ'
 bezel.rotation.z=pi/2*(s(4.53,5.43)-s(17.2,18.22))
 glint.rotation.z=p*1.47
 glint.material.opacity=.065+.875*pulse(2.6,3.84,4.44,5.2)
 glass.opacity=.042+.245*pulse(1,2.6,4.44,5.2)
 crown.rotation.x=pi*5*(s(7.5,8.52)-s(18.64,19.65))
 const run=s(5.57,6.43),reset=s(15.7,17),set=s(18.42,19.53)
 minute.rotation.z=-pi/3-run*2*pi-reset*(5*pi/3)-set*(pi*6+pi/3)
 hour.rotation.z=1.7*pi/6-run*pi/6-reset*(.7*pi/6)-set*(3*pi/6+pi/36)
 sec.rotation.z=mix(-3.63-t*pi/30,-2*pi,reset)+set*2.7
 shade.material.opacity=.79*(1-s(1,1.94)+s(19.45,19.87))
 const reveal=s(11.82,12.97)-s(14.28,14.92)
 const under=s(12.32,12.98)-s(14.17,14.80)
 rotor.position.set(-1.83*reveal,-.36*reveal,1.15*reveal)
 rotor.rotation.z=-.65+Math.sin(t*.91)*.31+reveal*3.2+pulse(10.3,11.38,11.44,12.6)*2.12
 bridges.position.x=under*1.35;bridges.position.z=under*.62
 cock.position.y=under*1.44
 for(const [o,a] of [[rotor,reveal],[bridges,under],[cock,under]]){
 o.scale.setScalar(1-smooth(a,.33,.98));o.visible=a<.98
 }
 wheels.forEach((g,i)=>{
  g.rotation.z=([0,5].includes(i)?1:-1)*(p*1.69+t*.29)*54/[54,38,36,34,46,32,40][i]
  g.position.z=wheelDepth[i]+under*(i===0?.34:.07)
 })
 balance.rotation.z=.82*Math.sin(t*8*pi)
 hair.scale.setScalar(1+.061*Math.sin(t*8*pi))
 timing(t,pulse(13.45,13.97,14.18,14.68))
 const attention=pulse(13.16,13.94,14.04,14.94)
 balance.position.z=hair.position.z=.008+.48*attention
 for(const part of [plate,...wheels]){
  part.scale.setScalar(1-attention*.999)
  part.visible=attention<.993
 }
 const pressure=pulse(19.46,19.94,20.22,20.79)
 bubbles.visible=pressure>.01
 if(bubbles.visible){
  for(let i=0;i<54;i++){
   const r=(.003+.011*(i%9)/9)*base*pressure
   beadMatrix.makeScale(r,r,r).setPosition((Math.sin(i*791)*.49)*base,(((i*.618+t*.13+p*.83)%1)-.5)*base*1.16,(i%3?-.7:.7)*base)
   beadMesh.setMatrixAt(i,beadMatrix)
  }beadMesh.instanceMatrix.needsUpdate=true
 }
 // Rotate the assembled watch around the middle of its bracelet, not the dial surface.
 const turn=2*pi*smooth(spin,0,1)
 world.rotation.y=turn
 world.position.set(centerX*(1-fx),centerY*(1-fx),0)
 world.scale.setScalar(1+fx*(Math.min(w,h)*.98/base-.38))
 for(const r of rigs){
  pose(A,n,r,t);pose(B,next,r,t)
  const g=r.root
  const size=mix(A.size,B.size,u)
  g.visible=size>.3
  if(!g.visible)continue
  g.position.lerpVectors(A.pos,B.pos,u)
  if(spin<1){
   const center=new V(0,0,-2.36).applyQuaternion(A.q).multiplyScalar(A.size)
   center.x-=A.size*.47
   const drift=center.clone().applyAxisAngle(new V(0,1,0),-turn).sub(center)
   g.position.add(drift)
  }
  g.quaternion.slerpQuaternions(A.q,B.q,u)
  g.scale.setScalar(size)
 }
}
function frame(ms){
 requestAnimationFrame(frame)
 if(document.hidden||window.scrollY>=story.offsetHeight||document.querySelector('dialog').open)return
 if(ms-last<(mobile&&Math.abs(target-progress)<.002&&!drag&&Math.abs(+focus-fx)<.002?30:15)||reduced&&!dirty&&target===progress&&fx===+focus&&!drag&&current>=0&&y===0)return
 dirty=false;const dt=Math.min(.45,(ms-last)/1000);last=ms
 if(!drag)y*=Math.exp(-Math.abs(target-progress)*dt*27)
 progress=reduced?target:T.MathUtils.damp(progress,target,13,dt)
 fx=reduced?+focus:T.MathUtils.damp(fx,+focus,7,dt)
 const spin=reduced?1:clamp(1+progress/introLength,0,1)
 const p=Math.max(0,progress)
 animate(p,reduced?0:ms*.001,dt,spin)
 renderer.render(scene,camera)
 caption(Math.round(p),p)
}
requestAnimationFrame(frame)
