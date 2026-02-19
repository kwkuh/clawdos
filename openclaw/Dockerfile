FROM node:22
RUN apt-get update && apt-get install -y git python3 make g++ socat && rm -rf /var/lib/apt/lists/*
RUN npm install -g openclaw@latest
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
CMD ["/entrypoint.sh"]
