(() => {
  const panel=document.querySelector('#auction-picks');
  async function load() {
    // Read the same product data used by the collection. Never insert fetched HTML.
    const res=await fetch('/shop/',{cache:'no-cache'});
    if(!res.ok) return;
    const match=(await res.text()).match(/const PRODUCTS = (\[[\s\S]*?\n\]);/);
    if(!match) return;
    const catalog=window.BBR_SHOPIFY;
    if(!catalog?.enabled) return;
    const pieces=JSON.parse(match[1]).filter(p=>{
      const v=catalog.products[p.id];
      return p.availability==='available' && p.tag!=='Sold' && p.price_display!=='Inquire' &&
        p.price>0 && v?.ready && v.approvedPrice===p.price && /^\d+$/.test(v.variantId) &&
        /^\/(images|shop\/images)\//.test(p.photos?.[0]);
    }).sort((a,b)=>b.collectionNumber-a.collectionNumber).slice(0,3);
    for(const p of pieces){
      const a=document.createElement('a'), img=new Image(), title=document.createElement('span'), price=document.createElement('b');
      a.href='/shop/?item='+encodeURIComponent(p.id);
      a.dataset.piece=p.collectionNumber;
      img.loading='lazy';img.alt='';img.src=p.photos[0];
      title.textContent='#'+p.collectionNumber+' \u00b7 '+p.title;
      price.textContent=p.price_display;
      a.append(img,title,price);
      panel.append(a);
    }
  }
  const show=()=>load().catch(()=>{}); // The collection link works even without data.
  if ('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();show();}
    },{rootMargin:'800px'});
    observer.observe(panel.parentElement);
  } else show();
})();
