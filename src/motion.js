/* ---------- motion ----------
   One small set of moves, reused everywhere: slide or rise in, pop for a win, bars that fill, digits that roll, liquid that pours, and a wave that washes up the screen when a workout starts.
   The page is rebuilt on every change, so peek() notes how things looked before and settleIn() moves only what is new. A plain redraw never moves.
   Only transform and opacity change, nothing waits for a move to finish, and all of it is off when the phone asks for reduced motion. */
const OUT='cubic-bezier(.23,1,.32,1)',INOUT='cubic-bezier(.77,0,.175,1)',BACK='cubic-bezier(.34,1.56,.64,1)',DRAWER='cubic-bezier(.32,.72,0,1)',T={fast:160,base:240,smooth:300,slow:420,story:700,gap:40};
const mv=(el,k,o={})=>calm.matches||!el?.animate?null:el.animate(k,{duration:T.smooth,easing:OUT,fill:'backwards',...o}),wait=i=>Math.min(i,8)*T.gap;
const slide=(el,i=0,x=0,y=0)=>mv(el,[{opacity:0,transform:`translate(${x}px,${y}px)`},{opacity:1,transform:'none'}],{delay:wait(i)});
const pop=(el,at=0)=>mv(el,[{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'none'}],{duration:T.slow,easing:BACK,delay:at});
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
  root.querySelectorAll('.fig svg').forEach(s=>onSight(s,()=>[...s.children].filter(p=>p.getAttribute('fill')!=='var(--m1)'&&p.getAttribute('fill')!=='var(--m0)').forEach((p,j)=>mv(p,[{opacity:0},{opacity:1}],{duration:T.slow,delay:200+wait(j)}))));
  root.querySelectorAll('.lq').forEach(e=>pour(e,115,root===dlg?250:150))}

/* the marked button in a row of choices slides across from the last one */
const marks=r=>[...r.querySelectorAll('.seg')].map(s=>({k:s.textContent,l:s.scrollLeft,b:s.querySelector('[aria-pressed=true]')?.offsetLeft,w:s.querySelector('[aria-pressed=true]')?.offsetWidth}));
const glide=(b,l,w)=>{if(b&&l!=null&&(b.offsetLeft!==l||b.offsetWidth!==w))mv(b,[{transform:`translateX(${l-b.offsetLeft}px) scaleX(${w/b.offsetWidth})`},{transform:`translateX(0) scaleX(1)`}],{duration:T.base,easing:INOUT,pseudoElement:'::before'})};
const reglide=(r,old)=>{let go=false;r.querySelectorAll('.seg').forEach((s,i)=>{const o=old[i],b=s.querySelector('[aria-pressed=true]');if(o?.k===s.textContent&&b&&o.b!=null&&o.b!==b.offsetLeft){go=true;glide(b,o.b,o.w)}});if(go)r.querySelectorAll('.ch path').forEach(p=>trace(p))};
const lens=r=>[...r.querySelectorAll('.pb2 i,.mus i')].map(e=>parseFloat(e.style.width)||0),relen=(r,old)=>{const l=[...r.querySelectorAll('.pb2 i,.mus i')];if(l.length===old.length)l.forEach((e,i)=>{const n=parseFloat(e.style.width)||0;if(n&&Math.abs(n-old[i])>.05)grow(e,old[i]/n)})};

let was={};
function peek(m){if(calm.matches)return;const n=$('nav').querySelector('[aria-current]'),d=m.querySelector('.ex.on');
  was={at:S.at,seg:marks(m),len:lens(m),nl:n?.offsetLeft,nw:n?.offsetWidth,mon:S.shown,ex:[...m.querySelectorAll('.ex')].map(e=>e.getBoundingClientRect().top),cur:d&&[...m.querySelectorAll('.ex')].indexOf(d),h:d?.querySelector('h2')?.textContent,tot:$('tot')?.textContent,lq:m.querySelector('.log-s .lq')?.dataset.l,dial:Object.fromEntries([...m.querySelectorAll('.dial')].map(e=>[e.id,e.scrollLeft]))}}
