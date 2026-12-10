#!/usr/bin/env bash
# WLF Scout derleme betigi: uygulamayi, kurulum dosyasini ve portable zip'i uretir.
# Gereken: .NET 8 SDK, NSIS (makensis), python3
set -euo pipefail
cd "$(dirname "$0")"
VERSION=$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' WLFScout.csproj)

rm -rf out bin obj dist
dotnet publish -c Release -o out
rm -f out/*.xml

python3 scripts/gen_nsis_lists.py out
makensis -V2 -DVERSION="$VERSION" installer.nsi

mkdir -p dist
mv out/WLF-Scout-Setup.exe "dist/WLF-Scout-Setup-$VERSION.exe"
python3 - "$VERSION" <<'PY'
import os, sys, zipfile
v = sys.argv[1]
with zipfile.ZipFile(f'dist/WLF-Scout-Portable-{v}.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for d, _, fs in os.walk('out'):
        for f in fs:
            full = os.path.join(d, f)
            z.write(full, os.path.join('WLF Scout', os.path.relpath(full, 'out')))
PY
ls -la dist
