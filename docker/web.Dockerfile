FROM node:24-slim
RUN npm install -g pnpm@12 \
 && mkdir -p /app/node_modules /app/apps/web/node_modules /app/apps/web/.next /pnpm-store \
 && chown -R node:node /app /pnpm-store
USER node
RUN pnpm config set store-dir /pnpm-store --global
WORKDIR /app
