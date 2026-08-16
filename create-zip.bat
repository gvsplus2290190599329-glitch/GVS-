@echo off
REM Script pour créer un ZIP du projet GVS+ (Windows)

echo 📦 Creation du fichier ZIP...

REM Créer le répertoire dist s'il n'existe pas
if not exist "dist" mkdir dist

REM Utiliser PowerShell pour créer le ZIP
powershell -Command "Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::CreateFromDirectory('.',  'dist/GVS-Plus-App.zip')"

echo ✅ ZIP cree: dist/GVS-Plus-App.zip
echo 📥 Vous pouvez maintenant telecharger le fichier!
pause
