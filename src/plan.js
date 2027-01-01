/* ---------- the week's plan: a routine on each day ----------
   Saved in settings: `wp` holds seven routine ids from Monday, with '' for rest. `ws` is the day the plan began, so earlier days never count as missed. `wk` lists days that were skipped.
   A missed session moves to the next free day and pushes the rest along. Rest days take up the slack, and every Monday starts afresh. */
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],dayOf=d=>fd(d,{weekday:'long'});
const planNow=()=>memo('plan'+today(),()=>{const c=cfg(),ids=c.wp.map(i=>Object.hasOwn(D.routines,i)?i:'');if(!ids.some(Boolean))return null;
  const t=today(),mo=mond(t),end=add(mo,6),st=c.ws>mo?c.ws:mo,all=ids.map((id,i)=>({id,d:add(mo,i)})).filter(s=>s.id&&s.d>=st&&!c.wk.includes(s.d));
  for(const w of done())if(w.r&&w.d>=st&&w.d<=end){const s=all.find(s=>!s.w&&s.id===w.r);if(s){s.w=w.id;s.on=w.d}}
  const did=all.filter(s=>s.w&&s.on===t).at(-1)||null;let free=did?add(t,1):t;
  for(const s of all.filter(s=>!s.w)){s.on=s.d>free?s.d:free;s.over=s.on>end;free=add(s.on,1)}
  const left=all.filter(s=>!s.w&&!s.over),i=ids.findIndex(Boolean);return{all,did,now:left.find(s=>s.on===t)||null,next:left.find(s=>s.on>t)||{id:ids[i],d:add(mo,7+i),on:add(mo,7+i)},over:all.filter(s=>s.over),mo}});
const dayIn=d=>gap(today(),d)===1?'tomorrow':'on '+dayOf(d);
/* seven days in a row: done, still to come, or rest */
const weekStrip=P=>{const t=today(),cells=DAYS.map((n,i)=>{const d=add(P.mo,i),s=P.all.find(s=>s.on===d),r=s&&D.routines[s.id];return{n,d,s,r}});
  return`<section class="tight"><button class="wkp" data-a="weekplan" aria-label="Your week. ${cells.map(c=>`${c.n}, ${c.r?esc(c.r.n)+(c.s.w?', done':''):c.d<t?'nothing':'rest'}`).join('. ')}. Tap to change it">${cells.map(c=>`<span class="${c.d===t?'on':''}${c.s?.w?' ok':''}"><small>${c.n.slice(0,3)}</small>${c.r?`<i style="${cv(c.r.c)}">${c.s.w?svg('check'):''}</i><em>${esc(c.r.n)}</em>`:`<i class="off"></i><em>${c.d<t?'&nbsp;':'Rest'}</em>`}</span>`).join('')}</button>${P.over.length?`<p class="dim wkn2">${esc(P.over.map(s=>D.routines[s.id].n).join(' and '))} won’t fit before Monday, when the week starts again.</p>`:''}</section>`};
const sWeek=()=>{const c=cfg(),v=DAYS.map((_,i)=>Object.hasOwn(D.routines,c.wp[i]||'')?c.wp[i]:''),had=c.wp.some(Boolean),rs=Object.entries(D.routines).sort((a,b)=>a[1].o-b[1].o),f=form(()=>fh('Weekly plan','wpsave')+`<div class="sh" style="gap:10px"><p class="dim">Train opens on the right workout each day. Miss one and it moves to the next free day, with the rest of the week after it.</p>${DAYS.map((n,i)=>`<label class="wday"><span>${n}</span><select data-wd="${i}"><option value="">Rest</option>${rs.map(([id,r])=>`<option value="${esc(id)}" ${v[i]===id?'selected':''}>${esc(r.n)}</option>`).join('')}</select>${svg('chevron-right')}</label>`).join('')}${had?'<button class="quiet bad" data-a="wpclear">Remove weekly plan</button>':''}</div>`,'plan',!had,()=>[...v]);f.day=(i,id)=>v[i]=id;f.v=v;return f};
/* the goal follows the plan, so the shaker fills when the whole week is done */
const setWeek=v=>{const c=cfg(),n=v.filter(Boolean).length,same=JSON.stringify(v)===JSON.stringify(c.wp);write('meta','settings',{...c,wp:v,ws:n?same&&c.ws?c.ws:today():'',wk:same?c.wk:[],...(n?{goal:n}:{})});return()=>{write('meta','settings',{...cfg(),wp:c.wp,ws:c.ws,wk:c.wk,goal:c.goal});render()}};
document.addEventListener('change',e=>{const i=e.target.dataset?.wd;if(i!=null)S.dlg.at(-1).day?.(+i,e.target.value)});
const PLANNED={
  weekplan(){push(sWeek())},
  wpsave(){const v=[...S.dlg.at(-1).v],n=v.filter(Boolean).length;if(!n){if(cfg().wp.some(Boolean))A.wpclear();else toast('Put a routine on at least one day');return}const u=setWeek(v);formDone();render();toast(`Week planned, ${pl(n,'session')}`,u)},
  wpclear(){const u=setWeek([]);formDone();render();toast('Weekly plan removed',u)},
  wskip(d){const c=cfg(),s=planNow()?.all.find(s=>s.d===d);if(!s)return;write('meta','settings',{...c,wk:[...c.wk.slice(-20),d]});render();toast(D.routines[s.id].n+' skipped this week',()=>{write('meta','settings',{...cfg(),wk:c.wk});render()})}};
