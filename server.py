"""Inicializador compatível com a Central de Aplicativos do Windows."""
from pathlib import Path
import os
import shutil
import subprocess

if __name__ == '__main__':
    root = Path(__file__).resolve().parent
    node = shutil.which('node')
    if not node:
        candidates = sorted(Path('C:/Program Files/WindowsApps').glob('OpenAI.CodexPrimaryRuntime.*/dependencies/node/bin/node.exe'))
        node = str(candidates[-1]) if candidates else None
    if not node:
        raise RuntimeError('Instale Node.js 24 LTS: https://nodejs.org/')
    os.environ['PATH'] = str(Path(node).parent) + os.pathsep + os.environ.get('PATH', '')
    subprocess.run([node, str(root / 'server/index.mjs'), '--production'], cwd=root, check=True)
