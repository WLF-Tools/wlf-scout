"""out/ klasorundeki dosyalardan NSIS kurulum/kaldirma listelerini uretir."""
import os
import sys

root = sys.argv[1] if len(sys.argv) > 1 else 'out'
files, dirs = [], []
for d, _, fs in os.walk(root):
    rel = os.path.relpath(d, root)
    if rel != '.':
        dirs.append(rel)
    for f in fs:
        if f.endswith('-Setup.exe'):
            continue
        files.append(os.path.normpath(os.path.join(rel, f)))

win = lambda p: p.replace('/', '\\')
with open('files_install.nsh', 'w') as o:
    for d in [''] + dirs:
        o.write('SetOutPath "$INSTDIR%s"\n' % ('\\' + win(d) if d else ''))
        for f in files:
            if os.path.dirname(f) == d:
                o.write('File "out\\%s"\n' % win(f))
with open('files_uninstall.nsh', 'w') as o:
    for f in files:
        o.write('Delete "$INSTDIR\\%s"\n' % win(f))
    for d in sorted(dirs, key=lambda x: -x.count('/')):
        o.write('RMDir "$INSTDIR\\%s"\n' % win(d))
print(f'{len(files)} dosya, {len(dirs)} klasor')
