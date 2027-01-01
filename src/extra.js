/* ---------- form videos ----------
   A search instead of one chosen video, so it works for every exercise and never goes dead */
const vidOf=x=>'https://www.youtube.com/results?search_query='+encodeURIComponent('how to do '+nm(x).toLowerCase()+' proper form');

/* ---------- what kind of set it is ----------
   f is to failure, pt is how many partial reps came after the full ones, and lr is the reps on each side when they differ.
   r is then the lower side, so bests and ranks never count more than both sides did */
const kindOf=s=>s.w?'Warm-up':s.dr?'Drop set':[s.f?'To failure':'',s.pt?pl(s.pt,'partial'):'',s.lr?`left ${s.lr[0]}, right ${s.lr[1]}`:''].filter(Boolean).join(', ').replace(/^l/,'L');
const sKind=xi=>{const f=()=>{const w=D.workouts[S.w],e=w?.x[xi];if(!e)return dh('Set type');const x=exo(e.id),s=draft(xi),ed=S.ed?.xi===xi,reps='wba'.includes(x.t),on=s.w?'warm':s.dr?'drop':s.f?'fail':'norm',
    can=x.t==='w'&&!ed&&(s.dr||work(e).length>0),row=(k,i,t,y)=>`<button class="li" data-a="kset" data-v="${k}" aria-pressed="${k===on}">${svg(i)}<span class="t"><strong>${t}</strong><span>${y}</span></span>${k===on?svg('check'):''}</button>`;
    return dh('Set options')+`<div class="sh"><div>${row('norm','dumbbell','Normal','A set you planned')}${row('warm','flame','Warm-up','Lighter, and not counted')}${reps?row('fail','zap','To failure','You couldn’t do another rep'):''}${can?row('drop','arrow-down','Drop set','Straight on with less weight'):''}</div>
    ${reps&&!s.w&&!s.dr?`<details class="imd" ${s.lr||s.pt?'open':''}><summary>Uneven or partial reps</summary><div class="fld" style="--n:2">${box('ty-l','Left side',s.lr?.[0]??s.r,'data-st="1"')}${box('ty-r','Right side',s.lr?.[1]??s.r,'data-st="1"')}<div class="full">${box('ty-p','Partial reps after the full ones',s.pt||0,'data-st="1"')}</div></div></details>`:''}<div>${'wba'.includes(x.t)?swRow({fine:fine(x)},'fine','Smaller weight steps',fine(x)?'Goes up by 1 kg':'For when the dial jumps too far').replace('data-a="set"','data-a="kfine"'):''}${barred(x)&&!lone(x)?swRow({one:side(x)},'one','Enter one side','Off means you enter both sides together').replace('data-a="set"','data-a="kside"'):''}${!ed&&e.s>Math.max(1,work(e).length)?exRow('unset',xi,'minus','One set fewer'):''}</div><button class="solid" data-a="kdone">Done</button></div>`};
  f.what=(k,v)=>{const s=draft(xi),n=Math.min(999,Math.round(v));if(k==='p'){s.pt=Math.min(99,n);return}const q=s.lr||[s.r,s.r];q[k==='l'?0:1]=n;s.lr=q;s.r=Math.min(...q)};return f};

/* ---------- a guided warm-up and cool-down ----------
   name, seconds, the muscles it suits, and how. Moving stretches come before lifting and held ones after.
   Times follow the usual advice of five to ten minutes of easy cardio and movement first, and holds of about 30 seconds after */
