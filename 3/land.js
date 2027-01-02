// Paint a continuous coastline. Each headland keeps its silhouette on resize.
function paint(){
 const c=document.querySelector('canvas'), w=c.clientWidth,h=c.clientHeight
 if(!w)return
 const d=Math.min(devicePixelRatio,2)
 c.width=w*d;c.height=h*d
 const g=c.getContext('2d')
 g.scale(d,d)
 let seed=39
 const rnd=()=> (seed=seed*16807%2147483647)/2147483647
 const fill=(color,x,y,a,b)=>{g.fillStyle=color;g.fillRect(x,y,a,b)}
 function wash(y,b,...colors){
   const v=g.createLinearGradient(0,y,0,b)
   colors.forEach((a,i)=>v.addColorStop(i/(colors.length-1),a))
   fill(v,0,y,w,b-y)
 }
 const horizon=h*.725, sun=w*.59, radius=Math.min(w*.095,h*.083)
 wash(0,horizon,'#8ed8da','#f2edcc','#ffb177')
 g.fillStyle='#fff9d7';g.beginPath();g.arc(sun,h*.58,radius,0,Math.PI*2);g.fill()
 for(let i=0;i<110;i++)fill('#fff7df42',rnd()*w,h*(.45+.2*rnd()),rnd()*w*.17,1+rnd()*2)
 function ridge(base,lift,color,trees,side){
  let noise=0
  for(let x=0;x<w;x++){
   const t=x/w
   noise=noise*.94+(rnd()-.5)*.006
   const y=h*(base-lift*Math.pow(Math.abs(t-.54)*1.8,2)+.04*Math.sin(t*14+side)+.016*Math.cos(t*34+side)+noise)
   fill(color,x,y,1,h-y)
   if(trees&&rnd()<.42){
    let a=trees*(.25+rnd())
    for(let k=0;k<6;k++){
      g.beginPath();g.moveTo(x,y-a+k*a*.12);g.lineTo(x-a*(k+1)*.026,y-a*.64+k*a*.14);g.lineTo(x+a*(k+1)*.026,y-a*.64+k*a*.14);g.fill()
    }
   }
  }
 }
 ridge(.63,.14,'#dc987a',0,3)
 ridge(.68,.21,'#b07b72',0,1)
 ridge(.713,.19,'#646879',6,5)
 ridge(.77,.23,'#2b5960',16,1)
 g.save();g.translate(0,horizon*2);g.scale(1,-1);g.drawImage(c,0,0,w*d,horizon*d,0,0,w,horizon);g.restore()
 wash(horizon,h,'#ffce8da8','#49858bdc','#103d46')
 for(let i=0;i<2200;i++){
   const x=rnd()*w,y=rnd()
   fill(Math.abs(x-sun)<radius*(.22+rnd()*.6)?'#fff5b99a':'#ffe2ac30',x,horizon+y*(h-horizon),2+rnd()*w*.045,.5+y*1.4)
 }
 ridge(1.21,.55,'#133f42',40,2)
 ridge(1.32,.58,'#092e33',86,0)
 const pixels=g.getImageData(0,0,c.width,c.height)
 for(let i=0;i<pixels.data.length;i+=4){
   const n=(rnd()-.5)*12
   for(let j=0;j<3;j++)pixels.data[i+j]+=n
 }
 g.putImageData(pixels,0,0)
}
new ResizeObserver(paint).observe(document.querySelector('canvas'))
