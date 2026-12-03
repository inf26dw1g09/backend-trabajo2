# Imagen de la API (Node.js + Express) - grupo inf26dw1g09
FROM node:22-alpine

LABEL maintainer="Jaime Martínez Moreno <A051840@umaia.pt>"

WORKDIR /app

# Las dependencias (node_modules) se instalan antes en el PC con "npm install" y se copian
# a la imagen. Motivo: en nuestro equipo el antivirus (Avast) intercepta las conexiones HTTPS
# y "npm ci" dentro de Docker falla con UNABLE_TO_VERIFY_LEAF_SIGNATURE.
# Las librerías que usamos son JavaScript puro, así que funcionan igual en Windows y en Linux.
# (En un equipo sin ese problema se podría usar: COPY package*.json ./ + RUN npm ci --omit=dev)
COPY package*.json ./
COPY node_modules ./node_modules
COPY src ./src

ENV NODE_ENV=production
ENV PORT=3000
EXPOSE 3000

CMD ["node", "src/index.js"]
