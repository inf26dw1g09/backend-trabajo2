@echo off
chcp 65001 >nul
cd /d "%~dp0.."
echo === Subir las imagenes a Docker Hub (cuenta inf26dw1g09) ===
echo Te pedira la contrasena de Docker Hub (al escribirla no se ve nada, es normal).
docker login -u inf26dw1g09
if errorlevel 1 ( echo No se pudo iniciar sesion. & pause & exit /b 1 )
docker compose build
docker compose push
if errorlevel 1 ( echo Ha fallado la subida. Copia el error y pasaselo a Claude. & pause & exit /b 1 )
echo.
echo Subidas: https://hub.docker.com/r/inf26dw1g09/node-app y https://hub.docker.com/r/inf26dw1g09/mysql-db
pause
