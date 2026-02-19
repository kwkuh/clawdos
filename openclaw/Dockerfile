FROM node:22
RUN apt-get update && apt-get install -y git cmake build-essential python3 && rm -rf /var/lib/apt/lists/*
RUN npm install -g openclaw@latest
RUN mkdir -p /root/.openclaw
COPY openclaw.json /root/.openclaw/openclaw.json
EXPOSE 18789
CMD ["openclaw", "gateway", "--port", "18789"]
