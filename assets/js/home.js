const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15})
document.querySelectorAll('.rv').forEach(el=>io.observe(el))
const touch=matchMedia('(hover:none)').matches
document.querySelectorAll('.pol').forEach(p=>{const v=p.querySelector('video');if(!v)return
 if(touch)new IntersectionObserver(([e])=>{if(e.isIntersecting){v.play().catch(()=>{});v.style.opacity=1}else{v.pause();v.style.opacity=0}},{threshold:.7}).observe(p)
 else{p.addEventListener('pointerenter',()=>v.play().catch(()=>{}));p.addEventListener('pointerleave',()=>v.pause())}})
const C={h:'#e7e1d6',s:'#c9a978',b:'#9a5b45',d:'#3a332c'}
const F=[['....hhh....','...hhhhh...','...hdhdh...','...hhhhh...','....hhh....','..sssssss..','.s.sssss.s.','.h.sssss.h.','...bbbbb...','...bb.bb...','...bb.bb...','..dd...dd..'],['....hhh....','...hhhhh...','...hdhdh...','...hhhhh...','....hhh....','..sssssss..','.s.sssss.s.','.h.sssss.h.','...bbbbb...','....bbb....','...bb.bb...','...dd.dd...']]
const guy=document.getElementById('guy'),sp=guy.querySelector('.sp'),ground=guy.parentElement
const px=(f,flip)=>{const s=parseFloat(getComputedStyle(guy).getPropertyValue('--s'));return F[f].flatMap((row,y)=>[...row].map((c,x)=>c==='.'?null:`${(flip?10-x:x)*s}px ${(y-11)*s}px 0 ${C[c]}`)).filter(Boolean).join(',')}
const note=document.querySelector(".note.respawn")
const size=()=>{const s=parseFloat(getComputedStyle(guy).getPropertyValue("--s"));guy.style.width=11*s+"px";guy.style.height=12*s+"px";sp.style.bottom="0";sp.style.top="auto";sp.style.transform="translateY("+(-0)+"px)"}
size();addEventListener("resize",size)
const limit=()=>{const gw=ground.clientWidth,gw2=note?gw-note.offsetWidth-70:gw-200;return Math.max(60,gw2)}
let x=40,dir=1,frame=0,t=0,dead=false
function loop(){if(!dead){x+=dir*.8;const max=limit();if(x>max||x<10)dir*=-1;if(++t%10===0)frame^=1;sp.style.setProperty('--px',px(frame,dir<0));guy.style.transform=`translateX(${x}px)`}requestAnimationFrame(loop)}
loop()
guy.addEventListener('click',()=>{if(dead)return;dead=true;guy.classList.add('dead');setTimeout(()=>{x=10;dir=1;guy.classList.remove('dead');guy.classList.add('said');dead=false;setTimeout(()=>guy.classList.remove('said'),1600)},750)})
const mb=document.getElementById('moreBtn'),mo=document.getElementById('more');mb.addEventListener('click',()=>{const open=mo.hidden;mo.hidden=!open;mb.setAttribute('aria-expanded',open);mb.firstChild.textContent=open?'Show fewer ':'Show 6 more projects '})

// gameplay viewer
const viewer=document.getElementById('viewer'),vbox=document.getElementById('vbox'),vtitle=document.getElementById('vtitle')
const closeViewer=()=>{vbox.innerHTML='';viewer.close()}
document.querySelectorAll('a[data-media]').forEach(a=>a.addEventListener('click',e=>{if(typeof viewer.showModal!=='function')return;e.preventDefault()
 vtitle.textContent=a.dataset.title;vbox.innerHTML=a.dataset.media==='video'?'<video src="'+a.getAttribute('href')+'" controls autoplay playsinline></video>':'<img src="'+a.getAttribute('href')+'" alt="'+a.dataset.title+'">';viewer.showModal()}))
document.getElementById('vclose').addEventListener('click',closeViewer)
viewer.addEventListener('click',e=>{if(e.target===viewer)closeViewer()})
viewer.addEventListener('close',()=>{vbox.innerHTML=''})
// the real game
import('./games/invaders.js?v=9').then(m=>m.initInvaders()).catch(()=>{})
