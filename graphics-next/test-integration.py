from pathlib import Path
import hashlib,json,sys
core=Path('core54/index.html').read_text()
dist=Path(sys.argv[1])
s=(dist/'index.html').read_text()
def section(s):
 i=s.index('const RW39=(()=>')
 return s[i:s.index('</script>',i)]
expected=section(core)
if len(sys.argv)>2:
 assert sys.argv[2]=='--mobile-story-proof'
 patch=json.loads(Path('mobile/story-proof.json').read_text())
 assert expected.count(patch['before'])==1
 expected=expected.replace(patch['before'],patch['after'],1)
if len(sys.argv)>3:
 assert sys.argv[3]=='--campaign60'
 campaign=Path('mobile/campaign60-core.js').read_text()
 patches=[
 ('function story449Event(s,e){',campaign+'\nfunction story449Event(s,e){if(["start60","abandon60","claim60"].includes(e.kind))return story60Event(s,e);'),
 ("if(story449Depth===1&&e.t!='story449')story449Observe(out,e);".replace("!=","!=="),"if(story449Depth===1&&e.t!=='story449'){story449Observe(out,e);story60Observe(out,e);}"),
 ('return {accounting549Period,','return {story60View,story60Episodes,accounting549Period,')]
 for before,after in patches:
  assert expected.count(before)==1
  expected=expected.replace(before,after,1)
if len(sys.argv)>4:
 assert sys.argv[4]=='--dev61'
 for before,after in json.loads(Path('mobile/dev61-patches.json').read_text()):
  assert expected.count(before)==1
  expected=expected.replace(before,after,1)
assert expected==section(s),'Unexpected economic replay core difference'
for key in ('rw72-full-A','rw72-full-B','rw50-look','rw40-recovery-raw','rw-portfolio39-v1'):
 assert core.count(key)==s.count(key) and key in s
assert 'navigator.serviceWorker.register' in s
for name in ['next.js','software.js','lexi.glb','relex.glb','skyline.glb','sw.js']:
 assert (dist/name).stat().st_size>100
assert 'rw-graphics-' in (dist/'sw.js').read_text()
release={'version':'55.0-integrated','base':'07b09ff9c5f9b1d7af8c0993788b6a3d166a5497','graphics':'1a0020a3429c40572aaf2bf7bd42462e4c2f3df7','economy_sha256':hashlib.sha256(section(s).encode()).hexdigest()}
(dist/'release.json').write_text(json.dumps(release,indent=2)+'\n')
print('PASS expected economic core, existing save keys and release resources')
