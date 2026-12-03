@echo off
chcp 65001 >nul
cd /d "%~dp0.."
docker compose down
echo Contenedores parados (los datos se conservan).
pause
