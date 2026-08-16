# HTTP and Web

## 1. What is HTTP?

HTTP = Hyper Text Transfer Protocol  
Used to transfer web pages.

- Stateless (no memory between requests)
- Uses port 80
- Text-based communication
  HTTPS = Secure HTTP (encrypted)  
  Uses port 443

---

## 2. Client-Server Architecture

**Client:** Requests data  
**Server:** Responds with data

![https://res.cloudinary.com/dwdbp4qpe/image/upload/v1772292380/Web-browser_efex8a.png](https://res.cloudinary.com/dwdbp4qpe/image/upload/v1772292380/Web-browser_efex8a.png)

Examples:

- Browser → Client
- Website → Server
  ![https://res.cloudinary.com/dwdbp4qpe/image/upload/v1772292322/HTTP-1_qodzfw.gif](https://res.cloudinary.com/dwdbp4qpe/image/upload/v1772292322/HTTP-1_qodzfw.gif)

---

## 3. HTTP Methods

| Method  | Use                     |
| ------- | ----------------------- |
| GET     | Read data               |
| POST    | Send/Create data        |
| PUT     | Update data             |
| DELETE  | Delete data             |
| PATCH   | Partial update          |
| HEAD    | Header only             |
| OPTIONS | Check available methods |

---

## 4. HTTP Status Codes

### Success (2xx)

| Code | Meaning         |
| ---- | --------------- |
| 200  | OK — Successful |
| 201  | Created         |
| 204  | No Content      |

### Redirect (3xx)

| Code | Meaning           |
| ---- | ----------------- |
| 301  | Moved Permanently |
| 302  | Found             |
| 304  | Not Modified      |

### Client Errors (4xx)

| Code | Meaning      |
| ---- | ------------ |
| 400  | Bad Request  |
| 401  | Unauthorized |
| 403  | Forbidden    |
| 404  | Not Found    |

### Server Errors (5xx)

| Code | Meaning               |
| ---- | --------------------- |
| 500  | Internal Server Error |
| 502  | Bad Gateway           |
| 503  | Service Unavailable   |

![HTTP Status Codes](https://res.cloudinary.com/dwdbp4qpe/image/upload/v1772292324/osi-layers_iskfmf.png)

## 5. URL Breakdown

Example:

```
https://www.example.com:443/home/index.html?user=1
```

| Component | Value            |
| --------- | ---------------- |
| Protocol  | https            |
| Subdomain | www              |
| Domain    | example.com      |
| Port      | 443              |
| Path      | /home/index.html |
| Query     | ?user=1          |

---

## 6. APIs

API = Application Programming Interface  
Allows communication between applications.
Examples:

- Mobile app talking to server
- Weather app fetching weather data

### Types of APIs

| Type    | Description                       |
| ------- | --------------------------------- |
| REST    | Resource-based, uses HTTP methods |
| GraphQL | Query language for APIs           |
| SOAP    | XML-based, more structured        |
|         |                                   |

![API Diagram](https://res.cloudinary.com/dwdbp4qpe/image/upload/v1772292395/API_lfyqqh.png)

## 7. Cookies vs Sessions vs Local Storage

| Feature                       | Cookies                            | Sessions                      | Local Storage                      |
| ----------------------------- | ---------------------------------- | ----------------------------- | ---------------------------------- |
| Stored Where?                 | Browser                            | Server                        | Browser                            |
| Data Lifetime                 | Set by expiry                      | Until user logs out / expires | Until manually cleared             |
| Size Limit                    | ~4KB                               | Depends on server             | ~5–10MB                            |
| Security                      | Can be stolen if not secured       | More secure                   | Less secure                        |
| Accessible By                 | Client + Server                    | Server only                   | Client (JavaScript)                |
| Best For                      | Auth tokens, tracking, remember me | Login session, user identity  | Preferences, theme, small app data |
| Automatically Sent to Server? | Yes (with every request)           | No                            | No                                 |
| Works Offline?                | Yes                                | No                            | Yes                                |

---
## 8. HTTP versions
| HTTP     | Transport  |
| -------- | ---------- |
| HTTP/1.1 | TCP        |
| HTTP/2   | TCP        |
| HTTP/3   | UDP (QUIC) |
 TLS Support:
 
 |HTTP Version|TLS|
|-------|-------------|
|HTTP/1.1|TLS 1.2 / 1.3|
|HTTP/2|Mostly TLS 1.2+|
|HTTP/3|TLS 1.3 ONLY|


| Feature      | TCP       | QUIC     |
| ------------ | --------- | -------- |
| Transport    | TCP       | UDP      |
| Handshake    | TCP + TLS | Combined |
| Speed        | Slower    | Faster ⚡ |
| Multiplexing | Limited   | Advanced |
| HOL Blocking | Yes       | No       |
## 9. What Happens When You Type google.com in Browser?

```mermaid
sequenceDiagram
    participant User as 👤 User
    participant Browser as 🌐 Browser
    participant DNS as 📡 DNS Resolver
    participant Server as 🖥️ Web Server (Port 443)

    User->>Browser: Types "google.com" & hits Enter
    Browser->>DNS: 1. DNS Resolution (What's IP for google.com?)
    DNS-->>Browser: Returns IP: 142.250.183.14
    Browser->>Server: 2. TCP 3-Way Handshake (SYN → SYN-ACK → ACK)
    Browser->>Server: 3. TLS 1.3 Handshake (ClientHello, Certificate, Key Exchange)
    Browser->>Server: 4. HTTP GET / Request
    Server-->>Browser: 5. HTTP 200 OK + HTML / CSS / JS Payload
    Note over Browser: 6. DOM Tree Construction & UI Rendering
```

1. **DNS Resolution** — Domain resolves to IP
2. **TCP Connection** — Browser connects to server
3. **TLS Handshake** — HTTPS encryption established
4. **HTTP Request** — Browser sends GET request
5. **Server Response** — Server returns HTML
6. **Page Rendering** — Browser displays content

---

## 10. WebSocket

```mermaid
sequenceDiagram
    participant C as 📱 Client
    participant S as 🖥️ Server

    Note over C,S: HTTP Request-Response (Half-Duplex)
    C->>S: GET /data (HTTP)
    S-->>C: 200 OK Response (Connection Closes)

    Note over C,S: WebSocket (Full-Duplex Persistent Stream)
    C->>S: HTTP Upgrade: websocket
    S-->>C: 101 Switching Protocols
    C<<-->>S: ⚡ Bidirectional Low-Latency Stream (Chat, Trades, Live Game)
```

Allows **real-time two-way communication**.
Unlike HTTP which is request-response only, WebSocket keeps a persistent connection.
**Used in:**

- Chat applications
- Online games
- Live tracking
- Stock trading platforms
- Real-time notifications

---

## 10. Quick Reference

| Protocol | Port | Encrypted |
| -------- | ---- | --------- |
| HTTP     | 80   | No        |
| HTTPS    | 443  | Yes       |
