const picker = document.querySelector('select')
const sea = document.querySelector('.sea')
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let frame, visible = true, last = -100
// A torus knot with a moving ribbon of light wrapped around its strand.
let aim=0, lean=0
canvas.onpointermove=e=>{aim=(e.offsetX/canvas.clientWidth-.5)*1.6}
canvas.onpointerleave=()=>{aim=0}
const dots = []
for(let i=0;i<360;i++){
  const t=i*Math.PI/180
  const r=2+Math.cos(3*t)
  for(let j=0;j<32;j++){
    const a=j*Math.PI/16+3*t
    const w=r+.48*Math.cos(a)
    dots.push([w*Math.cos(2*t),w*Math.sin(2*t),Math.sin(3*t)+.48*Math.sin(a),j%8===0])
  }
}
function draw(time){
  if(!reduce.matches) frame=requestAnimationFrame(draw)
  if(time-last<40)return
  last=time
  const {width:w,height:h}=canvas
  const scale=Math.min(w/7.2,h/6.45)
  lean+=(aim-lean)*.14
  const angle=time*.00022+.6+lean, c=Math.cos(angle), s=Math.sin(angle)
  const tilt=.72+.36*Math.sin(time*.00031), u=Math.cos(tilt), v=Math.sin(tilt)
  ctx.clearRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  for(const [x,y,z,bright] of dots){
    const b=y*c-x*s
    const depth=(b*v+z*u+4)/8
    const size=Math.max(1,scale*(.014+.028*depth))*(bright?1.4:1)
    ctx.fillStyle=bright?'#66dfff':'#337aff'
    ctx.globalAlpha=.12+depth*depth
    ctx.fillRect(w/2+(x*c+y*s)*scale,h/2+(b*u-z*v)*scale,size,size)
  }
}
function refresh(){
  cancelAnimationFrame(frame)
  if(visible && picker.value==='storm' && !reduce.matches) sea.play().catch(()=>{})
  else sea.pause()
  if(!visible || picker.value!=='signal')return
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=canvas.clientWidth*ratio
  canvas.height=canvas.clientHeight*ratio
  last=-100
  draw(0)
}
function selectDesign(){
  picker.value=location.hash.slice(1)
  if(!picker.value)picker.value='signal'
  document.documentElement.dataset.look=picker.value
  document.querySelector('.intro').textContent={
    signal:'I build software across the stack. My work spans credit card approvals, AI orchestration and games you can play right here.',
    print:'I’ve managed a credit card approval pipeline. For my portfolio, I built a world you can drive through.',
    storm:'I built a playable portfolio. Take the helm, find the islands and drive through my projects.'
  }[picker.value]
  refresh()
}
picker.onchange=()=>{
  history.replaceState(null,'','#'+picker.value)
  selectDesign()
  scrollTo(0,0)
}
window.onhashchange=()=>{if(location.hash!=='#work')selectDesign()}
reduce.onchange=refresh
new ResizeObserver(refresh).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(document.querySelector('.hero'))
selectDesign()
