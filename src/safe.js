/* ---------- a question before something that is hard to take back ----------
   Each answer is [label, what it does, red or not]. The first is the safe one.
   It sits in its own small box on top, so a half-filled form behind it is left as it was. Tapping outside or going back answers nothing. */
const qst=$('qst'),qShut=()=>{S.qs=null;if(qst.open)qst.close();steps()};
function qBox(title,text,l){S.qs=l;qst.innerHTML=`<h2 id="qh">${title}</h2><p class="dim">${text}</p><div class="asks">${l.map((q,i)=>`<button class="${i?'quiet':'solid'}${q[2]?' bad':''}" data-a="answer" data-v="${i}">${q[0]}</button>`).join('')}</div>`;const fresh=!qst.open;if(fresh){qst.showModal();mv(qst,[{opacity:0},{opacity:1}],{pseudoElement:'::backdrop',duration:T.base})}mv(qst,[{transform:'scale(.92)',opacity:0},{transform:'none',opacity:1}],{duration:T.base});steps()}
qst.addEventListener('cancel',e=>{e.preventDefault();qShut()});qst.addEventListener('close',()=>{if(S.qs&&!qst.open)qShut()});
qst.addEventListener('click',e=>{if(e.target!==qst)return;const r=qst.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)qShut()});

/* ---------- forms: Cancel and Save always in view, and a question before anything typed is lost ----------
   what: the thing being changed, fresh: true when it is new, st: any choices kept outside the text boxes */
const form=(f,what,fresh,st)=>Object.assign(f,{form:{what,fresh,st}});
const fh=(t,a,v='')=>`<div class="dh fh"><button data-a="back">Cancel</button><h2>${t}</h2><button class="solid" data-a="${a}" data-v="${esc(v)}">Save</button></div>`;
const sig=f=>JSON.stringify([f.form.st?.(),[...dlg.querySelectorAll('input,textarea')].map(i=>i.value.trim())]);
const tryBack=()=>{const f=S.dlg.at(-1),q=f?.form;if(!q||sig(f)===f.was){back();return}const many=q.what==='measurements';
  qBox(q.fresh?`Discard ${many?'these':'this'} ${q.what}?`:'Discard your changes?',q.fresh?'What you filled in will be lost.':many?'Today’s measurements will stay as they were.':`The ${q.what} will stay as ${q.what==='settings'?'they were':'it was'}.`,[['Keep editing',()=>{}],['Discard',back]])};
/* saving one form while another is still open underneath goes back to that one */
const formDone=()=>S.dlg.slice(0,-1).some(f=>f.form)?back():shut();
const leftOf=w=>w.x.filter(e=>work(e).length<e.s),started=e=>e.l2.length>0;

/* ---------- weights and reps that look like a slip ---------- */
/* what someone might load, and what nobody could */
const LIM=x=>x.t!=='w'?[150,300]:/dumbbell|kettlebell/.test(x.q)?[70,150]:x.q==='plate-loaded'||x.st==='leg-press'?[450,1000]:[260,550];
/* a missed decimal point: the reading ten or a hundred times smaller that sits closest to last time */
const meant=(k,last,max,b=0)=>[10,100].map(d=>Math.round((b+(k-b)/d)*100)/100).filter(v=>v>b&&v<=max&&(!last||v>=last*.4&&v<=last*1.6)).sort((p,q)=>last?Math.abs(p-last)-Math.abs(q-last):0)[0];
/* cardio: the longest usual time in minutes, distance in km and speed in km an hour */
const CLIM=x=>/cycle|bike/.test(x.id)?[x.q==='outdoors'?480:180,250,60]:x.id==='rowing-machine'?[180,45,25]:x.id==='swim'?[180,15,8]:[x.q==='outdoors'?480:180,60,26];
function oddTime(x,s){const say=t=>t<60?pl(t,'second'):t<3600&&t%60?clock(t):mins(t*1e3).replace(/ 0 min$/,''),near=(v,to,l=[10,100])=>l.map(d=>v/d).sort((p,q)=>Math.abs(p-to)-Math.abs(q-to))[0];
  if(x.t==='t'){if(s.t<=1200)return null;const v=Math.round(near(s.t,60));return{t:`Did you mean ${pl(v,'second')}?`,y:`This set says ${say(s.t)}.`,v:{t:v},use:`Use ${pl(v,'second')}`,keep:s.t<=36e3?'Keep '+say(s.t):'',f:'f-s'}}
  const[tm,dm,sp]=CLIM(x),h=hist(x.id).at(-1)?.l[0],m=s.t/60;
  if(m>tm){const v=Math.max(1,Math.round(near(m,h?.t/60||30)));return{t:`Did you mean ${pl(v,'minute')}?`,y:`This says ${say(s.t)}.${m>1440?' That is more than a whole day.':''}`,v:{t:v*60},use:`Use ${pl(v,'minute')}`,keep:m<=1440?'Keep '+say(s.t):'',f:'f-m'}}
  if(s.d>dm){const v=Math.round(near(s.d,h?.d||5,[10,100,1000])*100)/100;return{t:`Did you mean ${num(v)} km?`,y:`This says ${num(s.d)} km.`,v:{d:v},use:`Use ${num(v)} km`,keep:s.d<=500?`Keep ${num(s.d)} km`:'',f:'f-d'}}
  if(s.t&&s.d/(s.t/3600)>sp)return{t:'Check the time and distance',y:`This says ${num(s.d)} km in ${say(s.t)}. That is ${num(s.d/(s.t/3600),0)} km an hour.`,keep:'Keep it as it is',f:'f-m'};
  return null}
