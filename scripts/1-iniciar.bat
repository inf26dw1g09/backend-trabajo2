@echo off
chcp 65001 >nul
cd /d "%~dp0.."
echo === API Biblioteca - arrancar con Docker ===
docker info >nul 2>&1
if errorlevel 1 (
  echo.
  echo Docker Desktop no esta arrancado.
  echo Abrelo, espera a que abajo a la izquierda ponga "Engine running" y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
if not exist node_modules\express (
  echo Instalando dependencias de Node en el PC...
  call npm install
)
echo Construyendo las imagenes y arrancando los contenedores (la primera vez tarda unos minutos)...
docker compose up -d --build
if errorlevel 1 (
  echo.
  echo Ha fallado. Copia el error de arriba y pasaselo a Claude.
  pause
  exit /b 1
)
echo Esperando a que MySQL cargue los datos y la API responda...
for /l %%i in (1,1,60) do (
  curl -s -o nul http://localhost:3000/ && goto ok
  timeout /t 2 /nobreak >nul
)
echo.
echo La API no responde. Ultimas lineas del log:
docker compose logs --tail 30 node-app mysql-db
pause
exit /b 1
:ok
echo.
docker ps
echo.
echo Listo: la API esta en http://localhost:3000
start "" http://localhost:3000/libros
pause
