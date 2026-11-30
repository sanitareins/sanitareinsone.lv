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
 const size=32,cells=[],fragment=document.createDocumentFragment();
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  const dx=(col+.5)/size-.5,dy=(row+.5)/size-.5;
  if(Math.hypot(dx,dy)>.505)continue;
  const seed=(row*37+col*19+row*col*7+23)%97;
  const cell=document.createElement('span');cell.className='portrait-cube';
  cell.style.gridColumn=(col+1)+' / span 1';
  cell.style.gridRow=(row+1)+' / span 1';
  cell.style.setProperty('--cube-depth',(1+seed%3)+'px');
  cell.style.setProperty('--cube-rise',(1+seed%7)+'px');
  cell.style.setProperty('--cube-top','hsl(230 100% '+(54+seed%7)+'%)');
  fragment.append(cell);cells.push({cell,row,col,seed});
 }
 mosaic.append(fragment);
 portrait.addEventListener('pointerenter',event=>{
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
  const rect=mosaic.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;
  const distances=[x,1-x,y,1-y],side=distances.indexOf(Math.min(...distances));
  const revealing=!portrait.classList.contains('is-cubed');
  portrait.classList.toggle('is-cubed',revealing);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  for(const item of cells){
   const {cell,row,col,seed}=item;
   if(reduced){item.animation?.cancel();continue;}
   const dx=(col+.5)/size-.5,dy=(row+.5)/size-.5;
   const length=Math.hypot(dx,dy)||1;
   const distance=rect.width*(.72+seed%11/100)-length*rect.width;
   const scatterX=dx/length*distance,scatterY=dy/length*distance;
   const turn=(seed%2?1:-1)*(25+seed%55),rise=1+seed%7;
   const loose=`translate3d(${scatterX}px,${scatterY}px,${35+seed%50}px) rotateX(${turn}deg) rotateY(${-turn*.7}deg) rotateZ(${turn*.45}deg) scale(.65)`;
   const near=`translate3d(${scatterX*.22}px,${scatterY*.22-8}px,${rise+25}px) rotateX(${turn*.18}deg) rotateY(${-turn*.12}deg) rotateZ(${turn*.08}deg) scale(.97)`;
   const curvature=22*Math.sqrt(Math.max(0,1-4*(dx*dx+dy*dy)));
   const settled=`translate3d(0,0,${rise+curvature}px) rotateX(${-dy*42}deg) rotateY(${dx*42}deg) rotateZ(0) scale(1.015)`;
   let frames=[{transform:loose,opacity:0},{transform:near,opacity:1,offset:.57},{transform:`translate3d(0,-2px,${rise+3}px) scale(1.02)`,opacity:1,offset:.86},{transform:settled,opacity:1}];
   if(!revealing)frames=frames.slice().reverse().map(({offset,...frame})=>frame);
   if(item.animation?.playState==='running'){
    const style=getComputedStyle(cell);frames[0]={transform:style.transform,opacity:style.opacity};
   }
   item.animation?.cancel();
   const depth=[col,size-1-col,row,size-1-row][side];
   item.animation=cell.animate(frames,{duration:780+seed%8*18,delay:depth*5+seed%5*12,easing:'cubic-bezier(.2,.65,.3,1)',fill:'both'});
  }
 });
})();
