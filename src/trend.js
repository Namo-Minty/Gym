/* ---------- how the weeks compare, every personal best, copies of routines and a spreadsheet ---------- */
/* each has its name, what one workout adds to it, and how a total is written */
const TREND={kg:['Weight',vol,v=>num(v,0)+' kg',v=>num(v/1000,1)],n:['Sessions',()=>1,v=>pl(v,'session')],sets:['Sets',count,v=>pl(v,'set')],min:['Cardio',carMin,v=>num(v,0)+' min',v=>num(v,0)]};
/* eight weeks of one thing, then this month against the same days of last month, so a month that has just begun is not judged against a full one */
function trendBox(){
  const all=done(),sum=(l,k)=>l.reduce((a,w)=>a+TREND[k][1](w),0),t=today(),m=mond(t),on=Object.keys(TREND).filter(k=>all.some(w=>w.d>=add(m,-49)&&TREND[k][1](w)>0));if(!on.length)return'';
  const k=on.includes(S.tr)?S.tr:on[0],[,,say,tiny]=TREND[k],wk=Array.from({length:8},(_,i)=>{const d=add(m,-7*(7-i));return{d,v:sum(weekN(d),k)}}),top=Math.max(...wk.map(w=>w.v),1);
  const first=t.slice(0,8)+'01',was=add(first,-1).slice(0,8),to=was+t.slice(8),A=sum(all.filter(w=>w.d>=first&&w.d<=t),k),B=sum(all.filter(w=>w.d>=was+'01'&&w.d<=to&&w.d<first),k),name=d=>fd(d,{month:'long'}),by=+t.slice(8)===1?'on the 1st':'in the first '+pl(+t.slice(8),'day');
  return`<section><h2>Week by week</h2>${on.length>1?`<div class="seg" style="margin-bottom:14px">${on.map(q=>`<button data-a="trend" data-v="${q}" aria-pressed="${q===k}">${TREND[q][0]}</button>`).join('')}</div>`:''}<div class="cols">${wk.map(w=>`<div>${w.v?(tiny||String)(w.v):''}<span><i style="height:${w.v/top*88}%"></i></span></div>`).join('')}</div><div class="colx"><span>${fd(wk[0].d)}</span><span>This week, ${say(wk[7].v)}</span></div>${k==='kg'?'<p class="dim" style="margin-top:6px;font-size:15px">The bars are in tonnes.</p>':''}${A||B?`<p style="margin-top:10px"><b>${name(first)}: ${say(A)} so far.</b> ${name(was+'01')} had ${say(B)} ${by}.</p>`:''}</section>`}
const pbRow=p=>`<button class="li" data-a="hist" data-v="${esc(p.id)}">${svg('trophy')}<span class="t"><strong>${esc(exo(p.id).n)}</strong><span>${KIND[p.k]}, ${ago(p.d)}</span></span><b>${say(p.k,p.v)}</b></button>`;
const sBests=()=>()=>{const g={};for(const w of done().slice().reverse())for(const p of wPbs(w.id,w))(g[w.d.slice(0,7)]??=[]).push({...p,d:w.d});
  return dh('Personal bests')+`<div class="sh">${Object.entries(g).map(([m,l])=>`<div><h3>${fd(m+'-01',{month:'long',year:'numeric'})}, ${l.length}</h3>${l.map(pbRow).join('')}</div>`).join('')}</div>`};
/* one line for each set. A cell that starts like a formula gets a quote in front, so a spreadsheet only ever shows it */
const csvOf=()=>{const q=v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return/[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s},o=[['Date','Workout','Exercise','Muscle','Set','Type','Weight (kg)','Reps','Partial reps','Left reps','Right reps','Time (seconds)','Distance (km)','Incline (%)','How it felt','Workout note']];
  for(const w of done())for(const e of w.x){const x=exo(e.id);let n=0;for(const s of e.l2)o.push([w.d,w.n,x.n,MUS[x.m]||'',s.w||s.dr?'':++n,s.w?'Warm-up':s.dr?'Drop set':s.f?'To failure':'Normal',s.k||'',s.r||'',s.pt||'',s.lr?.[0]??'',s.lr?.[1]??'',s.t||'',s.d||'',s.g||'',['','Easy','Just right','Hard'][s.ef||0],w.note||''])}
  return'\ufeff'+o.map(r=>r.map(q).join(',')).join('\r\n')};
const TRENDA={
  trend(v){S.tr=v;render()},allpb(){push(sBests())},
  async csv(){try{await dl.save({filename:'gym-sets-'+today()+'.csv',data:new Blob([csvOf()],{type:'text/csv'})})}catch(e){if(e?.name!=='AbortError'&&!/cancel|declin|dismiss/i.test(e?.code||''))toast('The spreadsheet was not saved')}},
  /* the copy opens on top, ready to rename. Nothing is saved until they say so, and the first one stays as it was */
  rcopy(){const o=S.dlg.at(-1).r,has=n=>Object.values(D.routines).some(r=>r.n===n),base=($('rn').value.trim()||o.n).replace(/ \d+$/,'');let i=2;while(has(base+' '+i))i++;o.n=$('rn').value;
    push(sRoutine());const f=S.dlg.at(-1),save=f.save;Object.assign(f.r,clone({...o,n:(base+' '+i).slice(0,40),o:f.r.o}));f.save=()=>{save();if(!S.dlg.includes(f))toast(`${f.r.n} is saved in your routines`)};f.was=null;draw()}};
