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

// A slow, reversible magnetic pixel field stays inside the original portrait.
(()=>{
 const portrait=document.querySelector('.intro-photo');
 const layer=portrait?.querySelector('.intro-photo-back');
 if(!layer)return;
 const canvas=document.createElement('canvas');layer.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return;
 let seed=7319;
 const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 const particles=Array.from({length:2100},()=>{
  const angle=random()*Math.PI*2,radius=Math.sqrt(random());
  return {x:Math.cos(angle)*radius,y:Math.sin(angle)*radius,size:1.4+random()*4.5,turn:(random()-.5)*.7,edge:random()*Math.PI*2,tone:random(),drift:random()};
 });
 let width=340,frame=0,last=0,enteredAt=0,inside=false,progress=0,target=0;
 let direction={x:1,y:0},pointer={x:-1,y:0},magnet={x:-1,y:0};
 const clamp=value=>Math.max(0,Math.min(1,value));
 const desktop=matchMedia('(min-width: 1024px) and (hover:hover) and (pointer:fine)');
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const schedule=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);};
 const resize=()=>{
  width=portrait.querySelector('.intro-photo-flip').getBoundingClientRect().width;
  const ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(width*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);schedule();
 };
 function draw(now){
  frame=0;const dt=Math.min(50,last?now-last:16);last=now;
  const held=inside&&now-enteredAt<180;
  const goal=held?0:target,blend=reduced()?1:1-Math.exp(-dt/480);
  progress+=(goal-progress)*blend;
  magnet.x+=(pointer.x-magnet.x)*(reduced()?1:1-Math.exp(-dt/260));
  magnet.y+=(pointer.y-magnet.y)*(reduced()?1:1-Math.exp(-dt/260));
  if(Math.abs(goal-progress)<.0008)progress=goal;
  ctx.clearRect(0,0,width,width);
  const radius=width/2,scale=width/340;
  const living=desktop.matches&&!reduced(),time=now/1000;
  if(progress>.001){
   ctx.save();ctx.beginPath();ctx.arc(radius,radius,radius,0,Math.PI*2);ctx.clip();
   // A broken, noisy edge fills the small spaces behind the assembled pixels.
   ctx.save();ctx.translate(radius,radius);ctx.rotate(Math.atan2(direction.y,direction.x));
   ctx.fillStyle='#234bff';
   const frontier=(progress*2-1)*radius;
   for(let y=-radius;y<radius;y+=3*scale){
    const noise=(Math.sin(y/(26*scale))*20+Math.sin(y/(11*scale))*8+Math.sin(y*1.71)*3)*scale;
    ctx.fillRect(-radius,y,Math.max(0,frontier+radius-15*scale+noise),3*scale+.5);
   }
   ctx.restore();
   for(const p of particles){
    const depth=(p.x*direction.x+p.y*direction.y+1)/2+(Math.sin(p.y*15+p.x*5)+Math.sin(p.x*23-p.y*7))*.023;
    const assembly=clamp((progress-depth+.035)/.16);
    if(assembly===0)continue;
    const flight=(1-assembly)*(1-assembly);
    // Fragments start at several inner edges, then curve towards their destination.
    const sx=Math.cos(p.edge)*.98,sy=Math.sin(p.edge)*.98;
    const proximity=Math.exp(-((p.x-magnet.x)**2+(p.y-magnet.y)**2)/.2)*.2*assembly;
    // Each fragment breathes at its own slow rhythm, even when the pointer rests.
    const phase=p.drift*Math.PI*2;
    const sway=living?scale*assembly*(.6+p.tone*.9):0;
    const dx=Math.sin(time*(.48+p.drift*.27)+phase)*sway;
    const dy=Math.cos(time*(.37+p.tone*.24)+phase*1.7)*sway;
    const turn=living?Math.sin(time*.42+phase)*.07*assembly:0;
    const x=dx+(sx*flight+p.x*(1-flight)+(magnet.x-p.x)*proximity)*radius;
    const y=dy+(sy*flight+p.y*(1-flight)+(magnet.y-p.y)*proximity)*radius;
    const size=p.size*scale*(.65+.35*assembly);
    ctx.save();ctx.translate(radius+x,radius+y);ctx.rotate(p.turn*(1+.7*flight)+turn);
    ctx.globalAlpha=assembly;
    ctx.fillStyle=p.tone<.22?'#4968ff':p.tone>.8?'#1839d4':'#234bff';
    ctx.fillRect(-size/2,-size/2,size,size);
    if(size>3){ctx.fillStyle='rgba(10,27,113,.35)';ctx.fillRect(size/2-.7,-size/2,.7,size);}
    ctx.restore();
   }
   ctx.restore();
  }
  if((living&&inside&&progress>.001)||held||Math.abs(goal-progress)>.0008||Math.hypot(pointer.x-magnet.x,pointer.y-magnet.y)>.002)schedule();
  else last=0;
 }
 const move=event=>{
  if(!desktop.matches)return;
  const rect=canvas.getBoundingClientRect();
  const point={x:(event.clientX-rect.left)/rect.width*2-1,y:(event.clientY-rect.top)/rect.height*2-1};
  if(Math.hypot(point.x,point.y)>1){inside=false;target=0;schedule();return;}
  if(!inside){
   inside=true;enteredAt=performance.now();
   const length=Math.hypot(point.x,point.y)||1;
   direction={x:-point.x/length,y:-point.y/length};
   if(length<.05)direction={x:1,y:0};
  }
  pointer=point;target=clamp((point.x*direction.x+point.y*direction.y+1)/2*1.12);schedule();
 };
 desktop.addEventListener('change',()=>{if(!desktop.matches){inside=false;target=0;progress=0;last=0;cancelAnimationFrame(frame);frame=0;ctx.clearRect(0,0,width,width);}});
 portrait.addEventListener('pointerenter',move);portrait.addEventListener('pointermove',move);
 portrait.addEventListener('pointerleave',()=>{inside=false;target=0;schedule();});
 document.addEventListener('visibilitychange',()=>{
  cancelAnimationFrame(frame);frame=0;last=0;
  if(!document.hidden)schedule();
 });
 new ResizeObserver(resize).observe(portrait);resize();
})();
