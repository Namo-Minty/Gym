"""Builds the phone version (the repo root, served by GitHub Pages) and the single-page Claude version (artifact/index.html) from src/."""
import hashlib,json,re,shutil,sys
from pathlib import Path
R=Path(__file__).resolve().parent.parent;s=R/'src';d=R;a=R/'artifact'
for p in(d,a):p.mkdir(exist_ok=True)
icons=json.loads((s/'icons.json').read_text());r=lambda n:(s/n).read_text()
HEAD='''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8">
<title>Gym tracker</title>
<meta name="claude:search" content="A personal gym tracker for a phone. A person starts a routine, slides a dial to set the weight, logs reps or cardio, sees last session's numbers and a suggestion, and gets a rest timer, personal bests, charts, sets per muscle, body measurements and photos. Each exercise and muscle earns a strength rank shown on a body map, with levels, weekly quests and medals. Programmes from well-known coaches. Running-track lanes and eight colour themes. Also known as a workout log, lifting log or training diary.">
'''
BODY='''</head><body>
<main id="main"></main>
<div id="rest" hidden><i></i><div><b><span id="rt"></span><small id="rs"></small></b><button id="rm" data-a="rest" data-v="-15">-15 s</button><button id="rp" data-a="rest" data-v="15">+15 s</button><button data-a="rest" data-v="0">Skip</button></div></div>
<nav id="nav" aria-label="Views"><div></div></nav>
<dialog id="dlg" aria-label="Details"></dialog><div id="toast" role="status" hidden></div>
'''
app=r('app.js').replace('/*RANKS*/',r('ranks.js')).replace('/*PROGS*/',r('programmes.js')).replace('/*MOTION*/',r('motion.js'))
js='<script>\nconst IC='+json.dumps(icons)+';\nconst ANA='+r('anatomy.json')+';\nconst EXS=`'+r('exercises.txt')+'`;\n</script>\n<script>\n'+app+'</script>\n</body></html>\n'
css='<style>\n'+r('style.css')+'</style>\n'
(a/'index.html').write_text(HEAD+'<meta name="viewport" content="width=device-width,initial-scale=1">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Exo+2:ital,wght@0,400..900;1,600..900&display=swap">\n'+css+BODY+js)
phone='''<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="Gym"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes">
<meta name="theme-color" content="#d63823">
<style>@font-face{font-family:"Exo 2";src:url(exo2.woff2) format("woff2");font-weight:100 900;font-display:swap}@font-face{font-family:"Exo 2";font-style:italic;src:url(exo2-italic.woff2) format("woff2");font-weight:100 900;font-display:swap}</style>
'''
page=HEAD+phone+css+BODY+'<script src="local.js"></script>\n'+js
(d/'index.html').write_text(page)
F=['local.js','manifest.webmanifest','exo2.woff2','exo2-italic.woff2','icon-180.png','icon-512.png']
for f in F+['font-licence.txt','icon-licence.txt','anatomy-licence.txt']:shutil.copy(s/f,d/f)
v=hashlib.sha256(page.encode()+b''.join((s/f).read_bytes() for f in F)).hexdigest()[:8]
(d/'sw.js').write_text("const V='gym-%s',F=%s;\n"%(v,json.dumps(['./','index.html']+F))+'''self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('gym-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
''')
print('built',v,len(page))
