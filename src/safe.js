/* ---------- a question before something that is hard to take back ----------
   Each answer is [label, what it does]. The first is the safe one. */
const sAsk=(title,text,l)=>{const f=()=>dh(title)+`<div class="sh"><p>${text}</p><div class="asks">${l.map((q,i)=>`<button class="${i?'quiet':'solid'}" data-a="answer" data-v="${i}">${q[0]}</button>`).join('')}</div></div>`;f.l=l;return f};
const leftOf=w=>w.x.filter(e=>work(e).length<e.s),started=e=>e.l2.length>0;

/* ---------- weights and reps that look like a slip ---------- */
/* what someone might load, and what nobody could */
const LIM=x=>x.t!=='w'?[150,300]:/dumbbell|kettlebell/.test(x.q)?[70,150]:x.q==='plate-loaded'||x.st==='leg-press'?[450,1000]:[260,550];
/* a missed decimal point: the reading ten or a hundred times smaller that sits closest to last time */
const meant=(k,last,max,b=0)=>[10,100].map(d=>Math.round((b+(k-b)/d)*100)/100).filter(v=>v>b&&v<=max&&(!last||v>=last*.4&&v<=last*1.6)).sort((p,q)=>last?Math.abs(p-last)-Math.abs(q-last):0)[0];
function odd(x,s){
  if(!'wba'.includes(x.t))return null;const[max,top]=LIM(x),h=hist(x.id),now=D.workouts[S.w].x.filter(e=>e.id===x.id).flatMap(work),l=h.slice(-6).flatMap(q=>q.l).concat(now),last=Math.max(0,...l.map(q=>q.k)),kg=v=>num(v)+' kg'+(barred(x)?' in total':'');
  if(x.t==='w'&&!s.k&&!s.dr&&!l.some(q=>!q.k))return{t:'No weight set',y:barred(x)?'Set the bar or the plates first, or log this set with no weight.':'Slide the lid to set the weight first, or log this set with no weight.',keep:'Log with no weight'};
  if(s.k>max||last&&s.k>Math.max(last*1.7,last+30)){const v=meant(s.k,last,max,s.b||0);if(!v&&s.k<=max&&x.t!=='w')return null;
    return{t:v?`Did you mean ${kg(v)}?`:'Check the weight',y:`This set says ${kg(s.k)}.${last?` Your most lately is ${num(last)} kg.`:''}${s.k>top?' That is more than anyone lifts.':''}`,v:v&&{k:v},use:v&&`Use ${num(v)} kg`,keep:s.k<=top?`Keep ${num(s.k)} kg`:''}}
  const r=Math.max(0,...l.map(q=>q.r)),m=x.t==='w'?100:300;if(s.r>m&&s.r>r*1.5){const v=Math.round(s.r/10);return{t:`Did you mean ${pl(v,'rep')}?`,y:`This set says ${num(s.r)} reps.`,v:{r:v},use:`Use ${pl(v,'rep')}`,keep:s.r<=2000?`Keep ${num(s.r)} reps`:''}}
  return null}
/* the same for the scales and the tape measure. Says what is wrong, or nothing */
const BODY={kg:[25,350],waist:[30,250],chest:[40,250],hips:[40,250],arm:[10,100],thigh:[20,150]};
const oddBody=(k,v)=>{const[a,b]=BODY[k],u=MEAS[k][1];if(v>=a&&v<=b)return'';const last=bodyPs(k).at(-1)?.y,m=v>b&&[10,100].map(d=>Math.round(v/d*10)/10).filter(q=>q>=a&&q<=b&&(!last||Math.abs(q-last)<last*.4))[0];return`${MEAS[k][0]} can’t be ${num(v)} ${u}. ${m?`Did you mean ${num(m)}?`:'Check the number'}`};

