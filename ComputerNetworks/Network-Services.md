# Network Services

## 1. Load Balancer

Distributes traffic across multiple servers.

### Benefits

- No server overload
- High availability
- Scalability

### Types

```mermaid
flowchart TD
    Client["👥 Clients"] --> LB["⚖️ Load Balancer"]

    subgraph L4["Layer 4 (Transport: IP + Port)"]
        LB -->|"TCP / UDP Packet Forwarding"| AppS1["🖥️ Backend Server 1"]
        LB -->|"TCP / UDP Packet Forwarding"| AppS2["🖥️ Backend Server 2"]
    end

    subgraph L7["Layer 7 (Application: Content-Aware)"]
        LB -->|"/api/* (JSON)"| APISrv["🚀 API Microservice"]
        LB -->|"/static/* (Images/CSS)"| StaticSrv["📦 Static CDN / NGINX"]
        LB -->|"/video/*"| VideoSrv["🎥 Streaming Cluster"]
    end
```

| Type             | Description                                |
| :--------------- | :----------------------------------------- |
| L4 Load Balancer | Operates at Transport Layer (TCP/UDP)      |
| L7 Load Balancer | Operates at Application Layer (HTTP/HTTPS) |

### Examples

- NGINX
- HAProxy
- AWS ELB

---

## 2. CDN (Content Delivery Network)

CDN = Content Delivery Network
Stores website files in multiple locations worldwide.

```mermaid
flowchart LR
    subgraph Users["🌍 Global Users"]
        U_US["👤 User (USA)"]
        U_EU["👤 User (Europe)"]
        U_IN["👤 User (India)"]
    end

    subgraph CDN_Edge["⚡ CDN Edge Servers (PoPs)"]
        Edge_US["📍 Edge US (Cache Hit ⚡ 10ms)"]
        Edge_EU["📍 Edge EU (Cache Hit ⚡ 12ms)"]
        Edge_IN["📍 Edge IN (Cache Miss ⏳ 150ms)"]
    end

    Origin["🏢 Origin Web Server (AWS us-east-1)"]

    U_US --> Edge_US
    U_EU --> Edge_EU
    U_IN --> Edge_IN
    Edge_IN -.->|"Fetch & Cache"| Origin
```

### CDN Benefits

- Faster loading
- Reduced server load
- Better user experience

### Popular CDN Providers

- Cloudflare
- Akamai
- AWS CloudFront

---

## 3. WebSocket

Allows **real-time two-way communication**.

### Used In

- Chat apps
- Games
- Live tracking
- Stock trading
  Unlike HTTP which is request-response only, WebSocket maintains a persistent connection.

---

## 4. QoS (Quality of Service)

Controls and prioritizes network traffic.

### Example

- Give priority to video calls over downloads

### QoS Used In

- Corporate networks
- VoIP
- Streaming

---

## 5. MPLS (Multi-Protocol Label Switching)

Fast packet forwarding using labels instead of IP routing.

### MPLS Used In

- ISP networks
- Enterprise WANs

### How MPLS Works

Instead of inspecting IP headers at each hop, MPLS uses short labels to make forwarding decisions, which is much faster.

## 6. DHCP (Dynamic Host Configuration Protocol)

Assigns IP addresses automatically to devices on a network.

### How DHCP Works

1. Device connects to network
2. Device broadcasts DHCP discover message
3. DHCP server responds with IP offer
4. Device requests the offered IP
5. Server acknowledges and assigns IP

### DHCP Benefits

- No manual IP configuration needed
- Prevents IP conflicts
- Centralized IP management

---

## 7. Bandwidth vs Latency

| Concept   | Definition                                 |
| :-------- | :----------------------------------------- |
| Bandwidth | Speed of data transfer capacity of network |
| Latency   | Delay time in data transfer                |

Lower latency = faster response.

## 8. Packet

Data in network travels in small chunks called packets.

### Contains

- Source IP
- Destination IP
- Data payload
- Header information

---

## 9. Quick Reference

| Service       | Purpose                  |
| :------------ | :----------------------- |
| Load Balancer | Distribute traffic       |
| CDN           | Cache content globally   |
| WebSocket     | Real-time communication  |
| QoS           | Prioritize traffic       |
| MPLS          | Fast label-based routing |
| DHCP          | Auto IP assignment       |
