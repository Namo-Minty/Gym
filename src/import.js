/* ---------- bringing workouts in from another app ----------
   Strong, Hevy, FitNotes and Fitbod all give one line for each set, under different headings. So does this app */
const IMCOL={date:'date starttime startdate workoutdate',end:'endtime',title:'workoutname title workout routinename',ex:'exercisename exercisetitle exercise',ord:'setorder set',kind:'settype type iswarmup',kg:'weightkg weightkgs',lb:'weightlb weightlbs',wt:'weight',wu:'weightunit',reps:'reps',pt:'partialreps',le:'leftreps',ri:'rightreps',
  km:'distancekm',mi:'distancemiles distancemi',m:'distancem distancemeters distancemetres',dist:'distance',du:'distanceunit',sec:'seconds durationseconds durations time timeseconds',len:'duration durationsec',inc:'incline',cat:'category muscle',note:'workoutnotes description workoutnote',cm:'comment notes exercisenotes note'};
/* rows of cells, whatever stands between them */
function csvRows(s){s=s.replace(/^\ufeff/,'');const head=s.slice(0,(s+'\n').search(/[\r\n]/)),sep=[',',';','\t'].map(c=>[c,head.split(c).length]).sort((a,b)=>b[1]-a[1])[0][0],out=[];let r=[],c='',q=false;
  for(let i=0;i<s.length;i++){const z=s[i];if(q){if(z!=='"')c+=z;else if(s[i+1]==='"'){c+=z;i++}else q=false}else if(z==='"'&&!c)q=true;else if(z===sep){r.push(c);c=''}else if(z==='\n'||z==='\r'){if(z==='\r'&&s[i+1]==='\n')i++;r.push(c);c='';if(r.some(Boolean))out.push(r);r=[]}else c+=z}
  r.push(c);if(r.some(Boolean))out.push(r);return out}
const MON='jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
/* the date and time a row was done, or null. us says whether 3/4 is the 4th of March */
function whenOf(s,us){const t=s.match(/(\d{1,2}):(\d\d)(?::(\d\d))?\s*([ap]m)?/i),b=t?s.slice(0,t.index):s;let y,m,d,q;
  if(q=b.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/))[,y,m,d]=q;else if(q=b.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d\d\b)/)){[,d,m,y]=q;if(us)[d,m]=[m,d]}
  else if(q=b.match(/(\d{1,2})\s+([a-z]{3})[a-z]*\.?,?\s+(\d{4})/i)){[,d,m,y]=q;m=MON.indexOf(m.toLowerCase())+1}else if(q=b.match(/([a-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})/i)){[,m,d,y]=q;m=MON.indexOf(m.toLowerCase())+1}else return null;
  y=+y<100?+y+2000:+y;let h=t?+t[1]:12;if(t?.[4])h=h%12+(/p/i.test(t[4])?12:0);const o=new Date(y,m-1,+d,h,t?+t[2]:0,t?+(t[3]||0):0);return y>1970&&o.getMonth()===m-1&&o.getDate()===+d?{at:+o,d:`${y}-${p2(+m)}-${p2(+d)}`,timed:!!t}:null}
/* 1:30 or 0:01:30, 90, or 1h 30m, in seconds */
const secsOf=s=>{s=String(s||'').trim();if(/:/.test(s))return s.split(':').reduce((a,b)=>a*60+(+b||0),0);const q=[...s.matchAll(/([\d.]+)\s*(h|m|s)/gi)];return q.length?q.reduce((a,z)=>a+z[1]*{h:3600,m:60,s:1}[z[2].toLowerCase()],0):+s||0};

