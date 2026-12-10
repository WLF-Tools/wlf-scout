Unicode true
!include "MUI2.nsh"

!define APPNAME "WLF Scout"
!ifndef VERSION
  !define VERSION "1.1.7"
!endif
!define EXENAME "WLF Scout.exe"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\WLFScout"
!define WV2KEY "Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

Name "${APPNAME}"
OutFile "out\WLF-Scout-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\${APPNAME}"
InstallDirRegKey HKCU "Software\WLFScout" "InstallDir"
RequestExecutionLevel user
SetCompressor /SOLID lzma
BrandingText "${APPNAME} ${VERSION}"

VIProductVersion "${VERSION}.0"
VIAddVersionKey "ProductName" "${APPNAME}"
VIAddVersionKey "FileDescription" "${APPNAME} Kurulum"
VIAddVersionKey "FileVersion" "${VERSION}"
VIAddVersionKey "ProductVersion" "${VERSION}"
VIAddVersionKey "LegalCopyright" ""

!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "WLF Scout Kurulumuna Hoş Geldiniz"
!define MUI_WELCOMEPAGE_TEXT "WLF Scout, World League Football kariyer kaydınızı okuyarak oyuncuların güç, potansiyel ve yeteneklerini canlı olarak gösterir.$\r$\n$\r$\nUygulama kayıt dosyanızı yalnızca okur, hiçbir şeyi değiştirmez.$\r$\n$\r$\nDevam etmek için İleri'ye tıklayın."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXENAME}"
!define MUI_FINISHPAGE_RUN_TEXT "WLF Scout'u şimdi başlat"

!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_CUSTOMFUNCTION_LEAVE CheckDir
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Turkish"

Function .onInit
  SetShellVarContext current
  ReadRegStr $0 HKCU "Software\WLFScout" "InstallDir"
  StrCmp $0 "" 0 +2
    StrCpy $INSTDIR "$LOCALAPPDATA\Programs\${APPNAME}"
FunctionEnd

; Secilen klasore yazilabiliyor mu? (Program Files yonetici izni ister)
Function CheckDir
  ClearErrors
  CreateDirectory "$INSTDIR"
  FileOpen $0 "$INSTDIR\yazma-testi.tmp" w
  IfErrors 0 dirok
    MessageBox MB_OK|MB_ICONEXCLAMATION "Bu klasöre yazma izni yok:$\r$\n$INSTDIR$\r$\n$\r$\nVarsayılan klasör geri yüklendi. İleri'ye tıklayarak devam edebilirsiniz."
    StrCpy $INSTDIR "$LOCALAPPDATA\Programs\${APPNAME}"
    FindWindow $1 "#32770" "" $HWNDPARENT
    GetDlgItem $1 $1 1019
    SendMessage $1 ${WM_SETTEXT} 0 "STR:$INSTDIR"
    Abort
  dirok:
  FileClose $0
  Delete "$INSTDIR\yazma-testi.tmp"
FunctionEnd

Section "Install"
  !include "files_install.nsh"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Kaldir.exe"

  CreateDirectory "$SMPROGRAMS\${APPNAME}"
  CreateShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico"
  CreateShortcut "$SMPROGRAMS\${APPNAME}\${APPNAME} Kaldır.lnk" "$INSTDIR\Kaldir.exe"
  CreateShortcut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico"

  WriteRegStr HKCU "Software\WLFScout" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "${APPNAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Kaldir.exe"'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1

  ; WebView2 kontrolu (Windows 11'de hazir gelir)
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\${WV2KEY}" "pv"
  StrCmp $0 "" 0 wv2ok
  ReadRegStr $0 HKCU "Software\${WV2KEY}" "pv"
  StrCmp $0 "" 0 wv2ok
  ReadRegStr $0 HKLM "SOFTWARE\${WV2KEY}" "pv"
  StrCmp $0 "" 0 wv2ok
    MessageBox MB_YESNO|MB_ICONINFORMATION "WLF Scout için Microsoft Edge WebView2 bileşeni gerekiyor ve bilgisayarınızda bulunamadı.$\r$\n$\r$\nİndirme sayfası açılsın mı?" IDNO wv2ok
    ExecShell "open" "https://developer.microsoft.com/microsoft-edge/webview2/"
  wv2ok:
SectionEnd

Section "Uninstall"
  !include "files_uninstall.nsh"
  Delete "$INSTDIR\Kaldir.exe"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\${APPNAME}\${APPNAME}.lnk"
  Delete "$SMPROGRAMS\${APPNAME}\${APPNAME} Kaldır.lnk"
  RMDir "$SMPROGRAMS\${APPNAME}"
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$LOCALAPPDATA\${APPNAME}"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\WLFScout"
SectionEnd
