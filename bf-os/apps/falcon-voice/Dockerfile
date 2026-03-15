# syntax=docker/dockerfile:1.7

FROM node:20-bookworm-slim

ENV NODE_ENV=production
WORKDIR /app

COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY . .
RUN chown -R node:node /app

ENV FALCON_WEB_HOST=0.0.0.0
ENV FALCON_WEB_PORT=8789

EXPOSE 8789

USER node

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "const p=process.env.FALCON_WEB_PORT||8789;fetch(`http://127.0.0.1:${p}/health`).then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "web/server.js"]
