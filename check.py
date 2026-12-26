from pathlib import Path
from playwright.sync_api import sync_playwright
base=Path(__file__).parent
with sync_playwright() as p:
 b=p.chromium.launch(channel='msedge',headless=True)
 page=b.new_page()
 page.goto((base/'trial.html').resolve().as_uri())
 for seed in [4,71,234]:
  result=page.evaluate((base/'journey.js').read_text('utf8').replace('seed=99',f'seed={seed}'))
  print(seed,result)
  assert isinstance(result,dict) and result['done']==-1
 b.close()
