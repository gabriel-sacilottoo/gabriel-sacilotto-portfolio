const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const art = $('.art');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const band = $('.band>div');
for (const item of band.children) item.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#spark"/></svg>');
const repeat = band.cloneNode(true);
repeat.setAttribute('aria-hidden','true');
band.after(repeat);
const portrait = $('.portrait');
function buildPixel(){
  const ctx = $('.pixel').getContext('2d');
  ctx.drawImage(portrait,0,0,114,114);
  const pixels=ctx.getImageData(0,0,114,114);
  const tones=[[18,18,15],[0,110,144],[0,185,221],[245,158,65],[250,241,212]];
  for (let i=0;i<pixels.data.length;i+=4){
    const rgba=pixels.data;
    rgba.set(tones[Math.min(4,Math.floor(rgba[i]/53))],i);
    rgba[i+3]=rgba[i+3]<120?0:255;
  }
  ctx.putImageData(pixels,0,0);
}
if (portrait.complete && portrait.naturalWidth) buildPixel();
else portrait.addEventListener('load',buildPixel);
const modes=all('[data-style]');
const cycle=$('.cycle');
let paused=reduce.matches, visible=false, idleTimer, holdUntil=0;
function showMode(button){
  modes.forEach(el=>el.setAttribute('aria-pressed',el===button));
  document.documentElement.dataset.mode=button.dataset.style;
  if(!reduce.matches) art.animate([{transform:'scale(.96) rotate(-2deg)',opacity:.65},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'});
}
function schedule(){
  clearTimeout(idleTimer);
  if(paused || !visible || document.hidden || !portrait.naturalWidth)return;
  idleTimer=setTimeout(()=>{
    const current=modes.findIndex(b=>b.dataset.style===document.documentElement.dataset.mode);
    showMode(modes[(current+1)%modes.length]);
    schedule();
  },Math.max(4400,holdUntil-Date.now()));
}
function setPaused(value){
  paused=value;
  cycle.title=paused?'Iniciar troca automática':'Pausar troca automática';
  cycle.setAttribute('aria-label',cycle.title);
  cycle.innerHTML=paused?'<svg><use href="#play"/></svg>':'<svg viewBox="0 0 24 24"><path stroke-width="4" d="M8 6v12M16 6v12"/></svg>';
  schedule();
}
for (const button of modes)button.onclick=()=>{
  showMode(button);
  holdUntil=Date.now()+10000;
  schedule();
};
cycle.onclick=()=>setPaused(!paused);
setPaused(paused);
reduce.addEventListener('change',event=>setPaused(event.matches));
new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.45;
  schedule();
},{threshold:[0,.45]}).observe(art);
portrait.addEventListener('load',schedule);
for(const event of ['pointermove','pointerdown','keydown','scroll','visibilitychange'])
  document.addEventListener(event,schedule,{passive:true});
art.onpointermove=e=>{
  if(reduce.matches||e.pointerType==='touch')return;
  const box=art.getBoundingClientRect();
  art.style.setProperty('--x',((e.clientX-box.left)/box.width-.5)*24+'px');
  art.style.setProperty('--y',((e.clientY-box.top)/box.height-.5)*24+'px');
};
art.onpointerleave=()=>{art.style.removeProperty('--x');art.style.removeProperty('--y')};
const menu=$('.menu');
function toggleMenu(open){
  menu.setAttribute('aria-expanded',open);
  $('header').classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')==='false');
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('header.open')){toggleMenu(false);menu.focus()}});

