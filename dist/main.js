const toggle=document.querySelector('.menu');const nav=document.getElementById('nav');
if(toggle&&nav){toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Aizvērt izvēlni':'Atvērt izvēlni');nav.classList.toggle('open',open);});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){toggle.click();toggle.focus();}});}

const backToTop = document.querySelector('.back-to-top');
if (backToTop) {
  const updateBackToTop = () => {
    backToTop.hidden = window.scrollY < Math.max(500, window.innerHeight * .8);
  };
  window.addEventListener('scroll', updateBackToTop, {passive: true});
  window.addEventListener('resize', updateBackToTop);
  backToTop.addEventListener('click', () => {
    const heading = document.querySelector('h1') || document.getElementById('saturs');
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll: true}); }
    window.scrollTo({top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  });
  updateBackToTop();
}

// Open a collapsed activity section when following its navigation link.
(()=>{const reveal=hash=>{const section=document.getElementById(hash.slice(1));if(section?.matches('details.activity-group'))section.open=true;};
reveal(location.hash);window.addEventListener('hashchange',()=>reveal(location.hash));
document.querySelectorAll('.section-nav a[href^="#"]').forEach(link=>link.addEventListener('click',()=>reveal(link.hash)));})();

// Preserve the selected research theme and anchor when switching languages.
document.querySelectorAll('[data-language-switch]').forEach(link=>{const update=()=>{const target=new URL(link.getAttribute('href'),location.href);target.search=location.search;target.hash=location.hash;link.href=target.pathname+target.search+target.hash;};update();window.addEventListener('hashchange',update);});

// Each pointer entry toggles the portrait mosaic; leaving preserves its state.
(()=>{
 const portrait=document.querySelector('.intro-photo');
 const mosaic=portrait?.querySelector('.intro-photo-back');
 if(!mosaic)return;
 const size=18,cells=[],fragment=document.createDocumentFragment();
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const cell=document.createElement('span');cell.className='portrait-cube';
  fragment.append(cell);cells.push({cell,row,col});
 }
 mosaic.append(fragment);
 portrait.addEventListener('pointerenter',event=>{
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const rect=mosaic.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;
  const distances=[x,1-x,y,1-y],side=distances.indexOf(Math.min(...distances));
  const revealing=!portrait.classList.contains('is-cubed');
  for(const {cell,row,col} of cells){
   const depth=[col,size-1-col,row,size-1-row][side];
   const jitter=(row*13+col*7)%7;
   cell.style.transitionDelay=(depth*24+jitter*12)+'ms';
  }
  portrait.classList.toggle('is-cubed',revealing);
 });
})();
