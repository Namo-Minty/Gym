/* ---------- coaching: how hard sets felt, stalled lifts, easy weeks, targets and the weekly recap ----------
   Everything here is worked out from the log. Only the targets, the easy week's start and each set's effort (ef) are saved. */
const FEEL=['','Easy','Just right','Hard'],LEFT=['','3+ reps left','1 or 2 left','none left'],asks=(e,x,s)=>!!cfg().eff&&'wba'.includes(x.t)&&!e.ez&&!s.w&&!s.dr;
const feelRow=(t,on)=>`<div class="ef" role="group" aria-label="How hard was the set?">${t?`<span>${t}</span>`:''}${[1,2,3].map(i=>`<button data-a="feel" data-v="${i}" aria-pressed="${on===i}">${FEEL[i]}<small>${LEFT[i]}</small></button>`).join('')}</div>`;
/* one tap after a set. It takes the place of the rest timer's buttons, so it covers nothing, or gets its own strip when there is no rest. It goes once tapped, or after 45 seconds */
function asking(){const q=S.ask,w=S.w&&D.workouts[S.w],s=q&&q.w===S.w&&w?.x[q.xi]?.l2[q.si],n=Date.now(),on=!!s&&!s.ef&&!S.ed&&n<q.at+45e3,t=on?q.xi===S.cur?'That set was':exo(w.x[q.xi].id).n+' was':'',rest=on&&w.ru>n,a=$('ra'),b=$('ask');S.q=rest?t:'';$('rest').classList.toggle('q',rest);
  for(const[el,go]of[[a,rest],[b,on&&!rest]]){const was=!el.hidden;if(go&&(el.h!==t||!was)){el.h=t;el.innerHTML=feelRow(el===a?'':esc(t),0)}if(was===go)continue;if(!go&&el===b)sink(el);el.hidden=!go;if(go)mv(el,[{transform:el===a?'translateY(14px)':'translateY(100%)',opacity:0},{transform:'none',opacity:1}],{easing:DRAWER})}}
/* what the last set says about the next one */
function nowTip(e,x){const l=work(e).at(-1);if(!l?.ef||e.ez||work(e).length>=e.s)return null;const st=fine(x)?1:x.i||2.5,g=asst(x)?-1:1;
  if(l.ef===1&&l.r>=(x.t==='w'?e.l:e.h)){const k=Math.max(0,l.k+st*g);if(k===l.k)return null;return{k,r:l.r,up:1,now:1,b:asst(x)?`Try ${num(k)} kg of help`:`Try ${x.t==='b'?'+':''}${num(k)} kg`,y:'That set was easy'}}
  if(l.ef===3&&l.r<e.l){const k=Math.max(0,l.k-st*g);if(k===l.k||!k)return null;return{k,r:e.l,up:1,now:1,b:asst(x)?`Use ${num(k)} kg of help`:`Drop to ${num(k)} kg`,y:`That was hard, and under ${e.l} reps`}}return null}
const sug=(e,x)=>nowTip(e,x)||aim(e,x,S.w);

/* one number for a set, so sessions can be compared: the weight moved, raised a little for each rep */
const moved=(x,s)=>x.t==='w'?s.k:Math.max(1,(bwNow()||75)+(asst(x)?-s.k:s.k)),power=(x,s)=>moved(x,s)*(s.r>1?1+Math.min(30,s.r)/30:s.r?1:0);
/* a lift has stalled when three sessions and two weeks have gone by without a better set, or more reps at the same weight. Dropping back starts the count again */
const flat=id=>memo('fl'+id,()=>{const x=exo(id);if(!'wba'.includes(x.t))return null;
  let h=heavy(id).slice(-12).map(q=>({d:q.d,k:Math.max(...q.l.map(s=>moved(x,s))),p:Math.max(...q.l.map(s=>power(x,s))),v:q.l.reduce((a,s)=>a+moved(x,s)*s.r,0)})),at=0;
  h.forEach((q,i)=>{if(i&&q.k<=.93*Math.max(...h.slice(Math.max(0,i-3),i).map(z=>z.k)))at=i});h=h.slice(at);if(h.length<4)return null;
  let b={...h[0]},last=0;h.forEach((q,i)=>{if(!i)return;if(q.p>b.p*1.002||q.k>=b.k-1e-9&&q.v>b.v*1.005)last=i;b={k:Math.max(b.k,q.k),p:Math.max(b.p,q.p),v:q.k>=b.k-1e-9?Math.max(q.k>b.k?0:b.v,q.v):b.v}});
  const n=h.length-1-last;return n>=3&&gap(h[last].d,h.at(-1).d)>=14&&gap(h.at(-1).d,today())<=21?{id,n,d:h[last].d}:null});
