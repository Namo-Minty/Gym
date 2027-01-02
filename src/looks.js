/* ---------- the other designs ----------
   Shaker is the app's own look. Lava and Halo replace its drawings and nothing else: data, buttons and the way the dial turns are shared.
   A look has hero() for the week on Train, pic() over the dial while logging, strip() for anything behind the dial's marks, set() when a set goes in, enter() for a screen that has just opened, fin() for a finished workout, mini() for a quest, wash() on starting a workout, card() for the weekly recap, and its words. Its styles are in looks.css and its own file, switched on by paint(). */
const look=()=>LOOKS[LK],FF=()=>`${LK?look().font:'Fredoka'}, system-ui, sans-serif`;
const weekLine=(n,g)=>`${n>=g?'Weekly goal done':'sessions this week'}${streak()>1?`, ${streak()} week streak`:''}`;
/* logging: a picture with the weight on it, the dial, then the controls */
const lookStage=(m,n,lid,inner)=>`<div class="zoom"><div class="log-s"><div class="pc" aria-hidden="true">${look().pic(m,n)}</div><div class="ld">${lid}</div></div><div class="zc">${inner}</div></div>`;
/* a circle of colour opens from the button, then fades */
function bloom(){const e=document.createElement('i');e.className='blm';document.body.append(e);const c='circle(110% at 50% 62%)';out(e,[{clipPath:'circle(0% at 50% 62%)',opacity:1,easing:'cubic-bezier(.5,0,.3,1)'},{clipPath:c,opacity:1,offset:.42},{clipPath:c,opacity:1,offset:.5},{clipPath:c,opacity:0}],()=>e.remove(),{duration:760,easing:'linear'})}

/* ---------- Lava ----------
   Soft balls on a small canvas. Where their pull adds up they join, so blobs merge and part like the real thing. The canvas is small and stretched, which is quick and keeps the edges soft. */
const LAV={at:{},n:0,on:0,last:0,kick:0,push:0},pool=(k,f)=>`<canvas class="lv" data-k="${k}" data-f="${f}" aria-hidden="true"></canvas>`;
/* balls: [x, y, size]. top and low: the colours at the top and bottom. near(x): only the balls worth asking about in that column */
function goo(c,W,H,near,top,low,shade=1){if(c.width!==W||c.height!==H||!c.img){c.width=W;c.height=H;c.img=c.getContext('2d').createImageData(W,H)}
  const d=c.img.data;for(let x=0;x<W;x++){const B=near(x),n=B.length;for(let y=0;y<H;y++){let v=0,gx=0,gy=0;for(let i=0;i<n;i++){const b=B[i],dx=x-b[0],dy=y-b[1],s=dx*dx+dy*dy+1,k=b[2]*b[2]/s,u=k/s;v+=k;gx+=dx*u;gy+=dy*u}
    const q=(y*W+x)*4;if(v<.86){d[q+3]=0;continue}
    /* lit from above: brighter where an edge faces up, darker where it faces down */
    const m=H>1?y/(H-1):0,s=(gx*.5+gy*.85)/(Math.hypot(gx,gy)||1)*Math.min(1,Math.max(0,(1.9-v)/1.05)),lit=s<0?-s*shade:0,dim=s>0?s*shade:0;for(let j=0;j<3;j++)d[q+j]=top[j]+(low[j]-top[j])*m+lit*(j?58:46)-dim*(j===2?14:46);d[q+3]=Math.min(255,(v-.86)*1700)}}
  c.getContext('2d').putImageData(c.img,0,0)}
