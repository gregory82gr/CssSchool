"""Builds downloads/web-school-node-exercises.zip from the node-exercises folder.
Run from the repository root: python3 tools/build-node-zip.py"""
import os, zipfile
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = os.path.join(root, 'node-exercises')
out = os.path.join(root, 'downloads', 'web-school-node-exercises.zip')
os.makedirs(os.path.dirname(out), exist_ok=True)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for folder, dirs, files in os.walk(src):
        dirs.sort()
        for f in sorted(files):
            full = os.path.join(folder, f)
            rel = os.path.relpath(full, src)
            info = zipfile.ZipInfo(os.path.join('web-school-node-exercises', rel), date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = 0o644 << 16
            with open(full, 'rb') as fh:
                z.writestr(info, fh.read())
print('Wrote', os.path.relpath(out, root))
