FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=80

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist
COPY drizzle.config.ts ./
COPY shared ./shared

EXPOSE 80

CMD ["sh", "-c", "npm run db:push && npm start"]
