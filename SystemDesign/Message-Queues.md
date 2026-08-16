# Message Queues & Event-Driven Architecture

Message queues enable **asynchronous, non-blocking communication** between distributed services. They decouple producers (services that send messages) from consumers (services that process messages).

![Message Queue](https://raw.githubusercontent.com/karanpratapsingh/system-design/main/assets/message-queue.png)

---

## 1. Synchronous vs Asynchronous Communication

### Synchronous (Blocking):

```mermaid
flowchart LR
    U["👤 User"] --> API["⚙️ API"] --> VID["Process Video\n(5000ms)"] --> EM["Send Email\n(500ms)"] --> R["📨 Response\n(5500ms total)"]
```

- High client latency.
- If the email service is down, the entire transaction fails.

### Asynchronous with Message Queue (Non-Blocking):

```mermaid
flowchart TD
    U["👤 User"] --> API["⚙️ API"]
    API --> Q["📨 Publish Task to Queue"]
    Q --> R["✅ Return 202 Accepted (30ms!)"]
    Q --> W1["🎥 Video Processing Worker\n(Background)"]
    Q --> W2["📧 Email Notification Worker\n(Retries safely)"]
```

---

## 2. Core Concepts & Terminology

| Component | Role & Function |
| --- | --- |
| **Producer** | Application or service that creates and emits messages/events to the broker. |
| **Consumer** | Worker process that subscribes to topics or pulls messages from queues. |
| **Broker** | Distributed server managing message storage, routing, and delivery (e.g., Kafka, RabbitMQ). |
| **Topic / Queue** | Named category or buffer where messages are published. |
| **Partition** | Sub-divided queue split across multiple broker nodes to enable parallel consumer processing. |
| **Offset** | Unique sequential integer identifying a message's position within a partition. |

---

## 3. Apache Kafka Architecture

Kafka is an append-only distributed commit log optimized for ultra-high throughput event streaming.

![Kafka Architecture](https://raw.githubusercontent.com/karanpratapsingh/system-design/main/assets/kafka.png)

```mermaid
flowchart TD
    P["📱 Producers (App Services)"] --> KC

    subgraph KC["Kafka Cluster"]
        direction TB
        subgraph T["Topic: order-events"]
            P0["Partition 0\n[0][1][2][3][4]...\nBroker 1 (Leader P0)"]
            P1["Partition 1\n[0][1][2][3]...\nBroker 2 (Leader P1)"]
        end
    end

    P0 --> CGA["💰 Consumer Group A: Billing\n(Consumes at own pace)"]
    P1 --> CGB["📦 Consumer Group B: Inventory\n(Consumes at own pace)"]
```

### Why Kafka Excels at Scale:

- **Zero-Copy Disk Writes:** Leverages Linux OS page cache and sequential disk I/O, matching memory speeds.
- **Message Replay:** Messages persist on disk for configured retention periods (e.g., 7 days); consumers can replay historical streams.
- **Strict Partition Ordering:** Guarantees strict chronological ordering for messages sharing the same partition key.

---

## 4. Message Patterns: Pub/Sub vs Point-to-Point

| Characteristic | Point-to-Point Queue (RabbitMQ / SQS) | Publish/Subscribe (Kafka / Google PubSub) |
| --- | --- | --- |
| **Delivery Model** | 1 Message → Exactly 1 Consumer | 1 Message → Broadcast to multiple Consumer Groups |
| **Message State** | Message deleted after successful ACK | Message retained on disk; offset moved forward |
| **Backpressure** | Managed via worker pool concurrency | Consumers pull at their own independent rates |
| **Typical Use** | Heavy job queues (PDF generation, transcoding) | Event stream processing, analytics, audit logs |

---

## 5. Dead Letter Queues (DLQ) & Failure Handling

When a message repeatedly fails processing (e.g., malformed JSON payload or bug), it is routed to a **Dead Letter Queue (DLQ)** to prevent blocking the main pipeline:

```mermaid
flowchart TD
    MQ["📨 Main Queue"] --> W1{"Consumer Worker\n(Attempt 1)"}
    W1 -->|"❌ Fail"| W2{"Consumer Worker\n(Attempt 2 — after backoff)"}
    W2 -->|"❌ Fail"| W3{"Max retries = 3\nexceeded"}
    W3 --> DLQ["🚨 Dead Letter Queue (DLQ)"]
    DLQ --> Alert["📢 Alert on-call /\nManual Debugging"]
```
