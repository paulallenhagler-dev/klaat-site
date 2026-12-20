/* One live source across the reading rooms. */
(()=>{
 const key='klaat-reading-position',button=document.getElementById('kplay'),message=document.getElementById('kmessage');
 if(!button)return;
 let host=null;
 try{if(parent!==window&&parent.KlaatReader)host=parent.KlaatReader}catch{}
 const audio=host?host.audio:new Audio();
 const tell=t=>{message.textContent=t;setTimeout(()=>{if(message.textContent===t)message.textContent=''},4000)};
 const sync=()=>{const playing=!audio.paused&&!audio.ended;button.textContent=playing?'Pause':'Play';button.setAttribute('aria-pressed',String(playing));button.setAttribute('aria-label',playing?'Pause performance':'Play performance')};
 if(!host){
   audio.preload='none';audio.src='/assets/klaat-opening-performance.m4a';audio.loop=true;
   audio.addEventListener('error',()=>{sync();tell('Audio unavailable. Tap Play to retry.')});
   audio.addEventListener('loadedmetadata',()=>{try{const t=Number(sessionStorage.getItem(key));if(t>0&&t<audio.duration)audio.currentTime=t}catch{}},{once:true});
   window.addEventListener('pagehide',()=>{if(audio.currentTime>0)try{sessionStorage.setItem(key,audio.currentTime)}catch{}audio.pause()});
 }
 let clean=new AbortController();
 for(const e of ['playing','pause','ended'])audio.addEventListener(e,sync,{signal:clean.signal});
 window.addEventListener('pagehide',()=>{if(host)clean.abort()});
 window.addEventListener('pageshow',()=>{if(clean.signal.aborted){clean=new AbortController();for(const e of ['playing','pause','ended'])audio.addEventListener(e,sync,{signal:clean.signal})}sync()});
 sync();
 button.onclick=async()=>{if(host){host.toggle();return}if(!audio.paused){audio.pause();return}
 try{if(audio.error)audio.load();await audio.play()}catch{tell('Playback could not start. Try Play again.')}sync()};
 const toggle=()=>!audio.paused?audio.pause():button.click();
 if(host){
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();host.leave()}});
  document.getElementById('klinks').insertAdjacentHTML('beforeend','<a href="#" id="outside" target="_blank" rel="noopener">Open separately ↗</a>');
  const separate=document.getElementById("outside");
  separate.href=location.href;
  addEventListener("hashchange",()=>separate.href=location.href);
  separate.addEventListener("click",()=>separate.href=location.href);
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');if(!a||a.target||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
   const u=new URL(a.href,location.href);if(u.origin!==location.origin)return;
   if(host&&['/','/index.html'].includes(u.pathname)){e.preventDefault();host.leave(u);return}
   if(!host&&!audio.paused&&(u.pathname!==location.pathname||u.search!==location.search)&&u.pathname.endsWith('.html')&&u.pathname!='/index.html'){
    e.preventDefault();window.KlaatReader={audio,toggle,leave:(u)=>{document.getElementById("reading-layer")?.close();if(u)location.href=u.href}};
    launchReader(u.href);
   }
 });
})();
function launchReader(url){
 const cover=document.createElement('dialog');
 cover.id="reading-layer";cover.setAttribute("aria-label","KLAAT reading room");
 cover.style.cssText='position:fixed;inset:0;padding:0;border:0;width:100vw;max-width:none;height:100dvh;max-height:none;margin:0;background:#0c0b0a';
 const frame=document.createElement('iframe');frame.title="KLAAT writing";frame.style.cssText="display:block;width:100%;height:100%;border:0";
 const leave=document.createElement("button");leave.textContent="← Return";leave.style.cssText="position:absolute;top:12px;left:15px;padding:12px;background:#141210;color:white;border:1px solid #866";leave.onclick=()=>cover.close();
 cover.append(frame,leave);document.body.append(cover);cover.showModal();
 const was=document.documentElement.style.overflow;document.documentElement.style.overflow="hidden";
 cover.addEventListener('close',()=>{document.documentElement.style.overflow=was;cover.remove()},{once:true});
 frame.onload=()=>{try{leave.hidden=!!frame.contentDocument.getElementById("kmast")}catch{leave.hidden=false}};
 frame.src=url;
}
