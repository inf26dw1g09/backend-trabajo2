# Imagen de la API (Node.js + Express) - grupo inf26dw1g09
FROM node:22-alpine

LABEL maintainer="Jaime Martínez Moreno <A051840@umaia.pt>"

WORKDIR /app

# Se copia el proyecto (lo que excluye .dockerignore no entra: .env, .git, doc, db, api...).
# Si en el PC ya existe node_modules (ejecutado "npm install"), se aprovecha tal cual.
# Si no existe (por ejemplo, al descargar el ZIP o clonar el repositorio), se instalan
# las dependencias aquí con "npm ci". Motivo de las dos vías: en el equipo de Jaime el
# antivirus (Avast) intercepta el HTTPS y "npm ci" dentro de Docker fallaba con
# UNABLE_TO_VERIFY_LEAF_SIGNATURE; las librerías son JavaScript puro, así que las
# instaladas en Windows funcionan igual en Linux.
COPY . .
RUN if [ ! -d node_modules/express ]; then npm ci --omit=dev; fi

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["node", "src/index.js"]
