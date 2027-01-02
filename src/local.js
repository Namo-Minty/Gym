/* The phone version: keeps everything on this device and works with no signal. */
{
const KEY='gym-v1',subs=[];
/* what was last read or written is kept, with the text of each document, so one more set means writing out one workout and not all of them. If another tab saved since, the text differs and it is read again */
let raw=null,st={},txt={},bad=0;
const load=()=>{const r=localStorage.getItem(KEY)||'{}';if(r!==raw){st=JSON.parse(r);raw=r;txt={}}return st};
/* the app already shows what it has just saved, so it is only told after a save that failed, as then the two can differ */
const save=l=>{load();const was=l.map(([p])=>[p,st[p],txt[p]]),put=(p,d,t)=>{if(d){st[p]=d;txt[p]=t}else{delete st[p];delete txt[p]}};
  for(const[p,d]of l)put(p,d,d&&JSON.stringify(d));
  const r='{'+Object.keys(st).map(p=>JSON.stringify(p)+':'+(txt[p]??=JSON.stringify(st[p]))).join()+'}';
  try{localStorage.setItem(KEY,r)}catch{was.reverse().forEach(q=>put(...q));bad=1;throw{code:'quota_exceeded'}}
  raw=r;if(bad){bad=0;fire()}};
const view=c=>{const st=load();return{docs:Object.keys(st).filter(p=>p.startsWith(c+'/')).map(p=>({id:p.slice(c.length+1),data:()=>st[p]})),metadata:{fromCache:false}}};
const fire=()=>subs.forEach(([c,f])=>f(view(c)));
addEventListener('storage',e=>{if(e.key===KEY)fire()});
const db={phone:1,async many(l){save(l)},collection:c=>({onSnapshot(f){subs.push([c,f]);f(view(c))}}),doc:p=>({
  async set(d){save([[p,d]])},async delete(){save([[p,null]])}})};
const downloads={async save({filename,data}){
  const file=new File([data],filename,{type:data instanceof Blob?data.type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]}))return navigator.share({files:[file]});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}};
/* photos go in IndexedDB, which has far more room */
const idb=(mode,f)=>new Promise((ok,no)=>{const o=indexedDB.open('gym-photos',1);o.onupgradeneeded=()=>o.result.createObjectStore('p');o.onerror=()=>no(o.error);o.onsuccess=()=>{const t=o.result.transaction('p',mode),r=f(t.objectStore('p'));t.oncomplete=()=>{ok(r.result);o.result.close()};t.onerror=t.onabort=()=>no(t.error)}});
const urls={},photos={
  async add(b){const id=Date.now().toString(36)+Math.random().toString(36).slice(2,7),d=await b.arrayBuffer();await idb('readwrite',s=>s.put(d,id));return id},
  async url(id){if(!urls[id]){const d=await idb('readonly',s=>s.get(id));if(d)urls[id]=URL.createObjectURL(new Blob([d],{type:'image/jpeg'}))}return urls[id]||''},
  del:id=>idb('readwrite',s=>s.delete(id))};
/* the Habits app, when it shares this device's storage */
const HK='habits-v1',gymHabit=()=>{try{const s=JSON.parse(localStorage.getItem(HK)||'{}');for(const p in s)if(p.startsWith('habits/')&&!s[p].archived&&!s[p].quit&&!(s[p].items||[]).length&&/\bgym\b|workout|weights/i.test(s[p].name))return{s,id:p.slice(7),h:s[p]}}catch{}return null};
const habits={async tick(d){const g=gymHabit();if(!g)return'';const{s,id,h}=g,k='logs/'+id+'_'+d.slice(0,4),l=s[k]||{d:{}},n=new Date,r=l.d[d];if(r?.e?.length)return'';
  l.d[d]={n:h.target||1,e:[{m:n.getHours()*60+n.getMinutes()}],r:0,t:r?.t||''};s[k]=l;localStorage.setItem(HK,JSON.stringify(s));return h.name}};
window.claude={use:async n=>n==='habits'?(gymHabit()?habits:null):({db,downloads,photos})[n]||null};
navigator.storage?.persist?.();
navigator.serviceWorker?.register('sw.js');
/* fetches the newest version when asked, instead of waiting for the app to be closed and opened again. Answers same, offline, later or new. What is saved is not touched */
window.gymUpdate=async()=>{
  const mine=document.querySelector('meta[name=app-v]')?.content,sw=navigator.serviceWorker;let v;
  try{const r=await fetch('sw.js?'+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;v=(await r.text()).match(/V='(gym-\w+)'/)[1]}catch{return'offline'}
  if(v==='gym-'+mine)return'same';if(!sw)return'new';
  try{const g=await sw.getRegistration()||await sw.register('sw.js');await g.update();
    for(let i=0;i<120;i++){if(!g.installing&&!g.waiting&&g.active?.state==='activated')return await caches.has(v)?'new':'later';await new Promise(r=>setTimeout(r,250))}}catch{}return'later'};
}
