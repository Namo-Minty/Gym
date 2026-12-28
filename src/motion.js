/* ---------- motion ----------
   One small set of moves, reused everywhere: slide or rise in, pop for a win, bars that fill, digits that roll, liquid that pours, and a wave that washes up the screen when a workout starts.
   The page is rebuilt on every change, so peek() notes how things looked before and settleIn() moves only what is new. A plain redraw never moves.
   What goes away leaves too, faster than it came: old screens step aside, messages and bars slip off, folds close.
   Almost everything moves by transform and opacity, nothing waits for a move to finish, and all of it is off when the phone asks for reduced motion. */
const OUT='cubic-bezier(.23,1,.32,1)',INOUT='cubic-bezier(.77,0,.175,1)',BACK='cubic-bezier(.34,1.56,.64,1)',DRAWER='cubic-bezier(.32,.72,0,1)',T={fast:160,base:240,smooth:300,slow:420,story:700,gap:40};
const mv=(el,k,o={})=>calm.matches||!el?.animate?null:el.animate(k,{duration:T.smooth,easing:OUT,fill:'backwards',...o}),wait=i=>Math.min(i,8)*T.gap;
const slide=(el,i=0,x=0,y=0,at=0)=>mv(el,[{opacity:0,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'none'}],{delay:at+wait(i)});
const pop=(el,at=0)=>mv(el,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:T.slow,easing:BACK,delay:at});
/* for things that leave: the move ends where it stops, then done() clears up. It always runs, even with motion off */
const out=(el,k,done,o={})=>{const a=mv(el,k,{duration:T.fast,easing:'ease-in',fill:'both',...o});if(!a){done();return null}a.onfinish=()=>{done();a.cancel()};return a};
const bare=e=>{e.querySelectorAll('[id]').forEach(q=>q.tagName!=='clipPath'&&q.removeAttribute('id'));e.inert=true;e.setAttribute('aria-hidden','true');return e};
/* a copy of a bar that has just gone slides off the bottom, while the real one is already hidden. It keeps its ids for their styles, which is safe as the real one comes first */
function sink(el){if(calm.matches||!el.offsetHeight)return;const r=el.getBoundingClientRect(),c=el.cloneNode(true);c.inert=true;c.setAttribute('aria-hidden','true');c.style.cssText+=`;position:fixed;z-index:2;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.append(c);out(c,[{transform:'none'},{transform:'translateY(100%)'}],()=>c.remove(),{duration:200})}
const inView=el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0};
/* anything further down the page waits until it is scrolled to */
const eye='IntersectionObserver'in window?new IntersectionObserver(l=>{for(const e of l)if(e.isIntersecting){eye.unobserve(e.target);e.target.seen?.()}}):null;
const onSight=(el,f)=>{if(calm.matches)return;if(inView(el)||!eye)f(0);else{el.seen=()=>f(1);eye.observe(el)}};

/* digits roll to their new value. The real text stays in place for screen readers */
function roll(el,was='',at=0){const t=el?.textContent;if(!t||calm.matches||t===was||el.children.length)return;const n=t.length,d=was.length-n;el.textContent='';
  let k=0;for(let i=0;i<n;i++){const c=t[i],o=was[i+d];if(!/\d/.test(c)||o===c){el.append(c);continue}const s=document.createElement('span'),a=document.createElement('span'),v=+c,m=was&&/\d/.test(o||'')?(v-o+10)%10:5,up=m>5?m-10:m,l=Array.from({length:Math.abs(up)+1},(_,j)=>(v-up+Math.sign(up)*j+20)%10);
    s.className='od';if(up<0)l.reverse();s.dataset.n=l.join('\n');a.textContent=c;s.append(a);el.append(s);const e=`translateY(${-(l.length-1)/l.length*100}%)`;s.style.setProperty('--e',up<0?'none':e);mv(s,[{transform:up<0?e:'none'},{transform:up<0?'none':e}],{duration:T.story,delay:at+k++*30,pseudoElement:'::before'})}
  setTimeout(()=>{if(el.isConnected&&el.textContent===t)el.textContent=t},at+T.story+300)}
const grow=(el,from=0,at=0)=>mv(el,[{transform:`scale${el.closest('.cols')?'Y':'X'}(${from})`},{transform:'none'}],{duration:T.story,delay:at});
const trace=(p,at=0)=>{const n=Math.ceil(p.getTotalLength?.()||0);if(n)mv(p,[{strokeDasharray:n+' '+n,strokeDashoffset:n},{strokeDasharray:n+' '+n,strokeDashoffset:0}],{duration:T.story,easing:INOUT,delay:at})};
/* liquid rises to its level from where it was */
const pour=(e,from,at=0)=>e.dataset.l>0&&mv(e,[{transform:`translateY(${from}%)`},{transform:e.style.transform||'none'}],{duration:1100,easing:'cubic-bezier(.3,1.2,.5,1)',delay:at});
/* bars, lines, body map and barbell for a screen or sheet that has just opened */
function fill(root){let i=0;
  root.querySelectorAll('.pb2 i,.mus i,.cols i').forEach(e=>onSight(e,late=>grow(e,0,late?0:120+wait(i++))));
  root.querySelectorAll('.spark path,.ch path').forEach(e=>onSight(e.closest('svg'),late=>trace(e,late?0:120)));
  root.querySelectorAll('.hero .big,.figs b,.arena .big').forEach(e=>onSight(e,()=>roll(e,'',120)));
  root.querySelectorAll('.fig svg').forEach(s=>onSight(s,()=>[...s.children].filter(p=>p.getAttribute('fill')!=='var(--m1)'&&p.getAttribute('fill')!=='var(--m0)').forEach((p,j)=>mv(p,[{fill:'var(--m1)',stroke:'var(--m1)'},{fill:p.getAttribute('fill'),stroke:p.getAttribute('stroke')}],{duration:T.slow,easing:'ease',delay:200+wait(j)}))));
  root.querySelectorAll('.lq').forEach(e=>pour(e,115,root===dlg?250:150));if(LK)look().enter(root)}

/* the marked button in a row of choices slides across from the last one */
const marks=r=>[...r.querySelectorAll('.seg')].map(s=>({k:s.textContent,l:s.scrollLeft,b:s.querySelector('[aria-pressed=true]')?.offsetLeft,w:s.querySelector('[aria-pressed=true]')?.offsetWidth}));
const glide=(b,l,w)=>{if(b&&l!=null&&(b.offsetLeft!==l||b.offsetWidth!==w))mv(b,[{transform:`translateX(${l-b.offsetLeft}px) scaleX(${w/b.offsetWidth})`},{transform:`translateX(0) scaleX(1)`}],{duration:T.base,easing:INOUT,pseudoElement:'::before'})};
/* the pill under the tabs stretches towards the new one like a drip, then gathers itself up. Icons change colour as it passes */
function drip(nav,l){const b=nav.querySelector('[aria-current]');if(!b||l==null||b.offsetLeft===l)return;const d=l-b.offsetLeft,w=52,a=Math.abs(d),s=(a*.55+w)/w,x=d/2;
  mv(b,[{transform:`translateX(${d}px)`,easing:'cubic-bezier(.5,0,.8,.6)'},{transform:`translateX(${x}px) scale(${s},.86)`,offset:.45,easing:'cubic-bezier(.2,.6,.3,1)'},{transform:'none'}],{duration:T.smooth+40,easing:'linear',pseudoElement:'::before'});
  const i=b.querySelector('svg'),q=[...nav.querySelectorAll('button')].find(e=>e.offsetLeft===l)?.querySelector('svg');if(q)mv(q,[{color:getComputedStyle(i).color},{color:getComputedStyle(i).color,offset:.25},{color:getComputedStyle(q).color,offset:.5},{color:getComputedStyle(q).color}],{duration:T.smooth+40,easing:'linear'});mv(i,[{color:'var(--dim)'},{color:'var(--dim)',offset:.35},{color:getComputedStyle(i).color,offset:.6},{color:getComputedStyle(i).color}],{duration:T.smooth+40,easing:'linear'});mv(i,[{transform:'scale(.82)'},{transform:'none'}],{duration:T.slow,easing:BACK,delay:120})}
const reglide=(r,old)=>{let go=false;r.querySelectorAll('.seg').forEach((s,i)=>{const o=old[i],b=s.querySelector('[aria-pressed=true]');if(o?.k===s.textContent&&b&&o.b!=null&&o.b!==b.offsetLeft){go=true;glide(b,o.b,o.w)}});if(go)r.querySelectorAll('.ch path').forEach(p=>trace(p))};
const lens=r=>[...r.querySelectorAll('.pb2 i,.mus i')].map(e=>parseFloat(e.style.width)||0),relen=(r,old)=>{const l=[...r.querySelectorAll('.pb2 i,.mus i')];if(l.length===old.length)l.forEach((e,i)=>{const n=parseFloat(e.style.width)||0;if(n&&Math.abs(n-old[i])>.05)grow(e,old[i]/n)})};

/* rows in a sheet travel when one is moved, added or taken out */
const rowKey=r=>{const n={};return[...r.querySelectorAll('.rt')].map(e=>{const k=e.querySelector('h3')?.textContent||'';n[k]=(n[k]||0)+1;return[k+n[k],e]})},rowsAt=r=>Object.fromEntries(rowKey(r).map(([k,e])=>[k,e.getBoundingClientRect().top]));
const travel=(r,old)=>rowKey(r).forEach(([k,e])=>{if(!(k in old)){if(Object.keys(old).length&&inView(e))slide(e,0,0,16);return}const d=old[k]-e.getBoundingClientRect().top;if(Math.abs(d)>1&&Math.abs(d)<innerHeight*1.5)mv(e,[{transform:`translateY(${d}px)`},{transform:'none'}],{duration:T.smooth,easing:INOUT})});

/* the screen being left is lifted off whole, so the new one is never seen half empty. It fades as it steps aside, or waits under the wave when a workout starts */
let ghost;
function lift(m,to){ghost?.remove();ghost=null;if(calm.matches||!was.at||was.at===to||!m.childElementCount)return;const r=m.getBoundingClientRect(),g=document.createElement('div'),n=document.createElement('div'),y=m.scrollTop,pt=getComputedStyle(m).paddingTop,dl=[...m.querySelectorAll('.dial,.sets.one')].map(e=>[e,e.scrollLeft]),wt=m.querySelector('.wt');
  g.className='gh';g.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;n.style.cssText=`padding-top:${pt};transform:translateY(${-y}px)`;n.append(...m.childNodes);if(wt)wt.style.transform=`translateY(${y}px)`;g.append(n);bare(g);ghost=g;g.dl=dl;g.to=to}
/* it goes on the page only once the new screen is built, so nothing that sets the new one up can find the old one's parts */
function see(g){if(!g||g.isConnected)return;const to=g.to;document.body.append(g);g.dl.forEach(([e,l])=>e.scrollLeft=l);
  const a=place(was.at),b=place(to),x=a>=0&&b>=0?Math.sign(a-b)*28:0,start=b<0,done=()=>{g.remove();if(ghost===g)ghost=null};
  out(g,start?[{opacity:1},{opacity:1}]:[{opacity:1,transform:'none'},{opacity:0,transform:x?`translateX(${x}px)`:'translateY(24px)'}],done,{duration:start?WASH:T.fast,easing:'ease-out'})}
/* how long the wave takes to cover the screen */
const WASH=330;

let was={};
function peek(m){if(calm.matches)return;const n=$('nav').querySelector('[aria-current]'),d=m.querySelector('.ex.on');
  was={at:S.at,band:m.querySelector('.band')?.offsetHeight,seg:marks(m),len:lens(m),nl:n?.offsetLeft,nw:n?.offsetWidth,mon:S.shown,ex:[...m.querySelectorAll('.ex')].map(e=>e.getBoundingClientRect().top),cur:d&&[...m.querySelectorAll('.ex')].indexOf(d),h:d?.querySelector('h2')?.textContent,tot:$('tot')?.textContent,lq:m.querySelector('.log-s .lq')?.dataset.l,dial:Object.fromEntries([...m.querySelectorAll('.dial')].map(e=>[e.id,e.scrollLeft]))}}
/* the view moves in on the shaker, from the whole bottle to its lid */
const zoomIn=(r,from,at=0)=>{mv(r.querySelector('.zc'),[{opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.8},{opacity:1}],{duration:T.story,easing:'linear',delay:at});mv(r.querySelector('.log-s'),[{transform:`scale(${from})`},{transform:'none'}],{duration:T.story+120,easing:'cubic-bezier(.4,0,.2,1.35)',delay:at})};
/* the poured top runs down or drains up to where the new screen has it. What is written on it stays put */
function tide(m,h){const b=m.querySelector('.band'),d=h==null||!b?0:h-b.offsetHeight;if(Math.abs(d)<2)return;const o={duration:T.slow+40,easing:'cubic-bezier(.5,0,.2,1)'},up=[60,120,180,240].map(y=>`0 -${y}px 0 var(--liq)`).join();mv(b,[{transform:`translateY(${d}px)`,boxShadow:up},{transform:'none',boxShadow:up}],o);for(const e of b.querySelectorAll(':scope>:not(.lv)'))mv(e,[{transform:`translateY(${-d}px)`},{transform:'none'}],{...o,composite:'add'})}
const place=a=>TABS.findIndex(t=>t[0]===a);
function settleIn(m){S.shown=S.mon;see(ghost);if(calm.matches)return;const o=was,at=S.at,fx=S.fx;S.fx=null;
  if(!S.w)drip($('nav'),o.nl);
  if(o.at!==at){const to=place(at),fr=place(o.at),x=fr>=0&&to>=0?Math.sign(to-fr)*28:0,y=x||(fr<0&&o.at&&!S.w)?0:16,dx=x||(y?0:-28),late=S.w&&o.at?WASH-60:0;let i=0;
    if(S.w&&o.at)wash();for(const e of m.querySelectorAll('.band .top h1,.band .in'))slide(e,i++,dx,0);tide(m,o.band);for(const e of[...m.children].flatMap(e=>e.matches('.ex.on')?[...e.children]:e))if(!e.matches('.band,.wt,.demo')&&inView(e))slide(e,i++,dx,y,late);
    fill(m);if(S.w)zoomIn(m,.5,late);return}
  reglide(m,o.seg);relen(m,o.len);
  if(at==='history'&&o.mon&&o.mon!==S.mon){const x=S.mon>o.mon?28:-28;slide(m.querySelector('.top h1'),0,x);slide(m.querySelector('.cal'),0,x);[...m.querySelectorAll('.li')].slice(0,8).forEach((e,i)=>slide(e,i+1,x))}
  if(S.w)queueMicrotask(()=>{const l=[...m.querySelectorAll('.ex')],on=m.querySelector('.ex.on'),k=l.indexOf(on),same=k===o.cur&&on?.querySelector('h2')?.textContent===o.h;
    /* the list closes one exercise and opens the next, so every row travels from where it was */
    l.forEach((e,i)=>{const d=o.ex[i]-e.getBoundingClientRect().top;if(Math.abs(d)>1&&Math.abs(d)<innerHeight*1.5)mv(e,[{transform:`translateY(${d}px)`},{transform:'none'}],{duration:T.smooth})});
    if(on&&!same){[...on.children].slice(1).forEach((e,i)=>slide(e,i+1,0,12));zoomIn(on,.8)}
    if(on&&same){if(o.tot)roll($('tot'),o.tot);if(!fx)on.querySelectorAll('.dial').forEach(d=>{const a=o.dial[d.id],b=d.scrollLeft;if(a!=null&&Math.abs(a-b)>TICK/2&&d!==turning){d.scrollLeft=a;d.scrollTo({left:b,behavior:'smooth'})}})}
    const q=on?.querySelector('.log-s .lq');if(same&&q&&o.lq!=null&&o.lq!==q.dataset.l){pour(q,lvY(+o.lq));if(fx==='set')splash(q);if(fx==='set')mv(on.querySelector('.log-s'),[0,-2.4,2.2,-1.6,1,0].map(d=>({transform:`rotate(${d}deg)`})),{duration:T.slow+80,easing:'ease-in-out'})}
    if(fx==='set'&&on){if(LK)look().set(on);const c=[...on.querySelectorAll('.set.ok')].at(-1);pop(c);c?.querySelectorAll('svg *').forEach(p=>trace(p,160));mv(on.querySelector('.set.cur'),[{opacity:.2},{opacity:1}],{delay:200});if(!on.querySelector('.log'))slide(on.querySelector('.acts'),2,0,12)}})}
/* drops leap from the drink as a set goes in, thrown clear of the controls at both sides */
function splash(q){const b=q.parentNode,h=b.clientHeight-400,y=lvY(+q.dataset.l)/100*h,w=b.clientWidth;[.04,.09,.15,.85,.91,.96].forEach((p,i)=>{const e=document.createElement('i'),z=9+i*37%8,up=64+i*29%56,x=(p<.5?-1:1)*(4+i*17%12);e.className='drp';e.style.cssText=`left:${p*w}px;top:${y}px;width:${z}px;height:${z}px`;b.append(e);
  out(e,[{opacity:0,transform:'translateY(14px) scale(.6)',easing:'cubic-bezier(.2,.7,.4,1)'},{opacity:1,offset:.12},{transform:`translate(${x}px,${-up}px)`,offset:.45,easing:'cubic-bezier(.6,0,.9,.5)'},{transform:`translate(${x*1.6}px,20px) scale(.8)`}],()=>e.remove(),{duration:560+i*31%130,delay:90+i*23%80,easing:'linear'})})}
/* folds on Train open like a blind and close the same way, and everything below travels with the edge */
function unfold(d,open){const below=[];for(let e=d;e&&e.id!=='main';e=e.parentNode)for(let s=e.nextElementSibling;s;s=s.nextElementSibling)below.push(s);const body=d.lastElementChild,h=()=>d.offsetHeight,clip=k=>`inset(0 0 ${k}px 0 round 28px)`;
  if(open){const a=h();d.open=true;const k=h()-a,o={duration:T.smooth,easing:DRAWER};mv(d,[{clipPath:clip(k)},{clipPath:clip(0)}],o);below.forEach(e=>mv(e,[{transform:`translateY(${-k}px)`},{transform:'none'}],o));slide(body,1,0,-14);fill(body);return}
  if(d.shut)return;const k=body.offsetHeight,o={duration:T.base,easing:DRAWER,fill:'both'};d.shut=true;d.classList.add('shutting');mv(body,[{opacity:1},{opacity:0}],{...o,duration:T.fast});const l=below.map(e=>mv(e,[{transform:'none'},{transform:`translateY(${-k}px)`}],o));out(d,[{clipPath:clip(0)},{clipPath:clip(k)}],()=>{d.open=false;d.shut=false;d.classList.remove('shutting');l.forEach(a=>a.cancel());body.getAnimations().forEach(a=>a.cancel())},o)}
/* a sheet rises when it opens, steps sideways when you go deeper or back, and stays still when it is only redrawn */
function sheetIn(kind,old){if(calm.matches)return;const sh=[...dlg.querySelectorAll('.sh>*')].filter(inView);
  if(kind==='same'){reglide(dlg,old.seg);relen(dlg,old.len);travel(dlg,old.rows);return}
  if(kind==='open'){const w=innerWidth>=640;dlg.rise=mv(dlg,[{transform:w?'translateY(40px)':'translateY(100%)',opacity:w?0:1},{transform:'none',opacity:1}],{duration:T.slow,easing:DRAWER});mv(dlg,[{opacity:0},{opacity:1}],{pseudoElement:'::backdrop'});sh.forEach((e,i)=>slide(e,i+2,0,16))}
  else{const x=kind==='deeper'?36:-36;slide(dlg.querySelector('.dh h2'),0,x);sh.forEach((e,i)=>slide(e,i,x))}
  fill(dlg)}
/* the end of a workout: the XP bar carries on from where it was, then ranks, quests and medals land one by one */
function finale(g){if(calm.matches||!g)return;if(g.a.l===g.b.l){const l=dlg.querySelector('.arena.in .big');if(l)l.textContent=`Level ${g.b.l}`}const b=dlg.querySelector('.arena.in .pb2 i');if(b){b.getAnimations().forEach(a=>a.cancel());grow(b,g.a.l===g.b.l?g.a.at/g.a.of/Math.max(.02,g.b.at/g.b.of):0,500)}dlg.querySelectorAll('.sh .li>.bdg,.sh .li>.qk').forEach((e,i)=>pop(e,900+i*120));dlg.querySelectorAll('.ball').forEach((e,i)=>pop(e,650+i*110))}
/* starting a workout: a wave washes up the screen */
function wash(){if(LK)return look().wash();const e=document.createElement('i');e.className='swp';e.innerHTML=waves()+'<b></b>';document.body.append(e);const a=mv(e,[{transform:'translateY(105%)'},{transform:'translateY(-115%)'}],{duration:T.story+100,easing:'cubic-bezier(.5,.1,.3,1)',fill:'both'});if(a)a.onfinish=a.oncancel=()=>e.remove();else e.remove()}
/* the pointer on the dial flicks as marks pass under it, at most nine times a second so a fast spin stays smooth */
function flick(d,dir){const n=performance.now();if(n-(d.ft||0)<110)return;d.ft=n;d.fl?.cancel();d.fl=mv(d.parentNode,[{transform:`rotate(${dir*14}deg)`},{transform:'none'}],{duration:T.fast,pseudoElement:'::after'})}
