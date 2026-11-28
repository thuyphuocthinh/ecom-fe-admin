# Starter multi-stage Dockerfile for ecom-admin (Vite + React SPA)
# Build & test locally:
#   docker build -t ecom-admin:practice .
#   docker run --rm -p 3005:80 ecom-admin:practice

# Stage 1: Install dependencies and build static bundle
FROM node:22-alpine AS builder
WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm build

# Stage 2: Serve static files with Nginx
FROM nginx:1.27-alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
