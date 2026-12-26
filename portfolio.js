(()=>{
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
const html=document.documentElement;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const art=$('#sculpture'), stage=$('.exhibit'), topbar=$('.top'), menu=$('.menu');
const resume=$('#resume');

const prefs=$('#settings'), switches=$$('input[role=switch]',prefs);
const key='nk.accessibility.v1',motionOff=()=>reduced.matches || html.hasAttribute('data-reduce');
function setPrefs(p={},save=false){
 const size=([100,115,130,150].includes(+p.size)? +p.size:100);
 html.style.fontSize=size+'%';
 html.dataset.size=size;
 $('input[name="size"][value="'+size+'"]',prefs).checked=true;
 for (const el of switches){
  const on=!!p[el.id] || (el.id==='reduce' && reduced.matches);
  el.checked=on;
  html.toggleAttribute('data-'+el.id,on);
 }
 $('#reduce').disabled=reduced.matches;
 $('#os-note').hidden=!reduced.matches;
 if(motionOff()){art.style.removeProperty('--dx'); art.style.removeProperty('--dy')}
 if(save)try{localStorage.setItem(key,JSON.stringify(p))}catch{}
}
let saved={};
try{saved=JSON.parse(localStorage.getItem(key))||{}}catch{}
setPrefs(saved);
reduced.addEventListener('change',()=>setPrefs(saved));
prefs.addEventListener('change',e=>{
 const t=e.target;
 if(t.name==='size')saved.size=Number(t.value);
 else if(switches.includes(t))saved[t.id]=t.checked;
 setPrefs(saved,true);
});
$('.reset',prefs).addEventListener('click',()=>{
 saved={};setPrefs(saved,true);
 $('#pref-status').textContent='Accessibility settings reset.';
});
$$('[data-access]').forEach(el=>el.addEventListener('click',()=>{show(prefs);$('#pref-status').textContent=''}));
prefs.addEventListener('click',e=>{if(e.target===prefs&&!e.target.closest('.settings-wrap'))prefs.close()});

/* The yarn and voxel models share one parametric curve and projection. */
(()=>{
 const canvas=$('#model'), slider=$('#morph'), ink=canvas.getContext('2d',{alpha:true});
 const N=1100, span=8.3, scale=N/span;
 const {sin,cos,sqrt,abs,min,max,round,PI}=Math;
 let rng=2719;
 const random=()=>((rng=(Math.imul(1664525,rng)+1013904223)>>>0)/4294967296);
 const limit=t=>max(0,min(1,t));
 const smooth=t=>{t=limit(t);return t*t*(3-2*t)};
 const curve=[];
 for(let i=0;i<230;i++){
   const t=i*PI*2/230,a=1.08*sin(t)+2.18*sin(2*t),b=1.08*cos(t)-2.18*cos(2*t),d=-1.18*sin(t*3);
   const c=a*sin(-.36)+b*cos(-.36);
   curve.push([a*cos(-.36)-b*sin(-.36)-.35,c*cos(.1)-d*sin(.1)+.18,c*sin(.1)+d*cos(.1)]);
 }
 const project=(a,b,c)=>{
  const p=-.46,h=-.365,r=.055;
  const x=a*cos(p)+c*sin(p),w=c*cos(p)-a*sin(p);
  const y=b*cos(h)-w*sin(h);
  return [x*cos(r)-y*sin(r),x*sin(r)+y*cos(r),w*cos(h)+b*sin(h)];
 };
 const grid=[], step=.209;
 function sample(a,b,c){
  const [x,y,z]=project(a*step,b*step,c*step);
  let near=999,normal=0,occlusion=0;
  for(let j=0;j<curve.length;j++){
   let q=curve[j],dx=x-q[0],dy=y-q[1],dz=z-q[2],d=dx*dx+dy*dy+dz*dz;
   if(d<near){near=d;normal=-dx*.4-dy*.85+dz*.39}
   if(d<4&&d>.88&&dz<.15)occlusion+=(4-d)*.0027;
  }
  if(near>.84*.84||near<.36*.36)return;
  const speck=random(), edge=sqrt(near);
  if(edge>.7&&speck<.64+(edge-.70)*2.5)return;
  const extra=edge>.695&&random()<.25;
  const l=limit(.54+normal*.43+z*.06-occlusion*.89+(random()-.45)*.26);
  let drift=extra?random()*.45:0;
  grid.push({x:x*(1+drift*.5),y:y*(1+drift*.5),z,
    size:extra?.4+.48*random():1, l, seed:random(), side:random(), jitter:random()});
 }
 for(let a=-20;a<=20;a++)for(let b=-20;b<=20;b++)for(let c=-15;c<=15;c++)sample(a,b,c);
 grid.sort((a,b)=>a.z-b.z);
 const sheet=document.createElement('canvas'),k=84;sheet.width=k*12;sheet.height=k*10;
 const brush=sheet.getContext('2d');
 function tile(index,pal) {
  const l=index%40/39;
  const ramp=(a,b)=>a.map((c,i)=>round(c+l*(b[i]-c)));
  const shades=pal===0?[ramp([11,15,86],[77,136,255]),ramp([18,35,153],[166,213,255]),ramp([7,6,54],[43,76,235])]:
    pal===1?[ramp([153,179,225],[255,255,255]),ramp([199,230,255],[255,255,255]),ramp([84,117,194],[205,227,253])]:
    [ramp([177,23,0],[255,97,29]),ramp([230,64,13],[255,164,66]),ramp([140,15,0],[245,55,12])];
  brush.save();
  brush.translate(k*(index%12+.5),k*(Math.floor(index/12)+.5));
  function face(verts,c){
   const grad=brush.createLinearGradient(-9,-26,16,26);
   grad.addColorStop(0,'rgb('+c.map(v=>min(255,v*1.09+3)).join(',')+')');
   grad.addColorStop(1,'rgb('+c.map(v=>v*.89).join(',')+')');
   brush.beginPath();for(let v of verts){const [x,y]=project(...v);brush.lineTo(x*21,y*21)}
   brush.closePath();brush.fillStyle=grad;brush.fill();
   brush.lineWidth=1.6;brush.strokeStyle='rgba(0,8,77,.17)';brush.stroke();
   brush.lineWidth=.82;brush.strokeStyle='rgba(224,244,255,.5)';brush.stroke();
  }
  face([[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],shades[0]);
  face([[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]],shades[1]);
  face([[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]],shades[2]);
  brush.restore();
 }
 for(let i=0;i<120;i++)tile(i,Math.floor(i/40));
 const sprite=(x,y,size,brightness,mat=0,spacing=step)=>{
  const idx=round(39*limit(brightness))+40*mat,d=spacing*2*scale*size;
  ink.drawImage(sheet,k*(idx%12),k*Math.floor(idx/12),k,k,N/2+x*scale-d/2,N/2+y*scale-d/2,d,d);
 };
 // Raised pointer on the tiled product icon.
 const products=[],cursor=[
  '#','##','###','####','#####','######','#######','########','#########','##########','###########','#######','###.###','##...###','#....###','......###','.......#'
 ];
 function addCell(ix,iy,z,m,l){
  const [x,y,d]=project(ix*.256,iy*.256,z*.256);
  products.push({x,y,z:d,l,m});
 }
 for(let ix=-12;ix<=12;ix++)for(let iy=-12;iy<=12;iy++){
  const u=max(abs(ix)-7,0),v=max(abs(iy)-7,0);
  if(u*u+v*v>28)continue;
  const light=.56-(iy+ix*.4)*.022+random()*.11;
  for(let z=-2;z<=1;z++)if(z===1||(u+.8)**2+(v+.8)**2>26)addCell(ix,iy,z,0,z===1?light:light*.79);
  if(cursor[iy+8]?.[ix+5]==='#') {addCell(ix,iy,2,1,.1);addCell(ix,iy,3,1,.69+random()*.31)}
  if((ix===5&&iy>=-8&&iy<=-5)||(iy===-3&&ix>=7&&ix<=9)||(ix===7&&iy===-6)||(ix===8&&iy===-7))addCell(ix,iy,2,2,.94);
 }
 products.sort((a,b)=>a.z-b.z);
 const sorted=[...grid].sort((a,b)=>a.x-b.x+.18*(a.y-b.y));
 const targets=[...products].sort((a,b)=>a.x-b.x+.18*(a.y-b.y));
 const count=max(sorted.length,targets.length);
 const pieces=[];
 for(let i=0;i<count;i++){
   let from=sorted[Math.floor(i*sorted.length/count)],to=targets[Math.floor(i*targets.length/count)];
   pieces.push({from,to,spin:random()*PI*2,variance:random()-.5,weight:random()});
 }
 const specks=[];
 for(let i=0;i<50;i++){
   const a=(random()-.50)*3.47,r=3.07+random()*.94;
   const x=r*cos(a),y=r*sin(a);
   if(x>3.88||((x>3.4)&&abs(y)<.69))continue;
   specks.push({x,y,l:random()*.63+.37,s:.14+random()**2*.81,p:random()*2*PI});
 }
 const thread=$('#yarn'),paper=document.createElement('canvas');
 let value=+slider.value,anim=0,rx=0,ry=0,queued=0,hover=false;
 function paint(){
   if(!ink)return;
   ink.clearRect(0,0,N,N);
   const mix=value*.01;
   const boundary=4.55-mix*9.35-smooth((mix-.5)*4.3)*1.98;
   const morph=smooth((mix-.715)/.285);
   const activeMotion=!motionOff();
   function cut(y){return boundary+.24*sin(2.5*y)+.14*cos(5.1*y)+.09*sin(y*18)}
   if(boundary>-4.25&&thread.naturalWidth){
    ink.save();ink.beginPath();ink.moveTo(0,0);
    for(let i=0;i<=N;i+=11){
     const p=cut((i-N/2)/scale)+.10;
     ink.lineTo(N/2+p*scale,i);ink.lineTo(N/2+p*scale,i+11);
    }
    ink.lineTo(0,N);ink.closePath();ink.clip();ink.drawImage(thread,0,0,N,N);ink.restore();
   }
   if(!morph){
    for(const q of grid){
     const edge=q.x-cut(q.y);
     let size=limit((edge+.41+q.side*.32)/.52);
     if(size<.08||mix<.01)continue;
     const scatter=max(0,.7-edge)*q.seed;
     const spread=activeMotion?(q.z*.012)*limit(edge):0;
     sprite(q.x+rx*spread-(1-size)*q.jitter*.31,q.y+ry*spread+scatter*(q.jitter-.5)*.43,size*q.size,q.l);
    }
   }else if(morph>=1){
    for(const p of products)sprite(p.x,p.y,.991,p.l,p.m,.256);
   }else{
    const queue=[],bend=sin(morph*PI);
    for(const obj of pieces){
     const a=obj.from,b=obj.to,f=smooth(morph+obj.variance*bend*.33),swing=obj.weight*bend;
     const x=a.x+(b.x-a.x)*f+cos(obj.spin)*swing*.85;
     const y=a.y+(b.y-a.y)*f+sin(obj.spin)*swing*.85;
     const z=a.z+(b.z-a.z)*f+obj.variance*swing*2;
     queue.push({x,y,z,c:(a.size+(1-a.size)*f)*(1-.27*bend),l:a.l+(b.l-a.l)*f,m:f>.55?b.m:0});
    }
    queue.sort((a,b)=>a.z-b.z);
    for(const p of queue)sprite(p.x,p.y,p.c,p.l,p.m,step+(.256-step)*morph);
   }
   if(mix>.04&&morph<1){
    for(const s of specks){
      const power=limit((s.x-boundary)/1.1)*limit(mix*4-0.16)*(1-morph);
      if(power<.01)continue;
      const dx=activeMotion?rx*.22*cos(s.p):0,dy=activeMotion?ry*.27*sin(s.p):0;
      sprite(s.x+dx,s.y+dy,s.s*power,s.l);
    }
   }
 }
 function render(){
   queued=0;paint();
 }
 function request(){if(!queued)queued=requestAnimationFrame(render)}
 const describe=v=>v<=3?'Knitted textile knot':v<32?'Mostly thread, with the first pixels appearing':v<60?'Thread and pixels intertwined':v<77?'A knot made of pixels':v<98?'Pixels forming an interface icon':'Product design, a raised cursor on an app icon';
 const control=$('.blend');
 function change(v,used=true){
   value=max(0,min(100,v));slider.value=round(value);
   control.style.setProperty('--pos',value+'%');
   slider.setAttribute('aria-valuetext',round(value)+'%, '+describe(value));
   if(used)control.classList.add('used');
   $('#form-status').textContent=describe(value);
   request();
 }
 function glide(v,time=760){
  cancelAnimationFrame(anim);
  if(motionOff()){change(v);return}
  let start=performance.now(),initial=value;
  function advance(at){
    let t=limit((at-start)/time);
    change(initial+(v-initial)*smooth(t));
    if(t<1)anim=requestAnimationFrame(advance);
  }
  anim=requestAnimationFrame(advance);
 }
 slider.addEventListener('input',()=>{cancelAnimationFrame(anim);change(+slider.value)});
 slider.addEventListener('pointerdown',()=>cancelAnimationFrame(anim));
 $$('[data-stage]').forEach(el=>el.addEventListener('click',()=>glide(+el.dataset.stage)));
 let drag=null,moved=false;
 art.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,from:value};moved=false;art.setPointerCapture(e.pointerId);cancelAnimationFrame(anim);
 });
 art.addEventListener('pointermove',e=>{
  const box=art.getBoundingClientRect();
  if(drag){
   const dx=e.clientX-drag.x;
   if(abs(dx)>4)moved=true;
   if(moved)change(drag.from+dx*135/box.width);
  }else if(!motionOff()&&e.pointerType==='mouse'){
   rx=(e.clientX-box.left)/box.width*2-1;ry=(e.clientY-box.top)/box.height*2-1;
   request();
  }
 });
 art.addEventListener('pointerleave',()=>{rx=ry=0;request()});
 art.addEventListener('pointerup',()=>{drag=null});
 art.addEventListener('pointercancel',()=>{drag=null;moved=false});
 art.addEventListener('click',e=>{
  if(!moved||!e.detail)glide(value>84?0:value<20?48:100,1020);
  moved=false;
 });
 const colors=[['#eb4810','#2452eb','Orange and cobalt',0],['#ac2279','#008452','Berry and emerald',-62],['#1556ce','#c02c66','Indigo and raspberry',-132],['#087e44','#dd420e','Green and tangerine',120]];
 let palette=0;
 $('.shuffle').addEventListener('click',()=>{
  palette=(palette+1)%colors.length;const [a,b,name,hue]=colors[palette];
  html.style.setProperty('--yarn',a);html.style.setProperty('--blue',b);
  canvas.style.filter='hue-rotate('+hue+'deg)';
  $('#palette').textContent=name;
  if(!motionOff())$('.shuffle svg').animate([{transform:'rotate(0)'},{transform:'rotate(180deg)'}],{duration:440,easing:'ease-out'});
 });
 thread.addEventListener('load',request);change(value,false);
})();
function clock(){
 $('#localtime').textContent=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true}).format(new Date());
}
clock();setInterval(clock,30000);
/* The journey illustration uses the same grid as the pattern editor. */
(()=>{
 const motifs=[
 ['000010000','000121000','001222100','011232110','122313221','011232110','001222100','000121000','000010000'],
 ['020000000','022000100','022200010','022220001','022222000','022222200','020220000','000022000','000022000'],
 ['000010000','000010000','000000000','222222222','000222000','000020000','000202000','002000200','020000020']
 ];
 const palette=['#f6f1e7','#ed4410','#2249de','#151512'];
 let grid=motifs[0].join('').split('').map(Number),color=1,stack=[],focus=0,drawing=false,changed=false;
 const pad=$('#pad'),preview=$('.repeat'),illustration=$('#study');
 function symbol(i,id){
  if(!grid[i])return '';
  const x=i%9*20,y=Math.floor(i/9)*20;
  return '<path stroke="'+palette[grid[i]]+'" stroke-width="6.4" stroke-linecap="round" d="M'+(x+3)+' '+(y+3)+'l14 14m0-14-14 14"/>';
 }
 function svg(id,big=false){
   let mapping=grid.map((_,i)=>symbol(i,id)).join('');
   return '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 540 540"><defs><pattern patternUnits="userSpaceOnUse" id="'+id+'" width="180" height="180">'+mapping+'</pattern></defs><rect width="540" height="540" fill="'+palette[0]+'"/><rect width="540" height="540" fill="url(#'+id+')"/></svg>';
 }
 const names=['blank','vermilion','cobalt','black'];
 const cells=Array.from({length:81},(_,i)=>{
  let b=document.createElement('button');b.type='button';b.dataset.i=i;b.tabIndex=i===0?0:-1;
  b.addEventListener('click',e=>{if(e.detail===0){save();set(i,grid[i]===color?0:color);refresh()}});
  b.addEventListener('focus',()=>{cells[focus].tabIndex=-1;focus=i;b.tabIndex=0});
  pad.append(b);return b;
 });
 function set(i,n){
  grid[i]=n;let b=cells[i];b.style.setProperty('--thread',palette[n]);
  b.classList.toggle('filled',!!n);
  b.setAttribute('aria-label','Row '+(1+Math.floor(i/9))+', column '+(1+i%9)+', '+names[n]);
 }
 function refresh(){
  preview.innerHTML=svg('repeat-a');illustration.innerHTML=svg('repeat-b');
  $('#undo').disabled=!stack.length;$('#clear').disabled=!grid.some(Boolean);
  $('#pattern-save').disabled=!grid.some(Boolean);
 }
 function showGrid(){grid.forEach((n,i)=>set(i,n));refresh()}
 function save(){changed=true;stack.push(grid.slice());if(stack.length>75)stack.shift()}
 $$('.chapters details').forEach((d,i)=>d.addEventListener('toggle',()=>{
  if(!d.open||changed)return;grid=motifs[i].join('').split('').map(Number);showGrid();
 }));
 let stroke=1,previous=-1;
 pad.addEventListener('pointerdown',e=>{
  const b=e.target.closest('button');if(!b||e.button!==0)return;
  const i=+b.dataset.i;save();drawing=true;stroke=grid[i]===color?0:color;
  pad.setPointerCapture(e.pointerId);set(i,stroke);previous=i;refresh();
 });
 pad.addEventListener('pointermove',e=>{
  if(!drawing)return;
  const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('#pad button');
  if(!b)return;
  const i=+b.dataset.i;if(i===previous)return;
  const x=previous%9,y=Math.floor(previous/9),dx=i%9-x,dy=Math.floor(i/9)-y,d=Math.max(Math.abs(dx),Math.abs(dy));
  for(let k=1;k<=d;k++)set(Math.round(x+dx*k/d)+9*Math.round(y+dy*k/d),stroke);
  previous=i;refresh();
 });
 pad.addEventListener('lostpointercapture',()=>drawing=false);
 pad.addEventListener('keydown',e=>{
  const shifts={ArrowRight:1,ArrowLeft:-1,ArrowDown:9,ArrowUp:-9};
  if(!shifts[e.key])return;e.preventDefault();cells[(focus+81+shifts[e.key])%81].focus();
 });
 $$('[data-color]').forEach(el=>el.addEventListener('click',()=>{color=Number(el.dataset.color);$$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))}));
 $('#undo').addEventListener('click',()=>{if(stack.length){grid=stack.pop();showGrid()}});
 $('#clear').addEventListener('click',()=>{save();grid.fill(0);showGrid()});
 $('#stitch').addEventListener('click',()=>show($('#loom')));
 $('#pattern-save').addEventListener('click',()=>{
  const url=URL.createObjectURL(new Blob([svg('thread')],{type:'image/svg+xml'}));
  const a=document.createElement('a');a.href=url;a.download='My-Pattern.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 });
 $('#loom').addEventListener('close',()=>{if(!grid.some(Boolean)&&stack.length){grid=stack.pop();showGrid()}});
 showGrid();
})();

