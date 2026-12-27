/* ---------- the shaker ----------
   One drawing used three ways: this week's sessions on Train, the sets of the exercise being logged (its lid is the weight dial), and the choices in Settings.
   Each shape gives its outline for any width and height, and how far in its neck sits, tall and wide. */
const SHAKER={
classic:['Classic',[.05,.05],(w,h)=>`M0 12Q0 0 12 0H${w-12}Q${w} 0 ${w} 12V${h-42}Q${w} ${h} ${w-42} ${h}H42Q0 ${h} 0 ${h-42}Z`,'<path d="M34 22V8a6 6 0 0 1 6-6h14a6 6 0 0 1 6 6v14z"/>'],
sport:['Sport',[.1,.07],(w,h,i)=>{const a=w*i*.5,k=w*.1;return`M${a} 0H${w-a}C${w+2} ${h*.14} ${w} ${h*.2} ${w-k} ${h*.4}S${w} ${h*.66} ${w} ${h-34}Q${w} ${h} ${w-34} ${h}H34Q0 ${h} 0 ${h-34}C0 ${h*.66} ${k*2} ${h*.6} ${k} ${h*.4}S-2 ${h*.14} ${a} 0Z`},'<path d="M12 22Q14 10 24 10V5q0-5 6-5t6 5v5q10 0 12 12z"/>'],
tumbler:['Tumbler',[0,0],(w,h,i,t)=>{const k=w*(t?.13:.07);return`M0 6Q0 0 6 0H${w-6}Q${w} 0 ${w-.5} 6L${w-k} ${h-20}Q${w-k-2} ${h} ${w-k-22} ${h}H${k+22}Q${k+2} ${h} ${k} ${h-20}Z`},'<path d="M30 22 42-26h9L39 22z"/>'],
jug:['Jug',[.2,.13],(w,h,i)=>{const s=w*i;return`M${s} 0H${w-s}V${h*.05}Q${w} ${h*.09} ${w} ${h*.24}V${h-22}Q${w} ${h} ${w-22} ${h}H22Q0 ${h} 0 ${h-22}V${h*.24}Q0 ${h*.09} ${s} ${h*.05}Z`},'<path d="M14 22V12q0-10 16-10t16 10v10h-7V13q0-4-9-4t-9 4v9z"/>'],
flask:['Flask',[.28,.13],(w,h,i)=>{const s=w*i;return`M${s} 0H${w-s}V${h*.16}L${w-6} ${h-46}Q${w+4} ${h} ${w-38} ${h}H38Q-4 ${h} 6 ${h-46}L${s} ${h*.16}Z`},'<path d="M15 22 19 4q0-4 4-4h14q4 0 4 4l4 18z"/>']};
const shape=()=>cfg().sh,WV=`<svg viewBox="0 0 780 24" preserveAspectRatio="none"><path d="M0 12${Array.from({length:8},(_,i)=>`Q${i*97.5+24.4} 0 ${i*97.5+48.75} 12T${(i+1)*97.5} 12`).join('')}V24H0z"/></svg>`;
/* the waves keep their place in time, so rebuilding the page never makes them jump */
const waves=()=>`<span class="wv b" style="animation-delay:-${Date.now()%5200}ms">${WV}</span><span class="wv" style="animation-delay:-${Date.now()%3800}ms">${WV}</span>`;
const lvY=l=>l>0?(1-Math.min(1,l)*.9)*100:115;
function bottle(k,id,w,h,l,marks='',inner=''){const[,i,f]=SHAKER[k],t=h>w,d=f(w,h,i[t?0:1],t);
  return`<div class="bt" style="aspect-ratio:${w}/${h}"><svg class="df" aria-hidden="true"><clipPath id="${id}" clipPathUnits="objectBoundingBox"><path transform="scale(${1/w} ${1/h})" d="${d}"/></clipPath></svg><div class="bi" style="clip-path:url(#${id})"><div class="lq" data-l="${l}" style="transform:translateY(${lvY(l)}%)">${waves()}</div></div><svg class="bo" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/>${marks}</svg>${inner}</div>`}
const topper=k=>`<svg class="tp" viewBox="0 0 60 22" aria-hidden="true">${SHAKER[k][3]}</svg>`,neck=(k,t)=>`margin-inline:${SHAKER[k][1][t?0:1]*100}%`;
/* small lines up the side, one for each session */
const lines=(n,w,h,x)=>n>1&&n<=8?Array.from({length:n},(_,i)=>{const y=h*(1-(i+1)/n*.9);return`<path class="mk" d="M${w-x} ${y}h-16"/><text x="${w-x-22}" y="${y+5}" text-anchor="end">${i+1}</text>`}).join(''):'';
const weekShaker=(n,g)=>{const k=shape();return`<div class="skr" role="img" aria-label="A shaker filled by ${n} of ${g} sessions">${topper(k)}<div class="ld" style="${neck(k,1)}"></div>${bottle(k,'sk-week',170,200,n/g,lines(g,170,200,{classic:14,sport:30,tumbler:26,jug:42,flask:58}[k]))}</div>`};
const pickShaker=k=>`<span class="skr mini-s">${topper(k)}<span class="ld" style="${neck(k,1)}"></span>${bottle(k,'sk-'+k,170,200,.55)}</span>`;