function odd(x,s){
  if(!'wba'.includes(x.t))return oddTime(x,s);const[max,top]=LIM(x),h=hist(x.id),now=D.workouts[S.w].x.filter(e=>e.id===x.id).flatMap(work),l=h.slice(-6).flatMap(q=>q.l).concat(now),last=Math.max(0,...l.map(q=>q.k)),kg=v=>num(v)+' kg'+(barred(x)?' in total':'');
  if(x.t==='w'&&!s.k&&!s.dr&&!l.some(q=>!q.k))return{t:'No weight set',y:barred(x)?'Set the bar or the plates first, or log this set with no weight.':'Slide the lid to set the weight first, or log this set with no weight.',keep:'Log with no weight'};
  /* on the first day only a missed decimal point is worth asking about, as people start light and work up */
  if(s.k>max||last&&(h.length?s.k>Math.max(last*1.7,last+30):s.k>=last*8)){const v=meant(s.k,last,max,s.b||0);if(!v&&s.k<=max&&x.t!=='w')return null;
    return{t:v?`Did you mean ${kg(v)}?`:'Check the weight',y:`This set says ${kg(s.k)}.${last?` Your most lately is ${num(last)} kg.`:''}${s.k>top?' That is more than anyone lifts.':''}`,v:v&&{k:v},use:v&&`Use ${num(v)} kg`,keep:s.k<=top?`Keep ${num(s.k)} kg`:''}}
  const r=Math.max(0,...l.map(q=>q.r)),m=x.t==='w'?100:300;if(s.r>m&&s.r>r*1.5){const v=Math.round(s.r/10);return{t:`Did you mean ${pl(v,'rep')}?`,y:`This set says ${num(s.r)} reps.`,v:{r:v},use:`Use ${pl(v,'rep')}`,keep:s.r<=2000?`Keep ${num(s.r)} reps`:''}}
  return null}
/* the same for the scales and the tape measure. Says what is wrong, or nothing */
const BODY={kg:[25,350],waist:[30,250],chest:[40,250],hips:[40,250],arm:[10,100],thigh:[20,150]};
const oddBody=(k,v)=>{const[a,b]=BODY[k],u=MEAS[k][1];if(v>=a&&v<=b)return'';const last=bodyPs(k).at(-1)?.y,m=v>b&&[10,100].map(d=>Math.round(v/d*10)/10).filter(q=>q>=a&&q<=b&&(!last||Math.abs(q-last)<last*.4))[0];return`${MEAS[k][0]} can’t be ${num(v)} ${u}. ${m?`Did you mean ${num(m)}?`:'Check the number'}`};

