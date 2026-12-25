# A self-hosted OpenHands that can outlive a laptop: docker compose up -d.
#
# Build needs the vendored OpenHands checkout for the SPA:
#   git clone --depth 1 --branch 1.11.0 https://github.com/OpenHands/OpenHands vendor/OpenHands

FROM node:22-bookworm-slim AS frontend
WORKDIR /src
COPY vendor/OpenHands/frontend/package*.json ./
RUN npm ci
COPY vendor/OpenHands/frontend/ ./
RUN npm run build

FROM python:3.12-slim
ENV PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1
RUN apt-get update && apt-get install -y --no-install-recommends curl ca-certificates git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY requirements.lock ./
RUN pip install -r requirements.lock

COPY . /app
COPY --from=frontend /src/build /app/frontend/build

ENV OH_PORT=12000 \
    OH_INTERNAL_PORT=12003 \
    OH_DATA_DIR=/app/data \
    OH_AGENT_PUBLIC_URL=http://localhost
VOLUME ["/app/data"]

EXPOSE 12000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s \
  CMD curl -sf -o /dev/null http://127.0.0.1:12000/ || exit 1

# start.sh restarts each half on its own; docker adds the outer loop.
CMD ["./start.sh"]