const flats=()=>memo('fls',()=>usedEx().map(flat).filter(Boolean));

/* easier weeks: half the sets, about 15% lighter. Suggested after a long run of full weeks, sooner when lifts stall or sets feel hard */
const LIGHT=.85,easyLeft=()=>{const d=cfg().ew,n=d?gap(d,today()):-1;return n>=0&&n<7?7-n:0};
const lighten=e=>exo(e.id).t==='c'?e:{...e,s:Math.max(1,Math.ceil(e.s/2)),ez:e.ez||2};
/* copying an easy workout gives back the full number of sets */
const plain=(e,r)=>({id:e.id,s:e.ez===2?D.routines[r]?.x.find(q=>q.id===e.id)?.s||e.s+1:e.s,l:e.l,h:e.h,ss:e.ss,rt:e.rt});
const tired=()=>memo('td'+today(),()=>{const m=mond(today()),W=Array.from({length:12},(_,i)=>weekN(add(m,-7*(i+1)))),v=W.map(l=>l.reduce((a,w)=>a+liftN(w),0)),u=v.slice(0,8).filter(Boolean).sort((a,b)=>a-b),mid=u[u.length>>1]||0;if(mid<15)return null;
  let run=0;while(run<12&&v[run]>=.6*mid&&!W[run].some(w=>w.x.some(e=>e.ez===2)))run++;if(weekN(m).some(w=>w.x.some(e=>e.ez===2)))return null;
  const r=done().filter(w=>w.d>add(today(),-14)).flatMap(w=>w.x.flatMap(work)).filter(s=>s.ef),hard=r.filter(s=>s.ef===3).length,f=flats().length,wk=run>=12?'12 weeks or more':run+' weeks';
  return run>=4&&f>=2?`${f} lifts have stalled, and you’ve trained ${wk} in a row without a lighter one.`:run>=3&&r.length>=12&&hard>=r.length*.6?`${hard} of your last ${r.length} rated sets felt hard, and you’ve trained ${wk} in a row.`:run>=8?`You’ve trained ${wk} in a row without a lighter one.`:null});

/* ---------- targets: one for each exercise, saved under its id ---------- */
const byReps=(x,g)=>x.t==='b'&&!g.k,tNum=(x,g,s)=>x.t==='t'?s.t:x.t==='c'?s.d:byReps(x,g)?s.r:power(x,s);
const tMet=(x,g,s)=>x.t==='t'?s.t>=g.t:x.t==='c'?s.d>=g.d-1e-9:s.r>=g.r&&(asst(x)?s.k<=g.k:s.k>=g.k-1e-9);
/* turns that number back into something to read, at the target's reps */
const tSay=(x,g,v)=>{if(x.t==='t')return clock(v);if(x.t==='c')return num(v,1)+' km';if(byReps(x,g))return pl(Math.floor(v),'rep');const k=v/(g.r>1?1+Math.min(30,g.r)/30:1),b=bwNow()||75;return x.t==='w'?num(r05(k))+' kg':asst(x)?num(r05(Math.max(0,b-k)))+' kg help':(k>=b?'+':'−')+num(r05(Math.abs(k-b)))+' kg'};
const tGain=(x,g,v)=>x.t==='t'?num(v,1)+' seconds':x.t==='c'?num(v,1)+' km':byReps(x,g)?num(v,1)+' reps':num(v/(g.r>1?1+Math.min(30,g.r)/30:1),1)+' kg';
const tText=(x,g)=>x.t==='w'&&g.r===1?num(g.k)+' kg':x.t==='a'&&!g.k?pl(g.r,'rep')+' with no help':pr(x,g);
/* how fast it is going up, from a straight line through the last ten weeks */
const pace10=(x,g,id)=>{const p=heavy(id).filter(q=>q.d>=add(today(),-70)).slice(-14).map(q=>[gap(add(today(),-70),q.d),Math.max(...q.l.map(s=>tNum(x,g,s)))]).filter(q=>q[1]>0),n=p.length;if(n<3||p[n-1][0]-p[0][0]<10)return{n:Math.max(1,3-n),r:null};
  const a=p.reduce((s,q)=>s+q[0],0)/n,b=p.reduce((s,q)=>s+q[1],0)/n;return{r:p.reduce((s,q)=>s+(q[0]-a)*(q[1]-b),0)/p.reduce((s,q)=>s+(q[0]-a)**2,0)}};
