'use strict';
(function(){
 let installPrompt=null;
 const tr=x=>globalThis.FGI18n?.t(x,globalThis.FGI18n.get())||x;
 if(window.navigator.standalone||matchMedia('(display-mode: standalone)').matches)document.documentElement.classList.add('fg-installed');
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;});
 window.addEventListener('appinstalled',()=>{installPrompt=null;document.documentElement.classList.add('fg-installed')});
 function instructions(){
  const d=document.createElement('dialog');d.className='fg-install-dialog';d.setAttribute('aria-labelledby','install-title');
  const title=document.createElement('h2');title.id='install-title';title.textContent=tr('Install FormGuard');
  const p=document.createElement('p');
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  p.textContent=tr(ios?'On iPhone or iPad, open this link in Safari, then tap Share and Add to Home Screen.':'Open your browser menu and choose Install app or Add to Home screen when available.');
  const hint=document.createElement('p');hint.textContent=tr('An internet connection and a running FormGuard server are required. Fictional information only.');
  const close=document.createElement('button');close.className='btn primary';close.textContent=tr('Close');close.addEventListener('click',()=>d.close());
  d.append(title,p,hint,close);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
 }
 document.addEventListener('click',async e=>{
  const toggle=e.target.closest('.mobile-toggle');if(toggle){const side=toggle.closest('.side'),open=side.classList.toggle('mobile-open');toggle.setAttribute('aria-expanded',String(open));return}
  if(e.target.closest('[data-install]')){if(installPrompt){const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();await prompt.userChoice}catch{instructions()}}else instructions();}
 });
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){const side=document.querySelector('.side.mobile-open');if(side){side.classList.remove('mobile-open');side.querySelector('.mobile-toggle')?.setAttribute('aria-expanded','false');}}});
 if('serviceWorker'in navigator&&window.isSecureContext){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}
})();