function toggle(open){
 topbar.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));
 menu.setAttribute('aria-label',open?'Close menu':'Open menu');
}
menu.addEventListener('click',e=>{
  toggle(!topbar.classList.contains('open'));
  if(!e.detail && topbar.classList.contains('open'))$('#navigation a').focus({preventScroll:true});
});
document.addEventListener('click',e=>{if(!menu.contains(e.target)&&topbar.classList.contains('open'))toggle(false)});
document.addEventListener('focusin',e=>{if(!topbar.contains(e.target)&&topbar.classList.contains('open'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&topbar.classList.contains('open')){toggle(false);menu.focus()}});
window.matchMedia('(min-width:761px)').addEventListener('change',()=>toggle(false));
window.addEventListener('resize',()=>{if(getComputedStyle(menu).display==='none')toggle(false)});
function show(dialog){
 if(topbar.classList.contains('open')){toggle(false);menu.focus({preventScroll:true})}
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 $('.x',dialog).focus({preventScroll:true});
}
$$('[data-resume]').forEach(el=>el.addEventListener('click',()=>show(resume)));
$$('dialog').forEach(dialog=>$$('.x,.back,.done',dialog).forEach(el=>el.addEventListener('click',()=>dialog.close())));
$('.print').addEventListener('click',()=>window.print());
let toastTimer;
$('.copy').addEventListener('click',async()=>{
 const email=$('.email'),status=$('.copy-alert');
 let copied=false;
 try{await navigator.clipboard.writeText(email.textContent);copied=true}
 catch{
   const selection=window.getSelection(),range=document.createRange();
   range.selectNodeContents(email);selection.removeAllRanges();selection.addRange(range);
   try{copied=document.execCommand('copy')}catch{}
   if(copied)selection.removeAllRanges();
 }
 status.textContent=copied?'Email copied':'Email selected. Use Copy to save it.';
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>status.textContent='',3000);
});
/* Bloom. All video and drawing state stays inside the current portfolio. */
(()=>{
 const entry=$('[data-project="bloom"]'),player=$('.b-movie',entry),film=$('#b-film');
 const toggleFilm=$('.b-toggle',player),hit=$('.b-hit',player),expand=$('.b-expand',player),track=$('.b-time-track',player),seek=$('input',track);
 const reader=$('#bloom-case'),zoom=$('#b-zoom'),pan=$('.b-pan'),full=$('img',pan);
 const homeSlot=$('.b-work-slot',entry),caseSlot=$('.b-case-slot',reader);
 const still=$('.b-case-media>.b-board',reader);
 still.append(document.createTextNode('Enlarge cover image ↗'));
 let stopped=false,wanted=false,blocked=false,attempting=false;
 const clockText=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
 function filmProgress(){
  const t=film.currentTime||0;
  track.style.setProperty('--progress',(100*t/32)+'%');
  seek.value=String(t);
  seek.setAttribute('aria-valuetext',clockText(t)+' of 0:32');
  $('.b-clock span',player).textContent=clockText(t);
 }
 function filmState(){
  const playing=!film.paused&&!film.ended;
  player.classList.toggle('playing',playing);
  const txt=playing?'Pause film':film.ended?'Replay film':'Play film';
  toggleFilm.setAttribute('aria-label',txt);
  toggleFilm.title=txt;filmProgress();
 }
 // Keep a single media element and timeline when opening and closing the study.
 function placeFilm(slot){
  if(player.parentElement===slot)return;
  if(typeof slot.moveBefore==='function')slot.moveBefore(player,null);
  else slot.appendChild(player);
  sync();
 }
 function permitted(){return !stopped&&!document.hidden&&(!motionOff()||wanted)}
 function tryPlay(){
  if(film.error)return failMedia();
  if(attempting||!permitted()||!film.paused)return;
  attempting=true;
  film.muted=true;
  film.play().then(()=>{blocked=false}).catch(e=>{blocked=e.name==='NotAllowedError'}).finally(()=>{
   attempting=false;filmState();
  });
 }
 function failMedia(){
  const problem=$('.b-error',player);problem.hidden=false;
  $('a',problem).href=film.src;
  hit.hidden=true;$('.b-controls',player).hidden=true;
  film.poster=film.getAttribute('poster');film.controls=true;
 }
 function sync(){
  film.autoplay=!stopped&&(!motionOff()||wanted);
  if(!permitted()){film.pause();return}
  if(film.ended)film.currentTime=0;
  tryPlay();
 }
 function tap(){
  if(film.paused||film.ended){
   stopped=false;wanted=true;blocked=false;
  }else{stopped=true;wanted=false}
  sync();
 }
 film.controls=false;film.defaultMuted=true;film.muted=true;film.playsInline=true;film.loop=true;
 hit.hidden=false;$('.b-controls',player).hidden=false;
 for(const button of [toggleFilm,hit])button.addEventListener('click',tap);
 seek.addEventListener('input',()=>{film.currentTime=Number(seek.value);filmProgress()});
 film.addEventListener('timeupdate',filmProgress);
 for(const e of ['loadedmetadata','play','playing','pause','seeked','ended'])film.addEventListener(e,filmState);
 // Native looping is primary. Some mobile and embedded players also emit ended.
 film.addEventListener('ended',sync);
 film.addEventListener('error',failMedia);
 if(film.error)failMedia();
 filmState();sync();
 film.addEventListener('canplay',sync);
 film.addEventListener('playing',()=>{if(!permitted())film.pause()});
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
 window.addEventListener('focus',sync);
 new MutationObserver(()=>{if(motionOff())wanted=false;sync()}).observe(html,{attributes:true,attributeFilter:['data-reduce']});
 // If a browser initially refused autoplay, retry during the next real interaction.
 function retryOnInput(e){
  if(blocked&&!player.contains(e.target))sync();
 }
 document.addEventListener('click',retryOnInput,true);
 document.addEventListener('keydown',retryOnInput,true);
 if('IntersectionObserver' in window){
  const onScreen=new IntersectionObserver(recs=>{
   if(recs.some(r=>r.isIntersecting))sync();
  });
  onScreen.observe(player);
 }
 function setFull(){
  const active=!!document.fullscreenElement||player.classList.contains('theatre');
  expand.setAttribute('aria-label',active?'Exit expanded film':'Expand film');expand.title=expand.getAttribute('aria-label');
  document.body.classList.toggle('b-full',player.classList.contains('theatre'));
 }
 const theatre=()=>{player.classList.toggle('theatre');setFull()};
 expand.addEventListener('click',async()=>{
  if(document.fullscreenElement)return document.exitFullscreen();
  if(player.classList.contains('theatre'))return theatre();
  try{if(player.requestFullscreen)await player.requestFullscreen();else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();else theatre()}catch{theatre()}
 });
 document.addEventListener('fullscreenchange',setFull);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&player.classList.contains('theatre'))theatre()});
 const marker=$('.b-progress',reader);
 function mark(){marker.style.transform='scaleX('+Math.max(0,Math.min(1,reader.scrollTop/Math.max(1,reader.scrollHeight-reader.clientHeight)))+')'}
 reader.addEventListener('scroll',mark,{passive:true});
 const buttons=$$('[data-b-mode]',reader),modes=$('.b-modes');
 function switchMode(mode){
  modes.dataset.active=mode;
  buttons.forEach((b,i)=>{
   const use=b.dataset.bMode===mode;b.setAttribute('aria-pressed',String(use));
   $$('[data-b-panel]',reader)[i].hidden=!use;
   const img=$$('.b-board',modes)[i];img.inert=!use;img.setAttribute('aria-hidden',String(!use));
  })
 }
 buttons.forEach(b=>b.addEventListener('click',()=>switchMode(b.dataset.bMode)));
 const garden=$('.b-experiment'),pair=$$('[data-allow]'),status=$('.b-result',garden);
 let shared=false;
 function grow(){
  const allowed=pair.map(button=>button.getAttribute('aria-pressed')==='true');
  const count=allowed.filter(Boolean).length;
  garden.dataset.yes=String(count);
  pair.forEach((button,i)=>{
   garden.classList.toggle('is-'+button.dataset.allow,allowed[i]);
   $('.b-choice',button).textContent=allowed[i]?'Share':'Private'
  });
  if(count===2)status.textContent='Both agreed. They can now see each other’s galleries.';
  else if(shared)status.textContent='Access revoked. Both galleries are private again. Chat stays open.';
  else if(count===0)status.textContent='Both galleries are private. Chat stays open.';
  else status.textContent='Waiting for '+(allowed[0]?'Kabir':'Asha')+'. Both galleries are still private.';
  shared=count===2;
 }
 pair.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));grow()}));
 $('#b-read').addEventListener('click',()=>{
   switchMode('browse');pair.forEach(b=>b.setAttribute('aria-pressed','false'));shared=false;grow();
   show(reader);placeFilm(caseSlot);$('#bc-title').focus({preventScroll:true});mark();
 });
 reader.addEventListener('close',()=>{if(reader.open)return;placeFilm(homeSlot);$('#b-read').focus({preventScroll:true})});
 $('#b-save').addEventListener('click',()=>$('.b-pdf',reader).click());
 $$('[data-jump]',reader).forEach(b=>b.addEventListener('click',()=>{
  const top=b.dataset.jump==='bc-top';
  const target=top?$('#bc-title'):$('#'+b.dataset.jump);
  if(top)reader.scrollTo({top:0,behavior:motionOff()?'instant':'smooth'});
  else target.scrollIntoView({behavior:motionOff()?'instant':'smooth',block:'start'});
  (top?target:buttons[0]).focus({preventScroll:true});
 }));
 // Enlarge the exact interface renderings without opening the full PDF.
 const levels=[1,1.5,2,3,4,5],less=$('#b-less'),more=$('#b-more');
 let level=0,grab=null;
 function magnify(n,fx,fy){
   const w=pan.clientWidth,h=pan.clientHeight;
   let cx=fx??(pan.scrollLeft+w/2)/Math.max(w,full.clientWidth);
   let cy=fy??(pan.scrollTop+h/2)/Math.max(h,full.clientHeight);
   level=Math.min(levels.length-1,Math.max(n,0));
   full.style.width=Math.floor(Math.min(w,h*4/3)*levels[level])+'px';
   less.disabled=level===0;more.disabled=level===levels.length-1;
   $('output',zoom).textContent=(100*levels[level])+'%';
   pan.scrollLeft=full.clientWidth*cx-w/2;pan.scrollTop=full.clientHeight*cy-h/2;
 }
 $$('.b-board',reader).forEach(b=>b.addEventListener('click',e=>{
   const img=$('img',b),rect=b.getBoundingClientRect();
   full.alt=img.alt;full.src=img.src;$('#b-view-name').textContent=b.dataset.title;
   zoom.showModal();magnify(b===still?0:pan.clientWidth<680?3:0,e.detail?(e.clientX-rect.left)/rect.width:.5,e.detail?(e.clientY-rect.top)/rect.height:.5);
   $('.x',zoom).focus({preventScroll:true});
 }));
 less.onclick=()=>magnify(level-1);more.onclick=()=>magnify(level+1);
 zoom.addEventListener('keydown',e=>{
  if(['+','=','-'].includes(e.key)){e.preventDefault();magnify(level+(e.key==='-'?-1:1))}
 });
 window.addEventListener('resize',()=>{if(zoom.open)magnify(level);if(reader.open)mark()});
 pan.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target!==full)return;
  grab=[pan.scrollLeft+e.clientX,pan.scrollTop+e.clientY];pan.setPointerCapture(e.pointerId);pan.classList.add('drag')};
 pan.onpointermove=e=>{if(grab){pan.scrollLeft=grab[0]-e.clientX;pan.scrollTop=grab[1]-e.clientY}};
 pan.onlostpointercapture=()=>{grab=null;pan.classList.remove('drag')};
})();

