# ShopShelf API 🛍️

A small Product Management API that shows Redis caching, Winston logging, Elasticsearch search and RabbitMQ events. Built with Node.js, TypeScript, Express, PostgreSQL and Sequelize.

## Features

- Product CRUD with validation, pagination and a category filter
- **Redis cache** (cache-aside, 60s TTL, cleared on every change). The app still works if Redis is down.
- **Winston logging** to `logs/app.log` (everything) and `logs/error.log` (errors only), as JSON
- **Elasticsearch search** with typo tolerance: `GET /search?q=keybord`
- **RabbitMQ events**: the API publishes product events, and a separate worker reacts (low-stock alert)
- Tables created with Sequelize migrations
- ESLint, Prettier, Husky and lint-staged

## Architecture

```
Client -> Express API -> PostgreSQL     (source of truth)
                      -> Redis          (cache)
                      -> Elasticsearch  (search copy)
                      -> RabbitMQ -> Worker (low-stock alerts)
```

## Prerequisites

- Node.js 20 or newer
- Docker (for PostgreSQL, Redis, Elasticsearch, RabbitMQ)

## Setup

1. Install and configure
   ```bash
   npm install
   cp .env.example .env
   ```
   On Windows PowerShell use `copy .env.example .env`.
2. Start the services you need
   ```bash
   docker compose up -d postgres redis
   docker compose up -d elasticsearch rabbitmq   # optional
   ```
3. Create the tables and add sample data
   ```bash
   npm run db:migrate
   npm run seed
   npm run reindex    # only if Elasticsearch is running
   ```
4. Run the API, and the worker in a second terminal
   ```bash
   npm run dev
   npm run worker
   ```
   The API runs on http://localhost:3100

## Environment variables

| Variable                                          | Default                                        | Meaning                             |
| ------------------------------------------------- | ---------------------------------------------- | ----------------------------------- |
| `PORT`                                            | 3100                                           | API port                            |
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASS` `DB_NAME` | localhost, 5433, postgres, postgres, shopshelf | PostgreSQL                          |
| `REDIS_URL`                                       | redis://localhost:6379                         | Redis (a Redis Cloud URL works too) |
| `ELASTIC_URL`                                     | http://localhost:9200                          | Elasticsearch                       |
| `RABBIT_URL`                                      | amqp://localhost                               | RabbitMQ                            |

## API

| Method | Endpoint                                         | Description                                                                    |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| GET    | `/products?page=1&limit=10&category=Electronics` | List products (paginated, cached)                                              |
| GET    | `/products/:id`                                  | One product (cached)                                                           |
| POST   | `/products`                                      | Create (`name`, `price` required; `stock`, `description`, `category` optional) |
| PATCH  | `/products/:id`                                  | Update any fields                                                              |
| DELETE | `/products/:id`                                  | Delete                                                                         |
| GET    | `/search?q=keyboard`                             | Full-text search (Elasticsearch)                                               |
| GET    | `/health`                                        | Health check                                                                   |

## Scripts

| Script                           | What it does                               |
| -------------------------------- | ------------------------------------------ |
| `npm run dev`                    | Start the API with auto-reload             |
| `npm run worker`                 | Start the RabbitMQ worker                  |
| `npm run db:migrate` / `db:undo` | Run / undo migrations                      |
| `npm run seed`                   | Add 6 sample products                      |
| `npm run reindex`                | Rebuild the search index from the database |
| `npm run lint` / `format`        | Check / format code                        |
| `npm run build` / `start`        | Compile and run the build                  |

## How it works

- **Caching:** reads check Redis first (hit), and fall back to PostgreSQL (miss) then save the answer. Writes delete the cached copies. Keys expire on their own (TTL).
- **Logging:** every request logs method, URL, status and duration. Errors also go to `error.log`.
- **Search:** every create, update and delete also updates the Elasticsearch index. `npm run reindex` rebuilds it if it gets out of sync.
- **Events:** create, update and delete publish a message to the `product_events` queue. The worker reads it, logs it, and warns when stock is 5 or less.
- If Redis, Elasticsearch or RabbitMQ is down, the API keeps working (the log shows a warning).