const UPPER=[...PECS,...DELTS,'lats','upback','traps','biceps','triceps','forearms'],LEGS=['quads','hamstrings','glutes','calves','adductors'],
WARM=[['Arm circles',30,[...DELTS,...PECS],'Arms out to the sides. Make small circles and let them grow. Go backwards for the second half.'],
['Shoulder rolls',30,['traps','upback',...DELTS],'Roll your shoulders up, back and down. Keep it slow and smooth.'],
['Open arm hugs',30,[...PECS,'upback','reardelt'],'Swing your arms wide, then wrap them across your chest. Change which arm is on top each time.'],
['Wall press-ups',30,[...PECS,'triceps','frontdelt'],'Hands on a wall or a bar at chest height. Lower your chest towards it and push away.'],
['Arm reaches',30,['lats','biceps','upback'],'Reach one arm up as high as you can, then pull the elbow down to your side. Change arms each time.'],
['Wrist circles',30,['forearms','biceps','triceps'],'Link your fingers and roll your wrists both ways.'],
['Cat and cow',30,['lowback','core','upback'],'On your hands and knees, round your back up, then let it dip. Move with your breathing.'],
['Standing twists',30,['core','lowback','lats'],'Feet wide and arms loose. Turn from side to side and let your heels lift.'],
['Leg swings',40,['hamstrings','glutes','adductors'],'Hold something steady and swing one leg forwards and back. Swap legs halfway.'],
['Easy squats',30,['quads','glutes','adductors'],'No weight. Go down as far as is comfortable and stand up tall.'],
['Glute bridges',30,['glutes','hamstrings','lowback'],'Lie on your back with your knees bent. Lift your hips, squeeze, and lower slowly.'],
['Step-back lunges',40,['quads','glutes','hamstrings'],'Step one foot back, dip your knee towards the floor and come up. Change legs each time.'],
['Heel raises',30,['calves'],'Rise onto your toes, pause, and lower slowly.']],
COOL=[['Doorway chest stretch',40,[...PECS,'frontdelt'],'Forearm on a door frame or a machine, elbow at shoulder height. Turn away until you feel it in your chest. Swap sides halfway.'],
['Arm across your chest',40,['reardelt','sidedelt','upback','traps'],'Bring one arm across your body and hold it close with the other. Swap arms halfway.'],
['Overhead tricep stretch',40,['triceps','lats'],'Hand down your back with your elbow pointing up. Ease the elbow back with your other hand. Swap arms halfway.'],
['Bar hang or lean',30,['lats','biceps'],'Hold a post at hip height, sit your hips back and let your arms and sides lengthen.'],
['Wrist stretch',40,['forearms','biceps'],'Arm straight with your palm up. Gently draw your fingers back with your other hand. Swap arms halfway.'],
['Child’s pose',30,['lowback','lats','upback'],'Kneel, sit back on your heels and reach your arms forward along the floor.'],
['Knees to chest',30,['lowback','glutes','core'],'Lie on your back and hug both knees in. Breathe slowly.'],
['Cobra stretch',30,['core'],'Lie on your front and press your chest up, with your hips staying on the floor. Stop if your back pinches.'],
['Standing thigh stretch',60,['quads'],'Hold something steady, pull one foot up behind you and keep your knees together. Swap legs halfway.'],
['Hamstring stretch',60,['hamstrings'],'Put one heel on a low step with that leg straight. Lean forward from your hips. Swap legs halfway.'],
['Figure four stretch',60,['glutes','adductors'],'Lie on your back with one ankle over the other knee. Draw that leg towards you. Swap sides halfway.'],
['Wall calf stretch',60,['calves'],'Hands on a wall, one foot back with the heel down and the knee straight. Swap legs halfway.']];
/* the moves that suit what the workout trains most, kept in the order of the list */
const fitMoves=(w,l,n)=>{const m={};for(const e of w.x){const x=exo(e.id),s=Math.max(work(e).length,w.e?0:e.s);m[x.m]=(m[x.m]||0)+s;for(const o of x.o)m[o]=(m[o]||0)+s/2}const left={...m};const got=[];
  for(let i=0;i<n;i++){const b=l.filter(q=>!got.includes(q)).map(q=>({q,p:q[2].reduce((a,k)=>a+(left[k]||0),0)})).sort((a,b)=>b.p-a.p)[0];if(!b||!b.p)break;got.push(b.q);/* a muscle already covered matters less for the next pick */for(const k of b.q[2])if(left[k])left[k]*=.35}
  return l.filter(q=>got.includes(q))};