/* Shared controls for the project films. */
function setupFilm(box,reader,isCover){
  const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
  const video=$('video',box), stage=$('.b-hit',box), controls=$('.b-controls',box);
  const toggle=$('.b-toggle',box), expand=$('.b-expand',box), track=$('.b-time-track',box);
  const seek=$('input',track), text=$('.b-clock span',box), msg=$('.b-error',box);
  const name=box.dataset.label, duration=Number(seek.max);
  const cues=isCover?$$('[data-cover-cue]',reader):$$('[data-cue]',box.closest('.mk-chapter'));
  let ready=isCover&&!video.hasAttribute('data-src'), stopped=false, requested=false, pending=false, blocked=false, index=-1;
  const enabled=()=>ready&&(isCover||reader.open)&&!stopped&&(!motionOff()||requested);
  const allowed=()=>enabled()&&!document.hidden;
  function update(){
   const t=video.currentTime||0;
   text.textContent=clock(t);
   track.style.setProperty('--progress',(100*t/duration)+'%');
   seek.value=String(t);
   seek.setAttribute('aria-valuetext',clock(t)+' of '+clock(Math.round(duration)));
   const item=cues.reduce((n,btn,i)=>Number(btn.dataset.cue)<=t?i:n,-1);
   if(index!==item){
    if(index>=0)cues[index].removeAttribute('aria-current');
    index=item;
    if(index>=0)cues[index].setAttribute('aria-current','true');
   }
  }
  function state(){
   const playing=!video.paused&&!video.ended;
   box.classList.toggle('playing',playing);
   toggle.title=(playing?'Pause ':'Play ')+name;
   toggle.setAttribute('aria-label',toggle.title);
   update();
  }
  function error(){
   msg.hidden=false;stage.hidden=true;controls.hidden=true;video.controls=true;
   $('a',msg).href=video.currentSrc||video.src;
  }
  function sync(){
   if(!ready)return;
   video.autoplay=enabled();
   if(!allowed()){video.pause();return}
   if(video.error){error();return}
   if(video.ended)video.currentTime=0;
   if(pending||!video.paused)return;
   video.muted=true;
   pending=true;
   video.play().then(()=>{blocked=false}).catch(err=>{
    blocked=err.name==='NotAllowedError';
    if(err.name==='AbortError'&&allowed())requestAnimationFrame(sync);
   }).finally(()=>{pending=false;state()});
  }
  function start(){
   if(!ready){
    ready=true;
    video.autoplay=enabled();
    if(video.hasAttribute('data-src')){
     video.src=video.dataset.src;
     video.removeAttribute('data-src');
     video.load();
    }
   }
   sync();
  }
  function tap(){
   stopped=!video.paused&&!video.ended;
   requested=!stopped;blocked=false;
   start();
  }
  function jump(t){
   if(!ready)start();
   video.currentTime=t;update();
  }
  video.muted=true;video.defaultMuted=true;video.playsInline=true;video.loop=true;video.controls=false;
  stage.hidden=false;controls.hidden=false;
  [toggle,stage].forEach(btn=>btn.addEventListener('click',tap));
  seek.addEventListener('input',()=>jump(Number(seek.value)));
  cues.forEach(cue=>cue.addEventListener('click',()=>{
   stopped=false;requested=true;blocked=false;
   jump(Number(cue.dataset.cue));sync();
   if(isCover)toggle.focus({preventScroll:true});
   // Keep the selected scene clear of the sticky header on narrow screens.
   const rect=box.getBoundingClientRect();
   const header=$('.b-sticky',reader).getBoundingClientRect().bottom;
   if(rect.top<header||rect.bottom>reader.clientHeight){
    reader.scrollBy({top:rect.top-header-16,behavior:motionOff()?'instant':'smooth'});
   }
  }));
  video.addEventListener('timeupdate',update);
  ['loadedmetadata','play','playing','pause','seeked','ended'].forEach(evt=>video.addEventListener(evt,state));
  video.addEventListener('playing',()=>{if(!allowed())video.pause()});
  video.addEventListener('error',error);
  video.addEventListener('canplay',sync);
  video.addEventListener('ended',sync);
  function resize(){
   const big=document.fullscreenElement===box||box.classList.contains('theatre');
   expand.title=(big?'Exit expanded ':'Expand ')+name;
   expand.setAttribute('aria-label',expand.title);
   document.body.classList.toggle('mk-full',!!$('.mk-film.theatre,.fh-film.theatre,.au-film.theatre,.tc-film.theatre,.st-film.theatre'));
  }
  function theatre(){
   box.classList.toggle('theatre');
   resize();
   expand.focus({preventScroll:true});
  }
  expand.addEventListener('click',async()=>{
   if(document.fullscreenElement)return document.exitFullscreen();
   if(box.classList.contains('theatre'))return theatre();
   try{
    if(box.requestFullscreen)await box.requestFullscreen();
    else if(video.webkitEnterFullscreen)video.webkitEnterFullscreen();
    else theatre();
   }catch{theatre()}
  });
  document.addEventListener('fullscreenchange',resize);
  state();sync();
  return {box,sync,start,reset:()=>{
    ready=false;video.autoplay=false;video.pause();
    if(video.readyState>0)video.currentTime=0;
   },
   preference:()=>{if(motionOff())requested=false;sync()},
   retry:e=>{if(blocked&&!box.contains(e.target))sync()}};
}

