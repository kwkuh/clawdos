FROM node:22-alpine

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

# Generate prisma client at runtime (requires DATABASE_URL from env)
CMD ["sh", "-c", "npx prisma generate && node dist/index.js"]
