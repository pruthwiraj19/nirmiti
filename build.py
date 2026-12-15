from pathlib import Path
import base64,json,mimetypes
assets={}
for p in Path('web').rglob('*'):
 if p.is_file() and not p.match('p[0-5].jpg'):
  assets[str(p.relative_to('web'))]=[mimetypes.guess_type(p)[0] or 'text/plain',base64.b64encode(p.read_bytes()).decode()]
Path('dist/server/index.js').write_text(Path('worker.mjs').read_text()+'\nconst assets='+json.dumps(assets))
Path('dist/.openai/hosting.json').write_bytes(Path('.openai/hosting.json').read_bytes())