/* ---------- finding which exercise a name from elsewhere means ---------- */
const IMKIT={barbell:'barbell',dumbbell:'dumbbell',cable:'cable',machine:'machine',smith:'Smith machine',plate:'plate-loaded',ez:'EZ bar',trx:'TRX',suspension:'TRX',bodyweight:'bodyweight',kettlebell:'kettlebell'};
const imWords=t=>words(t.toLowerCase().replace(/\bdb\b/g,'dumbbell').replace(/\bbb\b/g,'barbell').replace(/\bkb\b/g,'kettlebell').replace(/\bflyes?\b|\bflies\b/g,'fly').replace(/\b(push|press)[ -]?ups?\b/g,'pressup').replace(/\b(pull|chin|sit|step|muscle)[ -]?ups?\b/g,'$1up').replace(/\b(pull|push|press)[ -]?downs?\b/g,(m,a)=>a==='pull'?'pulldown':'pushdown').replace(/\bone\b|\bunilateral\b/g,'single').replace(/\btriceps\b/g,'tricep').replace(/\bbiceps\b/g,'bicep').replace(/\bt[ -]bar\b/g,'tbar').replace(/skull ?crushers?/g,'skullcrusher').replace(/\bromanian deadlift\b/g,'rdl').replace(/\be-?z[ -]?(bar)?\b/g,'ez ').replace(/smith machine/g,'smith').replace(/plate[ -]loaded/g,'plate').replace(/close[ -]grip|narrow[ -]grip/g,'narrow').replace(/wide[ -]grip/g,'wide')).filter(w=>!/^(the|with|and|a|on|to|using|weighted|grip|v|standing|flat)$/.test(w));
const keyOf=l=>[...new Set(l)].sort().join(' ');
/* common names in the other apps that share no words with ours, or that could mean two things. Written as their app writes them */
const IMSAME=`bench-press|bench press;chest press barbell
machine-chest-press|chest press machine;iso lateral chest press machine;seated chest press machine;chest press
incline-chest-press-machine|incline chest press machine;iso lateral incline press
incline-bench-press|incline bench press barbell;incline press barbell
incline-dumbbell-press|incline bench press dumbbell
decline-bench-press|decline bench press barbell
pec-deck|chest fly machine;pec deck machine;butterfly pec deck;chest fly;butterfly
dumbbell-fly|chest fly dumbbell
cable-fly|cable fly crossover;cable crossover;chest fly cable;seated chest fly cable
incline-dumbbell-fly|incline chest fly dumbbell
low-to-high-cable-fly|low cable fly crossovers;low cable crossover
high-to-low-cable-fly|high cable fly crossovers
dips|chest dip;tricep dip;chest dip weighted;dip
press-ups|push up
assisted-pull-up|pull up assisted;chin up assisted;pull up machine
assisted-dip|chest dip assisted;tricep dip assisted;dip assisted
barbell-row|bent over row barbell;bent over row;pendlay row barbell
dumbbell-row|bent over row dumbbell;bent over one arm row dumbbell;one arm dumbbell row
seated-cable-row|seated row cable;seated cable row v grip cable;seated cable row bar grip;low row cable
wide-grip-cable-row|seated row wide grip cable;seated cable row bar wide grip
machine-row|seated row machine;row machine;iso lateral row machine
t-bar-row|t bar row
chest-supported-row|incline row dumbbell;chest supported incline row dumbbell
lat-pulldown|lat pulldown cable;lat pulldown machine;wide grip lat pulldown;lat pulldown wide grip
close-grip-lat-pulldown|lat pulldown close grip cable;lat pulldown narrow grip
reverse-grip-lat-pulldown|lat pulldown underhand cable;reverse grip lat pulldown cable;lat pulldown reverse grip
single-arm-lat-pulldown|lat pulldown single arm cable;single arm lat pulldown
straight-arm-pulldown|straight arm lat pulldown cable;lat pushdown;rope straight arm pulldown
back-extension|back extension hyperextension;hyperextension;back extension machine;back extension weighted hyperextension
overhead-press|overhead press barbell;strict military press barbell;military press;standing military press barbell;ohp;shoulder press barbell
seated-barbell-shoulder-press|seated overhead press barbell;seated shoulder press barbell
dumbbell-shoulder-press|overhead press dumbbell;seated overhead press dumbbell;shoulder press dumbbell;seated dumbbell press
machine-shoulder-press|shoulder press machine plates;seated shoulder press machine;overhead press machine
smith-machine-shoulder-press|overhead press smith machine
lateral-raise|lateral raise dumbbell;lateral raise;side lateral raise;seated lateral raise dumbbell
cable-lateral-raise|single arm lateral raise cable
reverse-fly|reverse fly dumbbell;rear delt reverse fly dumbbell;chest supported reverse fly dumbbell
reverse-fly-machine|reverse fly machine;rear delt reverse fly machine;rear delt fly machine
cable-rear-delt-fly|reverse fly cable;rear delt reverse fly cable;rear delt fly cable
face-pull|face pull cable
dumbbell-front-raise|front raise dumbbell
barbell-shrugs|shrug barbell
barbell-curl|bicep curl barbell;curl barbell
dumbbell-curl|bicep curl dumbbell;curl dumbbell;bicep curl
cable-curl|bicep curl cable
bicep-curl-machine|bicep curl machine;preacher curl machine
ez-bar-curl|bicep curl ez bar;ez bar bicep curl;curl ez bar
hammer-curl|hammer curl dumbbell
rope-hammer-curl|hammer curl cable;rope cable curl
preacher-curl|preacher curl barbell;preacher curl ez bar
incline-dumbbell-curl|incline curl dumbbell;seated incline curl dumbbell
triceps-pushdown|tricep pushdown cable straight bar;tricep rope pushdown;tricep pushdown;tricep pressdown;cable push down
single-arm-tricep-pushdown|single arm tricep pushdown cable
overhead-triceps-extension|tricep extension cable;overhead tricep extension cable;cable overhead tricep extension
dumbbell-overhead-tricep-extension|tricep extension dumbbell;overhead tricep extension dumbbell;seated tricep press
tricep-extension-machine|tricep extension machine;seated dip machine
skull-crushers|skullcrusher barbell;skullcrusher;lying tricep extension barbell;skullcrusher ez bar
dumbbell-tricep-kickback|tricep kickback dumbbell
cable-tricep-kickback|tricep kickback cable
squat|squat barbell;full squat;back squat barbell
bodyweight-squat|squat bodyweight;air squat
hack-squat|hack squat machine;hack squat
leg-press|leg press machine;leg press horizontal machine;seated leg press machine;leg press
degree-leg-press|leg press 45 degrees;sled leg press
single-leg-press|single leg press machine
leg-extension|leg extension machine
lying-leg-curl|lying leg curl machine;lying leg curl
seated-leg-curl|seated leg curl machine;leg curl machine;leg curl
bulgarian-split-squat|bulgarian split squat dumbbell;bulgarian split squat
lunges|lunge dumbbell;walking lunge dumbbell;lunge;walking lunge
barbell-lunges|lunge barbell
reverse-lunge|reverse lunge dumbbell
romanian-deadlift|romanian deadlift barbell;straight leg deadlift;stiff leg deadlift barbell
trap-bar-deadlift|deadlift trap bar;hex bar deadlift
hip-thrust|hip thrust barbell
glute-drive-machine|hip thrust machine
glute-bridge|glute bridge barbell
hip-abduction|hip abductor machine;hip abduction machine
seated-hip-adduction|hip adductor machine;hip adduction machine
cable-kickback|glute kickback cable;standing cable glute kickbacks
glute-kickback-machine|glute kickback machine;rear kick machine
standing-calf-raise|standing calf raise machine;calf raise machine;standing calf raise;calf raise
seated-calf-raise|seated calf raise machine;seated calf raise plate loaded
leg-press-calf-raise|calf press on leg press;calf press machine;calf press on seated leg press
smith-machine-calf-raise|standing calf raise smith machine;standing calf raise smith
crunches|crunch
ab-crunch-machine|crunch machine;ab crunch machine
cable-crunch|crunch cable;kneeling cable crunch
ab-wheel|ab wheel rollout
hanging-leg-raise|hanging leg raise;hanging knee raise;knee raise captains chair
lying-leg-raise|lying leg raise;leg raise
cable-woodchop|cable wood chop;cable twist
farmer-s-walk|farmers walk;farmer carry
run|running;running outdoor;outdoor run;jogging
treadmill|running treadmill;treadmill run;running machine
walk|walking;outdoor walking;hiking
incline-walk|incline treadmill walk;treadmill incline walk
cycle|cycling;cycling outdoor;biking
exercise-bike|cycling indoor;stationary bike;spinning;air bike;indoor cycling
rowing-machine|rowing machine;rowing;rower
cross-trainer|elliptical machine;elliptical trainer;elliptical
stair-climber|stair machine;climbing machine;stair stepper;stairmaster;stair machine steps
swim|swimming
skipping|jump rope;skipping rope`.split('\n').map(l=>l.split('|'));
let imIdx=null;
function imFind(name){
  if(!imIdx){const sure={},k={};for(const[id,l]of IMSAME)if(Object.hasOwn(LIB,id))for(const n of l.split(';'))sure[keyOf(imWords(n))]??=id;
    for(const own of[1,0])for(const x of Object.values(LIB)){const g=Object.keys(IMKIT).find(q=>IMKIT[q]===x.q);for(const n of own?[x.n]:Object.hasOwn(GUIDE,x.id)?GUIDE[x.id].a.split(','):[]){const w=imWords(n);if(!own&&w.length<2)continue;if(own)sure[keyOf(w)]??=x.id;else k[keyOf(w)]??=x.id;if(g)k[keyOf([...w,g])]??=x.id}}imIdx={sure,k}}
  const mine=Object.keys(D.exercises).find(i=>D.exercises[i].own&&slug(D.exercises[i].n)===slug(name));if(mine)return mine;
  const w=imWords(name),at=l=>imIdx.sure[keyOf(l)]||imIdx.k[keyOf(l)];let id=at(w);if(id)return id;
  /* the same movement on other kit */
  const g=Object.keys(IMKIT).find(q=>w.includes(q)),base=w.filter(q=>q!==g);if(g&&base.length){const b=at(base);if(b&&exo(b).q===IMKIT[g])return b;const f=b&&famOf(b),t=f&&f.l.find(i=>exo(i).q===IMKIT[g]);if(t)return t}
  return null}