/* ---------- finding an exercise by whatever people call it ---------- */
const GUIDE=Object.fromEntries(GUIDES.trim().split('\n').map(l=>{const[id,a,h]=l.split('|');return[id,{a,h}]}));
const howTo=id=>Object.hasOwn(GUIDE,id)?GUIDE[id].h:'';
const MALIAS={chest:'pecs',back:'lats',shoulders:'delts',biceps:'arms',triceps:'arms',quads:'legs thighs',hamstrings:'legs',glutes:'legs bum',calves:'legs calf',adductors:'legs thighs',core:'abs stomach',cardio:''};
const stem=t=>t.length>3&&t.endsWith('ies')?t.slice(0,-3)+'y':t.endsWith('sses')?t.slice(0,-2):t.length>3&&/[^s]s$/.test(t)?t.slice(0,-1):t;
const words=t=>t.toLowerCase().replace(/['’]/g,'').split(/[^a-z0-9]+/).filter(Boolean).map(stem);
const HAY={},hay=x=>HAY[x.id+x.n]??=(()=>{const n=words(x.n),a=words(Object.hasOwn(GUIDE,x.id)?GUIDE[x.id].a:''),o=words(GRP[x.m]+' '+MALIAS[x.m]+' '+x.q);return{n,all:[...n,...a,...o],run:[x.n,...(Object.hasOwn(GUIDE,x.id)?GUIDE[x.id].a.split(','):[])].map(t=>words(t).join('')).join(' ')}})();
/* how many letters differ, stopping at three */
const apart=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 3;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const r=[i];for(let j=1;j<=b.length;j++)r[j]=Math.min(p[j]+1,r[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=r}return p[b.length]};
function find(l,q){const w=words(q);if(!w.length)return{l,score:()=>0};
  const near=(x,sl)=>w.every(t=>hay(x).all.some(h=>h.startsWith(t)||sl&&t.length>4&&apart(t,h)<=(t.length>7?2:1))||t.length>3&&hay(x).run.includes(t))||w.length>1&&hay(x).run.includes(w.join(''));
  let r=l.filter(x=>near(x));if(!r.length)r=l.filter(x=>near(x,1));
  return{l:r,score:x=>{const n=hay(x).n;return n.join(' ')===w.join(' ')?4:w.every((t,i)=>n[i]?.startsWith(t))?3:w.every(t=>n.some(h=>h.startsWith(t)))?2:hay(x).run.includes(w.join(''))?1:0}}}
/* what an exercise is, which muscles do the work and what to look for */
const sHow=id=>()=>{const x=exo(id),o=x.o.map(m=>GRP[m].toLowerCase());return dh(esc(x.n))+`<div class="sh"><p class="how">${howTo(id)||'You made this one, so there is no guide for it. Add a note to yourself instead.'}</p>${x.m in MUS?`<div>${figure(m=>m===x.m?'var(--chart)':x.o.includes(m)?'color-mix(in srgb,var(--chart) 45%,var(--card))':null,0,'Muscles it works')}<p style="text-align:center"><b>${MUS[x.m]}</b>${o.length?`<span class="dim">, helped by ${o.join(' and ')}</span>`:''}</p></div>`:''}${x.st&&Object.hasOwn(KITN,x.st)?`<p><b>Look for:</b> ${KITN[x.st].toLowerCase()}</p>`:''}<button class="quiet" data-a="exset" data-v="${esc(id)}">${svg('pencil')}${x.note?'Change your note':'Add a note to yourself'}</button></div>`};

/* ---------- the phone's own Back button, in the phone version only ----------
   Each open sheet, a workout and any tab but Train is one step in. The browser's history is kept at the same depth, so Back always undoes the last step and only leaves from Train. */
const deep=()=>S.dlg.length+(S.w?1:0)+(S.tab!=='train'?1:0),at0=()=>history.state?.gym||0;
let going=0;
function steps(){if(going||!db?.phone)return;const n=deep(),c=at0();if(n>c)for(let i=c+1;i<=n;i++)history.pushState({gym:i},'');else if(n<c){going=setTimeout(()=>{going=0;steps()},700);history.go(n-c)}}
addEventListener('popstate',()=>{if(going){clearTimeout(going);going=0;steps();return}if(!db?.phone)return;const n=at0();
  for(let d=deep();d>n;d=deep()){if(S.dlg.length)back();else if(S.w)A.leave();else{S.tab='train';render()}if(deep()>=d)break}steps()});