const bestOf=(x,g,id)=>Math.max(0,...heavy(id).filter(q=>q.d>=add(today(),-90)).flatMap(q=>q.l.map(s=>tNum(x,g,s))));
const tgt=id=>D.targets[id]?memo('tg'+id+today(),()=>{const g=D.targets[id],x=exo(id),goal=tNum(x,g,g),best=bestOf(x,g,id),left=gap(today(),g.by),
  hitW=Object.values(D.workouts).filter(w=>w.d>=g.s&&w.x.some(e=>e.id===id&&work(e).some(s=>tMet(x,g,s)))).map(w=>w.d).sort()[0],p=hitW?1:Math.max(0,Math.min(.97,goal>g.v?(best-g.v)/(goal-g.v):best/goal)),o={id,x,g,goal,best,p,hit:hitW||''};
  if(hitW)return{...o,st:'hit',t:'Reached',y:`You got there on ${fd(hitW)}`};
  if(left<0)return{...o,st:'off',t:'Date passed',y:best?`Your best lately is about ${tSay(x,g,best)}. Pick a new date to keep going`:'Pick a new date to keep going'};
  if(best>=goal)return{...o,st:'on',t:'Ready to try',y:'Your recent sets say you can do this now'};
  const{r,n}=pace10(x,g,id);if(r==null)return{...o,st:'wait',t:'Too early to say',y:`Log it ${n===1?'once more':n+' more times'}, over ten days or so, to see if you’re on track`};
  const wk=r*7,need=(goal-best)/Math.max(1,left)*7,end=best+r*left;
  if(end>=goal)return{...o,st:'on',t:'On track',y:`At this rate you’ll get there around ${fd(add(today(),Math.ceil((goal-best)/r)))}`};
  if(wk>0&&end-best>=.75*(goal-best))return{...o,st:'on',t:'Nearly on track',y:`At this rate you’d reach ${tSay(x,g,end)} by ${fd(g.by)}, so a little more each week gets you there`};
  return{...o,st:'off',t:'Behind',y:wk<goal*.0005?`It hasn’t gone up lately. You need about ${tGain(x,g,need)} a week`:`You’re gaining ${tGain(x,g,wk)} a week and need ${tGain(x,g,need)}. At this rate you’d reach ${tSay(x,g,end)} by ${fd(g.by)}`}}):null;
