// Projects + Gallery: viewer, gameplay previews, gallery filters, gentle reveal.
const viewer=document.getElementById('viewer'),vbox=document.getElementById('vbox'),vtitle=document.getElementById('vtitle')
const close=()=>{vbox.innerHTML='';viewer.close()}
document.querySelectorAll('a[data-media]').forEach(a=>a.addEventListener('click',e=>{
  if(typeof viewer.showModal!=='function')return
  e.preventDefault();vtitle.textContent=a.dataset.title
  vbox.innerHTML=a.dataset.media==='video'?`<video src="${a.getAttribute('href')}" controls autoplay playsinline></video>`:`<img src="${a.getAttribute('href')}" alt="${a.dataset.title}">`
  viewer.showModal()}))
document.getElementById('vclose').addEventListener('click',close)
viewer.addEventListener('click',e=>{if(e.target===viewer)close()})
viewer.addEventListener('close',()=>{vbox.innerHTML=''})
// previews: hover on desktop, in view on touch
const touch=matchMedia('(hover:none)').matches
document.querySelectorAll('a.vid').forEach(a=>{const v=a.querySelector('video');if(!v)return
  const on=()=>v.play().catch(()=>{}),off=()=>v.pause()
  if(touch)new IntersectionObserver(([e])=>e.isIntersecting?on():off(),{threshold:.7}).observe(a)
  else{a.addEventListener('pointerenter',on);a.addEventListener('pointerleave',off)}})
// gallery filters
const fb=document.querySelectorAll('.filters button')
fb.forEach(b=>b.addEventListener('click',()=>{fb.forEach(x=>x.setAttribute('aria-pressed',x===b));const f=b.dataset.filter
  document.querySelectorAll('.gt').forEach(t=>t.hidden=!(f==='all'||t.dataset.type===f))}))
// reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1})
document.querySelectorAll('.rv').forEach(el=>io.observe(el))
import('./ui/menu.js?v=1').then(m=>m.initMenu()).catch(()=>{})
import('./ui/mail.js?v=1').then(m=>m.initMail()).catch(()=>{})
