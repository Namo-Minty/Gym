/* ---------- a year in the gym, on a card to share ----------
   Like the weekly card, it carries no name and no body weight. */
const yrDone=y=>done().filter(w=>w.d.startsWith(y+'-'));
/* how far each lift moved: from the best before the year, or else the first session in it, to the best in it. Sorted so that
   22 kg on a bench press beats 4 kg on a lateral raise, without the biggest lifts always winning */
const yearJumps=y=>[...new Set(yrDone(y).flatMap(w=>w.x.filter(e=>work(e).length).map(e=>e.id)))].flatMap(id=>{const x=exo(id),k=asst(x)?'a':({w:'e',b:'r',t:'t'})[x.t];if(!k)return[];
  const p=series(id,k),yr=p.filter(q=>q.d.startsWith(y+'-')),b4=p.filter(q=>q.d<y+'-01-01'),best=k==='a'?Math.min:Math.max;if(!yr.length||yr.length+b4.length<2)return[];
  const a=b4.length?best(...b4.map(q=>q.y)):yr[0].y,b=best(...yr.map(q=>q.y)),g=k==='a'?a-b:b-a;if(!(g>0)||!(a>0))return[];
  return[{id,n:x.n,a,b,s:k==='t'?g/a*3:g/Math.sqrt(a),by:k==='e'?`+${num(g)} kg est. max`:k==='r'?'+'+pl(g,'rep'):k==='t'?`+${g<60?pl(g,'second'):clock(g)}`:`${num(g)} kg less help`,
    ft:k==='t'?`${clock(a)} to ${clock(b)}`:k==='r'?`${num(a)} to ${pl(b,'rep')}`:`${num(a)} to ${num(b)} kg${k==='a'?' help':''}`}]}).sort((p,q)=>q.s-p.s);
/* ranks at the start and the end of the year. With nothing before it, the start is the first rank reached in it */
const yearRanks=y=>{if(!rankOn())return null;const ex={},mu={},from={},avg=()=>{const l=Object.values(mu);return l.length>=NEED?l.reduce((a,b)=>a+b,0)/l.length:null};let all=null,inY=false;
  for(const w of done()){if(w.d.slice(0,4)>y)break;if(!inY&&w.d.startsWith(y+'-')){inY=true;Object.assign(from,mu);all=avg()}
    for(const e of w.x){const x=exo(e.id),q=x.m in MUS&&!stamina(e.id)&&stdOf(e.id);if(!q)continue;const b=Math.max(ex[e.id]||0,...work(e).map(s=>toScore(loadOf(e.id,s),q)));if(!b)continue;ex[e.id]=b;mu[x.m]=Math.max(mu[x.m]||0,b)}
    if(inY){for(const m in mu)from[m]??=mu[m];all??=avg()}}
  const a=avg();return{a:all==null?null:rank(all),b:a==null?null:rank(a),l:Object.keys(mu).map(m=>({m,a:rank(from[m]??mu[m]),b:rank(mu[m])})).filter(r=>r.b.i>r.a.i).sort((p,q)=>q.b.i-q.a.i-p.b.i+p.a.i)}};
const yearSum=y=>memo('yr'+y,()=>{const l=yrDone(y),mo=Array.from({length:12},(_,i)=>{const q=l.filter(w=>+w.d.slice(5,7)===i+1);return{i,n:q.length,kg:q.reduce((a,w)=>a+vol(w),0)}}),best=[...mo].sort((a,b)=>b.n-a.n||b.kg-a.kg)[0];
  return{y,n:l.length,sets:l.reduce((a,w)=>a+count(w),0),kg:Math.round(l.reduce((a,w)=>a+vol(w),0)),min:Math.round(l.reduce((a,w)=>a+carMin(w),0)),pn:l.reduce((a,w)=>a+wPbs(w.id,w).length,0),mo,best,j:yearJumps(y),r:yearRanks(y)}});