/* MediKram. The cover is one player shared between Work and the reader. */
(()=>{
 const reader=$('#mk-case'), home=$('#mk-home'), hero=$('#mk-hero'), cover=$('.mk-film',home);
 const fill=$('.b-progress',reader), panels=$$('.mk-pick button',reader);
 let opener=$('#mk-open');
 function go(id,instant=false){
  const target=$('#'+id), behavior=motionOff()||instant?'instant':'smooth';
  if(id==='mk-head')reader.scrollTo({top:0,behavior});
  else target.scrollIntoView({block:'start',behavior});
  target.focus({preventScroll:true});
 }
 function progress(){fill.style.transform='scaleX('+Math.min(1,Math.max(0,reader.scrollTop/Math.max(1,reader.scrollHeight-reader.clientHeight)))+')'}
 reader.addEventListener('scroll',progress,{passive:true});
 window.addEventListener('resize',progress);
 $$('[data-mk-jump]',reader).forEach(button=>button.addEventListener('click',()=>go(button.dataset.mkJump)));
 $('#mk-save').addEventListener('click',()=>$('.b-pdf',reader).click());
 panels.forEach(option=>option.addEventListener('click',()=>{
  panels.forEach(toggle=>{
   const active=option===toggle;
   toggle.setAttribute('aria-pressed',String(active));
   $('#'+toggle.getAttribute('aria-controls')).hidden=!active;
  });
  progress();
 }));
 const movies=$$('.mk-film').map(box=>setupFilm(box,reader,box===cover));
 // Start each complete role film at its first appearance, then keep it looping.
 const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{
   if(!isIntersecting||(!reader.open&&target!==cover))return;
   movies.find(m=>m.box===target).start();
  });
 },{threshold:.05}):null;
 movies.forEach(m=>observer?.observe(m.box));
 function move(parent){
  if(cover.parentElement===parent)return;
  if(parent.moveBefore)parent.moveBefore(cover,null);else parent.appendChild(cover);
  movies[0].sync();
 }
 [$('#mk-open'),$('#mk-roles')].forEach(btn=>btn.addEventListener('click',()=>{
  opener=btn;show(reader);move(hero);
  go(btn.id==='mk-roles'?'mk-map':'mk-head',true);progress();
  if(!observer)movies.slice(1).forEach(m=>m.start());
 }));
 reader.addEventListener('cancel',e=>{
  const expanded=$('.mk-film.theatre',reader);
  if(expanded){e.preventDefault();$('.b-expand',expanded).click()}
 });
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!reader.open&&cover.classList.contains('theatre'))$('.b-expand',cover).click();
 });
 reader.addEventListener('close',()=>{
  if(reader.open)return;
  move(home);
  movies.slice(1).forEach(m=>m.reset());
  opener.focus({preventScroll:true});
 });
 const refresh=()=>movies.forEach(m=>m.sync());
 const preference=()=>movies.forEach(m=>m.preference());
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pageshow',refresh);
 window.addEventListener('focus',refresh);
 reduced.addEventListener('change',preference);
 new MutationObserver(preference).observe(html,{attributes:true,attributeFilter:['data-reduce']});
 ['click','keydown'].forEach(evt=>document.addEventListener(evt,e=>movies.forEach(m=>m.retry(e)),true));
})();