const tgRow=o=>`<button class="tgr" data-a="target" data-v="${esc(o.id)}"><span class="ln"><b>${esc(o.x.n)}</b><em class="${o.st}">${o.st==='hit'?svg('check'):''}${o.t}</em></span><span class="dim">${tText(o.x,o.g)}${o.hit?'':' by '+fd(o.g.by)}</span>${bar(o.p)}<span>${o.y}</span></button>`;
const tgBox=()=>{const l=Object.keys(D.targets).map(tgt).sort((a,b)=>!!a.hit-!!b.hit||(a.g.by<b.g.by?-1:1));return`<section class="qbox"><div class="hd"><h2>Targets</h2>${l.length?`<button class="ib" data-a="newtarget" aria-label="New target">${svg('plus')}</button>`:''}</div>${l.length?l.map(tgRow).join(''):`<p class="dim" style="padding:0 6px 12px">Pick a lift, a weight and a date, and see if you’re on track.</p><button class="solid wide" data-a="newtarget">${svg('target')}Set a target</button>`}</section>`};
const tgLine=id=>{const o=tgt(id);return o&&!o.hit?`<p class="last">Target <b>${tText(o.x,o.g)}</b> by ${fd(o.g.by)}</p>`:''};
const sTarget=id=>form(()=>{const x=exo(id),g=D.targets[id],h=heavy(id).at(-1)?.l||[],top=h.length?Math.max(...h.map(s=>s.k)):0,lo=h.length?Math.min(...h.map(s=>s.k)):0,st=x.i||2.5,rp=Math.max(1,...h.map(s=>s.r)),o=g&&tgt(id),b=(i,l,v,s)=>box(i,l,v,`data-st="${s}"`),
  d=g||{k:asst(x)?Math.max(0,lo-st*3):x.t==='b'?top?top+st*2:0:top?Math.max(top,Math.ceil(bestOf(x,{k:1,r:1},id)*1.08/(rp>1?1+Math.min(rp,5)/30:1)/st)*st):st*8,r:x.t==='b'&&!top?rp+4:x.t==='w'?Math.min(rp,5):8,t:Math.max(30,...h.map(s=>s.t+15)),d:h.length?Math.ceil(Math.max(...h.map(s=>s.d))*1.2*2)/2||5:5,by:add(today(),56)};
  return fh(g?'Edit target':'Set a target','gsave',id)+`<div class="sh"><div><h3>${esc(x.n)}</h3><p class="dim">${h.length?'Last time: '+line(x,h):'Not logged yet'}</p></div>${o?`<div class="tgs"><b>${o.t}</b><p>${o.y}</p></div>`:''}
  ${x.t==='w'?dial('gk',x.q==='dumbbell'?'Each dumbbell, kg':'Weight, kg',d.k,st,topOf(x)*1.5)+b('gr','Reps',d.r,1):x.t==='b'?b('gr','Reps',d.r,1)+b('gk','Added weight, kg',d.k,st):asst(x)?b('gk','Help, kg',d.k,st)+b('gr','Reps',d.r,1):x.t==='t'?b('gt','Seconds',d.t,5):b('gd','Distance, km',d.d,.5)}
  <label class="f"><span>Reach it by</span><input type="date" id="gy" min="${add(today(),1)}" value="${d.by<=today()?add(today(),56):d.by}"></label>${g?`<button class="quiet bad" data-a="gdel" data-v="${esc(id)}">Remove target</button>`:''}</div>`},'target',!D.targets[id]);

