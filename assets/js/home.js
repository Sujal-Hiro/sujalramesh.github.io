const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15})
document.querySelectorAll('.rv').forEach(el=>io.observe(el))
const touch=matchMedia('(hover:none)').matches
document.querySelectorAll('.pol').forEach(p=>{const v=p.querySelector('video');if(!v)return
 if(touch)new IntersectionObserver(([e])=>{if(e.isIntersecting){v.play().catch(()=>{});v.style.opacity=1}else{v.pause();v.style.opacity=0}},{threshold:.7}).observe(p)
 else{p.addEventListener('pointerenter',()=>v.play().catch(()=>{}));p.addEventListener('pointerleave',()=>v.pause())}})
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

import('./games/buddy.js?v=13').then(m=>m.initBuddy()).catch(()=>{})
// below-the-fold pictures load only when you scroll near them
const lazy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.style.backgroundImage=`url(${e.target.dataset.bg})`;lazy.unobserve(e.target)}),{rootMargin:'600px 0px'})
document.querySelectorAll('[data-bg]').forEach(el=>lazy.observe(el))
import('./ui/menu.js?v=1').then(m=>m.initMenu()).catch(()=>{})
import('./ui/mail.js?v=1').then(m=>m.initMail()).catch(()=>{})
