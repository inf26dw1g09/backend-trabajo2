# Imagen de la API (Node.js + Express) - grupo inf26dw1g09
FROM node:22-alpine

LABEL maintainer="Jaime Martínez Moreno <A051840@umaia.pt>"

WORKDIR /app

# Primero solo package*.json: si no cambian las dependencias, Docker reutiliza esta capa
COPY package*.json ./
# - ipv4first: evita los cuelgues de npm cuando la red de Docker no tiene IPv6
# - reintentos y sin audit/fund: menos peticiones de red y más tolerancia a cortes
# - si falla, se muestra el final del log de npm para poder ver la causa
RUN NODE_OPTIONS=--dns-result-order=ipv4first npm ci --omit=dev --no-audit --no-fund \
      --fetch-retries=5 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000 \
    || (tail -n 40 /root/.npm/_logs/*-debug-0.log; exit 1)

# Después el código de la aplicación
COPY src ./src

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["node", "src/index.js"]
