from pathlib import Path
import sys
p=Path(__file__).resolve().parent
out=p/'trial.html' if '--test' in sys.argv else p/'index.html'
s=(p/'shell.html').read_text('utf8')
s=s.replace('/*ART*/','\n'.join((p/(name+'.js')).read_text('utf8') for name in ('icons','sprite-paint','town','art')))
s=s.replace('/*WIKICSS*/',(p/'wiki.css').read_text('utf8')+'\n'+(p/'terminal.css').read_text('utf8'))
for name in ['storage','field','wild','orbits','utility','structures','engine','progression','voltage','ae','ports','dispatch','advanced-structures','arcane','living','industry','batch','quest-index','commissions','audio','ui','blueprint','handbook','recipe-graph','wiki-data','wiki','storage-ui','utility-ui','expedition','inventory','terminal']:
    s=s.replace('/*'+name.upper()+'*/',(p/(name+'.js')).read_text('utf8'))
assert '<title>炉谷工坊' in s and '/*' not in s
out.write_text(s,'utf8')
if out.name=='index.html':
    desk=Path.home()/'Desktop'/'炉谷工坊-LV试玩版.html'
    if desk.parent.is_dir():
        desk.write_text(s,'utf8')
print(out, out.stat().st_size)