const monthN=(i,o='long')=>fd(`2026-${p2(i+1)}-01`,{month:o});
/* 1,500 kg for a car, 12,500 kg for a double-decker bus, both rough */
const heft=kg=>{const[n,o]=kg>=25e3?[kg/12500,'double-decker buses']:[kg/1500,'cars'];return n>=2?`About as heavy as ${num(n,0)} ${o}`:''};
const yearWins=r=>{const o=[];if(r.n>1)o.push(['Best month',`${monthN(r.best.i)}, ${pl(r.best.n,'session')}`]);const k=r.r;
  for(const j of r.j.slice(0,k?.b?2:3))o.push([j.n,j.by]);if(k?.b)o.push(['Overall rank',k.a&&k.b.i>k.a.i?`${k.a.n} to ${k.b.n}`:k.b.n]);if(o.length<4&&r.pn)o.push(['Personal bests',num(r.pn)]);if(!o.length)o.push(['First session',fd(yrDone(r.y)[0].d,{day:'numeric',month:'long'})]);return o.slice(0,4)};
const yearCard=y=>{const r=yearSum(y);if(r.n)return cardArt({t:'My '+y,sub:y===today().slice(0,4)?'My year in the gym so far':'My year in the gym',n:1,of:1,mid:num(r.n),mid2:r.n===1?'session':'sessions',
  F:[...(r.kg?[[num(r.kg,0),'kg lifted']]:[]),[num(r.sets),r.sets===1?'set':'sets'],...(r.min?[[num(r.min),'min of cardio']]:[]),...(r.pn?[[num(r.pn),r.pn===1?'personal best':'personal bests']]:[])],h:'Highlights',l:yearWins(r),f:'my-gym-year-'+y})};
/* offered from 27 December to the middle of January, once there are a few sessions to show */
const yearDue=()=>{const t=today(),md=t.slice(5),y=md>='12-27'?t.slice(0,4):md<='01-14'?String(t.slice(0,4)-1):'';return y&&yrDone(y).length>2&&!hush('yr-'+y,60)?y:null};
const sYear=y0=>{let y=y0;const f=()=>{const r=yearSum(y),now=y===today().slice(0,4),first=done()[0]?.d.slice(0,4)||y,top=Math.max(1,...r.mo.map(m=>m.n)),h=heft(r.kg);
  return dh('Year in the gym')+`<div class="sh"><div class="wkn"><button class="ib" data-a="ynav" data-v="-1" aria-label="Previous year" ${y<=first?'disabled':''}>${svg('chevron-left')}</button><h3>${now?y+' so far':y}</h3><button class="ib" data-a="ynav" data-v="1" aria-label="Next year" ${now?'disabled':''}>${svg('chevron-right')}</button></div>
  ${r.n?`<canvas id="rc" width="1080" height="1350" role="img" aria-label="${esc(`My ${y} in the gym. ${pl(r.n,'session')}, ${num(r.kg,0)} kg lifted, ${pl(r.sets,'set')}. ${yearWins(r).map(q=>q.join(' ')).join(', ')}`)}"></canvas>${dl?`<button class="solid" data-a="share">${svg('share')}Share my year</button>`:''}
  <div><h3>Sessions each month</h3><div class="ymo">${r.mo.map(m=>`<div aria-label="${monthN(m.i)}, ${pl(m.n,'session')}"><b>${m.n||''}</b><i class="${m.i===r.best.i?'on':''}" style="height:${m.n?Math.max(6,m.n/top*84):2}px"></i><span aria-hidden="true">${monthN(m.i,'short')[0]}</span></div>`).join('')}</div>${h?`<p class="dim" style="margin-top:10px">You lifted ${num(r.kg,0)} kg. ${h}.</p>`:''}</div>
  ${r.j.length?`<div><h3>Biggest jumps</h3><table class="tl pg">${r.j.slice(0,6).map(j=>`<tr><td>${esc(j.n)}<br><span class="dim">${j.ft}</span></td><td>${j.by}</td></tr>`).join('')}</table></div>`:''}
  ${r.r?.l.length?`<div><h3>Ranks gained</h3><table class="tl pg">${r.r.l.slice(0,8).map(q=>`<tr><td>${MUS[q.m]}</td><td>${q.a.n} to ${q.b.n}</td></tr>`).join('')}</table></div>`:''}`:`<p class="empty">No workouts in ${y}${now?' yet':''}.</p>`}</div>`};
  f.go=n=>{y=String(+y+n);draw();yearCard(y)};return f};
const YEARA={
  year(v){const t=today(),y=v||(t.slice(5,7)==='01'&&yrDone(String(t.slice(0,4)-1)).length?String(t.slice(0,4)-1):t.slice(0,4));if(v&&v===yearDue())A.hush('yr-'+v);push(sYear(y));yearCard(y)},
  ynav(v){S.dlg.at(-1).go(+v)}};
