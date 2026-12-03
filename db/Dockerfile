# Imagen de la base de datos (MySQL 8) con el esquema y los datos de prueba - grupo inf26dw1g09
FROM mysql:8.0

LABEL maintainer="Jaime Martínez Moreno <A051840@umaia.pt>"

# MySQL ejecuta automáticamente los .sql de esta carpeta la primera vez que arranca
COPY schema.sql /docker-entrypoint-initdb.d/01-schema.sql
