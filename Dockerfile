# Stage 1: Build Angular SPA and TypeScript CLI bundle
FROM node:20-alpine AS builder

WORKDIR /workspace

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY angular.json tsconfig.json tsconfig.app.json tsconfig.cli.json ./
COPY src/ ./src/
COPY JAVASCRIPT/ ./JAVASCRIPT/
COPY CSS/ ./CSS/
COPY docs/ ./docs/
COPY ["Prueba Tca_PHP.pdf", "./"]

RUN npm run build:all

# Stage 2: Isolated non-root CLI container for Exercise 1 (Angular/TypeScript SOLID domain)
FROM node:20-alpine AS cli

WORKDIR /workspace

COPY --from=builder --chown=node:node /workspace/dist/cli /workspace/dist/cli

USER node

ENTRYPOINT ["node", "/workspace/dist/cli/cli/fibonacci.js"]
CMD ["2026-06-01 00:00:00", "2026-06-30 23:59:59"]

# Stage 3: Hardened Nginx serving compiled Angular app + static exercises (JAVASCRIPT & CSS)
FROM nginx:stable-alpine AS web

COPY --from=builder /workspace/dist/admision-dinahosting/browser /usr/share/nginx/html
COPY nginx/default.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
