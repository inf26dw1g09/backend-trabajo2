@echo off
chcp 65001 >nul
cd /d "%~dp0.."
where git >nul 2>&1
if errorlevel 1 (
  echo Git no esta instalado. Instalalo desde https://git-scm.com/download/win y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
echo === Cambios que se van a subir ===
git status --short
echo.
choice /m "Subir estos cambios a GitHub"
if errorlevel 2 exit /b 0
git config user.name >nul 2>&1 || git config user.name "jamartinez26"
git config user.email >nul 2>&1 || git config user.email "e.jmartinez2006@go.ugr.es"
git add -A
git commit -m "Bloque 2: Docker multi-contenedor, OpenAPI, Postman, filtros, 30 registros por tabla e informe"
git push
if errorlevel 1 ( echo Ha fallado el push. Copia el error y pasaselo a Claude. & pause & exit /b 1 )
echo Subido a https://github.com/inf26dw1g09/backend-trabajo2
pause
