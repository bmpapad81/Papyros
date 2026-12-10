Unicode true
ManifestDPIAware true
SetCompressor /SOLID lzma
SetCompressorDictSize 32
RequestExecutionLevel user

!ifndef APPNAME
  !define APPNAME "Papyros"
!endif
!define APPID "Papyros"
!define AUTHOR "Babis-Marios Papadopoulos (bmousis)"
!define EXENAME "${APPID}.exe"
!ifndef VERSION
  !define VERSION "0.0.0"
!endif
!define PROGID "${APPID}.Document"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APPID}"
!define WV2GUID "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

!include "FileFunc.nsh"

Name "${APPNAME}"
OutFile "..\release\${APPNAME}-${VERSION}-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\${APPNAME}"
InstallDirRegKey HKCU "Software\${APPID}" "InstallDir"
BrandingText "${APPNAME} ${VERSION}"
VIProductVersion "${VERSION}.0"
VIAddVersionKey /LANG=1032 "ProductName" "${APPNAME}"
VIAddVersionKey /LANG=1032 "FileDescription" "Εγκατάσταση ${APPNAME}"
VIAddVersionKey /LANG=1032 "FileVersion" "${VERSION}"
VIAddVersionKey /LANG=1032 "ProductVersion" "${VERSION}"
VIAddVersionKey /LANG=1032 "LegalCopyright" "© 2026 ${AUTHOR}"
VIAddVersionKey /LANG=1032 "CompanyName" "${AUTHOR}"

!include "MUI2.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"
!define MUI_ICON "..\build\icon.ico"
!define MUI_UNICON "..\build\icon.ico"
!define MUI_ABORTWARNING

; Εγκατάσταση με ένα κλικ: μία σελίδα με «Εγκατάσταση», μετά πρόοδος και αυτόματη εκκίνηση
Page custom OneClickPage OneClickLeave
!define MUI_PAGE_CUSTOMFUNCTION_SHOW InstFilesShow
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Greek"

Var Dlg
Var ChkDesktop
Var ChkAssoc
Var OptDesktop
Var OptAssoc
Var LnkOptions
Var BigFont

Function .onInit
  InitPluginsDir
  File "/oname=$PLUGINSDIR\license.txt" "license.generated.txt"
  StrCpy $OptDesktop ${BST_CHECKED}
  StrCpy $OptAssoc ${BST_CHECKED}
  ; κράτα τις επιλογές της προηγούμενης εγκατάστασης (σημαντικό για τις αθόρυβες ενημερώσεις)
  ReadRegStr $1 HKCU "Software\${APPID}" "OptDesktop"
  ${If} $1 == "0"
    StrCpy $OptDesktop ${BST_UNCHECKED}
  ${EndIf}
  ReadRegStr $1 HKCU "Software\${APPID}" "OptAssoc"
  ${If} $1 == "0"
    StrCpy $OptAssoc ${BST_UNCHECKED}
  ${EndIf}
  IfSilent 0 +2
    Return
  ; Το πρόγραμμα χρησιμοποιεί το Microsoft Edge WebView2 (υπάρχει ήδη στα Windows 10/11)
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\${WV2GUID}" "pv"
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    ReadRegStr $0 HKLM "SOFTWARE\Microsoft\EdgeUpdate\Clients\${WV2GUID}" "pv"
  ${EndIf}
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\${WV2GUID}" "pv"
  ${EndIf}
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    MessageBox MB_YESNO|MB_ICONEXCLAMATION "Για να λειτουργήσει το ${APPNAME} χρειάζεται το Microsoft Edge WebView2 Runtime, που δεν βρέθηκε σε αυτόν τον υπολογιστή.$\r$\n$\r$\nΘέλεις να ανοίξει η σελίδα λήψης της Microsoft; (Η εγκατάσταση θα συνεχιστεί κανονικά.)" IDNO +2
      ExecShell "open" "https://go.microsoft.com/fwlink/p/?LinkId=2124703"
  ${EndIf}