/* ---------- finding an exercise by whatever people call it ---------- */
const GUIDE=Object.fromEntries(GUIDES.trim().split('\n').map(l=>{const[id,a,h]=l.split('|');return[id,{a,h}]}));
for(const id in TWIN)if(LIB[id].tn)GUIDE[id]=GUIDE[plainId(id)];
const howTo=id=>Object.hasOwn(GUIDE,id)?GUIDE[id].h:'';
const MALIAS={upchest:'pecs clavicular',midchest:'pecs middle',lowchest:'pecs',lats:'back wings',upback:'back rhomboids middle',traps:'back neck trapezius',lowback:'back spine erectors',frontdelt:'shoulders anterior',sidedelt:'shoulders lateral',reardelt:'shoulders posterior',biceps:'arms',triceps:'arms',forearms:'arms grip wrists',quads:'legs thighs',hamstrings:'legs',glutes:'legs bum',calves:'legs calf',adductors:'legs thighs',core:'abs stomach',cardio:''};
const stem=t=>t.length>3&&t.endsWith('ies')?t.slice(0,-3)+'y':t.endsWith('sses')?t.slice(0,-2):t.length>3&&/[^s]s$/.test(t)?t.slice(0,-1):t;
const words=t=>t.toLowerCase().replace(/['’]/g,'').split(/[^a-z0-9]+/).filter(Boolean).map(stem);
const HAY={},hay=x=>HAY[x.id+x.n]??=(()=>{const n=words(x.n),a=words(Object.hasOwn(GUIDE,x.id)?GUIDE[x.id].a:''),o=words(GRP[x.m]+' '+MALIAS[x.m]+' '+x.q);return{n,all:[...n,...a,...o],run:[x.n,...(Object.hasOwn(GUIDE,x.id)?GUIDE[x.id].a.split(','):[])].map(t=>words(t).join('')).join(' ')}})();
/* how many letters differ, stopping at three */
const apart=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 3;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const r=[i];for(let j=1;j<=b.length;j++)r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=r}return p[b.length]};
function find(l,q){const w=words(q);if(!w.length)return{l,score:()=>0};
  const near=(x,sl)=>w.every(t=>hay(x).all.some(h=>h.startsWith(t)||sl&&t.length>4&&apart(t,h)<=(t.length>7?2:1))||t.length>3&&hay(x).run.includes(t))||w.length>1&&hay(x).run.includes(w.join(''));
  let r=l.filter(x=>near(x));if(!r.length)r=l.filter(x=>near(x,1));
  /* a muscle on its own, such as arms, puts the exercises for that muscle first */
  const mus=x=>w.length===1&&words(GRP[x.m]+' '+MALIAS[x.m]).includes(w[0])?5:0;
  return{l:r,score:x=>{const n=hay(x).n;return mus(x)+(n.join(' ')===w.join(' ')?4:w.every((t,i)=>n[i]?.startsWith(t))?3:w.every(t=>n.some(h=>h.startsWith(t)))?2:hay(x).run.includes(w.join(''))?1:0)}}}
/* what an exercise is, which muscles do the work and what to look for */
const sHow=id=>()=>{const x=exo(id),o=x.o.map(m=>GRP[m].toLowerCase());return dh(esc(x.n))+`<div class="sh"><p class="how">${howTo(id)||'You made this one, so there is no guide for it. Add a note to yourself instead.'}</p>${x.m in MUS?`<div>${figure(m=>m===x.m?'var(--chart)':x.o.includes(m)?'color-mix(in srgb,var(--chart) 45%,var(--card))':null,0,'Muscles it works')}<p style="text-align:center"><b>${MUS[x.m]}</b>${o.length?`<span class="dim">, helped by ${o.join(', ').replace(/, ([^,]*)$/,' and $1')}</span>`:''}</p></div>`:''}${x.st&&Object.hasOwn(KITN,x.st)?`<p><b>Look for:</b> ${KITN[x.st].toLowerCase()}</p>`:''}<div class="acts"><a class="solid" href="${esc(vidOf(x))}" target="_blank" rel="noopener noreferrer">${svg('play')}Watch form videos</a><button class="quiet" data-a="exset" data-v="${esc(id)}">${svg('pencil')}${x.note?'Change your note':'Add a note to yourself'}</button></div><p class="dim" style="font-size:15px">Videos open on YouTube and need a signal.</p></div>`};

