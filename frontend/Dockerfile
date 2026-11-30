# ---- Stage 1: build do Angular (produção) ----
FROM node:24-bookworm-slim AS build

WORKDIR /app

# Instala as dependências a partir do lockfile (build reprodutível).
COPY package.json package-lock.json ./
RUN npm ci

# Copia o restante do código e gera o build otimizado.
COPY . .
RUN npx ng build

# ---- Stage 2: nginx servindo os arquivos estáticos ----
FROM nginx:alpine

# Nossa configuração (SPA + proxy /api) no lugar da default.
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copia só o resultado do build (o Node/node_modules ficam para trás).
COPY --from=build /app/dist/frontend/browser /usr/share/nginx/html

EXPOSE 80