/* the view moves in on the shaker, from the whole bottle to its lid */
const zoomIn=(r,from,at=0)=>{mv(r.querySelector('.zc'),[{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:T.story,easing:'linear',delay:at});mv(r.querySelector('.log-s'),[{transform:`scale(${from})`},{transform:'none'}],{duration:T.story+120,easing:'cubic-bezier(.4,0,.2,1.35)',delay:at})};
const place=a=>TABS.findIndex(t=>t[0]===a);
function settleIn(m){S.shown=S.mon;if(calm.matches)return;const o=was,at=S.at,fx=S.fx;S.fx=null;
  if(!S.w)glide($('nav').querySelector('[aria-current]'),o.nl,o.nw);
  if(o.at!==at){const to=place(at),fr=place(o.at),x=fr>=0&&to>=0?Math.sign(to-fr)*28:0,y=x||(fr<0&&o.at&&!S.w)?0:16,dx=x||(y?0:-28);let i=0;
    if(S.w&&o.at)wash();for(const e of m.querySelectorAll('.band .top h1,.band .in'))slide(e,i++,dx,0);for(const e of[...m.children].flatMap(e=>e.matches('.ex.on')?[...e.children]:e))if(!e.matches('.band,.wt,.demo')&&inView(e))slide(e,i++,dx,y);
    fill(m);if(S.w)zoomIn(m,.5,o.at?260:0);return}
  reglide(m,o.seg);relen(m,o.len);
  if(at==='history'&&o.mon&&o.mon!==S.mon){const x=S.mon>o.mon?28:-28;slide(m.querySelector('.top h1'),0,x);slide(m.querySelector('.cal'),0,x);[...m.querySelectorAll('.li')].slice(0,8).forEach((e,i)=>slide(e,i+1,x))}
  if(S.w)queueMicrotask(()=>{const l=[...m.querySelectorAll('.ex')],on=m.querySelector('.ex.on'),k=l.indexOf(on),same=k===o.cur&&on?.querySelector('h2')?.textContent===o.h;
    /* the list closes one exercise and opens the next, so every row travels from where it was */
    l.forEach((e,i)=>{const d=o.ex[i]-e.getBoundingClientRect().top;if(Math.abs(d)>1&&Math.abs(d)<innerHeight*1.5)mv(e,[{transform:`translateY(${d}px)`},{transform:'none'}],{duration:T.smooth})});
    if(on&&!same){[...on.children].slice(1).forEach((e,i)=>slide(e,i+1,0,12));zoomIn(on,.8)}
    if(on&&same){if(o.tot)roll($('tot'),o.tot);if(!fx)on.querySelectorAll('.dial').forEach(d=>{const a=o.dial[d.id],b=d.scrollLeft;if(a!=null&&Math.abs(a-b)>TICK/2&&d!==turning){d.scrollLeft=a;d.scrollTo({left:b,behavior:'smooth'})}})}
    const q=on?.querySelector('.log-s .lq');if(same&&q&&o.lq!=null&&o.lq!==q.dataset.l){pour(q,lvY(+o.lq));if(fx==='set')mv(on.querySelector('.log-s'),[0,-2.4,2.2,-1.6,1,0].map(d=>({transform:`rotate(${d}deg)`})),{duration:T.slow+80,easing:'ease-in-out'})}
    if(fx==='set'&&on){const c=[...on.querySelectorAll('.set.ok')].at(-1);pop(c);c?.querySelectorAll('svg *').forEach(p=>trace(p,160));mv(on.querySelector('.set.cur'),[{opacity:.2},{opacity:1}],{delay:200});if(!on.querySelector('.log'))slide(on.querySelector('.acts'),2,0,12)}})}
/* a sheet rises when it opens, steps sideways when you go deeper or back, and stays still when it is only redrawn */
function sheetIn(kind,old){if(calm.matches)return;const sh=[...dlg.querySelectorAll('.sh>*')].filter(inView);
  if(kind==='same'){reglide(dlg,old.seg);relen(dlg,old.len);return}
  if(kind==='open'){const w=innerWidth>=640;dlg.rise=mv(dlg,[{transform:w?'translateY(40px)':'translateY(100%)',opacity:w?0:1},{transform:'none',opacity:1}],{duration:T.slow,easing:DRAWER});mv(dlg,[{opacity:0},{opacity:1}],{pseudoElement:'::backdrop'});sh.forEach((e,i)=>slide(e,i+2,0,16))}
  else{const x=kind==='deeper'?36:-36;slide(dlg.querySelector('.dh h2'),0,x);sh.forEach((e,i)=>slide(e,i,x))}
  fill(dlg)}
/* the end of a workout: the XP bar carries on from where it was, then ranks, quests and medals land one by one */
function finale(g){if(calm.matches||!g)return;const b=dlg.querySelector('.arena.in .pb2 i');if(b){b.getAnimations().forEach(a=>a.cancel());grow(b,g.a.l===g.b.l?g.a.at/g.a.of/Math.max(.02,g.b.at/g.b.of):0,500)}dlg.querySelectorAll('.sh .li>.bdg,.sh .li>.qk').forEach((e,i)=>pop(e,900+i*120));dlg.querySelectorAll('.ball').forEach((e,i)=>pop(e,650+i*110))}
/* starting a workout: a wave washes up the screen */
function wash(){const e=document.createElement('i');e.className='swp';e.innerHTML=waves();document.body.append(e);const a=mv(e,[{transform:'translateY(105%)'},{transform:'translateY(-115%)'}],{duration:T.story+100,easing:'cubic-bezier(.5,.1,.3,1)'});if(a)a.onfinish=a.oncancel=()=>e.remove();else e.remove()}
/* the pointer on the dial flicks as marks pass under it, at most nine times a second so a fast spin stays smooth */
function flick(d,dir){const n=performance.now();if(n-(d.ft||0)<110)return;d.ft=n;d.fl?.cancel();d.fl=mv(d.parentNode,[{transform:`rotate(${dir*14}deg)`},{transform:'none'}],{duration:T.fast,pseudoElement:'::after'})}