FunctionEnd

Function OneClickPage
  !insertmacro MUI_HEADER_TEXT "Papyros ${VERSION}" "Πρόγραμμα ανάγνωσης και επεξεργασίας PDF"
  GetDlgItem $0 $HWNDPARENT 1
  SendMessage $0 ${WM_SETTEXT} 0 "STR:Εγκατάσταση"
  GetDlgItem $0 $HWNDPARENT 3
  ShowWindow $0 ${SW_HIDE}
  nsDialogs::Create 1018
  Pop $Dlg

  ${NSD_CreateIcon} 0 4u 24u 24u ""
  Pop $0
  ${NSD_SetIconFromInstaller} $0 $1
  CreateFont $BigFont "Segoe UI" 14 700
  ${NSD_CreateLabel} 32u 4u 100% 14u "Papyros"
  Pop $0
  SendMessage $0 ${WM_SETFONT} $BigFont 1
  ${NSD_CreateLabel} 32u 18u 100% 10u "Διάβασε, σχολίασε, υπόγραψε και επεξεργάσου τα PDF σου."
  Pop $0

  ${NSD_CreateLabel} 0 42u 100% 20u "Πάτησε «Εγκατάσταση». Το Papyros θα εγκατασταθεί για τον λογαριασμό σου, χωρίς δικαιώματα διαχειριστή, και θα ανοίξει μόλις τελειώσει."
  Pop $0
  ${NSD_CreateLabel} 0 66u 100% 10u "Πατώντας «Εγκατάσταση» αποδέχεσαι την Άδεια χρήσης."
  Pop $0
  ${NSD_CreateLink} 0 78u 60u 10u "Άδεια χρήσης"
  Pop $0
  ${NSD_OnClick} $0 ShowLicense
  ${NSD_CreateLink} 70u 78u 60u 10u "Επιλογές ▾"
  Pop $LnkOptions
  ${NSD_OnClick} $LnkOptions ToggleOptions

  ${NSD_CreateCheckbox} 0 96u 100% 12u "Συντόμευση στην επιφάνεια εργασίας"
  Pop $ChkDesktop
  ${NSD_SetState} $ChkDesktop $OptDesktop
  ${NSD_CreateCheckbox} 0 110u 100% 12u "Να εμφανίζεται στο «Άνοιγμα με» και στις Προεπιλεγμένες εφαρμογές για τα PDF"
  Pop $ChkAssoc
  ${NSD_SetState} $ChkAssoc $OptAssoc
  ShowWindow $ChkDesktop ${SW_HIDE}
  ShowWindow $ChkAssoc ${SW_HIDE}

  nsDialogs::Show
FunctionEnd
Function ShowLicense
  Pop $0
  ExecShell "open" "notepad.exe" '"$PLUGINSDIR\license.txt"'
FunctionEnd
Function ToggleOptions
  Pop $0
  ShowWindow $ChkDesktop ${SW_SHOW}
  ShowWindow $ChkAssoc ${SW_SHOW}
  ShowWindow $LnkOptions ${SW_HIDE}
FunctionEnd
Function OneClickLeave
  ${NSD_GetState} $ChkDesktop $OptDesktop
  ${NSD_GetState} $ChkAssoc $OptAssoc
FunctionEnd
Function InstFilesShow
  GetDlgItem $0 $HWNDPARENT 3
  ShowWindow $0 ${SW_HIDE}
FunctionEnd

