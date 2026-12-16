from pathlib import Path
import shutil
import subprocess

subprocess.run('npm run build', shell=True, check=True)
Path('dist/server').mkdir(parents=True, exist_ok=True)
Path('dist/.openai').mkdir(parents=True, exist_ok=True)
shutil.copyfile('build/worker/server/index.js', 'dist/server/index.js')
shutil.copyfile('build/worker/.openai/hosting.json', 'dist/.openai/hosting.json')