/* ---------- Train's extras fold away. Each stays as it was left ---------- */
const fold=(k,t,y,pic,body)=>`<details class="qbox fold" data-f="${k}" ${pref.get('open-'+k)==='1'?'open':''}><summary>${pic}<span class="t"><strong>${t}</strong><span>${y}</span></span>${svg('chevron-right')}</summary><div>${body}</div></details>`;
document.addEventListener('click',e=>{const s=e.target.closest('.fold>summary');if(!s)return;const d=s.parentNode;if(d.shut){e.preventDefault();return}pref.set('open-'+d.dataset.f,d.open?'':'1');if(calm.matches)return;e.preventDefault();unfold(d,!d.open)});
/* ---------- things worth knowing, on Train ---------- */
S.hid={};const hush=(k,n)=>{if(S.hid[(real?'d':'')+k])return true;if(real)return false;const d=pref.get('hide-'+k);return!!d&&isD(d)&&gap(d,today())<n};
const inRt=id=>Object.values(D.routines).filter(r=>r.x.some(e=>e.id===id)),fresher=id=>{const l=inRt(id);if(!l.length)return null;const not=l.flatMap(r=>r.x.map(e=>e.id));return others(id).find(k=>!not.includes(k))||backup(id,not)};
const recapDue=()=>{const d=(par(today()).getDay()+6)%7,m=d===6?mond(today()):d<3?add(mond(today()),-7):null;return m&&weekN(m).length&&!hush('wk-'+m,30)?m:null};
function headsUp(){const o=[],ts=[],row=(i,t,y,b)=>ts.push(t)&&o.push(`<div class="al"><i class="qk">${svg(i)}</i><div><b>${t}</b><p>${y}</p><div class="acts">${b}</div></div></div>`),no=k=>`<button class="quiet" data-a="hush" data-v="${esc(k)}">Not now</button>`,m=recapDue(),n=easyLeft(),t=n?null:tired();
  if(m){const w=weekN(m),p=w.reduce((a,q)=>a+wPbs(q.id,q).length,0);row('trophy','Your week is ready',`${pl(w.length,'session')}${p?' and '+pl(p,'personal best'):''}, on a card you can share.`,`<button class="solid" data-a="recap" data-v="${m}">See recap</button>${no('wk-'+m)}`)}
  if(bkDue()){row('share','Time for a backup',`${lastBk()?'Your last backup was '+ago(lastBk()):'Everything is kept only on this phone'}. One tap saves it all to a file, except photos.`,`<button class="solid" data-a="export">Back up now</button>${no('bk')}`)}
  if(n)row('flame',`Easy week, ${pl(n,'day')} left`,'Workouts you start have about half the sets, at a lighter weight. Your normal plan comes back by itself.','<button class="quiet" data-a="easy" data-v="">End it early</button>');
  else if(t&&!hush('rest',14))row('flame','Time for an easier week?',t+' Half the sets at a lighter weight for seven days can help you come back stronger.',`<button class="solid" data-a="easy" data-v="1">Start an easy week</button>${no('rest')}`);
  if(!n)for(const f of flats().filter(f=>!hush('fl-'+f.id,21)&&inRt(f.id).length).slice(0,2)){const x=exo(f.id),to=fresher(f.id),a=aim({...ent(f.id),...inRt(f.id)[0].x.find(e=>e.id===f.id)},x);row('chart-line',esc(x.n)+' has stalled',`No better in your last ${f.n} sessions, since ${fd(f.d)}. ${a?.back?`Next time, drop back to ${num(a.k)} kg and build up again`:'Try an extra set each time'}${to?', or swap it for a few weeks':''}.`,`${to?`<button class="solid" data-a="freshen" data-v="${esc(f.id)}" data-i="${esc(to)}">Swap to ${esc(exo(to).n)}</button>`:''}${no('fl-'+f.id)}`)}
  const yd=yearDue();if(yd)row('trophy',`Your ${yd} in the gym is ready`,'What you lifted, your biggest jumps and your best month, on a card you can share.',`<button class="solid" data-a="year" data-v="${yd}">See my ${yd}</button>${no('yr-'+yd)}`);
  const k=Math.min(3,o.length);return k?fold('news',k===1?ts[0]:`${k} things to know`,k===1?'Tap to see more':ts.slice(0,k).join(', '),`<i class="qk">${svg(n&&k===1?'flame':'zap')}</i>`,o.slice(0,3).join('')):''}

/* ---------- the weekly recap ---------- */
const weekSum=m=>{const l=weekN(m);return{m,n:l.length,sets:l.reduce((a,w)=>a+count(w),0),kg:Math.round(l.reduce((a,w)=>a+vol(w),0)),min:Math.round(l.reduce((a,w)=>a+carMin(w),0)),pn:l.reduce((a,w)=>a+wPbs(w.id,w).length,0),q:quests(m).filter(q=>q.ok).length,
  pb:[...new Map(l.flatMap(w=>wPbs(w.id,w)).sort((a,b)=>(a.k==='k')-(b.k==='k')).map(p=>[p.id,p])).values()].reverse(),tg:Object.keys(D.targets).map(tgt).filter(o=>o.hit>=m&&o.hit<=add(m,6))}};