const lavaCols=()=>{const n=night()?2:0;return[HX(LC[n]),HX(LC[n+1])]};
/* a pool that rises with progress, and seven blobs that slowly leave it and sink back. One full trip takes about half a minute */
function poolAt(W,H,f,t,kick=0,push=0){const R=Math.min(H,W*.7),B=[];for(let i=0;i<7;i++){const p=(t*.000032*(1+i%3*.35)+i*.37)%1,up=p<.5?p*2:2-p*2,e=up*up*(3-2*up);B.push([W*(.5+.37*Math.sin(i*2.4+t*.00007*(1+i%2*.5)+i))+push*W*.1*(1+i%3*.5)*up,H*(1.1-e*(.5+.5*f)),R*(.08+.035*(i%3)+.02*f)*(1+kick*.35)])}
  for(let i=0;i<5;i++)B.push([W*(i/4)+push*W*.03,H*(1.14-.28*f)+Math.sin(t*.0004+i*1.7)*H*.022+push*(i-2)*H*.022,R*(.17+.05*f)]);return B}
/* the dial: every mark is a bead of lava. They swell as they reach the middle and join the drop that hangs there */
function dialGoo(c,t){const d=c.parentNode.querySelector('.dial'),w=c.clientWidth,h=c.clientHeight;if(!d||!w||!h)return;const z=.8,W=Math.round(w*z),H=Math.round(h*z),mid=W/2,big=h>50,k=TICK*z,o=d.scrollLeft/TICK,n=d.childElementCount,L=c.dataset.l|0,y=H*(big?.22:.2),s=Math.sin(t*.0011);
  const bead=i=>{const x=mid+(i-o)*k,a=Math.exp(-(((x-mid)/(k*1.5))**2));return[x,y+a*1.5,(i%L?2:3.4)*(big?1:.84)*(1+a*(i%L?.8:.4))]},tip=[[mid,-3,big?9:7],[mid+s*.5,H*.13,big?5.5:4.2],[mid,H*.31,big?4:3],[mid,H*(big?.41:.4)+s*.6,big?2.6:1.9]],b=lavaCols()[1],a=HX(LC[0]);
  goo(c,W,H,x=>{const i=Math.round((x-mid)/k+o),l=Math.abs(x-mid)<34?[...tip]:[];for(let j=i-2;j<=i+2;j++)if(j>=0&&j<n)l.push(bead(j));return l},b,blend3(b,a,3.4));c.o=d.scrollLeft}
const blend3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
/* the edge under the coloured top of the other tabs: drips that grow and draw back */
function dripGoo(c,t){const w=c.clientWidth,h=c.clientHeight;if(!w)return;const W=Math.round(w/2.6),H=Math.round(h/2.6),n=Math.max(4,Math.round(w/86)),B=[];for(let i=-1;i<=n*2+1;i++)B.push([W*i/n/2,-4,7.6]);for(let i=0;i<=n;i++){const q=.5+.5*Math.sin(t*.00016*(1+i%3*.3)+i*2.1),x=W*(i+.24*Math.sin(i*5))/n;B.push([x,H*(.05+.36*q),3.4+1.5*(i%3)*.5])}const l=HX(night()?LQ[1]:LQ[0]);goo(c,W,H,()=>B,l,l,.3)}
function lvDraw(c,t){const k=c.dataset.k;if(k==='dial')return dialGoo(c,t);if(k==='top')return dripGoo(c,t);const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const W=130,H=Math.max(24,Math.min(170,Math.round(W*h/w))),to=+c.dataset.f,was=LAV.at[k];
  /* it eases to its new level, and remembers where it was when the page is redrawn */
  const f=LAV.at[k]=calm.matches||was==null?to:was+(to-was)*.05,B=poolAt(W,H,f,t,k==='log'?LAV.kick:0,k==='log'?LAV.push:0);goo(c,W,H,()=>B,...lavaCols())}
/* under an open sheet the page waits, drawn but still */
const lvAll=all=>[...document.querySelectorAll(dlg.open&&!all?'#dlg canvas.lv':'canvas.lv')].filter(e=>!e.closest('.gh'));
function lvTick(t){if(LK!=='lava'){LAV.on=0;return}const l=lvAll();if(!l.length){LAV.on=0;return}const due=t-LAV.last>30;let main=0;if(due)LAV.n=(LAV.n+1)%4;
  for(const c of l){const d=c.dataset.k==='dial'&&c.parentNode.querySelector('.dial'),moved=d&&c.o!=null&&d.scrollLeft!==c.o;if(moved&&c.closest('.zoom .ld'))main=c.o-d.scrollLeft;/* the drips creep about a pixel a second, so every fourth picture is plenty */if((due&&(c.dataset.k!=='top'||!LAV.n)||moved)&&inView(c))lvDraw(c,t)}
  /* turning the dial makes the pool lean the way the marks go */
  if(main)LAV.push=Math.max(-1,Math.min(1,LAV.push+main/160));if(due){LAV.last=t;LAV.push*=.95;LAV.kick*=.97}requestAnimationFrame(lvTick)}
