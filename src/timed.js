/* ---------- abs by reps or by time ----------
   Each way is its own exercise with its own history and rank, like a barbell and dumbbells, so a set logged one way is never changed.
   TWIN goes between the two. tn is the name without the ending, for where the switch or the numbers already say which it is */
const SPR=id=>/flutter|russian|mountain/.test(id)?1.25:2.5,plainId=id=>id.replace(/-(timed|reps)$/,''),TWIN={};
for(const id of['flutter-kicks','lying-leg-raise','hanging-leg-raise','russian-twist','dead-bug','crunches','side-crunches','sit-ups','v-ups','suitcases','ab-wheel','mountain-climbers']){
  const x=LIB[id],t=x.t==='t',to=id+(t?'-reps':'-timed');LIB[to]={...x,id:to,n:x.n+(t?' for reps':' for time'),tn:x.n,t:t?'b':'t',i:0};TWIN[id]=to;TWIN[to]=id}
/* the ranks follow from the other way, at about how long a rep takes, so they are estimates */
const twinRanks=()=>{for(const id in TWIN)if(/-timed$/.test(id)){const q=REPS[plainId(id)];if(q)HOLD[id]=q.slice(0,2).map(l=>l.map(r=>Math.max(5,Math.round(r*SPR(id)))))}else if(/-reps$/.test(id))REPS[id]=[0,0].map((_,i)=>(HOLD[plainId(id)][i]||HOLD[plainId(id)][0]).map(t=>Math.round(t/SPR(id)))).concat(0)};
const nm=x=>x.tn||x.n,isT=id=>exo(id).t==='t',pickT=id=>D.exercises[plainId(id)]?.tw||'',
/* moves people do for time more often than not start that way, until the other is picked */
LONG=['flutter-kicks','lying-leg-raise','hanging-leg-raise','russian-twist','dead-bug','mountain-climbers'],
liked=(id,said)=>{if(!Object.hasOwn(TWIN,id))return id;const p=pickT(id)||(said?'':LONG.includes(plainId(id))?'t':'r');return!p||isT(id)===(p==='t')?id:TWIN[id]},
/* the same plan for an exercise counted the other way */
twinE=(e,to)=>{if(e.id===to||TWIN[e.id]!==to)return{...e,id:to};const t=isT(to),q=SPR(to),f=v=>t?Math.max(10,Math.round(v*q/5)*5):Math.max(1,Math.round(v/q)),o={...e,id:to,l:f(e.l),h:Math.max(f(e.l),f(e.h))};if(o.nt)o.nt=t?o.nt.replace('That many on','That long on'):o.nt.replace('That long on','That many on');return o},
likedE=(e,said)=>twinE(e,liked(e.id,said)),
pickTw=to=>{const id=plainId(to),x=LIB[id],o=D.exercises[id]||{n:x.n,m:x.m,t:x.t,i:x.i};write('exercises',id,{...o,tw:isT(to)?'t':'r'})};