const wkName=m=>{const e=add(m,6);return m.slice(0,7)===e.slice(0,7)?`${fd(m,{day:'numeric'})} to ${fd(e,{day:'numeric',month:'long'})}`:`${fd(m)} to ${fd(e)}`};
function wins(r){const p=weekSum(add(r.m,-7)),o=r.tg.map(t=>['Target reached',exo(t.id).n+', '+tText(t.x,t.g)]);for(const b of r.pb)if(!r.tg.some(t=>t.id===b.id))o.push([exo(b.id).n,say(b.k,b.v)+(b.k==='a'?' help':b.k==='e'?' est. max':'')]);
  const h='Highlights';if(p.n&&r.kg>p.kg&&p.kg)o.push(['More than last week','+'+num(r.kg-p.kg,0)+' kg']);if(r.q)o.push(['Quests done',r.q+' of 3']);if(r.n>=cfg().goal)o.push(['Weekly goal','Done']);
  if(!o.length)o.push(['Muscles trained',String(new Set(weekN(r.m).flatMap(w=>w.x.filter(e=>work(e).length&&exo(e.id).m in MUS).map(e=>exo(e.id).m))).size)]);return{h,l:o.slice(0,3)}}
const facts=r=>[[num(r.n),r.n===1?'session':'sessions'],[num(r.sets),r.sets===1?'set':'sets'],...(r.kg?[[num(r.kg,0),'kg lifted']]:[]),...(r.min?[[num(r.min),'min of cardio']]:[])];
const sRecap=m0=>{let m=m0;const f=()=>{const r=weekSum(m),p=weekSum(add(m,-7)),w=wins(r),first=done()[0]?mond(done()[0].d):m,df=(a,b)=>a===b?'Same':(a>b?'+':'−')+num(Math.abs(a-b),0),now=m===mond(today());
  return dh('Weekly recap')+`<div class="sh"><div class="wkn"><button class="ib" data-a="rwk" data-v="-7" aria-label="Previous week" ${m<=first?'disabled':''}>${svg('chevron-left')}</button><h3>${now?'This week so far':wkName(m)}</h3><button class="ib" data-a="rwk" data-v="7" aria-label="Next week" ${now?'disabled':''}>${svg('chevron-right')}</button></div>
  ${r.n?`<canvas id="rc" width="1080" height="1350" role="img" aria-label="${esc(`My week, ${wkName(m)}. ${facts(r).map(q=>q.join(' ')).join(', ')}. ${w.h}: ${w.l.map(q=>q.join(' ')).join(', ')}`)}"></canvas>${dl?`<button class="solid" data-a="share">${svg('share')}Share my week</button>`:''}`:'<p class="empty">No workouts this week.</p>'}
  ${r.n&&p.n?`<div><h3>${now?'Against all of last week':'Against the week before'}</h3><table class="tl pg">${[['Sessions',r.n,p.n],['Sets',r.sets,p.sets],['Kilograms lifted',r.kg,p.kg],['Cardio minutes',r.min,p.min],['Personal bests',r.pn,p.pn]].filter(q=>q[1]||q[2]).map(q=>`<tr><td>${q[0]}</td><td>${num(q[1],0)} <span class="dim">(${df(q[1],q[2])})</span></td></tr>`).join('')}</table></div>`:''}</div>`};
  f.wk=n=>{m=add(m,n);draw();drawCard(m)};f.m=()=>m;return f};