/* Keep a single player per project when moving from the gallery into a case study. */
(()=>{
 const au=$('#au-case'), fh=$('#fh-case');
 const visibleMotion=()=>motionOff()?'instant':'smooth';
 for(const id of ['au','fh','tc','st']){
  const dialog=$('#'+id+'-case'), title=$('#'+id+'-head'), meter=$('.b-progress',dialog);
  const slot=$('.'+id+'-slot'), hero=$('#'+id+'-hero'), sheet=$('.'+id+'-sheet');
  const film=setupFilm($('.'+id+'-film'),dialog,true);
  const video=$('video',film.box);
  // Start on first view, then move the same player without resetting the timeline.
  let observer;
  if('IntersectionObserver' in window){
   observer=new IntersectionObserver(entries=>{
    if(entries.some(e=>e.isIntersecting)){observer.disconnect();film.start()}
   },{threshold:.05});
   observer.observe(slot);
  }else film.start();
  function mountFilm(target){
   if(video.error)return;
   sheet.hidden=target===hero;
   if(target.moveBefore)target.moveBefore(film.box,null);
   else target.append(film.box);
   film.start();
  }
  video.addEventListener('error',()=>{
   observer?.disconnect();
   slot.hidden=film.box.hidden=true;
   $('.'+id+'-art').hidden=sheet.hidden=false;
   $$('[data-cover-cue]',dialog).forEach(button=>button.hidden=true);
  });
  dialog.addEventListener('cancel',e=>{
   if(film.box.classList.contains('theatre')){e.preventDefault();$('.b-expand',film.box).click()}
  });
  document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!dialog.open&&film.box.classList.contains('theatre'))$('.b-expand',film.box).click();
  });
  document.addEventListener('visibilitychange',film.sync);
  window.addEventListener('pageshow',film.sync);
  window.addEventListener('focus',film.sync);
  reduced.addEventListener('change',film.preference);
  new MutationObserver(film.preference).observe(html,{attributes:true,attributeFilter:['data-reduce']});
  ['click','keydown'].forEach(evt=>document.addEventListener(evt,film.retry,true));
  let origin;
  const mark=()=>{meter.style.transform='scaleX('+Math.min(1,Math.max(0,dialog.scrollTop/(Math.max(1,dialog.scrollHeight-dialog.clientHeight))))+')'};
  dialog.addEventListener('scroll',mark,{passive:true});
  $$('[data-story="'+id+'"]').forEach(btn=>btn.addEventListener('click',()=>{
   origin=btn;show(dialog);
   mountFilm(hero);
   title.focus({preventScroll:true});mark();
  }));
  dialog.addEventListener('close',()=>{
   if(dialog.open)return;
   mountFilm(slot);
   origin?.focus({preventScroll:true});
  });
  $$('[data-go]',dialog).forEach(btn=>btn.addEventListener('click',()=>{
   const dest=$('#'+btn.dataset.go);
   if(dest===title)dialog.scrollTo({top:0,behavior:visibleMotion()});
   else dest.scrollIntoView({block:'start',behavior:visibleMotion()});
   dest.focus({preventScroll:true});
  }));
 }
 const select=(group,fn)=>{
  const options=$$(group);
  options.forEach(btn=>btn.addEventListener('click',()=>{
   options.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)));
   fn(btn);
  }));
 };
 select('[data-au]',btn=>{
  $$('[data-flow]',au).forEach(row=>row.hidden=row.dataset.flow!==btn.dataset.au);
  const nav=$('.au-choices',au);
  if(nav.getBoundingClientRect().top>au.clientHeight*.42){
   nav.scrollIntoView({block:'start',behavior:visibleMotion()});
  }
 });
 // Keep each chapter's selected step when moving between stories.
 $$('[data-flow]',au).forEach(flow=>{
  select('#'+flow.id+' [data-part]',btn=>{
   const active=btn.getAttribute('aria-controls');
   $$('.au-scene',flow).forEach(scene=>scene.hidden=scene.id!==active);
  });
 });
 select('[data-system]',btn=>{
  $$('[data-board]',au).forEach(board=>board.hidden=board.dataset.board!==btn.dataset.system);
 });
 const detail=$('#au-detail'), full=$('img',detail), pane=$('[role="region"]',detail);
 $$('#au-case .au-zoom, .study-zoom').forEach(btn=>btn.addEventListener('click',()=>{
  const image=$('img',btn);
  full.src=image.src;
  full.alt=image.alt;
  detail.classList.toggle('wide',btn.hasAttribute('data-board')||btn.hasAttribute('data-wide'));
  detail.showModal();
  pane.scrollLeft=pane.scrollTop=0;
  $('.x',detail).focus({preventScroll:true});
 }));
 select('[data-fh]',btn=>{
  $$('[data-pair]',fh).forEach(row=>row.hidden=row.dataset.pair!==btn.dataset.fh);
  const pair=$('.fh-pairs',fh);
  if(pair.getBoundingClientRect().top>innerHeight*.68)pair.scrollIntoView({behavior:visibleMotion(),block:'start'});
 });
 select('[data-wood]',btn=>{
  const revised=btn.dataset.wood==='walnut';
  $('.fh-bill').classList.toggle('revised',revised);
  $('#fh-total').textContent=revised?'₹93,270':'₹90,270';
  $('#fh-mid').textContent=revised?'₹30,081':'₹27,081';
  $('#fh-delta').textContent=revised?'+₹3,000 · Two extra days':'Included · Original schedule';
 });
 $('#fh-save').addEventListener('click',()=>$('.b-pdf',fh).click());
})();

})();
