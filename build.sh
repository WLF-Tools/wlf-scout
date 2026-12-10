#!/usr/bin/env bash
# WLF Scout derleme betigi: uygulamayi, kurulum dosyasini ve tek exe portable surumu uretir.
# Gereken: .NET 8 SDK, NSIS (makensis), Python 3
set -euo pipefail
PY=""
for c in python3 python; do "$c" -c "" >/dev/null 2>&1 && PY=$c && break; done
[ -n "$PY" ] || { echo "Python 3 bulunamadi" >&2; exit 1; }
cd "$(dirname "$0")"
VERSION=$(sed -n 's:.*<Version>\(.*\)</Version>.*:\1:p' WLFScout.csproj)

rm -rf out out-single bin obj dist
dotnet publish -c Release -o out
rm -f out/*.xml

"$PY" scripts/gen_nsis_lists.py out
makensis -V2 -DVERSION="$VERSION" installer.nsi

mkdir -p dist
mv out/WLF-Scout-Setup.exe "dist/WLF-Scout-Setup-$VERSION.exe"

# Portable: dll'ler ve arayuz dosyalari exe'nin icinde, tek dosya
dotnet publish -c Release -o out-single -p:PublishSingleFile=true \
  -p:IncludeNativeLibrariesForSelfExtract=true -p:EnableCompressionInSingleFile=true
cp "out-single/WLF Scout.exe" "dist/WLF-Scout-Portable-$VERSION.exe"
ls -la dist
