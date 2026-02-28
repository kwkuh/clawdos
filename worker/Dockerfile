FROM node:22-alpine

# Fix: Prisma client compiled for OpenSSL 1.1.x but alpine ships OpenSSL 3.x
RUN apk add --no-cache openssl1.1-compat

WORKDIR /app

# Copy package files
COPY package.json ./
RUN npm install --production=false

# Copy prisma schema
COPY prisma ./prisma

# Copy source and build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

# Generate prisma client at runtime using local prisma CLI (pinned v5, avoids npx pulling v7)
CMD ["sh", "-c", "./node_modules/.bin/prisma generate && node dist/index.js"]
