const picker=document.querySelector('select')
const dialog=document.querySelector('dialog')
const output=document.querySelector('#content')
function show(){
 picker.value=location.hash.slice(1)
 if(!picker.value)picker.selectedIndex=0
 document.body.className=picker.value
 for(const el of document.querySelectorAll('main>section'))el.hidden=el.id!==picker.value
 scrollTo(0,0)
}
picker.onchange=()=>{history.replaceState(null,'','#'+picker.value);show()}
window.onhashchange=show
show()
document.onclick=e=>{
 const btn=e.target.closest('[data-open],[data-film]')
 if(btn){
  output.replaceChildren(document.getElementById(btn.dataset.open||'film').content.cloneNode(true))
  if(!dialog.open)dialog.showModal()
  output.querySelector('video')?.play().catch(()=>{})
 }
 if(e.target===dialog||e.target.closest('.close'))dialog.close()
}
dialog.onclose=()=>output.replaceChildren()
for(const question of document.querySelectorAll('details'))question.name='questions'
function clock(){document.querySelector('time').textContent=new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}
clock()
setInterval(clock,10000)