const MGUESS=[[/wrist|forearm|grip|pinch/,'forearms'],[/calf|calves/,'calves'],[/adduct|inner thigh/,'adductors'],[/abduct|glute|hip|kickback(?!.*tri)/,'glutes'],[/leg curl|hamstring|romanian|stiff|nordic/,'hamstrings'],[/squat|lunge|leg|quad|step.?up|box jump/,'quads'],[/tricep|skull|push.?down|dip/,'triceps'],[/curl|bicep/,'biceps'],[/shrug|trap/,'traps'],[/shoulder|overhead|raise|delt|arnold|face pull|upright|clean|snatch|jerk/,0],[/bench|chest|pec|fly|push.?up|press/,1],[/row|pull|lat|back|deadlift|chin/,2],[/./,'core']];
const mGuess=t=>{const q=MGUESS.find(g=>g[0].test(t))[1];return q===0?deltOf(t):q===1?pecOf(t):q===2?backOf(t):q};

/* ---------- reading the file ----------
   Answers what was found, before anything is matched or saved, or null if it isn't a list of sets */
function imRead(s){
  const R=csvRows(s);if(R.length<2)return null;const H=R[0].map(h=>h.toLowerCase().replace(/[^a-z]/g,'')),C={};
  for(const k in IMCOL)for(const n of IMCOL[k].split(' ')){const i=H.indexOf(n);if(i>=0){C[k]=i;break}}
  if(C.date==null||C.ex==null||C.reps==null&&C.sec==null&&C.dist==null)return null;
  const at=(r,k)=>C[k]==null?'':(r[C[k]]??'').trim(),f=(r,k)=>{const v=parseFloat(at(r,k).replace(/^(-?\d+),(\d+)$/,'$1.$2').replace(/,/g,''));return v>0&&isFinite(v)?v:0};
  const sl=R.slice(1).map(r=>at(r,'date').match(/^(\d{1,2})[-/.](\d{1,2})[-/.]/)).filter(Boolean),us=sl.some(q=>+q[2]>12)&&!sl.some(q=>+q[1]>12),G=new Map;let bad=0,lifts=0,plain=0;
  for(const r of R.slice(1)){const o=at(r,'ord').toLowerCase();if(/timer|note/.test(o))continue;const w=whenOf(at(r,'date'),us),ex=at(r,'ex').replace(/^'(?=[=+\-@])/,'').slice(0,60);if(!w||!ex||w.d>today()){bad++;continue}
    const kind=(at(r,'kind')+' '+(/^\d*$/.test(o)?'':o)).toLowerCase(),wu=at(r,'wu').toLowerCase(),lb=C.lb!=null&&f(r,'lb')>0||/lb/.test(wu),raw=f(r,'kg')||f(r,'lb')||f(r,'wt');if(raw)lifts++;if(raw&&C.kg==null&&C.lb==null&&!/kg|lb/.test(wu))plain++;
    const du=at(r,'du').toLowerCase(),d0=f(r,'dist'),d=f(r,'km')||f(r,'mi')*1.609344||f(r,'m')/1e3||(/mi/.test(du)?d0*1.609344:/^k/.test(du)?d0:/^m/.test(du)?d0/1e3:/^(ft|feet)/.test(du)?d0*.0003048:/^y/.test(du)?d0*.0009144:d0);
    const t=at(r,'title').slice(0,60),key=w.at+'|'+t,g=G.get(key)||{...w,t,len:secsOf(at(r,'len')),end:whenOf(at(r,'end'),us)?.at||0,note:at(r,'note').slice(0,500),x:[]};G.set(key,g);
    let e=g.x.find(e=>e.n===ex);if(!e)g.x.push(e={n:ex,c:at(r,'cat'),l:[]});const le=f(r,'le'),ri=f(r,'ri');
    e.l.push({raw,lb,r:Math.round(f(r,'reps')),t:Math.round(C.sec==null?0:secsOf(at(r,'sec'))),d:Math.round(d*100)/100,g:f(r,'inc'),pt:f(r,'pt'),...(le&&ri?{lr:[le,ri]}:{}),w:/warm|true|^\s*w\s*$/.test(kind)?1:0,dr:/drop|^\s*d\s*$/.test(kind)?1:0,f:/fail|^\s*f\s*$/.test(kind)?1:0})}
  const names=new Map;for(const g of G.values())for(const e of g.x){const q=names.get(e.n)||{n:e.n,c:e.c,sets:0,l:[]};q.sets+=e.l.length;q.l.push(...e.l);names.set(e.n,q)}
  if(!G.size)return null;
  for(const q of names.values()){q.t=q.l.some(s=>s.d)||/cardio/i.test(q.c)?'c':q.l.some(s=>s.raw&&s.r)?'w':q.l.some(s=>s.r)?'b':'t';q.id=imFind(q.n);if(q.id&&!fits(exo(q.id).t,q.l))q.id=TWIN[q.id]&&fits(exo(TWIN[q.id]).t,q.l)?TWIN[q.id]:null}
  return{g:[...G.values()].sort((a,b)=>a.at-b.at),names,bad,ask:plain>0,lb:0}}
/* whether the numbers in the file mean something for that kind of exercise */
const fits=(t,l)=>l.some(s=>'wba'.includes(t)?s.r:t==='c'?s.t||s.d:s.t);
/* what would be added, and what is here already. A session counts as here if its day has one with the same exercises, weights and reps */
function imPlan(I){
  const add=[],own={},kg=s=>Math.round((s.lb||I.lb?s.raw*.45359237:s.raw)*100)/100,sig=x=>x.map(e=>e.id+':'+e.l2.map(s=>[+s.k.toFixed(1),s.r,s.t,s.d].join()).join(' ')).sort().join('|'),by={};for(const w of done())(by[w.d]??=[]).push(sig(w.x));let here=0,sets=0;
  for(const q of I.names.values())if(!q.id){const id='imp-'+(slug(q.n)||'x')+'-'+hash(q.n);own[q.n]=[id,{n:q.n,m:q.t==='c'?'cardio':mGuess((q.n+' '+q.c).toLowerCase()),t:q.t,i:2.5,own:1}]}
  for(const g of I.g){const x=[];for(const e of g.x){const q=I.names.get(e.n),id=q.id||own[e.n][0],t=q.id?exo(id).t:q.t,l=e.l.filter(s=>fits(t,[s])).map(s=>({k:'wba'.includes(t)?kg(s):0,r:'wba'.includes(t)?s.r:0,t:'wba'.includes(t)?0:s.t,d:t==='c'?s.d:0,w:s.w,at:0,...(s.dr&&t==='w'?{dr:1}:{}),...(s.f&&!s.w?{f:1,ef:3}:{}),...(s.pt?{pt:s.pt}:{}),...(s.lr?{lr:s.lr}:{}),...(t==='c'&&s.g?{g:s.g}:{})}));if(!l.length)continue;
      const was=x.find(z=>z.id===id);if(was){was.l2.push(...l);was.s=Math.min(20,work(was).length||1);continue}const r=l.filter(s=>!s.w).map(s=>s.r||s.t||0);x.push({id,s:Math.min(20,l.filter(s=>!s.w&&!s.dr).length||1),l:Math.min(999,t==='c'?Math.round(Math.max(0,...r)/60):Math.min(...r,999)),h:Math.min(999,t==='c'?Math.round(Math.max(0,...r)/60):Math.max(0,...r)),l2:l})}
    if(!x.length)continue;const id='imp-'+hash(g.at+'|'+g.t),n=x.reduce((a,e)=>a+e.l2.length,0);if(D.workouts[id]||(by[g.d]||[]).includes(sig(x))){here++;continue}
    const len=g.end>g.at?g.end-g.at:g.len*1e3;sets+=n;add.push(['workouts',id,{n:g.t||'Workout',c:'black',r:'',d:g.d,s:g.at,e:g.at+(len>0&&len<432e5?len:1e3),note:g.note,x}])}
  const used=new Set(add.flatMap(q=>q[2].x.map(e=>e.id)));return{add,sets,here,own:Object.values(own).filter(q=>used.has(q[0])&&!D.exercises[q[0]]).map(q=>['exercises',...q])}}
const hash=s=>{let a=5381,b=52711;for(const c of String(s)){a=a*33^c.charCodeAt(0);b=b*31^c.charCodeAt(0)}return(a>>>0).toString(36)+(b>>>0).toString(36)};

const sOther=()=>()=>dh('Other apps')+`<div class="sh"><div><h3>Bring workouts in</h3><p class="dim" style="margin:4px 0 12px">Export them from your old app, then choose that file here. You see what’s in it before anything is added.</p><div class="acts"><span class="fpk"><button class="solid" data-a="pickf" tabindex="-1" aria-hidden="true">Choose the file</button><input type="file" id="cf" aria-label="Choose the file from your old app" accept=".csv,.txt,text/csv,text/plain,text/comma-separated-values,application/vnd.ms-excel,application/octet-stream"></span></div></div>
  <div><h3>Where to find it</h3><dl class="stp"><dt>Strong</dt><dd>Settings, then Export Strong Data</dd><dt>Hevy</dt><dd>Profile, Settings, Export &amp; Import Data, then Export Workouts</dd><dt>FitNotes</dt><dd>Settings, Spreadsheet Export, then Workout Data</dd><dt>Fitbod</dt><dd>Settings, then Export Workout Data</dd></dl><p class="dim" style="font-size:15px;margin-top:8px">Save it to Files if your phone asks where to send it. Other apps can work too, if their CSV has a date, an exercise and reps on each line.</p></div>
  ${dl&&done().length?`<div><h3>Take workouts out</h3><p class="dim" style="margin:4px 0 12px">A spreadsheet with a line for every set. To move to a new phone, use a backup instead.</p><button class="quiet" data-a="csv">${svg('share')}Export as a spreadsheet</button></div>`:''}</div>`;
const sImport=I=>{const f=()=>{const p=f.p??=imPlan(I),l=[...I.names.values()].sort((a,b)=>!!a.id-!!b.id||b.sets-a.sets),no=l.filter(q=>!q.id),d=p.add.map(q=>q[2].d),row=q=>`<button class="li" data-a="impick" data-v="${esc(q.n)}"><span class="t"><strong>${esc(q.n)}</strong><span>${q.id?slug(exo(q.id).n)===slug(q.n)?'Same name here':'Goes in '+esc(exo(q.id).n):'New exercise for '+GRP[q.t==='c'?'cardio':mGuess((q.n+' '+q.c).toLowerCase())].toLowerCase()}</span></span><b>${q.id?'Change':'Match'}</b></button>`;
    return dh('Bring workouts in')+`<div class="sh"><div><h3>${p.add.length?`${pl(p.add.length,'workout')}, ${pl(p.sets,'set')}`:'Nothing new to add'}</h3><p class="dim">${p.add.length?(d[0]===d.at(-1)?fd(d[0],{day:'numeric',month:'short',year:'numeric'}):`From ${fd(d[0],{day:'numeric',month:'short',year:'numeric'})} to ${fd(d.at(-1),{day:'numeric',month:'short',year:'numeric'})}`)+'. ':''}${p.here?`${pl(p.here,'workout')} ${p.here===1?'is':'are'} here already and won’t be added twice. `:''}${I.bad?`${pl(I.bad,'line')} could not be read and will be left out.`:''}</p></div>
    ${I.ask?`<div><h3 style="margin-bottom:8px">The weights in the file are in</h3><div class="seg">${[['0','Kilograms'],['1','Pounds']].map(u=>`<button data-a="imunit" data-v="${u[0]}" aria-pressed="${I.lb===+u[0]}">${u[1]}</button>`).join('')}</div></div>`:''}
    ${p.add.length?`<button class="solid wide" data-a="imgo">Add ${pl(p.add.length,'workout')}</button>`:''}
    ${no.length?`<div><h3>${pl(no.length,'exercise')} not in this app</h3><p class="dim">They are added under their own names, unless you match them to one here.</p>${no.map(row).join('')}</div>`:''}
    ${l.length>no.length?`<details class="imd"><summary>${pl(l.length-no.length,'exercise')} matched. Check them</summary>${l.slice(no.length).map(row).join('')}</details>`:''}</div>`};
  f.I=I;return f};
/* many things at once. On the phone it is one save, so a full phone leaves everything as it was */
async function writeAll(l){const was=l.map(([c,id])=>[c,id,D[c][id]]),put=(c,id,v)=>{if(v)D[c][id]=clean(NORM[c](v));else delete D[c][id]};
  if(real||!db?.many){for(const q of l)write(...q);return was}
  for(const q of l)put(...q);rev++;try{await db.many(l.map(([c,id])=>[c+'/'+id,D[c][id]||null]));return was}catch{for(const q of was)if(q[2])D[q[0]][q[1]]=q[2];else delete D[q[0]][q[1]];rev++;return null}}
const IMA={
  other(){push(sOther())},imunit(v){const f=S.dlg.at(-1);f.I.lb=+v;f.p=null;draw()},
  impick(n){const f=S.dlg.at(-1),q=f.I.names.get(n);push(sPick('Match '+esc(n),id=>{S.dlg.pop();if(!fits(exo(id).t,q.l)&&TWIN[id])id=TWIN[id];if(!fits(exo(id).t,q.l)){draw();toast('That one records something else');return}q.id=id;f.p=null;draw()}))},
  async imgo(){const f=S.dlg.at(-1),p=f.p;if(f.busy)return;f.busy=1;const was=await writeAll([...p.own,...p.add]);if(!was){f.busy=0;qBox('There isn’t room on this phone','Nothing was added. Free some space, or take older workouts out of the file and try again.',[['OK',()=>{}]]);return}
    shut();render();toast(pl(p.add.length,'workout')+' added',async()=>{await writeAll(was);render();toast('They were taken out again')},12e3)}};
