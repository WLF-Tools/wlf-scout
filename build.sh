#!/usr/bin/env bash
# WLF Scout derleme betigi: uygulamayi, kurulum dosyasini ve portable zip'i uretir.
# Gereken: .NET 8 SDK, NSIS (makensis), Python 3
set -euo pipefail
PY=""
for c in python3 python; do "$c" -c "" >/dev/null 2>&1 && PY=$c && break; done
[ -n "$PY" ] || { echo "Python 3 bulunamadi" >&2; exit 1; }
cd "$(dirname "$0")"
VERSION=$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' WLFScout.csproj)

rm -rf out bin obj dist
dotnet publish -c Release -o out
rm -f out/*.xml

"$PY" scripts/gen_nsis_lists.py out
makensis -V2 -DVERSION="$VERSION" installer.nsi

mkdir -p dist
mv out/WLF-Scout-Setup.exe "dist/WLF-Scout-Setup-$VERSION.exe"
"$PY" - "$VERSION" <<'PY'
import os, sys, zipfile
v = sys.argv[1]
with zipfile.ZipFile(f'dist/WLF-Scout-Portable-{v}.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for d, _, fs in os.walk('out'):
        for f in fs:
            full = os.path.join(d, f)
            z.write(full, os.path.join('WLF Scout', os.path.relpath(full, 'out')))
PY
ls -la dist
