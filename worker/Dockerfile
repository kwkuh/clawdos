FROM node:20-alpine

# Install OpenSSL 3 (required by Prisma 5.x query engine on Alpine)
RUN apk add --no-cache openssl

WORKDIR /app

# Copy package files and prisma schema BEFORE npm install
# (postinstall runs `prisma generate` which needs schema.prisma)
COPY package.json ./
COPY prisma ./prisma

RUN npm install --production=false

# Copy source and build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

CMD ["node", "dist/index.js"]
