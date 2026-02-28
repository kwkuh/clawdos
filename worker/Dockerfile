FROM node:20-alpine

# Install OpenSSL 3 (required by Prisma 5.x query engine on Alpine)
RUN apk add --no-cache openssl

WORKDIR /app

# Copy package files
COPY package.json ./
RUN npm install --production=false

# Copy prisma schema and generate client (with correct binary target)
COPY prisma ./prisma
RUN ./node_modules/.bin/prisma generate

# Copy source and build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

CMD ["node", "dist/index.js"]