/* the card is drawn on a canvas, so it can leave the app as a picture. It carries no name and no body weight */
const drawCard=m=>{const r=weekSum(m),w=wins(r);return cardArt({t:'My week',sub:wkName(m),n:r.n,of:cfg().goal,mid:`${r.n} of ${cfg().goal}`,F:facts(r),h:w.h,l:w.l,f:'my-gym-week-'+m})};
async function cardArt(o){const c=$('rc');S.card=null;if(!c)return;const[,milk,rich,deep]=THEMES[flavour],pale=blend(milk,'#ffffff',.24),g=c.getContext('2d');
  try{await Promise.all(['600 90px ','500 40px '].map(q=>q+FF()).map(f=>document.fonts.load(f)))}catch{}
  const T=(t,x,y,z,col,wt=600,al='left',max)=>{g.font=`${wt} ${z}px ${FF()}`;while(max&&g.measureText(t).width>max&&z>26)g.font=`${wt} ${z-=2}px ${FF()}`;g.fillStyle=col;g.textAlign=al;g.fillText(t,x,y);return g.measureText(t).width},
    wave=(y,h,col,ph)=>{g.fillStyle=col;g.beginPath();g.moveTo(-10,y);for(let x=-10;x<=1090;x+=6)g.lineTo(x,y+Math.sin(x/86+ph)*(LK==='halo'?0:h));g.lineTo(1090,1360);g.lineTo(-10,1360);g.fill()};
  g.fillStyle=pale;g.fillRect(0,0,1080,1350);wave(560,22,blend(milk,'#ffffff',.62),1);wave(590,18,milk,3.4);
  T(o.t,70,158,118,deep);T(o.sub,74,226,48,deep,500);
  /* the shaker, filled by sessions against the weekly goal */
  const up=(o.l.length-3)*44,hi=up>0?26:0;g.save();g.translate(0,-hi);let at;if(LK)at=await look().card(g,o.n,o.of);else{const k=shape(),[,i,f]=SHAKER[k],s=2.3,X=78,Y=462,W=170,H=200;g.save();g.translate(X,Y);g.scale(s,s);const b=new Path2D(f(W,H,i[1],true)),lx=W*i[1];
  g.save();g.shadowColor=deep+'55';g.shadowBlur=36;g.shadowOffsetY=16;g.fillStyle='#fff';g.fill(b);g.restore();g.save();g.clip(b);const l=Math.min(1,o.n/o.of),y=H*(1-l*.9);for(const[d,q,col]of[[-5,1,blend(milk,'#ffffff',.62)],[0,3,milk]]){g.fillStyle=col;g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=2)g.lineTo(x,y+d+Math.sin(x/15+q)*3.4);g.lineTo(W,H);g.fill()}g.restore();
  g.strokeStyle=deep;g.lineWidth=6;g.lineJoin='round';g.stroke(b);g.fillStyle=deep;g.beginPath();g.roundRect(lx,-49,W-2*lx,44,[12,12,4,4]);g.fill();g.translate(W/2-30,-70);g.fill(new Path2D(SHAKER[k][3].match(/ d="([^"]+)"/)[1]));g.restore();at=[X+W*s/2,Y+H*s*.62]}
  g.restore();at=[at[0],at[1]-hi];T(o.mid,at[0],at[1]-(o.mid2?14:0),LK==='lava'?64:74,deep,600,'center');if(o.mid2)T(o.mid2,at[0],at[1]+34,38,deep,500,'center');
  const F=o.F,gp=F.length>3?146:180,y0=F.length>3?392:F.length>2?430:500;F.forEach((q,j)=>{T(q[0],560,y0+j*gp,104,deep,600,'left',460);T(q[1],564,y0+44+j*gp,40,deep,500)});
  /* a dark panel for the best bits */
  g.fillStyle=deep;g.beginPath();g.roundRect(48,968-up,984,334+up,52);g.fill();T(o.h,96,1040-up,46,milk);o.l.forEach((q,j)=>{const y=1108-up+j*(up>0?62:70),n=(g.font=`600 42px ${FF()}`,g.measureText(q[1]).width);T(q[1],984,y,42,'#fff',600,'right',480);T(q[0],96,y,42,'#fff',500,'left',888-Math.min(480,n)-28)});
  const bl=await new Promise(q=>c.toBlob(q,'image/png'));if($('rc')===c)S.card={b:bl,f:o.f}}
const lastWk=()=>{const m=mond(today());return weekN(m).length||!done().length?m:mond(done().at(-1).d)};
const COACH={
  feel(v){v=+v;if(S.ed){const s=draft(S.cur);s.ef=s.ef===v?0:v;render();return}const q=S.ask;S.ask=null;if(!q||q.w!==S.w||!D.workouts[S.w].x[q.xi]?.l2[q.si])return;mut(w=>w.x[q.xi].l2[q.si].ef=v);render();keep()},
  hush(v){S.hid[(real?'d':'')+v]=1;if(!real)pref.set('hide-'+v,today());render()},
  easy(v){const c=cfg();write('meta','settings',{...c,ew:v?today():''});render();toast(v?'Easy week started':'Easy week ended',()=>write('meta','settings',{...cfg(),ew:c.ew}))},
  freshen(v,to){const old=clone(D.routines);for(const id in old)if(old[id].x.some(e=>e.id===v)){const r=clone(old[id]);r.x=r.x.map(e=>{if(e.id!==v)return e;const n={...e,id:to,...(exo(to).t===exo(v).t?{}:{l:ent(to).l,h:ent(to).h})};delete n.nt;return n});write('routines',id,r)}render();toast('Now '+exo(to).n+' in your routines',()=>{for(const id in old)write('routines',id,old[id])})},
  target(v){push(sTarget(v))},newtarget(){push(sPick('Target for which exercise?',id=>{S.dlg.pop();push(sTarget(id))},'',1))},
  gsave(v){const x=exo(v),n=i=>$(i)?val($(i).value,9999):0,by=$('gy').value,o=D.targets[v],g={k:n('gk'),r:Math.round(n('gr')),t:Math.round(n('gt')),d:n('gd'),by,s:o&&!tgt(v).hit?o.s:today()};
    if(x.t==='t'?!g.t:x.t==='c'?!g.d:!g.r||x.t==='w'&&!g.k){toast('Fill in the target first');return}if(x.t==='w'&&g.k>LIM(x)[1]){toast('That is more than anyone lifts. Check the weight');return}if(!isD(by)||by<=today()){toast('Choose a date after today');return}
    if(heavy(v).filter(q=>q.d>=add(today(),-90)).some(q=>q.l.some(s=>tMet(x,g,s)))){toast('You’ve already done that, so aim a bit higher');return}
    g.v=o&&byReps(x,o)===byReps(x,g)&&!tgt(v).hit?o.v:bestOf(x,g,v);write('targets',v,g);shut();render();toast('Target set. '+tgt(v).t)},
  gdel(v){const o=D.targets[v];write('targets',v,null);shut();render();toast('Target removed',()=>write('targets',v,o))},
  recap(v){const m=v||lastWk();if(m===recapDue())A.hush('wk-'+m);push(sRecap(m));drawCard(m)},rwk(v){S.dlg.at(-1).wk(+v)},
  async share(){if(!S.card){toast('The picture is still being made. Try again in a moment');return}try{await dl.save({filename:S.card.f+'.png',data:S.card.b})}catch(e){if(e?.name!=='AbortError'&&!/cancel|declin|dismiss/i.test(e?.code||''))toast('The picture was not saved')}}};

/* ---------- backups: one tap, from Settings or from the reminder on Train. Photos are left out ---------- */
const lastBk=()=>{const d=pref.get('bk');return d&&isD(d)?d:''};
/* only the phone version keeps its data in one place, so only that one reminds */
const bkDue=()=>!!db?.phone&&!real&&!!dl&&done().length>=3&&(!lastBk()||gap(lastBk(),today())>=14&&done().at(-1).d>lastBk())&&!hush('bk',7);
const bkBox=()=>`<div><h3>Backup</h3><p class="dim" style="margin:4px 0 10px">${lastBk()?`Last backup ${ago(lastBk())}`:'Not backed up yet'}. ${db?.phone?'Your workouts are only on this phone, so keep a copy somewhere safe.':'Your workouts are saved with this page in Claude.'} Photos aren’t included.</p><div class="acts">${dl?`<button class="solid" data-a="export">${svg('share')}Back up now</button>`:''}<span class="fpk"><button class="quiet" data-a="pickf" tabindex="-1" aria-hidden="true">Restore a backup</button><input type="file" id="bf" aria-label="Restore a backup" accept=".json,application/json,text/plain,.txt,application/octet-stream"></span></div>${dl&&done().length?`<button class="link" data-a="csv">Export as a spreadsheet</button>`:''}</div>`;
