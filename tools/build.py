"""Builds the phone version (the repo root, served by GitHub Pages) and the single-page Claude version (artifact/index.html) from src/."""
import hashlib,json,re,shutil,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent;s=R/'src';d=R;a=R/'artifact'
for p in(d,a):p.mkdir(exist_ok=True)
icons=json.loads((s/'icons.json').read_text());r=lambda n:(s/n).read_text()
HEAD='''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">
<title>Gym tracker</title>
<meta name="claude:search" content="A personal gym tracker for a phone. A person starts a routine, slides a dial to set the weight, logs reps or cardio, sees last session's numbers and a suggestion, and gets a rest timer, personal bests, charts, sets per muscle, body measurements and photos. Each exercise and muscle earns a strength rank shown on a body map, with levels, weekly quests and medals. Lift targets, alerts for stalled lifts and easier weeks, and a weekly recap card to share. Programmes from well-known coaches. It comes in three designs: Shaker, a protein shaker whose lid is the weight dial, Lava, slow liquid that rises as sets are logged, and Halo, a plain ring, each in sixteen flavours. Also known as a workout log, lifting log or training diary.">
'''
BODY='''</head><body>
<main id="main"></main>
<div id="ask" hidden></div>
<div id="rest" hidden><i></i><div><b><span id="rt"></span><small id="rs"></small></b><span id="ra" hidden></span><button id="rm" data-a="rest" data-v="-15">-15 s</button><button id="rp" data-a="rest" data-v="15">+15 s</button><button data-a="rest" data-v="0">Skip</button></div></div>
<nav id="nav" aria-label="Views"><div></div></nav>
<dialog id="dlg" aria-label="Details"></dialog><dialog id="qst" role="alertdialog" aria-labelledby="qh"></dialog><div id="toast" role="status" hidden></div>
'''
app=r('app.js').replace('/*RANKS*/',r('ranks.js')).replace('/*COACH*/',r('coach.js')).replace('/*SAFE*/',r('safe.js')).replace('/*SORE*/',r('sore.js')).replace('/*IMPORT*/',r('import.js')).replace('/*EXTRA*/',r('extra.js')).replace('/*TIMED*/',r('timed.js')).replace('/*TREND*/',r('trend.js')).replace('/*YEAR*/',r('year.js')).replace('/*ABS*/',r('abs.js')).replace('/*PLAN*/',r('plan.js')).replace('/*PROGS*/',r('programmes.js')).replace('/*MOTION*/',r('motion.js')).replace('/*SHAKER*/',r('shaker.js')).replace('/*LOOKS*/',r('looks.js'))
js='<script>\nconst IC='+json.dumps(icons)+';\nconst ANA='+r('anatomy.json')+';\nconst EXS=`'+r('exercises.txt')+'`;\nconst GUIDES=`'+r('guide.txt')+'`;\n</script>\n<script>\n'+app+'</script>\n</body></html>\n'
css='<style>\n'+r('style.css')+'</style>\n'+''.join(f'<style data-l="{k}" media="not all">\n{r(f)}</style>\n' for k,f in(('all','looks.css'),('lava','lava.css'),('halo','halo.css')))
(a/'index.html').write_text(HEAD+'<meta name="viewport" content="width=device-width,initial-scale=1">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400..700&family=Unbounded:wght@400..800&family=Figtree:wght@400..800&family=Urbanist:wght@400..800&display=swap">\n'+css+BODY+js)
phone='''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="Gym"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#ffe8ec"><meta name="app-v" content="@@V@@">
<style>@font-face{font-family:Fredoka;src:url(fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
@font-face{font-family:Unbounded;src:url(unbounded.woff2) format("woff2");font-weight:200 900;font-display:swap}@font-face{font-family:Figtree;src:url(figtree.woff2) format("woff2");font-weight:300 900;font-display:swap}@font-face{font-family:Urbanist;src:url(urbanist.woff2) format("woff2");font-weight:100 900;font-display:swap}</style>
'''
page=HEAD+phone+css+BODY+'<script src="local.js"></script>\n'+js
F=['local.js','manifest.webmanifest','fredoka.woff2','unbounded.woff2','figtree.woff2','urbanist.woff2','icon-180.png','icon-512.png']
for f in F+['font-licence.txt','icon-licence.txt','anatomy-licence.txt']:shutil.copy(s/f,d/f)
v=hashlib.sha256(page.encode()+b''.join((s/f).read_bytes() for f in F)).hexdigest()[:8]
(d/'index.html').write_text(page.replace('@@V@@',v))
(d/'sw.js').write_text("const V='gym-%s',F=%s;\n"%(v,json.dumps(['./','index.html']+F))+'''self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gym-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
''')
print('built',v,len(page))
