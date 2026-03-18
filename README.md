# Data Platform

A monorepo containing two Node.js services that form a data pipeline — one fetches and stores records, the other logs every operation. Both are written in TypeScript, exposed via GraphQL, and share infrastructure code through a local `packages/core` library.

---

## Repository structure

**`packages/core`** — shared infrastructure consumed by both services as `@data-platform/core`. Mongo, Redis, RabbitMQ client implementations, their interfaces, and the logger factory all live here so neither service duplicates that code.

**`data-harvester-service`** — fetches 20,000 records from randomuser.me (4 pages × 5,000), writes them to an NDJSON file, then streams that file into MongoDB in batches of 500. Publishes a RabbitMQ event after each completed operation.

**`event-logger-service`** — subscribes to RabbitMQ, persists every incoming event to its own MongoDB collection, and tracks execution time in Redis TimeSeries. Exposes a GraphQL API for querying logs and metrics.

---

## Running with Docker

```bash
docker compose up --build
```

Starts MongoDB, Redis, RabbitMQ, and both services. Both services will be available at their respective ports (`3000` and `3001`). No host/URL configuration changes needed — everything is wired up in `docker-compose.yml`.

```bash
docker compose down       # stop everything
docker compose down -v    # stop and delete all volumes (Mongo, Redis, RabbitMQ data)
```

---

## Running locally

You still need MongoDB, Redis (with TimeSeries), and RabbitMQ running. Quickest way:

```bash
docker run -d --name mongo    -p 27017:27017 mongo:7
docker run -d --name redis    -p 6379:6379   redis/redis-stack-server:latest
docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:3-management
```

Then for each service:

```bash
cd data-harvester-service   # or event-logger-service
npm install
cp .env.example .env        # fill in your values
npm run dev
```

> Make sure `RABBITMQ_EXCHANGE` and `RABBITMQ_QUEUE` match in both `.env` files — the logger won't receive anything if they differ.

---

## GraphQL API

Both services expose GraphQL at `/graphql`.

### Data Harvester — `http://localhost:3000/graphql`

**Fetch records from the API and write to file:**

```graphql
mutation {
  fetchAndSaveRecords {
    filePath
    totalRecords
    executionTimeMs
  }
}
```

**Stream file into MongoDB:**

```graphql
mutation {
  uploadAndStoreRecords(
    filePath: "/tmp/data-platform/harvested-records.ndjson"
  ) {
    storedCount
    executionTimeMs
  }
}
```

**Search stored records:**

```graphql
query {
  searchRecords(
    input: {
      filters: { nationality: "GB", gender: "female" }
      pagination: { page: 1, limit: 20 }
    }
  ) {
    data {
      firstName
      lastName
      email
      nationality
    }
    total
    hasMore
  }
}
```

---

### Event Logger — `http://localhost:3001/graphql`

**Query logged events:**

```graphql
query {
  getEventLogs(
    input: {
      filters: { eventType: "fetch" }
      pagination: { page: 1, limit: 10 }
    }
  ) {
    data {
      eventType
      recordCount
      executionTimeMs
      timestamp
    }
    total
    hasMore
  }
}
```

**Query Redis TimeSeries metrics:**

```graphql
query {
  getMetrics(
    input: { operation: "fetch", fromMs: 1700000000000, toMs: 1800000000000 }
  ) {
    operation
    points {
      timestamp
      executionTimeMs
    }
  }
}
```

---

## Typical flow

1. `docker compose up --build` (or start infrastructure + both services manually)
2. Call `fetchAndSaveRecords` — downloads 20,000 records and writes them to a file
3. Copy the `filePath` from the response
4. Call `uploadAndStoreRecords` with that path — streams the file into MongoDB in batches
5. The Event Logger automatically receives and stores both events via RabbitMQ
6. Use `searchRecords`, `getEventLogs`, and `getMetrics` to query the data

---
