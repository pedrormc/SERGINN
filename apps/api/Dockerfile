FROM node:20-alpine AS builder

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app
COPY package.json ./
RUN pnpm install
COPY . .
RUN pnpm build

FROM node:20-alpine AS runner

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

WORKDIR /app
ENV NODE_ENV=production

COPY package.json ./
RUN pnpm install --prod

COPY --from=builder /app/dist ./dist

RUN mkdir -p /app/uploads
EXPOSE 3001

CMD ["node", "dist/main.js"]
