FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY tsconfig.json ./
COPY src ./src
RUN npm install -D typescript @types/node && npm run build && npm prune --omit=dev
EXPOSE 4001
CMD ["node", "dist/index.js"]
