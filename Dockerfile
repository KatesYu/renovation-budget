FROM node:20-alpine

# 设置时区为中国标准时间（备份时间戳需要）
RUN apk add --no-cache tzdata \
    && cp /usr/share/zoneinfo/Asia/Shanghai /etc/localtime \
    && echo "Asia/Shanghai" > /etc/timezone \
    && apk del tzdata

WORKDIR /app

# 仅复制 package 文件以利用缓存
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

# 复制应用代码
COPY server.js default-phases.js ./
COPY public ./public

# 数据目录作为 volume，方便宿主机挂载
RUN mkdir -p /app/data
VOLUME ["/app/data"]

# 非root用户运行
RUN chown -R node:node /app
USER node

EXPOSE 3000

ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/app/data

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q --spider http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
