FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package.json ./
RUN npm install --production=false

# Copy prisma schema from main app and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy source and build
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

CMD ["node", "dist/index.js"]