Section "Install"
  SetAutoClose true
  nsExec::Exec 'taskkill /F /IM "${EXENAME}"'
  SetOutPath "$INSTDIR"
  File "/oname=${EXENAME}" "..\dist\Papyros\Papyros-win_x64.exe"
  File "/oname=icon.ico" "..\build\icon.ico"
  File "/oname=THIRD_PARTY_NOTICES.txt" "notices.generated.txt"
  File "/oname=LICENSE.txt" "..\LICENSE.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  WriteRegStr HKCU "Software\${APPID}" "InstallDir" "$INSTDIR"
  ${If} $OptDesktop == ${BST_CHECKED}
    WriteRegStr HKCU "Software\${APPID}" "OptDesktop" "1"
  ${Else}
    WriteRegStr HKCU "Software\${APPID}" "OptDesktop" "0"
  ${EndIf}
  ${If} $OptAssoc == ${BST_CHECKED}
    WriteRegStr HKCU "Software\${APPID}" "OptAssoc" "1"
  ${Else}
    WriteRegStr HKCU "Software\${APPID}" "OptAssoc" "0"
  ${EndIf}

  CreateShortcut "$SMPROGRAMS\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico"
  ${If} $OptDesktop == ${BST_CHECKED}
    CreateShortcut "$DESKTOP\${APPNAME}.lnk" "$INSTDIR\${EXENAME}" "" "$INSTDIR\icon.ico"
  ${EndIf}

  ${If} $OptAssoc == ${BST_CHECKED}
    WriteRegStr HKCU "Software\Classes\${PROGID}" "" "Έγγραφο PDF"
    WriteRegStr HKCU "Software\Classes\${PROGID}\DefaultIcon" "" '"$INSTDIR\icon.ico",0'
    WriteRegStr HKCU "Software\Classes\${PROGID}\shell\open\command" "" '"$INSTDIR\${EXENAME}" "%1"'
    WriteRegStr HKCU "Software\Classes\.pdf\OpenWithProgids" "${PROGID}" ""
    WriteRegStr HKCU "Software\Classes\Applications\${EXENAME}\shell\open\command" "" '"$INSTDIR\${EXENAME}" "%1"'
    WriteRegStr HKCU "Software\Classes\Applications\${EXENAME}\SupportedTypes" ".pdf" ""
    WriteRegStr HKCU "Software\Classes\Applications\${EXENAME}" "FriendlyAppName" "${APPNAME}"
    ; εμφάνιση στις «Προεπιλεγμένες εφαρμογές» των Windows
    WriteRegStr HKCU "Software\${APPID}\Capabilities" "ApplicationName" "${APPNAME}"
    WriteRegStr HKCU "Software\${APPID}\Capabilities" "ApplicationDescription" "Ανάγνωση και επεξεργασία PDF"
    WriteRegStr HKCU "Software\${APPID}\Capabilities" "ApplicationIcon" '"$INSTDIR\icon.ico",0'
    WriteRegStr HKCU "Software\${APPID}\Capabilities\FileAssociations" ".pdf" "${PROGID}"
    WriteRegStr HKCU "Software\RegisteredApplications" "${APPID}" "Software\${APPID}\Capabilities"
    System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
  ${EndIf}

  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "${APPNAME}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${VERSION}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "${AUTHOR}"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" '"$INSTDIR\icon.ico",0'
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNINSTKEY}" "EstimatedSize" 22000
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1
SectionEnd

; Μετά την εγκατάσταση (και την αθόρυβη ενημέρωση) το πρόγραμμα ανοίγει αμέσως
; (με /NORUN — αθόρυβη ενημέρωση στο κλείσιμο — δεν ξανανοίγει)
Function .onInstSuccess
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/NORUN" $1
  IfErrors 0 +2
    Exec '"$INSTDIR\${EXENAME}"'
FunctionEnd

Section "Uninstall"
  nsExec::Exec 'taskkill /F /IM "${EXENAME}"'
  Delete "$SMPROGRAMS\${APPNAME}.lnk"
  Delete "$DESKTOP\${APPNAME}.lnk"
  RMDir /r "$INSTDIR"
  DeleteRegKey HKCU "Software\Classes\${PROGID}"
  DeleteRegValue HKCU "Software\Classes\.pdf\OpenWithProgids" "${PROGID}"
  DeleteRegKey HKCU "Software\Classes\Applications\${EXENAME}"
  DeleteRegValue HKCU "Software\RegisteredApplications" "${APPID}"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\${APPID}"
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
SectionEnd
