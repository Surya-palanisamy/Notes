# System Design Interview Framework & Quick Reference

System design interviews evaluate your ability to architect scalable, resilient software systems while clearly communicating trade-offs, scope, and technical justification.

---

## 1. The 4-Step Interview Framework

```mermaid
flowchart TD
    S1["📋 Step 1: Understand Requirements & Scope (5 mins)"]
    S2["🏗️ Step 2: High-Level Architecture & APIs (10 mins)"]
    S3["🔍 Step 3: Deep Dive into Critical Components (20 mins)"]
    S4["🎯 Step 4: Wrap-Up, Bottlenecks & Trade-offs (5 mins)"]
    S1 --> S2 --> S3 --> S4
```

### Step 1: Clarify Requirements & Constraints (5 mins)
- **Functional Requirements:** What 2-3 core features MUST the system do? (e.g., Post tweet, follow user, view timeline).
- **Non-Functional Requirements:** High availability vs strong consistency, latency limits (< 200ms), read vs write heavy ratio.
- **Scale Estimation:**
  - Daily Active Users (DAU) & Requests Per Second (RPS):
    $$\text{Average RPS} = \frac{\text{DAU} \times \text{Requests/User/Day}}{86,400\text{ seconds}}$$
  - Peak RPS = $2 \times \text{to } 5 \times \text{Average RPS}$.
  - Storage required over 5 years (Data per item $\times$ Items/day $\times 365 \times 5$).

### Step 2: High-Level Design (10 mins)
- Outline end-to-end data flow: Client → CDN / DNS → Load Balancer → API Gateway → Application Services → DB / Cache / Object Store.
- Define clean RESTful / RPC API endpoints.
- Draft core database schemas (tables, shard keys, primary keys).

### Step 3: Deep Dive into Core Bottlenecks (20 mins)
- **Data Scaling:** How do we scale reads (Replicas, Redis cache) and writes (Sharding, Partitioning)?
- **Hotspots (Celebrity Problem):** What happens if Justin Bieber with 100M followers posts a video? (Fan-out on read vs Fan-out on write).
- **Resilience:** Circuit breakers, retry queues, active-active failover.

### Step 4: Wrap-Up & Trade-Offs (5 mins)
- Summarize major design decisions and why alternatives were rejected.
- Highlight single points of failure (SPOFs) and how monitoring/metrics (p99 latency) will track system health.

---

## 2. Quick Reference: System Design Building Blocks

| Component | Primary Purpose | Standard Technology Choices |
| --- | --- | --- |
| **DNS** | Domain name resolution to IP | AWS Route 53, Cloudflare DNS |
| **CDN** | Static content and video caching at edge PoPs | Cloudflare, CloudFront, Fastly |
| **Load Balancer** | Traffic distribution & SSL offloading | AWS ALB/NLB, Nginx, HAProxy |
| **API Gateway** | Auth, rate limiting, routing, SSL termination | Kong, Envoy, AWS API Gateway, Traefik |
| **In-Memory Cache** | Sub-millisecond reads & transient state | Redis, Memcached, Dragonfly |
| **Relational DB** | ACID transactions & structured relations | PostgreSQL, MySQL, Amazon Aurora |
| **NoSQL Document** | Flexible schemas & rapid iteration | MongoDB, Couchbase |
| **NoSQL Key-Value** | Distributed high-speed key lookups | AWS DynamoDB, Redis |
| **NoSQL Wide-Column** | Massive write volume & time-series data | Apache Cassandra, ScyllaDB |
| **Message Broker** | Asynchronous streaming & job queues | Apache Kafka, RabbitMQ, AWS SQS |
| **Object Store** | Unstructured binary files, images, backups | AWS S3, Google Cloud Storage, MinIO |
| **Search Index** | Full-text search & fuzzy matching | Elasticsearch, OpenSearch, Meilisearch |
| **Observability** | Metrics, logs, distributed tracing | Prometheus, Grafana, Loki, Jaeger |

---

## 3. Core Trade-Offs Cheat Sheet

- **Latency vs Throughput:** Tuning for low latency (batch size 1) vs high throughput (batch processing).
- **Consistency vs Availability (CAP):** CP systems reject inconsistent writes during partitions; AP systems accept writes with eventual sync.
- **Fan-Out on Write (Push) vs Fan-Out on Read (Pull):**
  - *Push Model:* Write to all followers' feeds immediately (fast read, slow write for celebrities).
  - *Pull Model:* Fetch tweets when user opens feed (slow read, instantaneous write).
  - *Hybrid:* Push for regular users; Pull on demand for celebrities.
