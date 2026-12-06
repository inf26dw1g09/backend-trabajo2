# API Biblioteca – Trabajo Práctico M2

Trabajo de **Desenvolvimento Web I** (Informática, Universidade da Maia, curso 2026/27), Avaliação Contínua – Momento 2.

Grupo **inf26dw1g09**:

- Jaime Martínez Moreno (A051840) – GitHub: [jamartinez26](https://github.com/jamartinez26)
- Adrián Pineda (A051585) – GitHub: [PinedaCaballero](https://github.com/PinedaCaballero)

Trabajamos los dos juntos en el ordenador de Jaime; por eso todos los commits aparecen desde su cuenta de GitHub.

## Descripción breve del tema

API REST para gestionar una biblioteca: **usuarios**, **autores**, **libros** y **préstamos**. Permite consultar, crear, modificar y borrar cada recurso (CRUD), filtrar resultados con parámetros en la URL y controla automáticamente qué libros están disponibles según los préstamos activos.

- Relación **1:n**: un autor tiene varios libros.
- Relación **m:n**: usuarios ↔ libros, a través de los préstamos.

![Arquitectura del sistema](doc/images/arquitectura.png)

## Inicio rápido

Requisito: [Docker Desktop](https://www.docker.com/products/docker-desktop/) en marcha.

```bash
docker compose up -d --build
```

La API queda en <http://localhost:3000>. Prueba: <http://localhost:3000/libros>.

Parar: `docker compose down` (añadir `-v` para borrar también los datos y volver a cargar `schema.sql`).

Más detalles en el [Capítulo 3](doc/c3.md).

## Organización del repositorio

| Ruta | Contenido |
| --- | --- |
| [`src/`](src) | Código de la API (Node.js + Express): `index.js`, `config/`, `routes/`, `controllers/`, `utils/` |
| [`db/`](db) | `schema.sql` (tablas + 30 registros por tabla) y `Dockerfile` de la imagen MySQL |
| [`api/openapi.yaml`](api/openapi.yaml) | Documentación de la API en OpenAPI 3.0 |
| [`api/biblioteca.postman_collection.json`](api/biblioteca.postman_collection.json) | Colección de Postman |
| [`Dockerfile`](Dockerfile) | Imagen de la API |
| [`docker-compose.yml`](docker-compose.yml) | Aplicación multi-contenedor (Node.js + MySQL) |
| [`doc/`](doc) | Capítulos del informe (imágenes en `doc/images/`) |
| [`scripts/`](scripts) | Accesos directos para Windows: arrancar, parar, reiniciar datos, subir a Docker Hub y a GitHub |

## Imágenes en Docker Hub

- [`inf26dw1g09/node-app`](https://hub.docker.com/r/inf26dw1g09/node-app) – la API
- [`inf26dw1g09/mysql-db`](https://hub.docker.com/r/inf26dw1g09/mysql-db) – MySQL con el esquema y los datos

## Tecnologías

- [Node.js](https://nodejs.org) – servidor de aplicaciones
- [Express 5](https://expressjs.com) – framework web
- [MySQL 8](https://www.mysql.com) – sistema de gestión de bases de datos
- [OpenAPI 3.0](https://swagger.io/specification/v3/) – documentación de la API
- [Postman](https://www.postman.com) – pruebas de la API
- [Docker](https://www.docker.com) y Docker Compose – contenedores

### Frameworks y librerías

- [`express`](https://www.npmjs.com/package/express) – rutas y servidor HTTP
- [`mysql2`](https://www.npmjs.com/package/mysql2) – conexión a MySQL (pool + promesas)
- [`cors`](https://www.npmjs.com/package/cors) – permite llamadas desde otros orígenes
- [`dotenv`](https://www.npmjs.com/package/dotenv) – variables de entorno desde `.env`
- [`nodemon`](https://www.npmjs.com/package/nodemon) – recarga automática en desarrollo

## Informe

1. [Presentación del proyecto](doc/c1.md)
2. [Recursos: modelo de datos y API](doc/c2.md)
3. [Producto: instalación, ejecución y pruebas](doc/c3.md)
4. [Presentación](doc/c4.md)
5. [Utilización de herramientas de Inteligencia Artificial](doc/c5.md)
