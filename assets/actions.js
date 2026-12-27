(() => {
  // Count actions, never addresses, message contents, full URLs or visitor IDs.
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const query = new URLSearchParams(location.search);
  const route = location.pathname.split('/')[1] || 'home';
  const page = /^(home|gallery|shop|contact-us|newsletter|shows?|social|faq|videos|library|printed-relics|relic-room)$/.test(route) ? route : 'other';
  const tagged = query.get('utm_source');
  const ref = document.referrer ? new URL(document.referrer).hostname : '';
  const source = ['facebook','youtube','google'].includes(tagged) ? tagged :
    ['facebook','youtube','google'].find(site => ref === site+'.com' || ref.endsWith('.'+site+'.com')) ||
    (ref && ref !== location.hostname ? 'other' : 'untagged');
  const label = query.get('utm_campaign');
  const campaign = /^(auction_20[0-9]{6}|collection|newsletter)$/.test(label) ? label : '-';
  function count(action,item=0) {
    fetch('/bbr-events',{method:'POST',credentials:'omit',referrerPolicy:'origin',
      headers:{'X-BBR':'1','Content-Type':'application/json'},keepalive:true,
      body:JSON.stringify({action,item,page,source,campaign})}).catch(()=>{});
  }
  window.bbrCount = count;
  if (tagged && campaign !== '-' && !query.has('bbr_via')) count('landing');
  if (page === 'shop' && typeof linkedPiece !== 'undefined' && linkedPiece && !isSoldPiece(linkedPiece)) {
    count('view',linkedPiece.collectionNumber);
  }
  function follow(e) {
    const a=e.target.closest('a[href]');
    if (!a || (e.type==='auxclick' && e.button!==1)) return;
    const u=new URL(a.href,location.href);
    if (u.protocol==='mailto:') {
      const id=a.closest('[data-id]')?.dataset.id || query.get('item');
      const piece=page==='shop' && typeof listedPieces!=='undefined' && listedPieces.find(p=>p.id===id);
      count('email',piece?.collectionNumber || 0);
    } else if (/^(www\.)?facebook\.com$/.test(u.hostname) && /^\/(groups\/910205539314663|share\/g)\b/.test(u.pathname)) count('group');
    else if (u.hostname==='barnburnerrelics.myshopify.com' && u.searchParams.get('utm_campaign')==='collector_signup') count('newsletter');
    else if (u.origin===location.origin && u.pathname==='/shop/') {
      if (page==='gallery') {
        if (a.dataset.piece) count('auction_pick',Number(a.dataset.piece));
        else count('auction_shop');
      }
      if (campaign!=='-' && tagged===source && (!u.searchParams.has('utm_source') || u.searchParams.get('utm_source')===source)) {
        u.searchParams.set('utm_source',source);
        u.searchParams.set('utm_campaign',campaign);
        u.searchParams.set('bbr_via',page);
        a.href=u.href;
      }
    }
  }
  document.addEventListener('click',follow,true);
  document.addEventListener('auxclick',follow,true);
})();