/* draws at once, so a redrawn page is never seen empty, then keeps going */
function lvGo(){if(LK!=='lava')return;const t=performance.now();lvAll(1).forEach(c=>lvDraw(c,t));if(calm.matches||LAV.on)return;LAV.on=1;requestAnimationFrame(lvTick)}
document.addEventListener('scroll',()=>{if(calm.matches)lvGo()},true);dlg.addEventListener('close',lvGo);
/* humps for the lava that washes up the screen */
const HUMP=`<svg viewBox="0 0 780 60" preserveAspectRatio="none"><path d="M0 61V34C30 2 78 2 104 32 122 50 142 48 160 30 200-10 262-4 290 30 306 48 330 48 346 36 372 14 410 14 434 36 452 52 470 46 486 28 522-8 590-6 618 30 634 50 656 50 674 36 706 10 750 12 780 34V61z"/></svg>`;

/* ---------- Halo ---------- */
/* one ring, with a part for each session or set */
const pol=(r,a)=>[100+Math.cos(a)*r,100+Math.sin(a)*r].map(v=>v.toFixed(1)).join(' ');
const halo=(m,n,nw)=>{m=Math.min(m,n);const s=Math.max(1,n),g=s>1?Math.min(.11,.6/s*1.1):0,at=i=>-Math.PI/2+i/s*Math.PI*2+g,arc=i=>s===1?'M100 16A84 84 0 1 1 99.9 16':`M${pol(84,at(i))}A84 84 0 ${s<3&&Math.PI*2/s-2*g>Math.PI?1:0} 1 ${pol(84,at(i+1)-2*g)}`;
  return`<svg class="hl" viewBox="0 0 200 200" aria-hidden="true">${Array.from({length:s},(_,i)=>`<path d="${arc(i)}" fill="none" stroke="var(--q0)" stroke-width="13" stroke-linecap="round"/>${i<m?`<g class="on ${nw&&i===m-1?'nw':''}" fill="none" stroke="url(#hl-g)" stroke-linecap="round"><path d="${arc(i)}" stroke-width="27" opacity=".16"/><path d="${arc(i)}" stroke-width="20" opacity=".2"/><path d="${arc(i)}" stroke-width="13"/></g>`:''}`).join('')}</svg>`};
document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="hl-g" gradientUnits="userSpaceOnUse" x1="30" y1="10" x2="170" y2="190"><stop offset="0" style="stop-color:var(--h1)"/><stop offset="1" style="stop-color:var(--h2)"/></linearGradient></svg>');
const lightUp=(l,at=0)=>l.forEach((g,i)=>{mv(g,[{opacity:0},{opacity:1}],{duration:200,delay:at+i*160});g.querySelectorAll('path').forEach(p=>{const n=p.getTotalLength();mv(p,[{strokeDasharray:`0 ${n+30}`},{strokeDasharray:`${n+1} ${n+30}`}],{duration:620,delay:at+i*160,easing:INOUT})})});

