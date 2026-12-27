{
/* ---------- helpers ---------- */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const svg=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]||''}</svg>`;
const p2=n=>String(n).padStart(2,'0'),key=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),today=()=>key(new Date());
const par=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)},add=(k,n)=>{const d=par(k);d.setDate(d.getDate()+n);return key(d)},mond=k=>add(k,-((par(k).getDay()+6)%7));
const gap=(a,b)=>Math.round((par(b)-par(a))/864e5),fd=(k,o={day:'numeric',month:'short'})=>par(k).toLocaleDateString('en-GB',o);
const ago=k=>{const n=gap(k,today());return n<=0?'today':n===1?'yesterday':n<14?n+' days ago':fd(k)};
const num=(n,d=2)=>(+n||0).toLocaleString('en-GB',{maximumFractionDigits:d}),pl=(n,u)=>num(n)+' '+u+(n===1?'':'s');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),clone=x=>JSON.parse(JSON.stringify(x));
const clock=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600);return(h?h+':'+p2(Math.floor(s/60)%60):Math.floor(s/60))+':'+p2(s%60)};
const mins=ms=>{const m=Math.round(ms/6e4);return m<60?m+' min':Math.floor(m/60)+' h '+m%60+' min'};
const val=(v,max=99999)=>{const n=parseFloat(String(v).replace(',','.'));return Number.isFinite(n)?Math.min(max,Math.max(0,Math.round(n*100)/100)):0};
const mem={},pref={get(k){try{return localStorage.getItem('gym-ui-'+k)}catch{return mem[k]??null}},set(k,v){mem[k]=v;try{localStorage.setItem('gym-ui-'+k,v)}catch{}}};

/* ---------- what the app knows ---------- */
const COL={red:'#ff7058',blue:'#3fb0ec',yellow:'#ffd23f',green:'#43c983',black:'#a9a4b8',orange:'#ff9d47',violet:'#ab8cff',pink:'#ff93c6'};
/* each theme is three colours: the running lane, the deep panel and the bright pop. style.css works out the rest for light and dark */
const THEMES={red:['Strawberry','#ff8aa2','#b83355','#4d0f26'],pink:['Raspberry','#f58ac6','#a82a74','#4b0b38'],violet:['Grape','#c0a4fa','#7447c2','#301257'],blue:['Blueberry','#93b8ff','#3d61bf','#14245c'],teal:['Tropical','#74d3e6','#14768b','#07384a'],green:['Mint','#82dbb2','#1c7655','#0c3b2c'],sunset:['Mango','#ffbb5c','#a2560c','#4a2406'],night:['Chocolate','#cfa283','#80503a','#321a10']};
const HX=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),blend=(a,b,t)=>'#'+HX(a).map((v,i)=>Math.round(v*t+HX(b)[i]*(1-t)).toString(16).padStart(2,'0')).join(''),night=()=>document.documentElement.dataset.theme?document.documentElement.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
let shown='',flavour='red';function paint(k){if(!Object.hasOwn(THEMES,k))k='red';const d=night();if(k+d===shown)return;shown=k+d;flavour=k;const[,a,b,c]=THEMES[k],r=document.documentElement.style;r.setProperty('--milk',a);r.setProperty('--rich',b);r.setProperty('--deep',c);const m=d?blend(c,'#000000',.72):blend(a,'#ffffff',.2);document.querySelectorAll('meta[name=theme-color]').forEach(e=>e.content=m)}
paint(pref.get('th'));
const cv=c=>{const k=Object.hasOwn(COL,c)?c:'black';return`--c:${COL[k]};--o:#15140f`};
const MUS={chest:'Chest',back:'Back',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',quads:'Quads',hamstrings:'Hamstrings',glutes:'Glutes',calves:'Calves',adductors:'Inner thigh',core:'Core'},GRP={...MUS,cardio:'Cardio'};
const slug=n=>n.toLowerCase().replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
const LIB=Object.fromEntries(EXS.trim().split('\n').map(l=>{const[n,m,o,t,q,i,c,st,id]=l.split('|');return[id,{id,st,n,m,o:o?o.split(','):[],t,q,i:+i,c:+c}]}));
/* the kit in the gym, from PureGym's own equipment and exercise pages. Removing a piece hides every exercise that needs it */
const KIT=[
 ['Upper body machines',{'chest-press':'Seated chest press','chest-incline':'Incline chest press',fly:'Fly machine (pec deck)','shoulder-press':'Shoulder press',pulldown:'Lat pulldown',row:'Seated row machine','cable-row':'Seated cable row',assisted:'Assisted pull-up and dip',curl:'Bicep curl machine',tricep:'Tricep extension machine'}],
 ['Leg and core machines',{'leg-press':'Leg press','leg-press-45':'45 degree leg press','leg-ext':'Leg extension','seated-curl':'Seated leg curl','lying-curl':'Lying leg curl',abductor:'Hip abductor',adductor:'Hip adductor',calf:'Calf raise machine',hack:'Hack squat',glute:'Glute drive',ab:'Ab machine','back-ext':'Back extension'}],
 ['Cables and Smith',{cable:'Cable machine',smith:'Smith machine'}],
 ['Cardio machines',{treadmill:'Treadmill',cross:'Cross trainer',bike:'Exercise bike',rower:'Rowing machine',stairs:'Stair climber',stepper:'Stepper'}],
 ['Free weights and the rest',{barbell:'Barbells and squat rack',dumbbell:'Dumbbells',kettlebell:'Kettlebells',bar:'Pull-up bar',dip:'Dip bars',wheel:'Ab wheel',trx:'TRX',ropes:'Battle ropes'}]],KITN=Object.assign({},...KIT.map(k=>k[1]));
const TYPES={w:'Weight and reps',b:'Body weight reps',a:'Assisted reps',t:'Timed hold',c:'Cardio'};
const X=(n,s,l,h)=>({id:Object.values(LIB).find(x=>x.n===n).id,s,l,h}),PLANS=[
 ['PureGym machine starter','Based on PureGym’s beginner routine, two workouts to alternate',[
  ['Machines 1','blue',[X('Leg press',3,12,15),X('Seated leg curl',2,12,15),X('Seated chest press',3,10,12),X('Lat pulldown',3,10,12),X('Bicep curl machine',2,12,15),X('Shoulder press machine',2,12,15)]],
  ['Machines 2','pink',[X('Leg press',3,12,15),X('Leg extension',2,12,15),X('Seated chest press',3,10,12),X('Lat pulldown',3,10,12),X('Tricep extension machine',2,12,15),X('Shoulder press machine',2,12,15)]]]],
 ['Push, pull, legs','Three days, each with its own muscles, mostly machines',[
  ['Push','red',[X('Seated chest press',3,8,12),X('Shoulder press machine',3,8,12),X('Machine fly',3,10,15),X('Cable lateral raise',3,12,15),X('Tricep pushdown',3,10,15)]],
  ['Pull','blue',[X('Lat pulldown',3,8,12),X('Seated cable row',3,8,12),X('Assisted pull-up',3,6,10),X('Reverse fly machine',3,12,15),X('Bicep curl machine',3,8,12)]],
  ['Legs','green',[X('Leg press',3,8,12),X('Seated leg curl',3,10,15),X('Leg extension',3,10,15),X('Seated hip abduction',3,12,15),X('Seated calf raise',3,10,15)]]]],
 ['Upper and lower','Two days to alternate, good for two to four sessions a week',[
  ['Upper','red',[X('Seated chest press',3,8,12),X('Seated cable row',3,8,12),X('Shoulder press machine',3,8,12),X('Lat pulldown',3,8,12),X('Bicep curl machine',2,10,15),X('Tricep pushdown',2,10,15)]],
  ['Lower','green',[X('Leg press',3,8,12),X('Seated leg curl',3,10,15),X('Leg extension',3,10,15),X('Seated hip abduction',2,12,15),X('Seated calf raise',3,10,15)]]]],
 ['Barbell push, pull, legs','Three days built on squats, presses and rows',[
  ['Push','red',[X('Bench press',3,5,8),X('Overhead press',3,6,10),X('Incline dumbbell press',3,8,12),X('Lateral raise',3,12,15),X('Tricep pushdown',3,10,15)]],
  ['Pull','blue',[X('Barbell row',3,6,10),X('Lat pulldown',3,8,12),X('Seated cable row',3,8,12),X('Face pull',3,12,15),X('Dumbbell curl',3,8,12)]],
  ['Legs','green',[X('Squat',3,5,8),X('Romanian deadlift',3,8,12),X('Leg press',3,8,12),X('Lying leg curl',3,10,15),X('Standing calf raise',3,10,15)]]]]];
/*PROGS*/
const SET0={sh:'classic',th:'red',goal:3,rest:1,sound:1,bar:20,plates:[25,20,15,10,5,2.5,1.25],hab:1,off:[],sx:'',eff:1,ew:''},MEAS={kg:['Body weight','kg',.1],waist:['Waist','cm',.5],chest:['Chest','cm',.5],hips:['Hips','cm',.5],arm:['Upper arm','cm',.5],thigh:['Thigh','cm',.5]};

/* ---------- saving: one document per workout, routine, body day and so on ---------- */
const COLS=['workouts','routines','exercises','body','photos','meta','targets'];
let D=Object.fromEntries(COLS.map(c=>[c,{}])),real=null,db=null,dl=null,ph=null,hab=null,rev=0;
const pend={},busy={},ok=new Set;
const S={tab:'train',w:null,cur:0,ed:null,dr:{},dlg:[],mon:today().slice(0,7),mw:'week',bm:'kg',err:'',slow:false,beep:0};
const nn=(v,m=1e14)=>{const n=+v;return Number.isFinite(n)?Math.min(m,Math.max(0,n)):0},isD=d=>/^\d{4}-\d\d-\d\d$/.test(d),arr=a=>Array.isArray(a)?a:[];
const nSet=s=>({k:nn(s?.k),r:nn(s?.r),t:nn(s?.t),d:nn(s?.d),w:s?.w?1:0,at:nn(s?.at),...(s?.dr?{dr:1}:{}),...([1,2,3].includes(+s?.ef)?{ef:+s.ef}:{}),...(s?.b==null?{}:{b:nn(s.b,500)}),...(+s?.g>0?{g:nn(s.g,50)}:{})}),nEnt=e=>({id:String(e?.id||''),s:nn(e?.s,20)||1,l:nn(e?.l,999),h:nn(e?.h,999),...(e?.nt?{nt:String(e.nt).slice(0,300)}:{}),...(e?.ez?{ez:e.ez===2?2:1}:{}),...(e?.ss?{ss:String(e.ss).slice(0,40)}:{}),...(+e?.g>0?{g:nn(e.g,50)}:{}),...(+e?.d>0?{d:nn(e.d,999)}:{})});
const NORM={
 workouts:o=>({n:String(o.n||'Workout'),c:String(o.c||'black'),r:String(o.r||''),d:isD(o.d)?o.d:today(),s:nn(o.s),e:nn(o.e),ru:nn(o.ru),rl:nn(o.rl),note:String(o.note||''),x:arr(o.x).map(e=>({...nEnt(e),t0:nn(e?.t0),l2:arr(e?.l2).map(nSet)}))}),
 routines:o=>({n:String(o.n||'Routine'),c:String(o.c||'black'),o:nn(o.o),x:arr(o.x).map(nEnt)}),
 exercises:o=>({n:String(o.n||''),m:Object.hasOwn(GRP,o.m)?o.m:'core',t:Object.hasOwn(TYPES,o.t)?o.t:'w',i:nn(o.i,100),rest:o.rest===undefined?undefined:nn(o.rest,900),note:String(o.note||''),own:o.own?1:0}),
 body:o=>Object.fromEntries(Object.keys(MEAS).filter(k=>nn(o[k])>0).map(k=>[k,nn(o[k],999)])),
 photos:o=>({d:isD(o.d)?o.d:today(),ref:String(o.ref||''),at:nn(o.at)}),
 /* one target for each exercise: what to reach, by when, and where it started from */
 targets:o=>({k:nn(o.k,9999),r:nn(o.r,999),t:nn(o.t),d:nn(o.d),by:isD(o.by)?o.by:today(),s:isD(o.s)?o.s:today(),v:nn(o.v)}),
 meta:o=>({eff:o.eff===0?0:1,ew:isD(o.ew)?o.ew:'',goal:nn(o.goal,7)||3,rest:o.rest?1:0,sound:o.sound?1:0,bar:nn(o.bar,50),th:Object.hasOwn(THEMES,o.th)?o.th:'red',sh:Object.hasOwn(SHAKER,o.sh)?o.sh:'classic',plates:arr(o.plates).map(p=>nn(p,50)).filter(Boolean),hab:o.hab?1:0,sx:o.sx==='m'||o.sx==='f'?o.sx:'',off:arr(o.off).filter(k=>Object.hasOwn(KITN,k))})};
const clean=o=>JSON.parse(JSON.stringify(o));
function write(c,id,v){if(v)D[c][id]=clean(NORM[c](v));else delete D[c][id];rev++;if(!real){pend[c+'/'+id]=v?D[c][id]:null;pump(c+'/'+id)}}
async function pump(p){
  if(busy[p]||!db)return;busy[p]=1;
  while(p in pend){const v=pend[p];
    try{if(v)await db.doc(p).set(v);else await db.doc(p).delete();if(pend[p]===v)delete pend[p];if(S.off){S.off=0;toast('Saved')}}
    catch(e){if(['invalid_argument','quota_exceeded','revoked','not_granted','capability_disabled'].includes(e?.code)){delete pend[p];toast(e.code==='quota_exceeded'?'Storage is full, so that was not saved':'That did not save. Close the app and open it again')}
      else{if(!S.off)toast('No connection. Keep this open and it will save');S.off=1;await new Promise(r=>setTimeout(r,6000))}}}
  busy[p]=0}
function take(c,snap){
  if(snap.metadata?.fromCache&&snap.docs.length===0)return;
  const m={};for(const d of snap.docs){const o=d.data();if(o)m[d.id]=clean(NORM[c](o))}
  for(const p in pend)if(p.startsWith(c+'/')){const id=p.slice(c.length+1);if(pend[p])m[id]=pend[p];else delete m[id]}
  const T=real||D,first=!ok.has(c);ok.add(c);
  const same=JSON.stringify(Object.entries(T[c]).sort())===JSON.stringify(Object.entries(m).sort());
  if(!same){T[c]=m;if(!real)rev++}
  if(first&&ok.size===COLS.length&&!real){const l=liveW();if(l){S.w=l;S.cur=curOf(D.workouts[l])}}
  if(!same||first)soft()}
const ready=()=>real||ok.size===COLS.length;
/* never redraw under someone's typing */
const typing=()=>/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')||!!turning;
let late=false;const soft=()=>{if(typing()){late=true;return}render();if(S.dlg.length&&S.dlg.at(-1).live)draw()};
document.addEventListener('focusout',()=>setTimeout(()=>{if(late&&!typing()){late=false;soft()}},50));

/* ---------- reading the log ---------- */
const memo=(()=>{let r=-1,m={};return(k,f)=>{if(r!==rev){r=rev;m={}}return k in m?m[k]:m[k]=f()}})();
const cfg=()=>({...SET0,...(D.meta.settings||{})});
const exo=id=>{const o=D.exercises[id],b=Object.hasOwn(LIB,id)?LIB[id]:null;if(b)return{...b,i:o?.i||b.i,rest:o?.rest,note:o?.note||''};
  return{id,n:o?.n||'Deleted exercise',m:o?.m||'core',o:[],t:o?.t||'w',q:'own',i:o?.i||2.5,c:0,rest:o?.rest,note:o?.note||'',own:1}};
const allEx=()=>[...Object.keys(LIB),...Object.keys(D.exercises).filter(i=>D.exercises[i].own)].map(exo).sort((a,b)=>a.n.localeCompare(b.n));
const has=x=>!x.st||!cfg().off.includes(x.st);
/* the closest exercise this gym can do: same muscle, same kind of movement, not already in the list */
const alt=(id,not=[])=>{const x=exo(id),g=t=>t==='c'?1:t==='t'?2:0;return allEx().filter(y=>y.id!==id&&y.m===x.m&&g(y.t)===g(x.t)&&has(y)&&!not.includes(y.id)).map(y=>({y,p:(y.c===x.c?4:0)+(y.q===x.q?2:0)+(y.q==='machine'||y.q==='cable'?1:0)+(y.t===x.t?1:0)})).sort((a,b)=>b.p-a.p)[0]?.y.id};
/* somewhere else to go when the kit is taken: the same muscle on different equipment, leaning towards what has been done before */
const backup=(id,not,tried=[id])=>{const x=exo(id),busy=tried.map(exo),g=t=>t==='c'?1:t==='t'?2:0,rack=y=>['barbell','Smith machine'].includes(y.q);
  return allEx().filter(y=>y.id!==id&&y.m===x.m&&g(y.t)===g(x.t)&&has(y)&&!not.includes(y.id)&&!busy.some(b=>b.st&&b.st===y.st)).map(y=>({y,p:(TWIN[id]===y.id?6:0)+(y.c===x.c?4:0)+x.o.filter(m=>y.o.includes(m)).length+(hist(y.id).length?2:0)+(y.t===x.t?2:0)-(busy.some(rack)&&rack(y)?4:0)})).sort((a,b)=>b.p-a.p)[0]?.y.id};
const stuck=()=>Object.entries(D.routines).flatMap(([r,o])=>o.x.flatMap((e,i)=>has(exo(e.id))?[]:[{r,i,id:e.id,n:o.n,to:alt(e.id,o.x.map(q=>q.id))}]));
/* the same lift with a barbell and with dumbbells, so one tap changes over. Each keeps its own weights and history */
const TWIN={};for(const[b,d]of[['bench-press','dumbbell-bench-press'],['incline-bench-press','incline-dumbbell-press'],['close-grip-bench-press','close-grip-dumbbell-press'],['overhead-press','dumbbell-shoulder-press'],['upright-row','dumbbell-upright-row'],['barbell-shrugs','shrugs'],['barbell-row','dumbbell-row'],['deadlift','dumbbell-deadlift'],['barbell-curl','dumbbell-curl'],['preacher-curl','dumbbell-preacher-curl'],['skull-crushers','dumbbell-skull-crushers'],['squat','dumbbell-squat'],['front-squat','goblet-squat'],['barbell-lunges','lunges'],['barbell-bulgarian-split-squat','bulgarian-split-squat'],['romanian-deadlift','dumbbell-romanian-deadlift'],['hip-thrust','dumbbell-hip-thrust'],['glute-bridge','dumbbell-glute-bridge']]){TWIN[b]=d;TWIN[d]=b}
const twin=id=>Object.hasOwn(TWIN,id)&&has(exo(TWIN[id]))?TWIN[id]:null;
const gear=(id,a,v)=>twin(id)?`<div class="seg gear" role="group" aria-label="Equipment">${[['barbell','Barbell'],['dumbbell','Dumbbells']].map(([q,t])=>`<button data-a="${a}" data-v="${v}" data-i="${q}" aria-pressed="${exo(id).q===q}">${t}</button>`).join('')}</div>`:'';
const restOf=x=>x.rest??(x.t==='c'?0:x.c?150:90),range=x=>x.t==='t'?[30,60]:x.t==='c'?[20,20]:x.c?[6,10]:[8,12];
const ent=id=>{const x=exo(id),[l,h]=range(x);return{id,s:x.t==='c'?1:3,l,h}};
const liveW=()=>Object.keys(D.workouts).find(i=>!D.workouts[i].e);
const done=()=>memo('done',()=>Object.entries(D.workouts).filter(([,w])=>w.e).map(([id,w])=>({id,...w})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.s-b.s));
/* warm-ups count for nothing. A drop set adds to the weight lifted, but is not one of the planned sets */
const work=e=>e.l2.filter(s=>!s.w&&!s.dr),count=w=>w.x.reduce((n,e)=>n+work(e).length,0),vol=w=>w.x.reduce((n,e)=>n+(exo(e.id).t==='w'?e.l2.filter(s=>!s.w).reduce((a,s)=>a+s.k*s.r,0):0),0);
const e1=s=>s.k&&s.r&&s.r<=12?(s.r===1?s.k:s.k*(1+s.r/30)):0,r05=n=>Math.round(n*2)/2;
/* every time an exercise was done, oldest first */
const hist=id=>memo('h'+id,()=>done().flatMap(w=>{const l=w.x.filter(e=>e.id===id).flatMap(work);return l.length?[{w,d:w.d,l,z:w.x.every(e=>e.id!==id||e.ez)}]:[]})),heavy=id=>hist(id).filter(h=>!h.z);
const asst=x=>x.t==='a';
const pace=s=>s.d>=1&&s.t?s.t/s.d:0;
const KIND={k:'Heaviest',e:'Best estimated one-rep max',r:'Most reps',t:'Longest',d:'Furthest',p:'Fastest pace',a:'Least help'};
const kinds=(x,s)=>x.t==='w'?{k:s.k,e:r05(e1(s))}:x.t==='b'?{k:s.k,r:s.k?0:s.r}:asst(x)?{a:1000-s.k}:x.t==='t'?{t:s.t}:{d:s.d,t:s.d?0:s.t,p:pace(s)?1/pace(s):0};
const say=(k,v)=>k==='k'||k==='e'?num(v)+' kg':k==='a'?num(1000-v)+' kg':k==='r'?pl(v,'rep'):k==='t'?clock(v):k==='d'?num(v)+' km':clock(1/v)+' per km';
/* personal bests, worked out from the log so that edits are always right. The first session sets the mark and is not a best */
const pbs=id=>memo('p'+id,()=>{const x=exo(id),best={},out={},seen=new Set;
  for(const w of[...done(),...Object.entries(D.workouts).filter(([,w])=>!w.e).map(([i,w])=>({id:i,...w}))])w.x.forEach((e,xi)=>{if(e.id!==id)return;e.l2.forEach((s,si)=>{if(s.w||s.dr)return;const v=kinds(x,s);
    for(const k in v)if(v[k]>0&&v[k]>(best[k]?.v||0)+1e-9){if(best[k]&&[...seen].some(q=>q!==w.id))(out[w.id+'|'+xi+'|'+si]??={})[k]=v[k];best[k]={v:v[k],d:w.d}}});if(work(e).length)seen.add(w.id)});
  return{best,out}});
const wPbs=(id,w)=>{const m={};w.x.forEach((e,xi)=>e.l2.forEach((s,si)=>{const o=pbs(e.id).out[id+'|'+xi+'|'+si];if(o)for(const k in o)m[e.id+'|'+k]={id:e.id,k,v:o[k]}}));return Object.values(m)};
const pr=(x,s)=>asst(x)?(s.k?`${num(s.k)} kg help × ${num(s.r)}`:pl(s.r,'rep')):x.t==='w'?`${num(s.k)} kg × ${num(s.r)}`:x.t==='b'?(s.k?`+${num(s.k)} kg × ${num(s.r)}`:pl(s.r,'rep')):x.t==='t'?(s.k?num(s.k)+' kg, ':'')+clock(s.t):[s.d?num(s.d)+' km':'',s.t?clock(s.t):''].filter(Boolean).join(' in ')+(s.g?` at ${num(s.g)}% incline`:'')||'Done';
const line=(x,l)=>{if(!l.length)return'';if(asst(x)&&l[0].k&&l.every(s=>s.k===l[0].k))return`${num(l[0].k)} kg help × ${l.map(s=>num(s.r)).join(', ')}`;if(x.t==='w'&&l.every(s=>s.k===l[0].k))return`${num(l[0].k)} kg × ${l.map(s=>num(s.r)).join(', ')}`;if(x.t==='b'&&l.every(s=>!s.k))return l.map(s=>num(s.r)).join(', ')+' reps';return l.map(s=>pr(x,s)).join(', ')};
/* what to aim for: fill the rep range, then add weight */
function aim(e,x,skip,now){
  const h=(e.ez?[]:heavy(e.id)).filter(q=>q.w.id!==skip);if(now?.length)h.push({l:now});if(!h.length||!'wba'.includes(x.t))return null;
  const l=h.at(-1).l,st=fine(x)?1:x.i||2.5,need=Math.min(e.s,3),got=s=>s.map(q=>num(q.r)).join(', '),when=now?.length?'today':'last time',rg=e.h>e.l?`the top of your ${e.l} to ${e.h} range`:`your target of ${e.h}`;
  const rated=q=>q.filter(s=>s.ef),all=(q,f)=>rated(q).length>0&&rated(q).every(s=>s.ef===f);
  if(asst(x)){const k=Math.min(...l.map(s=>s.k)),ws=l.filter(s=>s.k===k),low=Math.min(...ws.map(s=>s.r));
    const ea=low<e.h&&low>=e.l&&all(ws,1);if(k&&ws.length>=need&&(low>=e.h||ea)){const n=Math.max(0,k-st);return{k:n,r:e.l,up:1,b:n?`Drop to ${num(n)} kg of help`:'Try it with no help',y:`You got ${got(ws)} reps ${when}, ${ea?'and it felt easy':rg}`}}
    const n=Math.max(e.l,Math.min(e.h,low+1));return{k,r:n,b:k?`Aim for ${n} reps with ${num(k)} kg help`:`Aim for ${n} reps`,y:`You got ${got(ws)} ${when}. Reach ${e.h} on every set, then use less help`}}
  const top=Math.max(...l.map(s=>s.k)),ws=l.filter(s=>s.k===top),low=Math.min(...ws.map(s=>s.r)),ea=all(ws,1);
  if(ws.length>=need&&(low>=e.h||ea&&x.t==='w'&&low>=e.l)){if(x.t==='b'&&!top)return{k:0,r:low+1,b:`Aim for ${low+1} reps`,y:`You did ${low} or more on every set ${when}`};
    /* full reps that took everything are worth doing once more, but only once */
    const pv=h.at(-2)?.l.filter(s=>s.k===top)||[];if(low<e.h+2&&all(ws,3)&&!(pv.length>=need&&pv.every(s=>s.r>=e.h)))return{k:top,r:e.h,b:`Aim for ${num(top)} kg × ${e.h} again`,y:`You got ${got(ws)} reps ${when}, but it felt hard. Do it once more, then go heavier`};
    /* well past the target, or there with ease, means the weight is a long way too light, so take two steps */
    const far=low>=e.h+4,big=(far||ea&&low>=e.h)&&top>=st*8,k=top+st*(big?2:1);return{k,r:e.l,up:1,b:`Go up to ${num(k)} kg`,y:`You got ${got(ws)} reps ${when}, ${far&&big?'well past '+(e.h>e.l?'your range':'your target'):ea?(low>=e.h?rg+', ':'')+'and it felt easy':rg}`}}
  const fl=x.t==='w'&&!now?.length&&!e.ez&&flat(e.id);if(fl){const k=Math.round(top*.9/st)*st;if(k>0&&k<top)return{k,r:e.h,up:1,back:1,b:`Drop back to ${num(k)} kg`,y:`No better in ${fl.n} sessions, so take some off and build back up`}}
  const q=h.slice(-3);if(x.t==='w'&&top&&q.length===3&&q.every(a=>{const t=Math.max(...a.l.map(s=>s.k));return t>=top&&a.l.find(s=>s.k===t).r<e.l})){const k=Math.round(top*.9/st)*st;if(k>0&&k<top)return{k,r:e.h,up:1,b:`Drop back to ${num(k)} kg`,y:`Under ${e.l} reps three sessions running, so build back up`}}
  const n=Math.max(e.l,Math.min(e.h,low+1));return{k:top,r:n,b:top?`Aim for ${num(top)} kg × ${n}`:`Aim for ${n} reps`,y:ws.length<need&&low>=e.h?`Do ${need} sets at this weight, then go heavier`:`You got ${got(ws)} ${when}. Reach ${e.h} on every set, then go heavier`}}
/* warm-ups climb towards the first working set */
const RAMP=[[.4,10],[.6,6],[.8,3]],ramp=(x,k,n,bar)=>{const[p,r]=RAMP[Math.min(n,2)],st=barred(x)?2.5:x.i||2.5;return{k:Math.min(k,Math.max(barred(x)?Math.min(k,bar||0):0,Math.round(k*p/st)*st)),r}};
/* a superset: exercises sharing a tag take turns, and the rest starts once each has had a go */
const mates=(w,xi)=>w.x[xi]?.ss?w.x.map((e,i)=>i).filter(i=>i!==xi&&w.x[i].ss===w.x[xi].ss):[];
const nextMate=(w,xi)=>{const n=i=>work(w.x[i]).length,l=mates(w,xi).filter(i=>n(i)<w.x[i].s).sort((a,b)=>n(a)-n(b)||(a>xi?0:1)-(b>xi?0:1)||a-b)[0];return l==null?null:{i:l,now:n(l)<n(xi)}};
/* what the boxes start with: the same set from last time, shifted by any change made today */
function fresh(wid,xi){
  const e=D.workouts[wid].x[xi],x=exo(e.id),q=(e.ez?hist(e.id):heavy(e.id)).filter(h=>h.w.id!==wid),z=e.ez&&!q.at(-1)?.z&&q.length,p=q.at(-1)?.l||[],m=work(e),n=m.length,a=p[Math.min(n,p.length-1)],b=p[Math.min(n-1,p.length-1)],c=m.at(-1);
  if(!a&&!c)return{k:0,r:'wba'.includes(x.t)?e.l:0,t:x.t==='t'?e.l:x.t==='c'?e.l*60:0,d:e.d||0,w:0,g:e.g||0};
  if(z&&!c)return{k:Math.round(Math.max(...p.map(s=>s.k))*(e.ez===2?LIGHT:.67)/(x.i||2.5))*(x.i||2.5),r:e.l,t:0,d:0,w:0};
  const s=nSet(c||a);delete s.ef;if(c&&a){s.k=Math.max(0,c.k+(b?a.k-b.k:0));s.r=c.k===b?.k?a.r:c.r;s.t=a.t}s.w=0;if(e.g&&!c)s.g=e.g;return s}
/* lifts loaded with plates: k is always the total, b is how much of it is the bar (or the empty machine) */
const barred=x=>x.t==='w'&&['barbell','Smith machine','plate-loaded'].includes(x.q),side=()=>pref.get('side')!=='both',plOf=s=>Math.max(0,s.k-(s.b||0))/(side()?2:1);
function withBar(s,x){if(!barred(x))return s;if(s.b==null){const l=hist(x.id).flatMap(h=>h.l).filter(q=>q.b!=null).at(-1);s.b=l?l.b:x.q==='barbell'?cfg().bar:0}if(!s.k)s.k=s.b;else if(s.b>s.k)s.b=s.k;return s}
const dk=xi=>S.w+'|'+xi,draft=xi=>S.dr[dk(xi)]??=withBar(S.ed&&S.ed.xi===xi?nSet(D.workouts[S.w].x[xi].l2[S.ed.si]):fresh(S.w,xi),exo(D.workouts[S.w].x[xi].id));
const curOf=w=>{const i=w.x.findIndex(e=>work(e).length<e.s);return i<0?w.x.length-1:i};
const mut=(f,id=S.w)=>{const w=clone(D.workouts[id]);f(w);write('workouts',id,w)};
const weekN=m=>done().filter(w=>w.d>=m&&w.d<=add(m,6));
const sets=(a,b)=>memo('s'+a+b,()=>{const m=Object.fromEntries(Object.keys(MUS).map(k=>[k,0]));for(const w of done())if(w.d>=a&&w.d<=b)for(const e of w.x){const x=exo(e.id),n=work(e).length;if(x.m in m)m[x.m]+=n;for(const o of x.o)if(o in m)m[o]+=n/2}return m});

/*RANKS*/
/*COACH*/
/* ---------- drawing ---------- */
const TABS=[['train','Train','dumbbell'],['ranks','Ranks','medal'],['history','History','history'],['progress','Progress','chart-line'],['body','Body','user']];
const exList=x=>x.map(e=>esc(exo(e.id).n)).join(', '),lastOf=r=>done().filter(w=>w.r===r).at(-1);
const sorted=()=>Object.entries(D.routines).map(([id,r])=>({id,...r,last:lastOf(id)})).sort((a,b)=>(a.last?.d||'')<(b.last?.d||'')?-1:(a.last?.d||'')>(b.last?.d||'')?1:(a.last?.s||0)-(b.last?.s||0)||a.o-b.o);
function vTrain(){
  const ws=weekN(mond(today())),g=cfg().goal,rs=sorted(),lv=liveW(),l=lv&&D.workouts[lv],n=rs[0],o=l||n;
  const gearB=`<button class="ib" data-a="settings" aria-label="Settings">${svg('settings')}</button>`,sk=`<div class="hero">${weekShaker(ws.length,g)}<div class="big">${ws.length} of ${g}</div><p>${ws.length>=g?'Weekly goal done':'sessions this week'}${streak()>1?`, ${streak()} weeks in a row`:''}</p></div>`;
  if(!rs.length&&!done().length&&!l)return`<div class="top"><h1>Pick a plan</h1>${gearB}</div><p class="sub">You can change every exercise afterwards.</p>${sk}<section>${PLANS.map((p,i)=>`<button class="li" data-a="plan" data-v="${i}"><i class="disc" style="${cv(p[2][0][1])}"></i><span class="t"><strong>${p[0]}</strong><span>${p[1]}</span></span>${svg('chevron-right')}</button>`).join('')}</section><section><h2>From well-known coaches</h2>${progList()}</section><section><div class="acts"><button class="quiet" data-a="routine">Build my own</button><button class="quiet" data-a="begin" data-v="">Just start logging</button></div></section>${cardio()}<section><div class="acts"><button class="quiet" data-a="kit">Machines in my gym</button><button class="quiet" data-a="demo">Look round with example data</button></div></section>`;
  return`<div class="top"><h1>${o?esc(o.n):'Train'}</h1>${gearB}</div>${o&&o.x.length?`<p class="sub">${exList(o.x)}</p>`:''}${sk}
  ${l?`<section class="tight"><button class="next" data-a="resume"><h2>Carry on</h2><p>In progress, ${pl(count(l),'set')} logged</p></button></section>`:n?`<section class="tight"><button class="next" data-a="begin" data-v="${esc(n.id)}"><h2>Start ${esc(n.n)}</h2>${n.last?`<p>Last done ${ago(n.last.d)}</p>`:''}</button></section>`:''}
  ${stuck().length&&!l?`<section><button class="tip wide" data-a="kit" style="margin:0"><span><b>${pl(stuck().length,'exercise')} to swap</b>Your routines use machines you removed</span>${svg('chevron-right')}</button></section>`:''}
  ${headsUp()}<section>${lvl()}</section>${questBox()}${recBox()}
  <section><div class="hd"><h2>Routines</h2><button class="ib" data-a="routine" aria-label="New routine">${svg('plus')}</button></div>${rs.sort((a,b)=>a.o-b.o).map(r=>`<div class="li"><i class="disc" style="${cv(r.c)}"></i><button class="t" data-a="begin" data-v="${esc(r.id)}" aria-label="Start ${esc(r.n)}"><strong>${esc(r.n)}</strong><span>${pl(r.x.length,'exercise')}${r.last?', last done '+ago(r.last.d):''}</span></button><button class="ib" data-a="routine" data-v="${esc(r.id)}" aria-label="Edit ${esc(r.n)}">${svg('pencil')}</button></div>`).join('')||'<p class="dim">Save the exercises you do together, then start them in one tap.</p>'}<div class="acts" style="margin-top:12px"><button class="quiet" data-a="begin" data-v="">Empty workout</button><button class="quiet" data-a="plans">Add a ready-made plan</button><button class="quiet" data-a="kit">Machines in my gym</button></div></section>${cardio()}`}
const cardio=()=>`<section><h2>Quick cardio</h2><div class="acts">${[['treadmill','Treadmill','footprints'],['exercise-bike','Bike','bike'],['rowing-machine','Row','waves'],['cross-trainer','Cross trainer','repeat'],['stair-climber','Stairs','chart-line'],['run','Outdoor run','footprints']].filter(c=>has(exo(c[0]))).map(c=>`<button class="quiet" data-a="solo" data-v="${c[0]}">${svg(c[2])}${c[1]}</button>`).join('')}</div></section>`;
function streak(){return memo('streak',()=>{const g=cfg().goal,m=mond(today()),d=done();if(!d.length)return 0;let n=weekN(m).length>=g?1:0;for(let k=add(m,-7);k>=mond(d[0].d);k=add(k,-7)){if(weekN(k).length<g)break;n++}return n})}

const FIELD={k:['Weight, kg'],r:['Reps'],m:['Minutes'],s:['Seconds'],d:['Distance, km'],g:['Incline, %']},FOR={w:['k','r'],b:['k','r'],a:['k','r'],t:['s'],c:['m','s','d']},fieldsOf=x=>x.st==='treadmill'?[...FOR.c,'g']:FOR[x.t];
const fval=(f,s,x)=>f==='m'?Math.floor(s.t/60):f==='s'?(x.t==='c'?s.t%60:s.t):s[f]||0;
const step=(f,x)=>f==='k'?x.i||2.5:f==='r'||f==='m'?1:f==='d'?.1:f==='g'?.5:5;
const box=(id,lab,v,extra='')=>`<div class="st"><label for="${id}">${lab}</label><div><button data-a="step" data-v="${id}" data-i="-1" aria-label="Less ${lab}">${svg('minus')}</button><input id="${id}" type="text" inputmode="decimal" autocomplete="off" value="${num(v).replace(/,/g,'')}" ${extra}><button data-a="step" data-v="${id}" data-i="1" aria-label="More ${lab}">${svg('plus')}</button></div></div>`;
/* weights are set on a ruler that slides under a marker. The number above it can still be typed */
const TICK=13,strip=(id,lab,v,st,max)=>{const L=[4,5,8,10].find(k=>st*k%5===0)||5,n=Math.max(Math.round(max/st),Math.ceil(v/st)+20);
  return`<div class="dw"><div class="dial" id="d-${id}" data-f="${id}" data-st="${st}" role="slider" tabindex="0" aria-label="${lab}, slide to change" aria-valuemin="0" aria-valuemax="${n*st}" aria-valuenow="${v}">${Array.from({length:n+1},(_,i)=>i%L?'<i></i>':`<i class="m"><b>${num(i*st)}</b></i>`).join('')}</div></div>`};
const dial=(id,lab,v,st,max)=>`<div class="st dl"><label for="${id}">${lab}</label><div><input id="${id}" type="text" inputmode="decimal" autocomplete="off" value="${num(v).replace(/,/g,'')}">${strip(id,lab,v,st,max)}</div></div>`;
/* a long press on the lid swaps to small steps: 1 kg in all, so half a kilo a side. Kept for each exercise */
const fine=x=>pref.get('fine-'+x.id)==='1';
/* the lid of the shaker is the same ruler, drawn as a grip that turns. The weight it sets shows in the bottle */
function logShaker(x,s,e,m,rest){const b=barred(x),lab=b?side()?'Plates each side, kg':'Plates in total, kg':x.t!=='w'?asst(x)?'Help, kg':'Added weight, kg':x.q==='dumbbell'?'Each dumbbell, kg':'Weight, kg',f=b?'f-pl':'f-k',v=b?plOf(s):s.k,st=fine(x)?b&&side()?.5:1:b&&side()?x.i/2:x.i||2.5,max=b?side()?150:300:topOf(x);
  const inp=c=>`<input id="${f}" class="${c}" type="text" inputmode="decimal" autocomplete="off" value="${num(v).replace(/,/g,'')}">`;
  return closeUp(m/Math.max(1,e.s),strip(f,lab,v,st,max),`<div class="bn st">${b?`<p class="tt"><b id="tot">${num(s.k)}</b> kg</p><div class="pr"><label for="${f}">${lab}</label>${inp('sm-i')}</div>`:`<div class="tt">${inp('')}</div><label for="${f}">${lab}</label>`}</div>${rest}`)}
const seat=d=>{d.scrollLeft=val($(d.dataset.f).value)/d.dataset.st*TICK};
const topOf=x=>x.t!=='w'?100:x.q==='dumbbell'||x.q==='kettlebell'?80:x.q==='cable'?120:200;
const nextRank=(id,reps)=>{const v=scoreOf(id),q=v&&rank(v);return q&&q.next?`<p class="last" style="margin-top:-8px">${rName(q.next)} rank at <b>${toReach(id,q.next,reps)}</b></p>`:''};
function logger(w,e,xi){
  const x=exo(e.id),s=draft(xi),p=(e.ez?hist(e.id):heavy(e.id)).filter(h=>h.w.id!==S.w).at(-1),m=work(e).length,ed=S.ed?.xi===xi,a=ed?null:sug(e,x),fl=ed&&asks(e,x,s)?feelRow('This set was',s.ef):'',full=m>=e.s&&!ed&&!e.more&&!s.dr&&!s.w,nw=full?aim(e,x,S.w,work(e)):null,mt=mates(w,xi).map(i=>exo(w.x[i].id).n),wn=e.l2.filter(q=>q.w).length,nx=w.x.findIndex((q,i)=>i!==xi&&work(q).length<q.s);
  const chips=e.l2.map((q,si)=>`<button class="set ok ${ed&&S.ed.si===si?'ed':''}" data-a="edset" data-v="${si}" aria-label="Change ${q.w?'warm-up':q.dr?'drop set':'set'}, ${pr(x,q)}">${pbs(e.id).out[S.w+'|'+xi+'|'+si]?svg('trophy'):q.w?'':svg(q.dr?'arrow-down':'check')}${q.w?'Warm-up ':q.dr?'Drop ':''}${pr(x,q)}</button>`).join('')+Array.from({length:Math.max(0,e.s-m)},(_,i)=>`<span class="set ${!i&&!ed?'cur':''}">Set ${m+i+1}</span>`).join('');
  const lift='wba'.includes(x.t),canDrop=x.t==='w'&&m>0&&!ed&&!s.w&&!s.dr,dropB=canDrop?`<button class="quiet" data-a="drop" data-v="${xi}" style="min-height:58px">Drop set</button>`:'',body=full?`<div class="sets">${chips}</div><div class="acts">${nx>=0?`<button class="solid" data-a="cur" data-v="${nx}" style="min-height:58px">Next: ${esc(exo(w.x[nx].id).n)}</button>`:w.e?'':`<button class="solid" data-a="finish" style="min-height:58px">Finish workout</button>`}<button class="quiet" data-a="more" data-v="${xi}" style="min-height:58px">Another set</button>${dropB}</div>`:
  `<div class="sets">${chips}</div><div class="fld" style="--n:${x.t==='t'?1:2}">${barred(x)?`<div>${dial('f-bar',x.q==='plate-loaded'?'Empty machine, kg':'Bar, kg',s.b,fine(x)?1:2.5,x.q==='plate-loaded'?100:40)}</div>`:''}${fieldsOf(x).filter(f=>f!=='k').map(f=>`<div ${f==='r'&&!barred(x)||x.t==='c'&&f==='d'&&x.st!=='treadmill'?'class="full"':''}>${box('f-'+f,FIELD[f][0],fval(f,s,x))}</div>`).join('')}</div>
  <button class="solid wide log" data-a="log" data-v="${xi}">${ed?'Save changes':s.w?`Log warm-up ${wn+1}`:s.dr?'Log drop set':x.t==='c'?'Log '+esc(x.n.toLowerCase()):'Log set '+(m+1)}</button>${fl}
  <div class="sm">${ed?`<button data-a="delset">${svg('trash-2')}Delete set</button><button data-a="edset" data-v="${S.ed.si}">${svg('x')}Cancel</button>`:''}${s.dr&&!ed?`<button data-a="drop" data-v="${xi}" aria-pressed="true">${svg('arrow-down')}Drop set on</button>`:canDrop?`<button data-a="drop" data-v="${xi}">${svg('arrow-down')}Drop set</button>`:''}${x.t!=='c'&&!s.dr?`<button data-a="warm" data-v="${xi}" aria-pressed="${!!s.w}">${svg('flame')}Warm-up${s.w?' on':''}</button>`:''}${lift?`<button data-a="fine" aria-pressed="${fine(x)}">${svg('target')}Fine tune${fine(x)?' on':''}</button>`:''}${barred(x)?`<button data-a="plates">${svg('disc-3')}Show plates to load</button><button data-a="side">${svg('repeat')}${side()?'Enter both sides together':'Enter one side'}</button>`:''}${(x.t==='t'||x.t==='c')&&!w.e&&!ed?`<button data-a="watch" data-v="${xi}">${svg('timer')}<span id="sw">${e.t0?'Stop':'Stopwatch'}</span></button>`:''}</div>`;
  return`<article class="ex on" id="cur"><div class="wh"><div class="li"><button class="t" data-a="hist" data-v="${esc(e.id)}"><h2>${esc(x.n)}</h2></button>${stdOf(e.id)?`<button class="ib" data-a="hist" data-v="${esc(e.id)}" aria-label="${scoreOf(e.id)?rank(scoreOf(e.id)).n+' rank':'Not ranked yet'}">${badge(scoreOf(e.id)?rank(scoreOf(e.id)).i:null,40)}</button>`:''}${ed||full||w.e?'':`<button class="tk" data-a="taken" data-v="${xi}" aria-label="${esc(x.n)} is taken, swap it">Taken?</button>`}<button class="ib" data-a="exmenu" data-v="${xi}" aria-label="Options for ${esc(x.n)}">${svg('ellipsis')}</button></div>
  ${ed?'':gear(e.id,'gear',xi)}${mt.length?`<p class="ssl">${svg('repeat')}Superset with ${esc(mt.join(' and '))}</p>`:''}<p class="last">${p?`Last time, ${ago(p.d)}: <b>${line(x,p.l)}</b>`:x.t==='c'?'First time, so this one sets your mark.':'First time, so start lighter than you think you need.'}</p>${e.ez===2?'<p class="note">Easy week: fewer sets and a lighter weight.</p>':''}${a&&!full&&(!m||!a.up||a.now)?tgLine(e.id):tgLine(e.id)||nextRank(e.id,s.r||e.l)}${e.nt?`<p class="note">${esc(e.nt)}</p>`:''}${x.note?`<p class="note">${esc(x.note)}</p>`:''}
  ${a&&!full&&(!m||!a.up||a.now)?`<div class="tip"><span><b>${a.b}</b>${a.y}</span>${a.up&&s.k!==a.k?`<button data-a="use" data-v="${xi}">Use</button>`:''}</div>`:''}</div>
  ${!lift?body:full?closeUp(1,'',`<div class="bn"><p class="tt"><b>Full</b></p><p>${pl(m,'set')} done</p></div>${nw?`<div class="tip nx"><span><b>Next time: ${nw.b.replace(/^Aim for/,'aim for').replace(/^Go/,'go').replace(/^Drop/,'drop').replace(/^Try/,'try')}</b>${nw.y}</span></div>`:''}`+body):logShaker(x,s,e,m,body)}</article>`}
function vWork(){
  const w=D.workouts[S.w];
  return`<div class="wt"><button class="ib" data-a="leave" aria-label="Back">${svg('chevron-left')}</button><div><h2>${esc(w.n)}</h2><span class="dim" id="el">${w.e?fd(w.d,{weekday:'short',day:'numeric',month:'short'}):''}</span></div><button class="solid" data-a="${w.e?'leave':'finish'}">${w.e?'Done':'Finish'}</button></div>
  ${w.x.map((e,xi)=>{if(xi===S.cur)return logger(w,e,xi);const x=exo(e.id),m=work(e),d=m.length>=e.s;return`<article class="ex ${d?'dn':''}"><button class="li" data-a="cur" data-v="${xi}"><span class="t"><strong>${esc(x.n)}</strong><span>${mates(w,xi).length?'Superset, ':''}${m.length?line(x,m):x.t==='c'||x.t==='t'?target(x,e):`${pl(e.s,'set')} of ${e.l}${e.h>e.l?' to '+e.h:''}`}</span></span><span class="ct">${d?svg('check'):m.length+' of '+e.s}</span></button></article>`}).join('')||`<section><h2>Nothing here yet</h2><p class="dim">Add your first exercise and start logging.</p></section>`}
  <section><button class="quiet wide" data-a="addex">${svg('plus')}Add exercise</button></section>
  <section><label class="f"><span>Workout notes</span><textarea id="wn" rows="2" placeholder="Slept badly, still got it done">${esc(w.note)}</textarea></label>${w.e?`<label class="f" style="margin-top:16px"><span>Date</span><input type="date" id="wd" max="${today()}" value="${w.d}"></label>`:''}<div class="acts" style="margin-top:16px"><button class="quiet bad" data-a="delw">${svg('trash-2')}${w.e?'Delete workout':'Discard workout'}</button></div></section>`}

const wRow=w=>`<button class="li" data-a="detail" data-v="${esc(w.id)}"><i class="disc" style="${cv(w.c)}"></i><span class="t"><strong>${esc(w.n)}</strong><span>${fd(w.d,{weekday:'short',day:'numeric',month:'short'})}, ${sum(w)}</span></span>${wPbs(w.id,w).length?`<span class="pb">${svg('trophy')}${wPbs(w.id,w).length}</span>`:''}${svg('chevron-right')}</button>`;
const sum=w=>{const c=w.x.filter(e=>exo(e.id).t==='c').flatMap(work),n=count(w)-c.length;return[n?pl(n,'set'):'',c.length?(c.some(s=>s.d)?num(c.reduce((a,s)=>a+s.d,0))+' km':mins(c.reduce((a,s)=>a+s.t,0)*1e3))+' cardio':''].filter(Boolean).join(', ')||'Nothing logged'};
function vHistory(){
  const m=S.mon,f=m+'-01',pad=(par(f).getDay()+6)%7,n=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),ws=done().filter(w=>w.d.startsWith(m)).reverse();
  return`<div class="band"><div class="top"><h1>${fd(f,{month:'long'})} <span class="dim" style="font-weight:500">${m.slice(0,4)}</span></h1><button class="ib" data-a="mon" data-v="-1" aria-label="Month before">${svg('chevron-left')}</button><button class="ib" data-a="mon" data-v="1" aria-label="Month after" ${m>=today().slice(0,7)?'disabled':''}>${svg('chevron-right')}</button></div></div>
  ${done().length?`<section style="padding:4px 20px 10px"><button class="quiet wide" data-a="recap" data-v="">${svg('trophy')}Weekly recap</button></section>`:''}<section style="padding-top:4px"><div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span>${d}</span>`).join('')}${'<div></div>'.repeat(pad)}${Array.from({length:n},(_,i)=>{const k=m+'-'+p2(i+1),w=ws.find(q=>q.d===k),t=k===today()?'now':'';return w?`<button data-a="detail" data-v="${esc(w.id)}" aria-label="${fd(k)}, ${esc(w.n)}"><b class="${t}" style="${cv(w.c)}">${i+1}</b></button>`:`<div><span class="${t}" style="${t?'padding:0;color:var(--ink)':'padding:0'}">${i+1}</span></div>`}).join('')}</div></section>
  <section><h2>${pl(ws.length,'session')}</h2>${ws.map(wRow).join('')||'<p class="empty">No workouts logged this month.</p>'}<button class="quiet wide" data-a="past" style="margin-top:12px">Log a past workout</button></section>`}

const KEYS={w:[['e','Estimated max'],['k','Heaviest'],['v','Volume']],b:[['r','Best reps'],['k','Added weight']],a:[['a','Help used'],['r','Best reps']],t:[['t','Longest']],c:[['d','Distance'],['t','Time'],['p','Pace'],['g','Incline']]};
const series=(id,k)=>hist(id).map(h=>{const l=h.l,y=k==='v'?l.reduce((a,s)=>a+s.k*s.r,0):k==='a'?Math.min(...l.map(s=>s.k)):k==='e'?r05(Math.max(...l.map(e1))):k==='p'?Math.min(...l.map(s=>pace(s)||1e9)):k==='d'||(k==='t'&&exo(id).t==='c')?l.reduce((a,s)=>a+s[k],0):Math.max(...l.map(s=>s[k]));return{d:h.d,y,t:line(exo(id),l)}}).filter(p=>(p.y>0||k==='a')&&p.y<1e9);
const fy=k=>v=>k==='v'?num(v,0)+' kg':k==='e'||k==='k'||k==='a'?num(v)+' kg':k==='r'?pl(v,'rep'):k==='t'?clock(v):k==='d'?num(v)+' km':k==='p'?clock(v)+' per km':k==='g'?num(v)+'%':num(v,1)+' '+MEAS[k.slice(2)][1];
function spark(ps){ps=ps.slice(-12);if(ps.length<2)return'<span class="spark"></span>';const a=Math.min(...ps.map(p=>p.y)),b=Math.max(...ps.map(p=>p.y))||1;return`<svg class="spark" viewBox="0 0 64 30" aria-hidden="true"><path d="${ps.map((p,i)=>(i?'L':'M')+(i/(ps.length-1)*62+1).toFixed(1)+' '+(b===a?15:27-(p.y-a)/(b-a)*24).toFixed(1)).join('')}"/></svg>`}
function vProgress(){
  const all=done();if(!all.length)return`<div class="band"><div class="top"><h1>Progress</h1></div></div><section><h2>Your charts start with your first workout</h2><p class="dim" style="margin-bottom:16px">Every exercise gets its own chart, with your best lift and estimated one-rep max.</p><button class="solid" data-a="tab" data-v="train">Go to Train</button></section>`;
  const t=today(),m=mond(t),wk=S.mw==='week',a=wk?m:add(m,-28),b=wk?t:add(m,-1),raw=sets(a,b),mu=Object.fromEntries(Object.keys(raw).map(k=>[k,wk?raw[k]:raw[k]/4])),mx=Math.max(14,...Object.values(mu)),low=Object.keys(mu).filter(k=>mu[k]<(wk?1:4));
  const l30=all.filter(w=>w.d>add(t,-30)),pb=all.slice().reverse().flatMap(w=>wPbs(w.id,w).map(p=>({...p,d:w.d}))),p30=pb.filter(p=>p.d>add(t,-30));
  const ids=[...new Set(all.slice().reverse().flatMap(w=>w.x.filter(e=>work(e).length).map(e=>e.id)))];
  const car=Array.from({length:8},(_,i)=>{const k=add(m,-7*(7-i)),s=all.filter(w=>w.d>=k&&w.d<=add(k,6)).flatMap(w=>w.x.filter(e=>exo(e.id).t==='c').flatMap(work));return{k,t:s.reduce((a,q)=>a+q.t,0)/60,d:s.reduce((a,q)=>a+q.d,0)}}),cm=Math.max(...car.map(c=>c.t));
  return`<div class="band"><div class="top"><h1>Progress</h1></div><div class="figs in"><div><b>${l30.length}</b><span>sessions in 30 days</span></div><div><b>${p30.length}</b><span>personal bests</span></div><div><b>${num(l30.reduce((a,w)=>a+vol(w),0)/1000,1)} t</b><span>lifted in total</span></div></div></div>
  ${tgBox()}<section><h2>Exercises</h2>${ids.map(id=>{const x=exo(id),k=KEYS[x.t][0][0];let ps=series(id,k),kk=k;if(!ps.length)for(const[q]of KEYS[x.t])if((ps=series(id,q)).length){kk=q;break}const d=ps.length>1?ps.at(-1).y-ps[0].y:0;return`<button class="li" data-a="hist" data-v="${esc(id)}"><span class="t"><strong>${esc(x.n)}</strong><span>${ps.length?fy(kk)(ps.at(-1).y)+(x.t==='w'?' estimated max':''):'Logged'}${x.t==='w'&&d>0?', up '+num(d)+' kg':''}</span></span>${spark(ps)}${svg('chevron-right')}</button>`}).join('')}</section>
  <section><h2>Sets for each muscle</h2><div class="seg" style="margin-bottom:14px"><button data-a="mw" data-v="week" aria-pressed="${wk}">This week</button><button data-a="mw" data-v="avg" aria-pressed="${!wk}">Four-week average</button></div><div class="mus" style="--mx:${mx}">${Object.keys(MUS).map(k=>`<span>${MUS[k]}</span><div class="tr"><i style="width:${mu[k]/mx*100}%"></i></div><b>${num(mu[k],1)}</b>`).join('')}</div><p class="dim" style="margin-top:12px;font-size:15px">The line marks 10 sets a week, a common target. Muscles that help on a lift count as half a set.</p>${low.length&&low.length<10?`<p style="margin-top:8px"><b>${wk?'Not trained yet this week':'Getting the least work'}:</b> ${low.map(k=>MUS[k].toLowerCase()).join(', ')}</p>`:''}</section>
  ${cm?`<section><h2>Cardio minutes a week</h2><div class="cols">${car.map(c=>`<div>${c.t?num(c.t,0):''}<i style="height:${c.t/cm*115}px"></i></div>`).join('')}</div><div class="colx"><span>${fd(car[0].k)}</span><span>This week${car[7].d?', '+num(car[7].d,1)+' km':''}</span></div></section>`:''}
  ${pb.length?`<section><h2>Latest personal bests</h2>${pb.slice(0,6).map(p=>`<button class="li" data-a="hist" data-v="${esc(p.id)}">${svg('trophy')}<span class="t"><strong>${esc(exo(p.id).n)}</strong><span>${KIND[p.k]}, ${ago(p.d)}</span></span><b>${say(p.k,p.v)}</b></button>`).join('')}</section>`:''}`}

const bodyPs=k=>Object.keys(D.body).sort().filter(d=>D.body[d][k]).map(d=>({d,y:D.body[d][k],t:''}));
function vBody(){
  const k=S.bm,ps=bodyPs(k),pics=Object.entries(D.photos).map(([id,p])=>({id,...p})).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.at-b.at),im=p=>`<button data-a="pic" data-v="${esc(p.id)}"><img data-ref="${esc(p.ref)}" alt="Progress photo, ${fd(p.d)}"><span>${fd(p.d,{day:'numeric',month:'short',year:'2-digit'})}</span></button>`;
  return`<div class="band"><div class="top"><h1>Body</h1><button class="solid" data-a="measure" style="margin-right:10px">Add today</button></div></div><section><div class="seg">${Object.keys(MEAS).map(m=>`<button data-a="bm" data-v="${m}" aria-pressed="${m===k}">${MEAS[m][0]}</button>`).join('')}</div>${ps.length?chart('b.'+k,ps):`<p class="empty">No ${MEAS[k][0].toLowerCase()} saved yet. Weighing yourself at the same time of day gives the steadiest line.</p>`}</section>
  ${ps.length>1?`<section><h2>Change</h2><div class="figs">${[[30,'in 30 days'],[90,'in 90 days'],[1e5,'since you started']].map(([n,l])=>{const f=ps.find(p=>p.d>=add(today(),-n))||ps[0],d=Math.round((ps.at(-1).y-f.y)*10)/10;return`<div><b>${d>0?'+':d<0?'−':''}${num(Math.abs(d),1)}</b><span>${MEAS[k][1]} ${l}</span></div>`}).join('')}</div></section>`:''}
  ${ph&&!real?`<section><div class="hd"><h2>Progress photos</h2><label class="quiet" style="min-height:44px;cursor:pointer">${svg('camera')}Add<input type="file" id="pf" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label></div>${pics.length>1?`<div class="ph two">${im(pics[0])}${im(pics.at(-1))}</div>`:''}${pics.length===1||pics.length>2?`<div class="ph">${pics.slice().reverse().map(im).join('')}</div>`:''}${pics.length?'':'<p class="dim">Same spot, same light, every few weeks. Your first and latest will sit side by side here.</p>'}</section>`:''}`}
async function pics(){for(const i of document.querySelectorAll('img[data-ref]:not([src])')){try{const u=await ph.url(i.dataset.ref);if(u)i.src=u}catch{}}}

/* line chart with a reading that follows your finger or the arrow keys */
const CH={};
function chart(k,ps){CH[k]=ps;const p=ps.at(-1);return`<div class="rd" id="rd-${k.replace('.','_')}">${read(k,p)}</div><div class="ch" data-ch="${k}" tabindex="0" role="img" aria-label="Line chart of ${pl(ps.length,'entry').replace('entrys','entries')}, latest ${fy(k)(p.y)} on ${fd(p.d)}. Use the arrow keys to read each one."></div>`}
const read=(k,p)=>`<b>${fy(k)(p.y)}</b><span class="dim">${fd(p.d,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span>`;
function plot(el,at){
  const k=el.dataset.ch,ps=CH[k],W=el.clientWidth,H=210;if(!ps||!W)return;const f=fy(k),lab=v=>k==='v'?num(v,0):k==='p'||k==='t'?clock(v):num(v,1);
  let a=Math.min(...ps.map(p=>p.y)),b=Math.max(...ps.map(p=>p.y));const pad=(b-a)*.15||b*.05||1;a=Math.max(0,a-pad);b+=pad;const R=W-46,t0=+par(ps[0].d),t1=+par(ps.at(-1).d);
  const x=p=>t1===t0?R/2:6+(+par(p.d)-t0)/(t1-t0)*(R-12),y=v=>{const q=(v-a)/(b-a);return 10+(k==='p'||k==='a'?q:1-q)*(H-44)},i=at??ps.length-1,c=ps[i];
  el.innerHTML=`<svg aria-hidden="true">${[0,.5,1].map(q=>{const v=a+(b-a)*q;return`<line x1="0" x2="${R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${W}" y="${y(v)+4}" text-anchor="end">${lab(v)}</text>`}).join('')}<text x="0" y="${H-6}">${fd(ps[0].d)}</text>${t1>t0?`<text x="${R}" y="${H-6}" text-anchor="end">${fd(ps.at(-1).d)}</text>`:''}${at!=null?`<line x1="${x(c)}" x2="${x(c)}" y1="6" y2="${H-30}" stroke="var(--dim)"/>`:''}<path d="${ps.map((p,j)=>(j?'L':'M')+x(p).toFixed(1)+' '+y(p.y).toFixed(1)).join('')}" fill="none" stroke="var(--chart)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(c)}" cy="${y(c.y)}" r="6" fill="var(--chart)" stroke="var(--bg)" stroke-width="2"/></svg>`;
  el.pick=cx=>{const r=el.getBoundingClientRect();let q=0,m=1e9;ps.forEach((p,j)=>{const g=Math.abs(x(p)-(cx-r.left));if(g<=m){m=g;q=j}});show(q)};el.at=i;
  const show=el.show=j=>{j=Math.max(0,Math.min(ps.length-1,j));plot(el,j);const rd=$('rd-'+k.replace('.','_'));if(rd)rd.innerHTML=read(k,ps[j])}}
const plots=()=>{document.querySelectorAll('.ch').forEach(e=>plot(e));document.querySelectorAll('.dial').forEach(d=>{if(d!==turning)seat(d)})};
for(const ev of['pointermove','pointerdown'])addEventListener(ev,e=>{const c=e.target.closest?.('.ch');if(c?.pick)c.pick(e.clientX)});
addEventListener('resize',plots);

function render(){
  if(ready()){const k=(D.meta.settings||real?.meta.settings)?.th||'red';paint(k);if(!real)pref.set('th',k)}
  const m=$('main');peek(m);
  if(S.w&&!D.workouts[S.w])S.w=null;$('nav').hidden=!!S.w;document.body.classList.toggle('inw',!!S.w);
  $('nav').firstElementChild.innerHTML=TABS.map(t=>`<button data-a="tab" data-v="${t[0]}" ${S.tab===t[0]?'aria-current="page"':''}>${svg(t[2])}${t[1]}</button>`).join('');
  if(!ready()){m.innerHTML=`<div class="band"><div class="top"><h1>Train</h1></div></div><section><p>${S.err||(S.slow?'Still trying to reach your saved workouts. Check your connection.':'Loading your workouts')}</p></section>`;return}
  const at=S.w?'w'+S.w:S.tab,sc=S.at===at?m.scrollTop:0;S.at=at;
  m.innerHTML=(real?`<div class="demo"><span>Example data, nothing is saved</span><button data-a="demo">Close</button></div>`:'')+(S.w?vWork():{train:vTrain,ranks:vRanks,history:vHistory,progress:vProgress,body:vBody}[S.tab]());
  m.scrollTop=sc;plots();pics();asking();tick();settleIn(m)}
const toCur=()=>{const c=$('cur');if(c){const m=$('main'),h=document.querySelector('.wt').offsetHeight;m.scrollTop+=c.getBoundingClientRect().top-m.getBoundingClientRect().top-h}};

/* ---------- sheets ---------- */
const dlg=$('dlg');
function draw(){const f=S.dlg.at(-1);if(!f){if(dlg.open){dlg.rise?.cancel();dlg.close();if(S.fin){S.fin=0;queueMicrotask(()=>{if(S.at==='train')S.at=null;render()})}}dlg.n=0;return}const same=dlg.f===f&&dlg.open,n=S.dlg.length,kind=!dlg.open?'open':same?'same':n<dlg.n?'back':'deeper',old=same&&{seg:marks(dlg),len:lens(dlg)},sc=dlg.scrollTop,ts=$('toast'),inn=dlg.contains(ts);if(inn)document.body.append(ts);dlg.innerHTML=f();if(inn)dlg.append(ts);dlg.f=f;if(!dlg.open)dlg.showModal();dlg.scrollTop=same?sc:0;dlg.n=n;plots();pics();sheetIn(kind,old)}
const push=(f,live)=>{f.live=live;S.dlg.push(f);draw()},back=()=>{S.dlg.pop();draw()},shut=()=>{S.dlg=[];draw()};
dlg.addEventListener('cancel',e=>{e.preventDefault();back()});dlg.addEventListener('click',e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)back()}});
const dh=(t,b='')=>`<div class="dh">${S.dlg.length>1?`<button class="ib bk" data-a="back" aria-label="Back">${svg('chevron-left')}</button>`:''}<h2>${t}</h2>${b}${S.dlg.length>1?'':`<button class="ib" data-a="back" aria-label="Close">${svg('x')}</button>`}</div>`;
function sHist(id){let k=null;const f=()=>{const x=exo(id),ks=KEYS[x.t].filter(q=>series(id,q[0]).length),b=pbs(id).best;if(!ks.some(q=>q[0]===k))k=ks[0]?.[0];const ps=k?series(id,k):[],h=hist(id).slice().reverse();
  return dh(esc(x.n))+`<div class="sh">${exRank(id)}${ps.length?`<div>${ks.length>1?`<div class="seg">${ks.map(q=>`<button data-a="hk" data-v="${q[0]}" aria-pressed="${q[0]===k}">${q[1]}</button>`).join('')}</div>`:''}${chart(k,ps)}</div><div><h3>Personal bests</h3><table class="tl" style="margin-top:4px">${Object.keys(b).map(q=>`<tr><td style="width:auto">${KIND[q]}<br><span style="font-size:14px">${fd(b[q].d,{day:'numeric',month:'short',year:'numeric'})}</span></td><td style="text-align:right"><b>${say(q,b[q].v)}</b></td></tr>`).join('')}</table></div>`:'<p class="dim">Log this exercise once and its chart appears here.</p>'}${h.length?`<div><h3>Every session</h3><table class="tl" style="margin-top:4px">${h.slice(0,40).map(q=>`<tr><td>${fd(q.d)}</td><td>${line(x,q.l)}</td></tr>`).join('')}</table></div>`:''}<button class="quiet" data-a="target" data-v="${esc(id)}">${svg('target')}${tgt(id)?`Target: ${tText(x,D.targets[id])}, ${tgt(id).t.toLowerCase()}`:'Set a target'}</button><button class="quiet" data-a="exset" data-v="${esc(id)}">Notes, rest time and weight steps</button></div>`};f.hk=v=>k=v;return f}
const sExset=id=>()=>{const x=exo(id);return dh(esc(x.n))+`<div class="sh">${x.own?`<label class="f"><span>Name</span><input type="text" id="xn" maxlength="60" value="${esc(x.n)}"></label>`:''}<label class="f"><span>Note to yourself</span><textarea id="xo" rows="2" placeholder="Seat on 4, narrow grip">${esc(x.note)}</textarea></label>${x.t==='c'?'':box('xr','Rest, seconds',restOf(x),'data-st="15"')}${'wba'.includes(x.t)?box('xi',asst(x)?'Help drops by, kg':'Weight goes up by, kg',x.i,'data-st="0.25"'):''}<button class="solid" data-a="exsave" data-v="${esc(id)}">Save</button></div>`};
const sExmenu=xi=>()=>{const w=D.workouts[S.w],e=w.x[xi];if(!e)return dh('Exercise');const x=exo(e.id),b=(a,i,t,d='')=>`<button class="li" data-a="${a}" data-v="${xi}" ${d}>${svg(i)}<span class="t" style="padding-top:12px"><strong>${t}</strong></span></button>`;return dh(esc(x.n))+`<div class="sh" style="gap:0">${b('swap','repeat','Swap for another exercise')}${w.x.length>1?mates(w,xi).length?b('ssend','repeat','End superset'):b('sset','repeat','Make a superset'):''}${b('mv','arrow-up','Move up',`data-i="-1" ${xi?'':'disabled'}`)}${b('mv','arrow-down','Move down',`data-i="1" ${xi<w.x.length-1?'':'disabled'}`)}<button class="li" data-a="hist" data-v="${esc(e.id)}">${svg('chart-line')}<span class="t" style="padding-top:12px"><strong>Chart and history</strong></span></button><button class="li" data-a="exset" data-v="${esc(e.id)}">${svg('timer')}<span class="t"><strong>Notes, rest time and weight steps</strong><span>${restOf(x)?'Rests for '+clock(restOf(x)):'No rest timer'}</span></span></button>${x.st&&has(x)?`<button class="li" data-a="nokit" data-v="${xi}">${svg('x')}<span class="t"><strong>My gym doesn’t have this</strong><span>Removes ${esc(KITN[x.st].toLowerCase())} and swaps the exercise</span></span></button>`:''}${b('rmex','trash-2','Remove from this workout')}</div>`};
const sSuper=xi=>()=>{const w=D.workouts[S.w];return dh('Superset with')+`<div class="sh" style="gap:0"><p class="dim" style="margin-bottom:8px">You take turns, one set of each, and rest after both.</p>${w.x.map((e,i)=>i===xi||exo(e.id).t==='c'?'':`<button class="li" data-a="sspick" data-v="${i}" data-i="${xi}"><span class="t" style="padding-top:12px"><strong>${esc(exo(e.id).n)}</strong></span>${svg('plus')}</button>`).join('')}</div>`};
function sPick(title,cb){let q='',g='';const rows=()=>{const used={};for(const w of done().slice(-30))for(const e of w.x)used[e.id]=(used[e.id]||0)+1;const s=q.toLowerCase().trim(),hit=x=>!s?0:x.n.toLowerCase().startsWith(s)?2:(' '+x.n.toLowerCase()).includes(' '+s)?1:0,l=allEx().filter(x=>has(x)&&(!g||x.m===g)&&(!s||s.split(/\s+/).every(t=>(x.n+' '+GRP[x.m]+' '+x.q).toLowerCase().includes(t)))).sort((a,b)=>hit(b)-hit(a)||(used[b.id]||0)-(used[a.id]||0));
    return l.map(x=>`<button class="li" data-a="pick" data-v="${esc(x.id)}"><span class="t"><strong>${esc(x.n)}</strong><span>${GRP[x.m]}${x.q==='own'?', yours':', '+x.q}</span></span>${svg('plus')}</button>`).join('')+`<button class="li" data-a="newex">${svg('pencil')}<span class="t"><strong>${s?`Create “${esc(q.trim())}”`:'Create your own exercise'}</strong><span>If it isn’t listed</span></span></button><button class="li" data-a="kit">${svg('dumbbell')}<span class="t"><strong>Machines in my gym</strong><span>${cfg().off.length?pl(cfg().off.length,'machine')+' removed, so '+(cfg().off.length>1?'their':'its')+' exercises are hidden':'Remove any your gym doesn’t have'}</span></span></button>`};
  const f=()=>dh(title)+`<div class="sh" style="min-height:70vh;align-content:start"><input type="search" id="pq" placeholder="Search exercises" aria-label="Search exercises" value="${esc(q)}"><div class="chips">${Object.entries(GRP).map(([k,n])=>`<button data-a="grp" data-v="${k}" aria-pressed="${k===g}">${n}</button>`).join('')}</div><div id="pl">${rows()}</div></div>`;
  f.q=v=>{q=v;$('pl').innerHTML=rows()};f.g=v=>{g=g===v?'':v;document.querySelectorAll('.chips button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===g));$('pl').innerHTML=rows()};f.cb=cb;f.name=()=>q.trim();return f}
function sNewex(name){const n={n:name,m:'chest',t:'w'};const keep=()=>{const i=$('xn');if(i)n.n=i.value};const f=()=>dh('Create an exercise')+`<div class="sh"><label class="f"><span>Name</span><input type="text" id="xn" maxlength="60" value="${esc(n.n)}"></label><div><h3 style="margin-bottom:8px">What you record</h3><div class="acts">${Object.entries(TYPES).map(([k,t])=>`<button class="tog" data-a="nx" data-v="${k}" data-i="t" aria-pressed="${n.t===k}">${t}</button>`).join('')}</div></div>${n.t==='c'?'':`<div><h3 style="margin-bottom:8px">Main muscle</h3><div class="acts">${Object.entries(MUS).map(([k,t])=>`<button class="tog" data-a="nx" data-v="${k}" data-i="m" aria-pressed="${n.m===k}">${t}</button>`).join('')}</div></div>`}<button class="solid" data-a="nxsave">Create</button></div>`;f.set=(k,v)=>{keep();n[k]=v;draw()};f.save=()=>{keep();n.n=n.n.trim();if(!n.n)return null;const id='own-'+uid();write('exercises',id,{n:n.n,m:n.t==='c'?'cardio':n.m,t:n.t,i:2.5,own:1});return id};return f}
function sRoutine(id){const r=id?clone(D.routines[id]):{n:'',c:Object.keys(COL)[Object.keys(D.routines).length%8],o:Math.max(0,...Object.values(D.routines).map(x=>x.o))+1,x:[]};
  const pm=(i,k,v,l)=>`<div>${l?`<span>${l}</span>`:''}<button class="ib" data-a="rq" data-v="${i}" data-i="-${k}" aria-label="Less">${svg('minus')}</button><b>${v}</b><button class="ib" data-a="rq" data-v="${i}" data-i="+${k}" aria-label="More">${svg('plus')}</button></div>`;
  const f=()=>dh(id?'Edit routine':'New routine')+`<div class="sh"><label class="f"><span>Name</span><input type="text" id="rn" maxlength="40" placeholder="Push" value="${esc(r.n)}"></label><div class="sw" role="group" aria-label="Colour">${Object.keys(COL).map(c=>`<button data-a="rc" data-v="${c}" style="${cv(c)}" aria-label="${c==='black'?'grey':c}" aria-pressed="${c===r.c}"></button>`).join('')}</div>
  ${r.x.map((e,i)=>{const x=exo(e.id);return`<div class="rt"><div><h3>${esc(x.n)}</h3><button class="ib" data-a="rm" data-v="${i}" data-i="-1" aria-label="Move up" ${i?'':'disabled'}>${svg('arrow-up')}</button><button class="ib" data-a="rm" data-v="${i}" data-i="1" aria-label="Move down" ${i<r.x.length-1?'':'disabled'}>${svg('arrow-down')}</button><button class="ib" data-a="rm" data-v="${i}" data-i="0" aria-label="Remove ${esc(x.n)}">${svg('trash-2')}</button></div>${gear(e.id,'rgear',i)}<div class="mini">${x.t==='c'?pm(i,'l',e.l,'Minutes'):pm(i,'s',e.s,'Sets')+pm(i,'l',e.l,x.t==='t'?'Seconds from':'Reps from')+pm(i,'h',e.h,'to')}</div></div>${i<r.x.length-1&&x.t!=='c'&&exo(r.x[i+1].id).t!=='c'?`<button class="link" data-a="rss" data-v="${i}" aria-pressed="${!!e.ss&&e.ss===r.x[i+1].ss}">${svg('repeat')}${e.ss&&e.ss===r.x[i+1].ss?'Superset':'Join as a superset'}</button>`:''}`}).join('')}
  <button class="quiet" data-a="rad">${svg('plus')}Add exercise</button><button class="solid" data-a="rsave">Save routine</button>${id?`<button class="quiet bad" data-a="rdel" data-v="${esc(id)}">Delete routine</button>`:''}</div>`;
  f.r=r;f.save=()=>{r.n=$('rn').value.trim()||r.n||'Routine';if(!r.x.length){toast('Add at least one exercise first');return}write('routines',id||uid(),r);shut();render()};return f}
/* plates for one side, heaviest first */
const PC={25:'red',20:'blue',15:'yellow',10:'green',5:'black',2.5:'red',1.25:'black',.5:'blue'};
/* biggest plates first. With 1.25 and 1 kg plates together that can miss an exact load, so it also tries leaving out some of the small ones */
const load=(t,bar,ps)=>{const w=(t-bar)/2,l=ps.slice().sort((a,b)=>b-a),sm=l.filter(p=>p<=2.5);if(w<0)return{o:[],got:bar};let best=null;
  for(let k=0;k<1<<sm.length;k++){let s=w;const o=[];for(const p of l)if(!(k>>sm.indexOf(p)&1&&sm.includes(p)))while(s>=p-1e-9){o.push(p);s-=p}if(!best||s<best.s-1e-9||s<best.s+1e-9&&o.length<best.o.length)best={o,s}}
  return{o:best.o,got:t-best.s*2}};
function sPlates(t,b0,set){const f=()=>{const c={...cfg(),bar:f.bar??cfg().bar},{o,got}=load(t,c.bar,c.plates),g=o.reduce((m,p)=>(m[p]=(m[p]||0)+1,m),{}),n=o.length,pw=Math.min(26,230/Math.max(1,n)-3);
  return dh('Plates for each side')+`<div class="sh">${dial('pt','Total weight, kg',t,S.w&&D.workouts[S.w]?.x[S.cur]&&fine(exo(D.workouts[S.w].x[S.cur].id))?1:2.5,300)}<div id="po"><svg viewBox="0 0 330 130" style="width:100%;display:block" role="img" aria-label="Plates on one side">${`<rect x="0" y="59" width="330" height="12" rx="3" fill="#8f8a7c"/><rect x="40" y="46" width="11" height="38" rx="2" fill="var(--ink)"/>`}${o.map((p,i)=>{const h=p>=20?126:p>=15?112:p>=10?94:p>=5?72:p>=2.5?56:44;return`<rect x="${54+i*(pw+3)}" y="${65-h/2}" width="${pw}" height="${h}" rx="4" fill="${COL[PC[p]||'black']}" stroke="var(--ink)" stroke-width="1.5"/>`}).join('')}</svg><p style="font-size:19px;font-weight:700;margin-top:8px">${t<c.bar?`${set?'It weighs':'The bar alone is'} ${num(c.bar)} kg empty`:n?Object.keys(g).sort((a,b)=>b-a).map(p=>g[p]+' × '+num(p)+' kg').join(', '):'Just the bar'}</p>${got<t-.01?`<p class="dim">Closest you can load is ${num(got)} kg</p>`:''}</div><div><h3 style="margin-bottom:8px">${set?'Bar or empty machine, kg':'Bar'}</h3><div class="acts">${[...new Set([20,15,10,7.5,c.bar])].map(b=>`<button class="tog" data-a="bar" data-v="${b}" aria-pressed="${c.bar===b}">${num(b)} kg</button>`).join('')}</div></div><div><h3 style="margin-bottom:8px">Plates your gym has</h3><div class="acts">${[25,20,15,10,5,2.5,1.25,1,.5].map(p=>`<button class="tog" data-a="plate" data-v="${p}" aria-pressed="${c.plates.includes(p)}">${num(p)}</button>`).join('')}</div></div></div>`};f.bar=b0;f.set=set;f.t=v=>{t=v;const d=document.createElement('div');d.innerHTML=f();$('po').replaceWith(d.querySelector('#po'))};return f}
const wBody=(id,w)=>w.x.filter(e=>e.l2.length).map(e=>{const x=exo(e.id),wu=e.l2.filter(s=>s.w).length,dn=e.l2.filter(s=>s.dr&&!s.w).length;return`<tr><td style="width:44%;color:var(--ink)"><b>${esc(x.n)}</b></td><td>${line(x,work(e))||'Warm-up only'}${work(e).length&&(wu||dn)?`<br><span class="dim">${[wu?pl(wu,'warm-up set'):'',dn?pl(dn,'drop set'):''].filter(Boolean).join(', ')}</span>`:''}${work(e).some(s=>s.ef)?`<br><span class="dim">Felt: ${work(e).map(s=>s.ef?FEEL[s.ef].toLowerCase():'not rated').join(', ')}</span>`:''}</td></tr>`}).join('');
const pbList=(id,w)=>{const p=wPbs(id,w);return p.length?`<div><h3>${pl(p.length,'personal best')}</h3>${p.map(q=>`<div class="li">${svg('trophy')}<span class="t"><strong>${esc(exo(q.id).n)}</strong><span>${KIND[q.k]}</span></span><b>${say(q.k,q.v)}</b></div>`).join('')}</div>`:''};
const wFigs=w=>`<div class="figs"><div><b>${w.e-w.s>6e4?mins(w.e-w.s):'–'}</b><span>long</span></div><div><b>${count(w)}</b><span>sets</span></div><div><b>${num(vol(w),0)}</b><span>kg lifted</span></div></div>`;
const sDetail=id=>()=>{const w=D.workouts[id];if(!w)return dh('Workout');return dh(esc(w.n))+`<div class="sh"><p class="dim">${fd(w.d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>${wFigs(w)}${pbList(id,w)}<table class="tl">${wBody(id,w)}</table>${w.note?`<p class="note" style="background:var(--soft)">${esc(w.note)}</p>`:''}<div class="acts"><button class="solid" data-a="editw" data-v="${esc(id)}">${svg('pencil')}Edit</button><button class="quiet" data-a="again" data-v="${esc(id)}">Do it again</button></div></div>`};
const sEnd=(id,tk,g,all)=>()=>{const w=D.workouts[id];if(!w)return dh('Workout');const n=weekN(mond(today())).length,gl=cfg().goal,ms=new Set(w.x.filter(e=>work(e).length).flatMap(e=>[exo(e.id).m])),mo=new Set(w.x.filter(e=>work(e).length).flatMap(e=>exo(e.id).o)),li=(ic,t,d)=>`<div class="li">${ic}<span class="t"><strong>${t}</strong><span>${d}</span></span></div>`;
  const pb=wPbs(id,w).length,ball=(c,b,t)=>`<div class="ball ${c}"><b>${b}</b>${t}</div>`,kg=Math.round(vol(w)),long=w.e-w.s>6e4?' in '+mins(w.e-w.s):'';
  return dh('Workout done')+`<div class="fin"><div class="lq" data-l="1">${waves()}</div><h2>${all?'Full to the top':esc(w.n)+' done'}</h2><p>${all?esc(w.n)+' done'+long:pl(count(w),'set')+long}</p><div class="balls">${kg?ball('b1',num(kg,0),'kg lifted')+ball('b2',count(w),count(w)===1?'set':'sets'):ball('b1',count(w),count(w)===1?'set':'sets')}${g?ball('b3',num(g.xp),'XP'):''}${pb?ball('b4',pb,pb===1?'new best':'new bests'):''}</div></div><div class="sh">${g?`<div class="arena in"><div class="ln"><b class="big">Level ${g.b.l}</b><span>+${num(g.xp)} XP</span></div>${bar(g.b.at/g.b.of,'var(--pop)')}<p>${g.b.l>g.a.l?`You reached level ${g.b.l}`:`${num(g.b.of-g.b.at)} XP to level ${g.b.l+1}`}</p>${figure(m=>ms.has(m)?'var(--pop)':mo.has(m)?'color-mix(in srgb,var(--pop) 50%,var(--deep))':null,0,'Muscles you trained')}</div>`:''}
  ${g?.ups.length?`<div><h3>${pl(g.ups.length,'rank')} up</h3>${g.ups.map(u=>li(badge(u.i,48),`${u.n}: ${rName(u.i)}`,u.from?'Up from '+u.from:'First rank')).join('')}</div>`:''}
  ${g&&(g.quests.length||g.medals.length)?`<div><h3>Earned</h3>${g.quests.map(q=>li(`<i class="qk">${svg('check')}</i>`,q.t,`Quest done, ${QXP} XP`)).join('')}${g.medals.map(m=>li(`<i class="qk">${svg(m.i)}</i>`,m.t,'New medal')).join('')}</div>`:''}
  ${(()=>{const l=[...new Map(w.x.filter(e=>work(e).length).map(e=>[e.id,e])).values()].map(e=>({x:exo(e.id),a:aim(e,exo(e.id),id,work(e))})).filter(q=>q.a?.up);return l.length?`<div><h3>Next time</h3>${l.map(q=>li(svg('chart-line'),esc(q.x.n)+': '+q.a.b[0].toLowerCase()+q.a.b.slice(1),q.a.y)).join('')}</div>`:''})()}
  ${(()=>{const l=[...new Set(w.x.filter(e=>work(e).length).map(e=>e.id))].map(tgt).filter(o=>o&&(!o.hit||o.hit===w.d));return l.length?`<div><h3>Targets</h3>${l.map(tgRow).join('')}</div>`:''})()}
  ${pbList(id,w)}<p><b>${n} of ${gl}</b> sessions this week${n>=gl?', weekly goal done':''}</p>${tk?`<p class="pb">${svg('check')}Ticked ${esc(tk)} in Habits</p>`:''}<div class="acts"><button class="solid" data-a="shut">Done</button>${w.r?'':`<button class="quiet" data-a="asr" data-v="${esc(id)}">Save as a routine</button>`}</div></div>`};
const sPlans=()=>dh('Ready-made plans')+`<div class="sh" style="gap:0"><h3>From well-known coaches</h3>${progList()}<h3 style="margin-top:22px">General plans</h3>${PLANS.map((p,i)=>`<button class="li" data-a="plan" data-v="${i}"><i class="disc" style="${cv(p[2][0][1])}"></i><span class="t"><strong>${p[0]}</strong><span>${p[1]}</span></span>${svg('plus')}</button>`).join('')}</div>`;
const sPast=()=>dh('Log a past workout')+`<div class="sh"><label class="f"><span>Date</span><input type="date" id="pd" max="${today()}" value="${add(today(),-1)}"></label><div>${sorted().map(r=>`<button class="li" data-a="pastgo" data-v="${esc(r.id)}"><i class="disc" style="${cv(r.c)}"></i><span class="t"><strong>${esc(r.n)}</strong><span>${pl(r.x.length,'exercise')}</span></span>${svg('chevron-right')}</button>`).join('')}<button class="li" data-a="pastgo" data-v=""><i class="disc" style="${cv('black')}"></i><span class="t"><strong>Something else</strong><span>Choose the exercises yourself</span></span>${svg('chevron-right')}</button></div></div>`;
const sMeasure=()=>{const t=today(),b=D.body[t]||{};return dh('Today’s measurements')+`<div class="sh"><p class="dim">Fill in only what you measured.</p><div class="fld" style="--n:2">${Object.keys(MEAS).map(k=>`<label class="f"><span>${MEAS[k][0]}, ${MEAS[k][1]}</span><input type="text" inputmode="decimal" id="m-${k}" value="${b[k]?num(b[k]):''}" placeholder="${bodyPs(k).at(-1)?num(bodyPs(k).at(-1).y):''}"></label>`).join('')}</div><button class="solid" data-a="msave">Save</button></div>`};
const sPic=id=>()=>{const p=D.photos[id];return p?dh(fd(p.d,{day:'numeric',month:'long',year:'numeric'}))+`<div class="sh"><img data-ref="${esc(p.ref)}" alt="Progress photo" style="width:100%;border-radius:14px"><button class="quiet bad" data-a="picdel" data-v="${esc(id)}">Delete photo</button></div>`:dh('Photo')};
const sKit=()=>{const off=cfg().off,st=stuck(),n=k=>allEx().filter(x=>x.st===k).map(x=>x.n);
  return dh('Machines in my gym')+`<div class="sh"><p class="dim">Based on PureGym’s equipment and exercise guides. Each gym is a bit different, so remove anything yours doesn’t have. Your past workouts are kept.</p>
  ${st.length?`<div class="fix"><h3>Swap these in your routines</h3>${st.map(q=>`<div class="li"><span class="t"><strong>${esc(exo(q.id).n)}</strong><span>${esc(q.n)}</span></span>${q.to?`<button data-a="reswap" data-v="${esc(q.r)}" data-i="${q.i}">Use ${esc(exo(q.to).n)}</button>`:`<button data-a="routine" data-v="${esc(q.r)}">Edit</button>`}</div>`).join('')}</div>`:''}
  ${KIT.map(([t,m])=>`<div><h3>${t}</h3>${Object.keys(m).map(k=>{const o=off.includes(k),l=n(k);return`<div class="li ${o?'off':''}"><span class="t"><strong>${m[k]}</strong><span>${o?'Not in your gym':l.length>1?pl(l.length,'exercise'):GRP[allEx().find(x=>x.st===k).m]}</span></span><button class="${o?'solid':'quiet'}" data-a="kitset" data-v="${k}" aria-label="${o?'Add back':'Remove'} ${m[k]}">${o?'Add back':'Remove'}</button></div>`}).join('')}</div>`).join('')}
  <button class="quiet" data-a="kitnew">${svg('plus')}Add a machine that isn’t listed</button></div>`};
const sSet=()=>{const c=cfg(),t=(k,n,d)=>`<button class="li" data-a="set" data-v="${k}" role="switch" aria-checked="${!!c[k]}"><span class="t"><strong>${n}</strong><span>${d}</span></span><span class="tog" style="display:grid;place-items:center;height:40px" aria-pressed="${!!c[k]}">${c[k]?'On':'Off'}</span></button>`;
  return dh('Settings')+`<div class="sh"><div><h3 style="margin-bottom:10px">Flavour</h3><div class="ths">${Object.entries(THEMES).map(([k,q])=>`<button data-a="theme" data-v="${k}" aria-pressed="${k===flavour}"><i style="--milk:${q[1]};--rich:${q[2]};--deep:${q[3]}"></i>${q[0]}</button>`).join('')}</div></div><div><h3 style="margin-bottom:10px">Shaker</h3><div class="ths five">${Object.keys(SHAKER).map(k=>`<button data-a="shaker" data-v="${k}" aria-pressed="${k===c.sh}">${pickShaker(k)}${SHAKER[k][0]}</button>`).join('')}</div></div><div class="mini" style="align-items:center"><h3 style="flex:1">Sessions a week</h3><div><button class="ib" data-a="goal" data-v="-1" aria-label="Fewer">${svg('minus')}</button><b>${c.goal}</b><button class="ib" data-a="goal" data-v="1" aria-label="More">${svg('plus')}</button></div></div><div>${t('rest','Rest timer','Starts when you log a set')}${t('sound','Sound when rest ends','Plays while the app is open on screen')}${t('eff','Ask how hard each set was','Easy is 3 or more reps left, hard is none')}${hab?t('hab','Tick Gym in Habits','When you finish a workout'):''}</div><button class="quiet" data-a="ranksetup">${svg('medal')}Strength ranks</button><button class="quiet" data-a="kit">${svg('dumbbell')}Machines in my gym</button><button class="quiet" data-a="calc">${svg('disc-3')}Plate calculator</button>${real?'':`<div><h3>Backup</h3><p class="dim" style="margin:4px 0 10px">Saves your workouts, routines and measurements to a file. Photos are not included.</p><div class="acts">${dl?'<button class="quiet" data-a="export">Save a backup</button>':''}<label class="quiet" style="min-height:44px;cursor:pointer">Load a backup<input type="file" id="bf" accept=".json,application/json" style="position:absolute;opacity:0;width:1px;height:1px"></label></div></div>`}<button class="quiet" data-a="demo">${real?'Close example data':'Look round with example data'}</button></div>`};

/* ---------- messages, celebration, timer ---------- */
let tt=0,undo=null;
function toast(m,u){const t=$('toast');t.textContent='';const s=document.createElement('span');s.textContent=m;t.append(s);undo=u;if(u){const b=document.createElement('button');b.dataset.a='undo';b.textContent='Undo';t.append(b)}(dlg.open?dlg:document.body).append(t);t.hidden=false;mv(t,[{opacity:0,transform:'translate(-50%,24px) scale(.96)'},{opacity:1,transform:'translate(-50%,0)'}],{duration:T.base});clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,u?6000:2800)}
dlg.addEventListener('close',()=>{if(dlg.contains($('toast')))document.body.append($('toast'))});
const calm=matchMedia('(prefers-reduced-motion:reduce)');
/*MOTION*/
/*SHAKER*/
/* bubbles rise for a win */
function burst(n=34){if(calm.matches)return;const W=innerWidth,H=innerHeight;for(let i=0;i<n;i++){const b=document.createElement('i'),z=10+Math.random()*24,x=W*(.05+Math.random()*.9),k=(Math.random()-.5)*90,h=H*(.45+Math.random()*.5);b.className='bit';b.style.cssText=`width:${z}px;height:${z}px`;(dlg.open?dlg:document.body).append(b);b.animate([{transform:`translate(${x}px,${H}px) scale(.4)`,opacity:0},{transform:`translate(${x+k*.6}px,${H-h*.35}px) scale(1)`,opacity:1,offset:.3},{transform:`translate(${x+k}px,${H-h*.9}px) scale(1)`,opacity:1,offset:.88},{transform:`translate(${x+k}px,${H-h}px) scale(1.5)`,opacity:0}],{duration:1100+Math.random()*900,delay:Math.random()*350,fill:'backwards',easing:'cubic-bezier(.3,.1,.4,1)'}).onfinish=()=>b.remove()}}
let ac=null,wl=null;const wake=async()=>{try{if(S.w&&!D.workouts[S.w]?.e&&!wl)wl=await navigator.wakeLock?.request('screen');wl?.addEventListener('release',()=>wl=null)}catch{wl=null}},sleep=()=>{try{wl?.release()}catch{}wl=null};
const sound=()=>{try{ac??=new(window.AudioContext||window.webkitAudioContext);ac.resume()}catch{}};
const beep=()=>{if(!ac||!cfg().sound)return;[0,.22,.44].forEach((t,i)=>{const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime+t;o.frequency.value=i<2?660:990;g.gain.setValueAtTime(.25,n);g.gain.exponentialRampToValueAtTime(.001,n+.2);o.connect(g).connect(ac.destination);o.start(n);o.stop(n+.21)})};
function tick(){
  asking();
  const id=liveW(),w=id&&D.workouts[id],r=$('rest'),now=Date.now();
  if(w&&S.w===id){const e=$('el');if(e)e.textContent=clock((now-w.s)/1000);const s=$('sw'),q=w.x[S.cur];if(s&&q?.t0)s.textContent='Stop, '+clock((now-q.t0)/1000)}
  const left=w?.ru?Math.ceil((w.ru-now)/1000):-99,on=left>-20&&w;if(r.hidden===!!on){r.hidden=!on;if(on)mv(r,[{transform:'translateY(100%)'},{transform:'none'}],{easing:DRAWER})}if(!on)return;
  const go=left<=0,rt=$('rt'),say1=go?'Go':clock(left);if(rt.textContent!==say1){if(left<4&&left>=0&&S.beep!==w.ru)pop(rt);rt.textContent=say1}r.classList.toggle('go',go);$('rs').textContent=go?'Rest is over':'Rest';$('rm').hidden=$('rp').hidden=go;r.firstElementChild.style.transform=`scaleX(${Math.max(0,Math.min(1,(w.ru-now-250)/w.rl/1000))})`;
  if(go&&S.beep!==w.ru){S.beep=w.ru;if(left>-3)beep()}}
setInterval(tick,250);document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();wake()}});

/* ---------- what each button does ---------- */
function addPlan(name,list){let sw=0;list.forEach((r,i)=>{const x=[];for(const e of r[2]){const a=has(exo(e.id))?e.id:alt(e.id,[...r[2],...x].map(q=>q.id));if(a!==e.id)sw++;if(a)x.push({...e,id:a})}write('routines',uid()+i,{n:r[0],c:r[1],o:Math.max(0,...Object.values(D.routines).map(x=>x.o))+1,x})});shut();render();toast(name+' added'+(sw?', with '+pl(sw,'exercise')+' changed to suit your gym':''))}
function begin(o,when){const id=uid(),n=Date.now(),lv=liveW();if(lv&&!when){S.w=lv;S.cur=curOf(D.workouts[lv]);shut();render();toast('Finish this workout first');return}
  const s=when?+par(when):n;write('workouts',id,{n:o.n,c:o.c,r:o.r||'',d:when||today(),s,e:when?s:0,x:o.x.map(e=>({...(easyLeft()&&!when?lighten(e):e),l2:[]})),note:''});S.ask=null;S.w=id;S.cur=0;S.ed=null;S.dr={};shut();render();if(!o.x.length)A.addex();wake()}
const from=id=>{const r=D.routines[id];return r?{n:r.n,c:r.c,r:id,x:r.x}:{n:'Workout',c:'black',x:[]}};
const A={...COACH,
  tab(v){S.tab=v;render()},back,shut(){shut();render()},undo(){const u=undo;$('toast').hidden=true;u?.();render()},
  theme(v){const f=()=>{write('meta','settings',{...cfg(),th:v});render();draw()};if(document.startViewTransition&&!calm.matches)document.startViewTransition(f);else f()},shaker(v){write('meta','settings',{...cfg(),sh:v});render();draw()},settings(){push(sSet)},calc(){push(sPlates(60))},plates(){const s=draft(S.cur);push(sPlates(s.k,s.b,1))},
  plan(v){addPlan(PLANS[v][0],PLANS[v][2])},prog(v){push(sProg(+v))},addprog(v){addPlan(PROGS[v].t,PROGS[v].r)},progs(){push(sProgs)},plans(){push(sPlans)},
  begin(v){begin(from(v))},solo(v){const x=exo(v);begin({n:x.n,c:'orange',x:[ent(v)]})},resume(){S.w=liveW();S.cur=curOf(D.workouts[S.w]);S.dr={};render();toCur();wake()},
  leave(){const w=D.workouts[S.w];if(w?.e&&!count(w)){write('workouts',S.w,null);toast('Nothing logged, so it was not saved')}S.w=null;S.ed=null;S.dr={};sleep();render()},
  cur(v){S.cur=+v;S.ed=null;S.dr={};render();toCur()},
  use(v){const e=D.workouts[S.w].x[v],a=sug(e,exo(e.id)),s=draft(+v);s.k=a.k;s.r=a.r;withBar(s,exo(e.id));render()},
  fine(){const w=D.workouts[S.w],x=w&&exo(w.x[S.cur]?.id);if(!x)return;const on=!fine(x);pref.set('fine-'+x.id,on?'1':'');held=0;turning=null;render();mv(document.querySelector('.log-s .ld'),[{transform:'none'},{transform:'scale(1.05)'},{transform:'none'}],{duration:T.slow,easing:'ease-in-out'});try{navigator.vibrate?.(15)}catch{}toast(on?'Fine tune on: 1 kg steps':'Fine tune off')},
  side(){pref.set('side',side()?'both':'one');render()},
  warm(v){const e=D.workouts[S.w].x[v],x=exo(e.id),s=draft(+v);if(s.w){S.dr[dk(+v)]=S.pre?.k===dk(+v)?S.pre.s:undefined;if(!S.dr[dk(+v)])delete S.dr[dk(+v)];render();return}S.pre={k:dk(+v),s:clone(s)};s.w=1;if(!S.ed&&x.t==='w'&&s.k&&!work(e).length){const q=ramp(x,s.k,e.l2.filter(z=>z.w).length,s.b);s.k=q.k;s.r=q.r;if(s.b>s.k)s.b=s.k}render()},
  drop(v){v=+v;const s=draft(v),e=D.workouts[S.w].x[v],x=exo(e.id);if(s.dr){delete S.dr[dk(v)];render();return}const l=e.l2.filter(q=>!q.w).at(-1);if(!l)return;const st=fine(x)?1:x.i||2.5;Object.assign(s,{...clone(l),ef:undefined},{dr:1,w:0,k:Math.max(barred(x)?l.b||0:0,Math.min(Math.round(l.k*.8/st)*st,Math.max(0,l.k-st)))});if(!D.workouts[S.w].e)mut(w=>{w.ru=0});render()},
  taken(v){v=+v;S.ask=null;const id=S.w,old=clone(D.workouts[id]),e=old.x[v],tr=S.tried??={},k=id+'|'+v;if(tr[k]?.cur!==e.id)tr[k]={l:[]};tr[k].l.push(e.id);const not=[...old.x.map(q=>q.id),...tr[k].l],to=backup(e.id,not,tr[k].l);
    if(!to){delete tr[k];toast('No other '+GRP[exo(e.id).m].toLowerCase()+' exercise fits. Use the menu to pick one');return}
    const x=exo(e.id),y=exo(to),n={...e,...(y.t===x.t?{}:{l:ent(to).l,h:ent(to).h}),id:to,t0:0,l2:[]};delete n.nt;mut(w=>{if(e.l2.length){n.s=Math.max(1,e.s-work(e).length);w.x[v].s=Math.max(1,work(e).length);w.x.splice(v+1,0,n)}else w.x[v]=n});
    if(e.l2.length){S.cur=v+1;delete tr[k];tr[id+'|'+(v+1)]={l:[e.id],cur:to}}else tr[k].cur=to;S.dr={};S.ed=null;render();toast('Swapped to '+y.n,()=>{write('workouts',id,old);S.cur=v;S.dr={};delete tr[k]})},
  sset(v){push(sSuper(+v))},
  sspick(v,i){const n=+v,o=+i;mut(w=>{const t=w.x[o].ss||w.x[n].ss||uid();w.x[o].ss=w.x[n].ss=t});S.dr={};shut();render();toast('Superset set up. Your rest starts once both are done')},
  ssend(v){mut(w=>{const t=w.x[v].ss;delete w.x[v].ss;const l=w.x.filter(e=>e.ss===t);if(l.length<2)l.forEach(e=>delete e.ss)});shut();render();toast('Superset ended')},
  rss(v){v=+v;const f=S.dlg.at(-1),x=f.r.x,a=x[v],b=x[v+1];f.r.n=$('rn').value;if(!b)return;if(a.ss&&a.ss===b.ss){const t=a.ss,up=x.slice(0,v+1).filter(e=>e.ss===t),dn=x.slice(v+1).filter(e=>e.ss===t),n=uid();dn.forEach(e=>e.ss=n);for(const l of[up,dn])if(l.length<2)l.forEach(e=>delete e.ss)}else{const t=a.ss||uid(),o=b.ss;x.forEach(e=>{if(o&&e.ss===o)e.ss=t});a.ss=b.ss=t}draw()},more(v){mut(w=>{w.x[v].s++});render()},
  log(v){v=+v;const s={...draft(v)},w=D.workouts[S.w],e=w.x[v],x=exo(e.id);
    if('wba'.includes(x.t)?!s.r:x.t==='t'?!s.t:!s.t&&!s.d){toast(x.t==='c'?'Add a time or a distance first':x.t==='t'?'Add a time first':'Add your reps first');return}
    sound();if(S.ed){const si=S.ed.si;mut(w=>{s.at=w.x[v].l2[si].at;w.x[v].l2[si]=s});S.ed=null;S.dr={};render();return}
    const rs=restOf(x),n=Date.now();s.at=n;const r0=scoreOf(e.id),g0=tgt(e.id)?.hit;let nm=null;mut(w=>{w.x[v].l2.push(s);w.x[v].t0=0;if(!s.w&&!s.dr)nm=nextMate(w,v);if(!w.e&&cfg().rest&&rs&&!s.w&&!nm?.now){w.ru=n+rs*1000;w.rl=rs}else if(nm?.now)w.ru=0});S.dr={};if(s.w&&S.pre?.k===dk(v))S.dr[dk(v)]=clone(S.pre.s);
    const o=s.w||s.dr?null:pbs(e.id).out[S.w+'|'+v+'|'+(D.workouts[S.w].x[v].l2.length-1)];S.fx='set';S.ask=asks(e,x,s)?{at:n,w:S.w,xi:v,si:D.workouts[S.w].x[v].l2.length-1}:null;if(nm)S.cur=nm.i;render();if(nm||!document.querySelector('.log'))toCur();wake();
    const r1=scoreOf(e.id);if(!g0&&tgt(e.id)?.hit){burst(60);toast(`Target reached. ${x.n}, ${tText(x,D.targets[e.id])}`)}
    else if(r0&&r1&&rank(r1).i>rank(r0).i){burst(50);toast(`Rank up. ${x.n} is now ${rank(r1).n}`)}
    else if(o){const k=Object.keys(o)[0];burst();toast(`Personal best. ${KIND[k]}: ${say(k,o[k])}`)}
    else if(nm)toast(`${nm.now?'Straight to':'Rest, then'} ${exo(D.workouts[S.w].x[nm.i].id).n}`)},
  edset(v){S.ed=S.ed?.si===+v?null:{xi:S.cur,si:+v};S.dr={};render()},
  delset(){S.ask=null;const{xi,si}=S.ed,old=clone(D.workouts[S.w]),id=S.w;mut(w=>w.x[xi].l2.splice(si,1));S.ed=null;S.dr={};render();toast('Set deleted',()=>{write('workouts',id,old);S.dr={}})},
  watch(v){const e=D.workouts[S.w].x[v],x=exo(e.id);if(e.t0){draft(+v).t=Math.round((Date.now()-e.t0)/1000);mut(w=>w.x[v].t0=0)}else mut(w=>w.x[v].t0=Date.now());wake();render()},
  rest(v){const id=liveW();if(id)mut(w=>{if(+v){w.ru=Math.max(Date.now()+1000,w.ru+v*1000);w.rl=Math.max(w.rl+ +v,1)}else w.ru=0},id);tick()},
  step(v,i){const b=$(v),st=+b.dataset.st||step(v.slice(2),S.w?exo(D.workouts[S.w].x[S.cur]?.id):{}),n=val(b.value),d=+i;b.value=num(d>0?n+st:n-st>0?n-st:0).replace(/,/g,'');mv(b,[{transform:`translateY(${d*10}px)`,opacity:.3},{transform:'none',opacity:1}],{duration:T.fast});typed(b)},
  addex(){push(sPick('Add an exercise',id=>{mut(w=>w.x.push({...ent(id),l2:[]}));S.cur=D.workouts[S.w].x.length-1;S.ed=null;S.dr={};shut();render();toCur()}))},
  /* sets already logged stay where they are, and only the ones still to do move across */
  gear(v,q){v=+v;S.ask=null;const e=D.workouts[S.w].x[v],to=twin(e.id);if(!to||exo(e.id).q===q)return;const left=Math.max(1,e.s-work(e).length);let j=[v+1,v-1].find(i=>D.workouts[S.w].x[i]?.id===to);
    mut(w=>{if(j==null){j=v+1;w.x.splice(j,0,{...e,id:to,s:left,t0:0,l2:[]})}else w.x[j].s=Math.max(w.x[j].s,work(w.x[j]).length)+left;
      if(w.x[v].l2.length)w.x[v].s=Math.max(1,work(e).length);else{w.x.splice(v,1);if(j>v)j--}});S.cur=j;S.dr={};S.ed=null;render()},
  rgear(v,q){const f=S.dlg.at(-1),e=f.r.x[v],to=twin(e.id);if(!to||exo(e.id).q===q)return;f.r.n=$('rn').value;e.id=to;draw()},
  exmenu(v){push(sExmenu(+v))},swap(v){v=+v;S.ask=null;push(sPick('Swap for',id=>{mut(w=>{const n={...ent(id),s:w.x[v].s,l2:[],...(w.x[v].ss?{ss:w.x[v].ss}:{})};if(exo(id).t==='c')n.s=1;if(w.x[v].l2.length)w.x.splice(v+1,0,n);else w.x[v]=n});S.cur=D.workouts[S.w].x[v].id===id?v:v+1;S.dr={};S.ed=null;shut();render()}))},
  mus(v){push(sMus(v))},ranksetup(){S.sx=undefined;push(sRankset)},rsx(v){const k=$('rk').value;S.sx=v;draw();$('rk').value=k},
  rkset(){const k=val($('rk').value,300),x=S.sx??cfg().sx;if(k<30){toast('Add your body weight first');return}if(!x){toast('Choose which averages to use');return}if(k!==bwNow())write('body',today(),{...(D.body[today()]||{}),kg:k});write('meta','settings',{...cfg(),sx:x});shut();S.tab='ranks';render()},
  kit(){push(sKit)},
  kitset(v){const c=cfg(),o=c.off.includes(v);write('meta','settings',{...c,off:o?c.off.filter(k=>k!==v):[...c.off,v]});draw();render();toast(KITN[v]+(o?' added back':' removed'),()=>{write('meta','settings',{...cfg(),off:c.off});if(S.dlg.length)draw()})},
  reswap(v,i){const r=clone(D.routines[v]),e=r.x[i],to=alt(e.id,r.x.map(q=>q.id));if(!to)return;const c=x=>x.t==='t'||x.t==='c';r.x[i]=c(exo(to))?{...ent(to),s:e.s}:{...e,id:to};write('routines',v,r);draw();render()},
  kitnew(){const f=sNewex('');f.cb=()=>{draw();render();toast('Added to your exercises')};push(f)},
  nokit(v){v=+v;S.ask=null;const id=S.w,w=D.workouts[id],x=exo(w.x[v].id),old=clone(w),c=cfg(),to=(write('meta','settings',{...c,off:[...c.off,x.st]}),alt(x.id,w.x.map(q=>q.id)));if(to){if(w.x[v].l2.length)mut(w=>w.x.splice(v+1,0,{...ent(to),s:w.x[v].s,l2:[]}));else mut(w=>w.x[v]={...w.x[v],...(exo(to).t===x.t?{}:ent(to)),id:to})}S.dr={};S.ed=null;shut();render();toast(to?'Swapped for '+exo(to).n:KITN[x.st]+' removed',()=>{write('meta','settings',c);write('workouts',id,old);S.dr={}})},
  mv(v,i){v=+v;S.ask=null;const t=v+ +i;mut(w=>{const[e]=w.x.splice(v,1);w.x.splice(t,0,e)});S.cur=S.cur===v?t:S.cur===t?v:S.cur;S.dr={};S.ed=null;shut();render()},
  rmex(v){v=+v;S.ask=null;const id=S.w,old=clone(D.workouts[id]);mut(w=>w.x.splice(v,1));if(S.cur>v||S.cur>=D.workouts[id].x.length)S.cur=Math.max(0,S.cur-1);S.dr={};S.ed=null;shut();render();toast('Exercise removed',()=>{write('workouts',id,old);S.dr={}})},
  hist(v){push(sHist(v))},hk(v){S.dlg.at(-1).hk(v);draw()},exset(v){push(sExset(v))},
  exsave(v){const x=exo(v),o=D.exercises[v]||{n:x.n,m:x.m,t:x.t,i:x.i};write('exercises',v,{...o,n:$('xn')?.value.trim()||o.n,note:$('xo').value.trim(),...($('xr')?{rest:Math.round(val($('xr').value,900))}:{}),...($('xi')?{i:val($('xi').value,100)||x.i}:{})});back();render();toast('Saved')},
  pick(v){S.dlg.at(-1).cb(v)},grp(v){S.dlg.at(-1).g(v)},newex(){push(sNewex(S.dlg.at(-1).name()))},nx(v,i){S.dlg.at(-1).set(i,v)},nxsave(){const f=S.dlg.at(-1),id=f.save();if(!id){toast('Give it a name first');return}S.dlg.pop();(f.cb||S.dlg.at(-1).cb)(id)},
  routine(v){push(sRoutine(v))},rc(v){const f=S.dlg.at(-1);f.r.n=$('rn').value;f.r.c=v;draw()},
  rq(v,i){const f=S.dlg.at(-1),e=f.r.x[v],k=i[1],t=exo(e.id).t,d=(i[0]==='-'?-1:1)*(k!=='s'&&t==='t'?5:1);f.r.n=$('rn').value;e[k]=Math.max(1,Math.min(k==='s'?20:300,e[k]+d));if(e.h<e.l)k==='l'?e.h=e.l:e.l=e.h;if(t==='c')e.h=e.l;draw()},
  rm(v,i){const x=S.dlg.at(-1).r.x;S.dlg.at(-1).r.n=$('rn').value;const[e]=x.splice(+v,1);if(+i)x.splice(+v+ +i,0,e);draw()},
  rad(){const f=S.dlg.at(-1);f.r.n=$('rn').value;push(sPick('Add an exercise',id=>{f.r.x.push(ent(id));back()}))},rsave(){S.dlg.at(-1).save()},rdel(v){const o=D.routines[v];write('routines',v,null);shut();render();toast('Routine deleted',()=>write('routines',v,o))},
  bar(v){const f=S.dlg.at(-1);if(f.set){const s=draft(S.cur);f.bar=s.b=+v;if(s.k<s.b)s.k=s.b;render()}else write('meta','settings',{...cfg(),bar:+v});draw()},plate(v){const c=cfg();v=+v;write('meta','settings',{...c,plates:c.plates.includes(v)?c.plates.filter(p=>p!==v):[...c.plates,v]});draw()},
  set(v){const c=cfg();write('meta','settings',{...c,[v]:c[v]?0:1});draw()},goal(v){const c=cfg();write('meta','settings',{...c,goal:Math.max(1,Math.min(7,c.goal+ +v))});draw();render()},
  async finish(){const id=S.w,w=D.workouts[id];if(!w.x.some(e=>e.l2.length)){toast('Log a set first, or discard the workout below');return}
    const l=Math.max(...w.x.flatMap(e=>e.l2.map(s=>s.at))),n=Date.now(),all=w.x.every(e=>work(e).length>=e.s);mut(w=>{w.e=n-l>72e5?l:n;w.ru=0;w.x=w.x.filter(e=>e.l2.length)});S.w=null;S.dr={};S.ed=null;S.tab='train';sleep();render();
    let tk='';if(hab&&cfg().hab&&!real)try{tk=await hab.tick(D.workouts[id].d)}catch{}render();const g=gains(id);S.fin=1;push(sEnd(id,tk,g,all));finale(g);setTimeout(()=>{if(dlg.open)burst(g?.ups.length||g?.b.l>g?.a.l?70:wPbs(id,D.workouts[id]).length?50:26)},calm.matches?0:T.slow)},
  asr(v){const w=D.workouts[v],id=uid();push(sRoutine());const f=S.dlg.at(-1);f.r.n=w.n==='Workout'?'':w.n;f.r.x=w.x.map(e=>plain(e,w.r));draw()},
  delw(){const id=S.w,o=clone(D.workouts[id]);write('workouts',id,null);S.w=null;S.dr={};S.ed=null;sleep();render();toast(o.e?'Workout deleted':'Workout discarded',()=>write('workouts',id,o))},
  detail(v){push(sDetail(v))},editw(v){S.w=v;S.cur=0;S.ed=null;S.dr={};shut();render()},again(v){const w=D.workouts[v];begin({n:w.n,c:w.c,r:w.r,x:w.x.map(e=>plain(e,w.r))})},
  mon(v){const d=par(S.mon+'-15');d.setMonth(d.getMonth()+ +v);S.mon=key(d).slice(0,7);render()},past(){push(sPast)},pastgo(v){const d=$('pd').value;if(!isD(d)||d>today()){toast('Choose a date up to today');return}begin(from(v),d)},
  mw(v){S.mw=v;render()},bm(v){S.bm=v;const x=document.querySelector('.seg').scrollLeft;render();document.querySelector('.seg').scrollLeft=x},
  measure(){push(sMeasure)},msave(){const o={...(D.body[today()]||{})};for(const k in MEAS){const v=val($('m-'+k).value,999);if(v)o[k]=v;else delete o[k]}if(!Object.keys(o).length&&!D.body[today()]){toast('Fill in at least one');return}write('body',today(),Object.keys(o).length?o:null);shut();render();toast('Saved')},
  pic(v){push(sPic(v))},async picdel(v){const p=D.photos[v];write('photos',v,null);shut();render();try{await ph.del(p.ref)}catch{}toast('Photo deleted')},
  async export(){try{await dl.save({filename:'gym-backup-'+today()+'.json',data:JSON.stringify({app:'gym',v:1,...Object.fromEntries(COLS.filter(c=>c!=='photos').map(c=>[c,D[c]]))})})}catch(e){if(e?.name!=='AbortError'&&!/cancel|declin|dismiss/i.test(e?.code||''))toast('The backup was not saved')}},
  demo(){if(real){D=real;real=null}else{real=D;D=demo()}rev++;S.w=null;S.dr={};S.ed=null;S.tab='train';S.at=null;shut();render()}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)A[b.dataset.a]?.(b.dataset.v??'',b.dataset.i,b)});
/* typing goes straight into the set being logged, without redrawing */
/* only a finger, mouse, wheel or arrow key on the dial changes the weight, never the page putting the dial in place */
let turning=null,held=0,dt=0;
const isDial=e=>e.target.closest?.('.dial'),turn=(d,v)=>{const b=$(d.dataset.f),t=num(Math.max(0,v)).replace(/,/g,'');if(b.value!==t){flick(d,+t>val(b.value)?-1:1);b.value=t;d.setAttribute('aria-valuenow',t);typed(b,1)}};
let press=0;
document.addEventListener('pointerdown',e=>{const d=isDial(e);if(!d||!d.closest('main .zoom'))return;const x=e.clientX,y=e.clientY,stop=()=>{clearTimeout(press);for(const k of['pointerup','pointercancel','pointermove'])document.removeEventListener(k,k==='pointermove'?go:stop,true)},go=q=>{if(Math.hypot(q.clientX-x,q.clientY-y)>8)stop()};
  stop();for(const k of['pointerup','pointercancel','pointermove'])document.addEventListener(k,k==='pointermove'?go:stop,true);press=setTimeout(()=>{stop();A.fine()},500)});
document.addEventListener('contextmenu',e=>{if(isDial(e))e.preventDefault()});
const settle=()=>{clearTimeout(dt);dt=setTimeout(()=>{if(held)return;turning=null;if(late&&!typing()){late=false;soft()}},180)};
document.addEventListener('scroll',e=>{const d=e.target;if(d!==turning)return;turn(d,Math.round(d.scrollLeft/TICK)*d.dataset.st);settle()},true);
document.addEventListener('touchstart',e=>{const d=isDial(e);if(d){turning=d;held=1}},{passive:true});
for(const k of['touchend','touchcancel'])document.addEventListener(k,()=>{if(turning){held=0;settle()}});
document.addEventListener('wheel',e=>{const d=isDial(e);if(d&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){turning=d;settle()}},{passive:true});
document.addEventListener('pointerdown',e=>{const d=isDial(e);if(!d||e.pointerType!=='mouse')return;const x=e.clientX,at=d.scrollLeft;turning=d;held=1;d.setPointerCapture(e.pointerId);d.classList.add('drag');
  const mv=q=>{d.scrollLeft=at+x-q.clientX},up=()=>{held=0;d.classList.remove('drag');d.removeEventListener('pointermove',mv);if(d.scrollLeft!==at)d.scrollLeft=Math.round(d.scrollLeft/TICK)*TICK;settle()};d.addEventListener('pointermove',mv);d.addEventListener('pointerup',up,{once:true});d.addEventListener('pointercancel',up,{once:true})});
document.addEventListener('keydown',e=>{const d=isDial(e),k={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];if(!d||!k)return;e.preventDefault();turn(d,val($(d.dataset.f).value)+k*d.dataset.st);seat(d)});
function typed(b,own){if(!own&&$('d-'+b.id))seat($('d-'+b.id));const id=b.id;if(id==='pt'){S.dlg.at(-1).t(val(b.value,1000));return}if(!id.startsWith('f-')||!S.w)return;const f=id.slice(2),s=draft(S.cur),x=exo(D.workouts[S.w].x[S.cur].id),v=val(b.value);
  if(f==='bar'||f==='pl'){const p=val($('f-pl').value);s.b=val($('f-bar').value,500);s.k=Math.round((s.b+p*(side()?2:1))*100)/100;$('tot').textContent=num(s.k)}else   if(f==='m')s.t=Math.round(v)*60+s.t%60;else if(f==='s')s.t=x.t==='c'?Math.floor(s.t/60)*60+Math.min(59,Math.round(v)):Math.round(v);else s[f]=f==='r'?Math.round(v):v;const u=document.querySelector('.tip button');if(u){const e=D.workouts[S.w].x[S.cur];u.hidden=sug(e,x)?.k===s.k}}
document.addEventListener('input',e=>{const t=e.target;if(t.id==='pq')S.dlg.at(-1).q(t.value);else if(t.closest('.st'))typed(t)});
document.addEventListener('focusin',e=>{if(e.target.matches('.st input'))setTimeout(()=>e.target.select?.(),0)});
document.addEventListener('keydown',e=>{const c=e.target.closest?.('.ch');if(c&&/Arrow(Left|Right)/.test(e.key)){e.preventDefault();c.show(c.at+(e.key==='ArrowLeft'?-1:1))}else if(e.key==='Enter'&&e.target.matches('.st input'))e.target.blur()});
document.addEventListener('change',async e=>{const t=e.target;
  if(t.id==='wn')mut(w=>w.note=t.value.slice(0,2000));
  else if(t.id==='wd'){if(isD(t.value)&&t.value<=today()){mut(w=>{const g=w.e-w.s,o=new Date(w.s),n=par(t.value);n.setHours(o.getHours(),o.getMinutes());w.d=t.value;w.s=+n;w.e=w.s+g});render()}}
  else if(t.id==='pf'&&t.files[0]){const f=t.files[0];toast('Saving your photo');try{const b=await shrink(f),ref=await ph.add(b);write('photos',uid(),{d:today(),ref,at:Date.now()});t.blur();render();toast('Photo saved')}catch{toast('That photo could not be saved')}}
  else if(t.id==='bf'&&t.files[0]){try{const o=JSON.parse(await t.files[0].text());if(o.app!=='gym')throw 0;let n=0;for(const c of COLS)if(c!=='photos'&&o[c]&&typeof o[c]==='object')for(const id of Object.keys(o[c]))if(/^[\w-]{1,80}$/.test(id)&&o[c][id]&&typeof o[c][id]==='object'){write(c,id,o[c][id]);if(c==='workouts')n++}t.blur();shut();render();toast(pl(n,'workout')+' loaded')}catch{toast('That is not a gym backup file')}}});
async function shrink(f){const u=URL.createObjectURL(f);try{const i=new Image;i.src=u;await i.decode();const q=Math.min(1,1400/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=i.naturalWidth*q;c.height=i.naturalHeight*q;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return await new Promise((r,j)=>c.toBlob(b=>b?r(b):j(),'image/jpeg',.84))}finally{URL.revokeObjectURL(u)}}

/* ---------- example data, kept apart from the real log and never saved ---------- */
function demo(){
  const o=Object.fromEntries(COLS.map(c=>[c,{}])),t=today(),R=[...PLANS[3][2]];let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
  R.forEach((r,i)=>o.routines['r'+i]=NORM.routines({n:r[0],c:r[1],o:i,x:r[2]}));
  const base={'bench-press':[55,2.5],'overhead-press':[32.5,2.5],'incline-dumbbell-press':[18,2],'lateral-raise':[7,1],'triceps-pushdown':[20,2.5],'barbell-row':[50,2.5],'lat-pulldown':[45,5],'seated-cable-row':[45,5],'face-pull':[15,2.5],'dumbbell-curl':[10,1],'squat':[70,2.5],'romanian-deadlift':[60,2.5],'leg-press':[110,10],'lying-leg-curl':[30,5],'standing-calf-raise':[50,5]},st={};
  let n=0;for(let k=add(t,-83);k<t;k=add(k,1)){const d=(par(k).getDay()+6)%7,s=+par(k)+6*36e5;
    if([0,2,4].includes(d)&&rnd()>.08){const r=R[n%3];o.workouts['d'+k]=NORM.workouts({n:r[0],c:r[1],r:'r'+n%3,d:k,s,e:s+(48+rnd()*20)*6e4,x:r[2].map(e=>{const q=st[e.id]??={k:base[e.id][0],r:e.l};const l=[0,1,2].map(i=>({k:q.k,r:Math.max(1,q.r-(i===2&&rnd()>.5?1:0)),at:s,ef:q.r>=e.h?1+(rnd()>.4):rnd()>.7?3:2}));if(l.every(z=>z.r>=e.h)){q.k+=base[e.id][1];q.r=e.l}else q.r=Math.min(e.h,q.r+1+(rnd()>.55?1:0));return{...e,l2:l}})});n++}
    if(d===5&&rnd()>.15){const w=gap(add(t,-83),k)/7;o.workouts['c'+k]=NORM.workouts({n:'Run',c:'orange',d:k,s,e:s+2e6,x:[{id:'run',s:1,l:25,h:25,l2:[{d:Math.round((3+w*.2)*10)/10,t:Math.round((3+w*.2)*(372-w*4)),at:s}]}]})}
    if(d===0)o.body[k]={kg:Math.round((82.4-gap(add(t,-83),k)*.028+rnd()*.7)*10)/10,...(par(k).getDate()<8?{waist:Math.round((90-gap(add(t,-83),k)*.03)*2)/2}:{})}}
  o.targets['bench-press']=NORM.targets({k:Math.ceil(st['bench-press'].k*1.12/5)*5,r:3,by:add(t,60),s:add(t,-30),v:st['bench-press'].k});o.targets['run']=NORM.targets({d:10,by:add(t,75),s:add(t,-30),v:4});
  o.meta.settings=NORM.meta({...SET0,sx:'m'});return clean(o)}

/* ---------- start ---------- */
render();
(async()=>{
  const slow=setTimeout(()=>{S.slow=true;if(!ready())render()},10000);
  try{db=await window.claude?.use('db')}catch{}
  if(!db){clearTimeout(slow);S.err='Your workouts can’t be reached here. Open this page while signed in to Claude.';render();return}
  for(const c of COLS)db.collection(c).onSnapshot(s=>{take(c,s);if(ready())clearTimeout(slow)},()=>{if(!ready())S.err='Your workouts could not be loaded. Close this and open it again.';soft()});
  try{dl=await claude.use('downloads')}catch{}
  try{ph=await claude.use('photos');if(!ph){const a=await claude.use('assets');if(a)ph={add:async b=>(await a.upload(b)).id,url:async r=>/^[\w-]+$/.test(r)?'/_blob/'+r:'',del:r=>a.delete(r)}}}catch{}
  try{hab=await claude.use('habits')}catch{}
  if(ready())soft()})();
}
