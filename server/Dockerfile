# ---- test image: dev deps + tests (docker compose run --rm test) ----
FROM node:22-slim AS test
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY src ./src
COPY test ./test
CMD ["npm", "test"]

# ---- production image (default target, must stay last) ----
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY src ./src
USER node
EXPOSE 5000
CMD ["node", "src/server.js"]
