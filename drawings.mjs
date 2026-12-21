const pi=Math.PI
// Vector horology drawings, shared across the service desk and journal.
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*360/n,i)).join('')
const circle=(r,x=0,y=0,style='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${style}/>`
function gear(x,y,r,teeth,rev=false){
 return `<g transform="translate(${x} ${y})"><g class="cog ${rev?'reverse':''}">${seq(teeth,a=>`<path d="M-2 ${-r}v-4h4v4" transform="rotate(${a})"/>`)}${circle(r)+circle(r-6)+circle(9)+circle(3)}${seq(6,a=>`<path d="M-2 -9V${6-r}m4 0V-9" transform="rotate(${a})"/>`)}</g></g>`
}
function hairspring(){
 let path=''
 for(let i=0;i<620;i++){
  const t=i*.119,r=14+i*.144
  path+=(i?'L':'M')+(r*Math.cos(t)).toFixed(2)+' '+(r*Math.sin(t)).toFixed(2)
 }
 return `<g class="oscillate"><path d="${path}" opacity=".57"/>${circle(115)+circle(110)+circle(16)+circle(6)}
 ${seq(4,a=>`<g transform="rotate(${a})"><path d="M-4 -15L-6 -110H6L4 -15Z" class="cut"/>${circle(4,0,-103)}<path d="M66 -87l6 7 8-7-6-7z"/></g>`)}</g>`
}
const designs=[
 gear(-36,14,65,56)+gear(68,-34,45,38,true)+gear(59,64,37,32,true),
 hairspring(),
 `<g transform="rotate(-23)">${[115,98,80,68].map(r=>`<ellipse rx="${r}" ry="${r*.63}"/>`).join('')}<path d="M-115 0v19a115 73 0 0 0 230 0V0"/>${seq(24,(_,i)=>{const a=i*pi/24;return circle(1.7,106*Math.cos(a),67*Math.sin(a))})}</g>`,
 `<g transform="rotate(32)">${[-1,0,1].map(y=>`<g transform="translate(0 ${y*72})"><rect x="-33" y="-35" width="66" height="70" rx="8"/>${[-1,1].map(x=>`<rect x="${x*61-24}" y="-49" width="48" height="70" rx="8"/>`).join('')}</g>`).join('')}<path d="M-127 0h254" stroke-dasharray="3 6"/></g>`
]
export function art(i=0){
 return `<div class="drawing" aria-hidden="true"><svg viewBox="-200 -200 400 400">
 <g opacity=".36">${circle(163)+circle(145)}<path d="M-190 0H190M0 -190V190" stroke-dasharray="2 6"/>
 ${seq(120,(a,k)=>`<path transform="rotate(${a})" d="M0 -159v${k%5?4:10}"/>`)}</g>
 ${designs[i%4]}</svg></div>`
}