const LOOKS={
lava:{font:'Unbounded',swatch:k=>{const l=lavaOf(k);return`<i class="mb lg" style="--mb1:light-dark(${l[0]},${l[2]});--mb2:light-dark(${l[1]},${l[3]});--p:100%"></i>`},done:'Molten',full:'Done',wash(){const e=document.createElement('i');e.className='swp lvw';e.innerHTML=HUMP+HUMP;document.body.append(e);out(e,[{transform:'translateY(107vh)'},{transform:'translateY(-125vh)'}],()=>e.remove(),{duration:T.story+100,easing:'cubic-bezier(.5,.1,.3,1)'})},
  hero:(n,g)=>`<div class="lvh">${pool('week',Math.min(1,n/g))}<div class="in"><b class="big">${n}<small> of ${g}</small></b><p>${weekLine(n,g)}</p></div></div>`,
  pic:(m,n)=>pool('log',Math.min(1,m/Math.max(1,n))),strip:L=>`<canvas class="lv" data-k="dial" data-l="${L}" aria-hidden="true"></canvas>`,
  set(){LAV.kick=1},enter(r){r.querySelectorAll('canvas[data-k=week],canvas[data-k=fin]').forEach(c=>LAV.at[c.dataset.k]=0)},fin:()=>`<div class="fp">${pool('fin',1)}</div>`,
  mini:p=>`<i class="mb" style="--p:${Math.round(p*100)}%"></i>`,
  async card(g,n,of){const c=document.createElement('canvas'),x=70,y=350,w=440,h=560;const B=poolAt(130,165,Math.min(1,n/of),42e3),l=LC;goo(c,130,165,()=>B,HX(l[0]),HX(l[1]));g.save();g.beginPath();g.roundRect(x,y,w,h,64);g.fillStyle=blend(l[1],'#ffffff',.2);g.fill();g.clip();g.imageSmoothingQuality='high';g.drawImage(c,x,y,w,h);g.restore();return[x+w/2,y+h/2+30]}},
halo:{font:'Urbanist',swatch:k=>ringPic(...haloOf(k)),done:'Full circle',full:'Done',wash:bloom,
  hero:(n,g)=>`<div class="rg">${halo(n,g)}<div class="in"><b class="big">${n}<small>/${g}</small></b><p>sessions</p></div></div>${n>=g||streak()>1?`<p class="stk">${n>=g?'Weekly goal done':''}${n>=g&&streak()>1?', ':''}${streak()>1?`${streak()} week streak`:''}</p>`:''}`,
  pic:(m,n)=>halo(m,n,1),strip:()=>'',
  set(on){const g=on.querySelector('.hl .nw');if(g){lightUp([g]);mv(on.querySelector('.hl'),[{transform:'none'},{transform:'scale(1.06)',offset:.4},{transform:'none'}],{duration:620})}},
  enter(r){const h=r.querySelector('.rg')||r.querySelector('.fp');if(h)lightUp([...h.querySelectorAll('.on')],120)},
  fin:()=>`<div class="fp">${halo(4,4)}${svg('check')}</div>`,
  mini:(p,ok)=>`<svg viewBox="0 0 60 72"><circle cx="30" cy="36" r="22" fill="${ok?'var(--q1)':'none'}" stroke="var(--q0)" stroke-width="9"/><circle cx="30" cy="36" r="22" fill="none" stroke="var(--q1)" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="${ok?100:Math.max(.1,p*100)} 200" transform="rotate(-90 30 36)"/>${ok?'<path d="M20 37l7 7 14-15" fill="none" stroke="var(--q2)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>':''}</svg>`,
  async card(g,n,of){const cx=290,cy=620,r=185,q=g.createLinearGradient(130,440,450,800),s=Math.max(1,of),a=s>1?.16:0;const hc=haloOf(flavour);q.addColorStop(0,hc[0]);q.addColorStop(1,hc[1]);g.lineCap='round';g.lineWidth=36;for(let i=0;i<s;i++){g.beginPath();g.arc(cx,cy,r,-Math.PI/2+i/s*Math.PI*2+a,-Math.PI/2+(i+1)/s*Math.PI*2-a);g.strokeStyle=i<n?q:'#ffffff';g.stroke()}return[cx,cy+26]}}};
/* small pictures for Settings */
const ringPic=(a,b,c,d)=>`<i class="hp" style="--r1:light-dark(${a},${c});--r2:light-dark(${b},${d})"></i>`,pickLook=k=>k==='shaker'?pickShaker(shape()):LOOKS[k].swatch(flavour);