const warmFor=w=>[['Easy cardio',120,0,'A bike, a cross trainer or a brisk walk. Build up until you feel warm and can still talk.'],...fitMoves(w,WARM,5)],coolFor=w=>[['Slow walk',60,0,'Walk slowly and let your breathing settle.'],...fitMoves(w,COOL,5)];
/* offered in place of Finish until the first set is in, as there is nothing to finish yet */
const wuDue=w=>!w.e&&w.d===today()&&S.wud!==S.w&&w.x.some(e=>exo(e.id).t!=='c')&&!w.x.some(e=>e.l2.length);
let gTick=0;
const sGuide=(title,l,end)=>{let i=0,left=l[0][1],to=0,held=null;const f=()=>{const q=l[i],m=Math.max(1,Math.round(l.reduce((a,q)=>a+q[1],0)/60));
    return dh(title)+`<div class="sh gd"><div class="gs" role="img" aria-label="Move ${i+1} of ${l.length}">${l.map((_,j)=>`<i class="${j<=i?'on':''}"></i>`).join('')}</div><h3>${q[0]}</h3><div class="gt" id="gt" role="timer">${clock(left)}</div><p class="how">${q[3]}</p><p class="dim">${!to&&!i&&left===q[1]?`${pl(l.length,'move')}, about ${m} minutes. Skip anything that hurts.`:l[i+1]?'Next: '+l[i+1][0]:'Last one'}</p><div class="acts"><button class="solid" data-a="gplay">${to?'Pause':i||left<q[1]?'Carry on':'Start'}</button><button class="quiet" data-a="gskip">${l[i+1]?'Skip':'Finish'}</button></div></div>`};
  const stop=()=>{clearInterval(gTick);gTick=0;try{held?.release()}catch{}held=null},next=()=>{if(!l[i+1]){stop();end();return}i++;left=l[i][1];if(to)to=Date.now()+left*1e3;draw()};
  const run=()=>{if(S.dlg.at(-1)!==f||!dlg.open){stop();to=0;return}if(!to)return;const n=Math.ceil((to-Date.now())/1e3);if(n<=0){beep();next();return}if(n!==left){left=n;const e=$('gt');if(e)e.textContent=clock(n)}};
  f.play=()=>{sound();if(to){left=Math.max(1,Math.ceil((to-Date.now())/1e3));to=0;stop()}else{to=Date.now()+left*1e3;clearInterval(gTick);gTick=setInterval(run,250);navigator.wakeLock?.request('screen').then(q=>{if(to)held=q;else q.release()}).catch(()=>{})}draw()};f.skip=next;return f};
const EXTRAA={
  kfine(){A.fine();draw()},kside(){A.side();draw()},kind(v){push(sKind(+v))},kdone(){shut();render();keep()},
  kset(k){const xi=S.cur,s=draft(xi);if(s.w&&k!=='warm')A.warm(xi);if(s.dr&&k!=='drop')A.drop(xi);const q=draft(xi);if(k==='fail'){q.f=1}else if(q.f){delete q.f;delete q.ef}
    if(k==='warm'&&!q.w){delete q.pt;delete q.lr;A.warm(xi)}if(k==='drop'&&!q.dr)A.drop(xi);shut();render();keep()},
  wup(){const id=S.w,done=()=>{S.wud=id;shut();render();toast('Warmed up. Time to lift')};push(sGuide('Warm up',warmFor(D.workouts[id]),done))},
  cool(v){push(sGuide('Cool down',coolFor(D.workouts[v]),()=>{back();toast('Cool-down done')}))},
  gplay(){S.dlg.at(-1).play()},gskip(){S.dlg.at(-1).skip()}};