/* ---------- a tap that lands twice ----------
   These save or start something, so a second tap straight after is dropped, whatever is under the finger by then. Nothing else is slowed down. */
const ONCE='csv imgo impick ease wpsave soresave log finish answer addprog plan solo demo picdel begin again pastgo use pick nxsave rsave gsave msave delset unset asr delw rdel gdel unfinish export share'.split(' ');
let tap={t:-1e9};
function twice(e){const a=e.target.closest?.('[data-a]')?.dataset.a,n=performance.now(),near=e.detail>0&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<40;
  if(n-tap.t<500&&(tap.one&&(a===tap.a||near)||near&&(e.target===dlg||e.target===qst))){e.preventDefault();e.stopPropagation();return}
  if(a)tap={t:n,a,one:ONCE.includes(a),x:e.clientX,y:e.clientY}}

/* only one workout can be open at a time, so one that comes back beside another is ended at its last set, or left out if it has none */
const ended=w=>{const at=w.x.flatMap(e=>e.l2.map(s=>s.at));return at.length?{...w,e:Math.max(w.s+1,...at),ru:0,x:w.x.map(e=>({...e,t0:0}))}:null};

/* ---------- loading a backup ----------
   What is missing is added. Anything that differs from what is here is only replaced when they say so, and either way it can be undone. */
function loadIn(o){
  const add=[],dif=[],live=liveW();
  for(const c of COLS)if(c!=='photos'&&o[c]&&typeof o[c]==='object')for(const id of Object.keys(o[c])){const q=o[c][id];if(!/^[\w-]{1,80}$/.test(id)||!q||typeof q!=='object')continue;
    const old=Object.hasOwn(D[c],id)?D[c][id]:null,/* settings newer than the backup are kept */v=clean(NORM[c](c==='meta'&&old?{...old,...q}:q));
    if(old){if(JSON.stringify(clean(NORM[c](old)))!==JSON.stringify(v))dif.push([c,id,v]);continue}
    const w=c==='workouts'&&!v.e&&live?ended(v):v;if(w)add.push([c,id,w])}
  const go=(l,all)=>{const was=l.map(([c,id])=>[c,id,D[c][id]]);for(const q of l)write(...q);const n=l.filter(q=>q[0]==='workouts').length;shut();render();
    if(!l.length){qBox(all?'Nothing to add':'Kept what’s here',all?'Everything in that backup is already in the app.':'Nothing in the backup was missing here.',[['OK',()=>{}]]);return}
    toast(dif.length&&all||!n?'Backup restored':pl(n,'workout')+' added from the backup',()=>{for(const q of was)write(...q);render();toast('Restore undone')},12e3)};
  if(!dif.length||!Object.keys(D.workouts).length)return go([...add,...dif],1);
  const n=dif.filter(q=>q[0]==='workouts').length,m=dif.length-n;
  qBox('Which should be kept?',`${n?`${pl(n,'workout')} here ${n>1?'are':'is'}`:'Some plans, settings or measurements here are'} different from the backup${n&&m?', and so are some plans or settings':''}. If you have used the app since the backup, yours are newer.${add.length?' Anything missing here is added either way.':''}`,
    [['Keep what’s here',()=>go(add)],['Use the backup',()=>go([...add,...dif],1)]])}

/* ---------- the phone's own Back button, in the phone version only ----------
   Each open sheet, a workout and any tab but Train is one step in. The browser's history is kept at the same depth, so Back always undoes the last step and only leaves from Train. */
const deep=()=>(S.qs?1:0)+S.dlg.length+(S.w?1:0)+(S.tab!=='train'?1:0),at0=()=>history.state?.gym||0;
let going=0;
function steps(){if(going||!db?.phone)return;const n=deep(),c=at0();if(n>c)for(let i=c+1;i<=n;i++)history.pushState({gym:i},'');else if(n<c){going=setTimeout(()=>{going=0;steps()},700);history.go(n-c)}}
addEventListener('popstate',()=>{if(going){clearTimeout(going);going=0;steps();return}if(!db?.phone)return;const n=at0();
  for(let d=deep();d>n;d=deep()){if(S.qs)qShut();else if(S.dlg.length)tryBack();else if(S.w)A.leave();else{S.tab='train';render()}if(deep()>=d)break}steps()});