const panels = all('.feature-media > :not(.segments)');
all('.segments button').forEach((button,i)=>{
  button.onclick=()=>{
    all('.segments button').forEach(el=>el.setAttribute('aria-pressed',el===button));
    panels.forEach((panel,j)=>{
      if(i!==j) panel.querySelector('video')?.pause();
      panel.hidden=i!==j;
    });
  };
});
for (const film of all('.film')) {
  const movie=film.querySelector('video');
  const start=film.querySelector('.filmStart');
  const fallback=film.querySelector('.filmFallback');
  function unavailable(){
    if(!fallback){movie.controls=true;return}
    movie.hidden=start.hidden=true;
    fallback.hidden=false;
  }
  movie.addEventListener('error',unavailable);
  movie.controls=false;
  movie.addEventListener("play",()=>{
    all(".film video").forEach(other=>{if(other!==movie)other.pause()});
    start.hidden=true;movie.controls=true;
  });
  movie.addEventListener('ended',()=>{start.hidden=false;movie.controls=false});
  start.onclick=async ()=>{
    start.hidden=true;
    try {await movie.play();movie.focus()} catch {if(movie.error)unavailable();else movie.controls=true;}
  };
}
const thumbnail=$('.video-cover img');
function recoverPoster(){
  if(thumbnail.src.includes('maxresdefault'))thumbnail.src=thumbnail.src.replace('maxresdefault','hqdefault');
  else if(thumbnail.src.includes('ytimg.com'))thumbnail.src='acervo/recova-tela.webp';
}
thumbnail.addEventListener('error',recoverPoster);
if(thumbnail.complete&&!thumbnail.naturalWidth)recoverPoster();
const viewer=$('#viewer'), stage=$('#stage'), title=$('#mediaTitle'), counter=$('#counter');
let gallery=[],index=0;
function showImage(n){
  index=(n+gallery.length)%gallery.length;
  const shot=gallery[index];
  const image=new Image();
  image.alt=shot.dataset.caption;
  image.src=shot.querySelector('img').src;
  title.textContent=image.alt;
  counter.textContent=(index+1)+' / '+gallery.length;
  stage.replaceChildren(image);
}
function showMedia(link){
  all('video').forEach(v=>v.pause());
  const {yt,clip,label}=link.dataset;
  const photo=!!link.dataset.gallery;
  $('.outside').hidden=!yt;
  $('.view-foot').hidden=!!clip;
  for(const node of [counter,$('.prev'),$('.next')])node.hidden=!photo;
  title.textContent=label||'';
  viewer.dataset.kind=photo?'gallery':clip?'clip':'youtube';
  if(photo){
    gallery=all('[data-gallery]').filter(x=>x.dataset.gallery===link.dataset.gallery);
    showImage(gallery.indexOf(link));
  }else if(yt){
    const player=document.createElement('iframe');
    player.title=label;
    player.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen=true;
    player.referrerPolicy='strict-origin-when-cross-origin';
    player.src='https://www.youtube-nocookie.com/embed/'+yt+'?autoplay=1&playsinline=1&rel=0';
    $('.outside').href=link.href;
    stage.replaceChildren(player);
  }else{
    const player=document.createElement('video');player.poster="acervo/recova-tela.webp";
    player.controls=true;
    player.playsInline=true;
    player.muted=true;
    player.autoplay=true;
    player.src=clip;
    stage.replaceChildren(player);
  }
  viewer.showModal();
}
for(const item of all('[data-gallery],[data-yt],[data-clip]')){
  item.setAttribute('aria-haspopup','dialog');
  item.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey)return;
    event.preventDefault();
    showMedia(item);
  });
}
$('.close').onclick=()=>viewer.close();
$('.prev').onclick=()=>showImage(index-1);
$('.next').onclick=()=>showImage(index+1);
viewer.addEventListener('close',()=>{stage.replaceChildren();gallery=[]});
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onkeydown=e=>{
  if(!gallery.length)return;
  if(e.key==='ArrowLeft')showImage(index-1);
  if(e.key==='ArrowRight')showImage(index+1);
};
let startX;
stage.ontouchstart=e=>{startX=e.touches[0].clientX};
stage.ontouchend=e=>{
  const delta=e.changedTouches[0].clientX-startX;
  if(gallery.length&&Math.abs(delta)>55)showImage(index+(delta>0?-1:1));
};
