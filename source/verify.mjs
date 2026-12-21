import fs from 'node:fs'
const code=fs.readFileSync('main.js','utf8').replace(/^import ['"].*$/gm,'').replace(/new T.WebGLRenderer.*$/m,'{setPixelRatio(){},setSize(){},render(scene,camera){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)}}').replace(/function texture[\s\S]*?\n}/,'function texture(){return new T.Texture()}')
const test=`
let W=390,H=844,clock=0,count=0
const el={dataset:{},get clientWidth(){return W},get clientHeight(){return H},get offsetHeight(){return H*14.3},get offsetLeft(){return W/H<=.9?0:W*.42},get offsetTop(){return W/H<=.9?62:H*.11},getBoundingClientRect(){return {height:W/H<=.9?H*.68-98:H*.8,width:W/H<=.9?W:.54*W}},querySelectorAll(){return [el,el]},append(){},style:{setProperty(){}},classList:{toggle(){}},setAttribute(){}}
const matchMedia=q=>({matches:q.includes('aspect')&&W/H<=.9}),document={body:el,querySelector:()=>el,createElement:()=>({...el}),createElementNS:()=>({...el})},window={scrollY:0,addEventListener(){}},devicePixelRatio=2,requestAnimationFrame=()=>{},ResizeObserver=class{observe(){}}
`+code+`
for(const [ww,hh] of [[390,844],[375,667],[430,932],[844,390],[1280,780],[1920,1080]]){
 W=ww;H=hh;measure()
 for(let turn=0;turn<=16;turn++){
 window.scrollY=extent*(introLength*turn/16)/(total+introLength);read();progress=target;frame(clock+=50)
 if(Math.abs(world.rotation.y-2*pi*smooth(turn/16,0,1))>.0001||current!==0||!rigs.every(r=>r.root.visible))throw Error('initial turn')
 count++
 }
 for(let n=0;n<=total;n++){
 window.scrollY=extent*(n+introLength)/(total+introLength);read();progress=target;frame(clock+=50)
 let left=w,right=0,top=h,bottom=0
 scene.traverseVisible(o=>{if(!o.isMesh)return
 let v=new T.Vector3(),a=o.geometry.attributes.position
 for(let i=0;i<a.count;i+=9){
 v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).project(camera)
 let xx=(1+v.x)*w/2,yy=(1-v.y)*h/2
 left=Math.min(left,xx);right=Math.max(right,xx);top=Math.min(top,yy);bottom=Math.max(bottom,yy)
 }})
 if(shots[n][2]&&(Math.abs(point.x)>1||Math.abs(point.y)>1))console.warn('anchor offscreen',ww,n,point.x,point.y)
 count++
 if(!Number.isFinite(left)||current!==Math.round(n))throw Error()
 }
 for(let step=total*5;step>=0;step--){
  target=progress=step/5;frame(clock+=50)
  if(!rigs.some(r=>r.root.visible)||!rigs.every(r=>r.root.matrixWorld.elements.every(Number.isFinite)))throw Error('invalid pose')
  count++
 }
}
console.log(count,'valid poses')
`
fs.writeFileSync('.test.mjs',test)
try{await import('./.test.mjs')}finally{fs.unlinkSync('.test.mjs')}
