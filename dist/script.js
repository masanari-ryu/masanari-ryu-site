const root=document.documentElement;
const menuButton=document.querySelector('.menu-button');
const mobileNav=document.querySelector('.mobile-nav');
const topButton=document.querySelector('.back-to-top');
const form=document.querySelector('#contact-form');
function closeMenu(){menuButton.setAttribute('aria-expanded','false');mobileNav.classList.remove('open');document.body.classList.remove('menu-open')}
if(menuButton&&mobileNav){menuButton.addEventListener('click',()=>{const open=menuButton.getAttribute('aria-expanded')==='true';menuButton.setAttribute('aria-expanded',String(!open));mobileNav.classList.toggle('open',!open);document.body.classList.toggle('menu-open',!open)});mobileNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu))}
const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.1,rootMargin:'0px 0px -30px'});
document.querySelectorAll('.reveal').forEach(item=>observer.observe(item));
if(topButton){window.addEventListener('scroll',()=>topButton.classList.toggle('visible',window.scrollY>700),{passive:true});topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}))}
if(form){form.addEventListener('submit',async event=>{event.preventDefault();const status=form.querySelector('.form-status'),button=form.querySelector('button[type="submit"]'),ja=root.lang==='ja';if(!form.checkValidity()){form.reportValidity();return}button.disabled=true;status.textContent=ja?'送信しています…':'Sending…';try{const fields=new FormData(form);const response=await fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(fields))});if(!response.ok)throw new Error('send failed');status.textContent=ja?'お問い合わせを受け付けました。':'Your message has been received.';form.reset()}catch{status.textContent=ja?'送信できませんでした。時間をおいて再度お試しいただくか、contact@masanari-ryu.com へ直接ご連絡ください。':'Your message could not be sent. Please try again or email contact@masanari-ryu.com.'}finally{button.disabled=false}})}
