(() => {
 const card=document.querySelector('.barn-short');
 const play=card.querySelector('.short-play'), title=card.querySelector('.short-title');
 let id=play.pathname.split('/').pop();
 play.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();
   const frame=document.createElement('iframe');
   frame.title=title.textContent;
   frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
   frame.allowFullscreen=true;
   frame.referrerPolicy='strict-origin-when-cross-origin';
   frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0';
   play.replaceWith(frame);
   frame.focus({preventScroll:true});
 });
 if(card.hasAttribute('data-pinned'))return;
 fetch('/latest-short').then(r=>r.json()).then(data=>{
   if(!play.isConnected||!/^[-_a-zA-Z0-9]{11}$/.test(data.id)||!data.title)return;
   id=data.id;
   title.textContent=data.title;
   play.href=title.href='https://www.youtube.com/shorts/'+id;
   play.querySelector('img').src='https://i.ytimg.com/vi/'+id+'/maxresdefault.jpg';
   play.querySelector('img').onerror=function(){this.onerror=null;this.src='https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'};
 }).catch(()=>{}); // Keep the featured Short if the feed is unavailable.
})();
