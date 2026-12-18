"""Generate an isolated edition, leaving v50 intact. python graphics-next/pack.py OUT"""
from pathlib import Path
import shutil,sys,hashlib
src=Path(__file__).resolve().parent
game=src.parent/'core54'
out=Path(sys.argv[1]).resolve()
assert out!=game and game not in out.parents and out!=src and out!=src.parent and out!=src.parent/'v50'
out.mkdir(parents=True,exist_ok=True)
s=(game/'index.html').read_text()
def patch(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
patch('<script src="hotels.js"></script>','<script src="hotels.js"></script><link rel="stylesheet" href="next.css"><script src="babylon.js"></script><script src="loaders.js"></script><script src="resort.js"></script><script src="software.js"></script><link rel="stylesheet" href="photo-tour.css"><script src="photo-tour.js"></script><script src="next.js"></script>')
patch('/* 44.0 local gameplay candidate: no service worker registration. */',(src/'bridge.js').read_text())
patch('requestAnimationFrame(tick);if(document.hidden||!RW42.isHome()||intro.open)', 'requestAnimationFrame(tick);if(window.RitsaActive||document.hidden||!RW42.isHome()||intro.open)')
patch("addEventListener('keydown',e=>{if(!RW42.isHome()||intro.open", "addEventListener('keydown',e=>{if(window.RitsaActive||!RW42.isHome()||intro.open")
cta="add('Начать уборку в 3D',enter3D,'primary',!stockReady());"
patch(cta,cta+'\n'+(src/'housekeeping.js').read_text())
patch('СОЧИ　✦　СЕЗОН 1　·　50.0','АДЛЕР　✦　ГРЕЙС РИЦА　·　3D')
patch('if(prefs.quality!==\'2D\')setTimeout(load50,300)',"if(!window.RitsaNext && prefs.quality!=='2D')setTimeout(load50,300)")
patch('Привет! Ты как раз к закату. Чемодан можно оставить у стойки. Пойдём смотреть город?', 'Пойдём к морю? Покажу набережную и наши отели.')
patch('А у меня на ресепшене целая очередь. Поможешь встретить гостей? За смену заплачу.', 'Хочешь поработать в отеле? Выбирай смену и получай RC.')
patch('Твой стартовый капитал','На счёте')
patch('Путь можно сменить в любой момент. Все деньги игровые.', 'Роль можно сменить в игре. RC — игровая валюта.')
(out/'index.html').write_text(s)
sys.dont_write_bytecode=True
# Optional A/B asset stays outside the production precache.
for name in ['mesh-head.glb','mesh-head-painted.glb','mesh-head-expressive.glb','CREDIT.md']:
 shutil.copyfile(src/'meshy'/name,out/name)
files=['index.html']
for mesh in sorted((src/'assets').glob('*.glb')):
 shutil.copyfile(mesh,out/mesh.name);files.append(mesh.name)
for base,names in [(game,'art.webp guides.glb hotels.js resort.js babylon.js loaders.js icon-192.png icon-512.png manifest.webmanifest'),(src,'host.glb tailors.jpg regions.webp finishes.webp sochi.webp next.css software.js photo-tour.js photo-tour.css')]:
 for name in names.split():
  shutil.copyfile(base/name,out/name);files.append(name)
for name in ['map.html','map-data.js']:
 shutil.copyfile(src/name,out/name);files.append(name)
(out/'map-media').mkdir(exist_ok=True)
for media in sorted((src/'map-media').glob('*.webp')):
 name='map-media/'+media.name
 shutil.copyfile(media,out/name);files.append(name)
(out/'photos').mkdir(exist_ok=True)
for photo in sorted((src/'photos').glob('*.webp')):
 name='photos/'+photo.name
 shutil.copyfile(photo,out/name);files.append(name)
from character_finish import refine_guides
refine_guides(out)
from city_finish import refine_skyline
refine_skyline(out)
modules='const properties='+(src/'assets'/'estates.json').read_text()+';\n'+'\n'.join((src/f).read_text() for f in ['assets.js','coast.js','bay.js','portfolio.js'])
engine=(src/'next.js').read_text()
assert engine.count('// COAST_MODULE')==1
(out/'next.js').write_text(engine.replace('// COAST_MODULE',modules))
files.append('next.js')
key=hashlib.sha256(b''.join((out/n).read_bytes() for n in files)).hexdigest()[:14]
sw=(game/'sw.js').read_text().split('self.addEventListener',1)[1]
(out/'sw.js').write_text("const cache='rw-graphics-"+key+"', items="+str(['./']+['./'+n for n in files])+";\nself.addEventListener"+sw.replace("k.startsWith('relexia-world50-')","(k.startsWith('rw-graphics-')||k.startsWith('relexia-world50-'))"))
print(key)
