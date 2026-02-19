FROM node:22-alpine
RUN apk add --no-cache docker-cli curl
WORKDIR /app
RUN npm init -y && npm install express
COPY server.js .
CMD ["node", "server.js"]
