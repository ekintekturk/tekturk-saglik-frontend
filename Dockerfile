# --- 1. ASAMA: React uygulamasini derle ---
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund
COPY . .
RUN npm run build

# --- 2. ASAMA: Caddy hem statik dosyalari sunar hem API'ye yonlendirir hem SSL halleder ---
FROM caddy:2-alpine
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
