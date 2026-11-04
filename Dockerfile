FROM node:22-alpine AS base

WORKDIR /app

# Copy root dependency manifests
COPY package*.json ./
RUN npm ci

# Copy web application manifests
COPY web/package*.json ./web/
RUN npm ci --prefix web

# Copy application source code
COPY . .

EXPOSE 3000 3333
USER node

CMD ["npm", "run", "dev"]
