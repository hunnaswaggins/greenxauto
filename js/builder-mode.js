// Inlined after the viewport declaration by tools/build.cjs.
// Resolve once per page. Rotating a device can't reset an active draft.
window.GX_EDITOR=(()=>{
  const nav=window.navigator||{};
  const ua=nav.userAgent||'';
  const mobile=!!(nav.userAgentData?.mobile ||
    /Android|iPhone|iPad|iPod|Mobile|Tablet|Kindle|Silk\//i.test(ua) ||
    (nav.maxTouchPoints>1 && /Macintosh|MacIntel/.test(ua+' '+nav.platform)) ||
    window.matchMedia?.('(pointer: coarse) and (hover: none)')?.matches ||
    window.matchMedia?.('(max-width: 767px)')?.matches);
  const page=mobile?'garage2d.html':'garage.html';
  if(mobile){
    document.documentElement.classList.add('gx-mobile');
    document.addEventListener('DOMContentLoaded',()=>{
      document.querySelectorAll('[data-desktop-only]').forEach(node=>node.remove());
      for(const a of document.querySelectorAll('a[href^="garage.html"],a[href^="garage3d.html"]')){
        const href=a.getAttribute('href');
        a.setAttribute('href',href.replace(/^garage(?:3d)?\.html(?=[?#]|$)/,page));
      }
      for(const el of document.querySelectorAll('[data-mobile-text]'))el.textContent=el.dataset.mobileText;
      for(const img of document.querySelectorAll('img[data-mobile-src]')){
        img.src=img.dataset.mobileSrc;
        img.alt=img.dataset.mobileAlt;
      }
    },{once:true});
  }
  return Object.freeze({mobile,page,label:mobile?'2D':'3D'});
})();
