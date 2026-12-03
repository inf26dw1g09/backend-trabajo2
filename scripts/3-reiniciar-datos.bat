@echo off
chcp 65001 >nul
cd /d "%~dp0.."
echo Esto borra los datos de MySQL y vuelve a cargar db/schema.sql (los 30 registros por tabla).
choice /m "Continuar"
if errorlevel 2 exit /b 0
docker compose down -v
call "%~dp01-iniciar.bat"
