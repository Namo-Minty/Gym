/* ---------- short abs workouts, on their own or on the end of another ----------
   The first is Cai's own list, in its own order. `rt` is the rest in seconds, so a whole one stays at six to ten minutes. */
const AB=(n,s,l,h,rt=15,nt='')=>({...X(n,s,l,h),rt,...(nt?{nt}:{})}),EACH='That many on each side.',ABS=[
['Seven-move abs','red',[AB('Lying leg raise',1,10,20),AB('Flutter kicks',1,20,40),AB('Crunches',1,15,25),AB('Side crunches',1,10,15,15,EACH),AB('V-ups',1,8,15),AB('Suitcases',1,10,20),AB('Russian twist',1,20,30)]],
['Quick core','yellow',[AB('Crunches',2,12,20),AB('Plank',2,30,45),AB('Lying leg raise',2,8,15)]],
['Lower abs','blue',[AB('Lying leg raise',2,10,15),AB('Flutter kicks',2,20,40),AB('V-ups',2,8,12),AB('Suitcases',2,10,15)]],
['Obliques','violet',[AB('Side crunches',2,10,15,15,EACH),AB('Russian twist',2,20,30),AB('Side plank',2,20,30,15,'Hold it that long on each side.')]],
['Weighted abs','green',[AB('Cable crunch',3,10,15,40),AB('Hanging leg raise',2,8,12,40),AB('Pallof press',2,8,12,30,EACH)]],
['Gentle core','orange',[AB('Dead bug',3,10,16,20),AB('Plank',2,20,40,20),AB('Side plank',2,15,30,20,'Hold it that long on each side.')]]];
/* about how long it takes: two and a half seconds a rep, one for quick kicks and twists, then the rest and ten seconds to log it */
const absMin=x=>Math.round(x.reduce((a,e)=>{const q=exo(e.id),n=(e.l+e.h)/2*(e.nt?2:1);return a+e.s*((q.t==='t'?n:/flutter|russian/.test(e.id)?n*1.2:n*2.5)+e.rt+10)},0)/60);
const absFit=x=>x.map(e=>likedE(e)).flatMap(e=>has(exo(e.id))?[e]:(a=>a?[{...e,id:a}]:[])(alt(e.id,x.map(q=>q.id))));
const absRow=()=>`<section><h2>Abs</h2><button class="quiet wide" data-a="abs">Pick an abs workout, 6 to 10 minutes</button></section>`;
const sAbs=()=>()=>{const on=S.w?!D.workouts[S.w]?.e:!!liveW();return dh('Abs workouts')+`<div class="sh" style="gap:0"><p class="dim" style="margin-bottom:8px">${on?'Goes on the end of this workout.':'Starts straight away. You can also add one to the end of any workout.'}</p>${ABS.map((a,i)=>{const x=absFit(a[2]);return`<button class="li" data-a="absgo" data-v="${i}">${pic(a[1],x)}<span class="t"><strong>${a[0]}</strong><span>About ${absMin(x)} minutes. ${exList(x)}</span></span>${svg(on?'plus':'play')}</button>`}).join('')}</div>`};
const ABSA={
  abs(){push(sAbs())},
  absgo(v){const a=ABS[v],x=absFit(a[2]),id=S.w||liveW(),w=id&&D.workouts[id];if(!w||w.e){easeIn({n:a[0],c:a[1],x},begin);return}
    S.w=id;const old=clone(w);easeIn({x},o=>{mut(w=>w.x.push(...o.x.map(e=>({...e,l2:[]}))));if(!old.x.length||old.x.every(e=>work(e).length>=e.s)){S.cur=old.x.length;S.ed=null;S.dr={}}shut();render();toast(a[0]+' added',()=>{write('workouts',id,old);S.cur=Math.min(S.cur,Math.max(0,old.x.length-1));S.dr={}})})}};
