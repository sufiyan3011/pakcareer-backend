# PakCareer AI backend for Railway / any Docker host.
# The built-in development MongoDB (mongodb-memory-server) needs libcurl on Linux.
FROM node:20-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends libcurl4 ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY server.js ./

ENV NODE_ENV=production
CMD ["node", "server.js"]
