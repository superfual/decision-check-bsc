FROM node:22-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends python3 ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY decision_check/ ./decision_check/
COPY service/ ./service/
COPY web/ ./web/
COPY demo/ ./demo/
ENV DECISION_CHECK_PYTHON=python3 DECISION_CHECK_BIND=0.0.0.0
USER node
CMD ["node", "service/server.mjs"]
