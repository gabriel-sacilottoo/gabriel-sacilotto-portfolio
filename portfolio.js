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
for (const button of all('[data-style]')) button.onclick=()=>{
  all('[data-style]').forEach(el=>el.setAttribute('aria-pressed',el===button));
  document.documentElement.dataset.mode=button.dataset.style;
  if(!reduce.matches) art.animate([{transform:'scale(.95) rotate(-2deg)',opacity:.4},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'});
};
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

const stages=[
  ['Duas datas para a mesma entrega. Qual delas vale?', 'Comparar fontes'],
  ['A planilha prevê 5 dias a mais. A nova data ainda precisa de confirmação.', 'Pedir confirmação'],
  ['O centro de distribuição confirmou o dia 25. Falta alinhar a mudança com o cliente.', 'Criar tarefa'],
  ['Tarefa do fornecedor criada. Avisar o cliente e confirmar a nova janela de entrega.', 'Reiniciar simulação']
];
let stage=0;
$('.reconcile').onclick=()=>{
  stage=(stage+1)%stages.length;
  $('.demo').dataset.step=stage;
  $('.result').textContent=stages[stage][0];
  $('.reconcile').textContent=stages[stage][1];
};
all('.segments button').forEach((button,i)=>{
  button.onclick=()=>{
    all('.segments button').forEach(el=>el.setAttribute('aria-pressed',el===button));
    ['.cover','.demo','.screen'].forEach((selector,j)=>$(selector).hidden=i!==j);
  };
});
