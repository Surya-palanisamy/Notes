# Encryption & SSL/TLS

## 1. SSL/TLS Overview

**SSL** (Secure Sockets Layer) and its successor **TLS** (Transport Layer Security) are the technology behind the Lock Icon in your browser.

- Creates an encrypted tunnel between client and server
- **Handshake**: Before sending data, client and server agree on a secret code (keys) so that even if someone intercepts the data, it looks like gibberish

1. Confidentiality (encryption)  
2. Integrity (no tampering)  
3. Authentication (server identity)

---

## 2. Public Key vs Private Key

| Feature        | Public Key                             | Private Key                          |
| :------------- | :------------------------------------- | :----------------------------------- |
| Who Owns It?   | Shared with everyone                   | Kept secret by the owner             |
| Security Level | Safe to share                          | Must never be shared                 |
| Used For       | Encrypting data, verifying signatures  | Decrypting data, creating signatures |
| Where It Lives | Servers, certificates, clients         | Secure storage / device              |
| Example Use    | Website SSL certificates, sharing keys | Logging into SSH, signing JWT        |
| Direction      | Lock / Encrypt                         | Unlock / Decrypt                     |
| If Leaked?     | Usually okay                           | Severe security risk                 |

---
## TLS verions

| Feature      | TLS 1.2 | TLS 1.3             |
| ------------ | ------- | ------------------- |
| Handshake    | Slow    | Faster              |
| Key exchange | RSA/DH  | Only secure (ECDHE) |
| Round trips  | 2 RTT   | 1 RTT               |
| Security     | Good    | Strong              |

| Feature         | RSA        | ECDHE         |
| --------------- | ---------- | ------------- |
| Key exchange    | Direct     | Shared secret |
| Forward secrecy | ❌ No       | ✔️ Yes        |
| Speed           | Slower     | Faster        |
| Modern usage    | Deprecated | Preferred     |
### Simple Understanding

- **Public Key = Lock**  
  Anyone can lock (encrypt) data for you.
- **Private Key = Key**  
  Only you can unlock (decrypt) and access it.

![hi](https://images.openai.com/static-rsc-4/TuNZOjBr7I5RBYMl9yuD9DQJJFbPhRmng20uM_j1Zd5Sekg95PtArnxjDNPwhrBOCHvf6VehbQcESikUFQkSFusuExhjnABdL3vuATycGfnFjF00DvWD13_Sb00mLd8BP4vaV37lVpvvfhaPkypZEQauZf3t3JSYAFkqvN9jFqU?purpose=inline)
---

### Encryption Flow
 
```mermaid
sequenceDiagram
    participant Client as 💻 Browser (Client)
    participant Server as 🖥️ Web Server (TLS)

    Note over Client,Server: 🔒 TLS 1.3 Handshake (1-RTT)
    Client->>Server: 1. ClientHello (TLS Version, Supported Ciphers, Client Random, Key Share)
    Server->>Client: 2. ServerHello (Selected Cipher, Server Random, Key Share)
    Server->>Client: 3. Server Certificate (Public Key + Signed by CA)
    Server->>Client: 4. Server Finished (Encrypted Handshake Complete)
    Client->>Server: 5. Client Finished
    Note over Client,Server: ⚡ Symmetric Session Keys Established (AES-GCM-256)
    Client<<-->>Server: 🔐 Encrypted Application Data (HTTP/2 / HTTP/3 over TLS)
```

**Sender:** Encrypts with **Public Key**  
**Receiver:** Decrypts with **Private Key**
### TCP 3-Way Handshake

1. **SYN** → Client → Server
2. **SYN-ACK** → Server → Client
3. **ACK** → Client → Server

✔️ Connection established
### TLS Handshake Flow

1. Client Hello
2. Server Hello
3. Certificate
4. Key Exchange (ECDHE )
5. Session key created
6. Secure channel starts
---

### Digital Signature Flow

**Sender:** Signs with **Private Key**  
**Receiver:** Verifies with **Public Key**

---

## 3. HTTP vs HTTPS

| Protocol | Security                 |
| :------- | :----------------------- |
| HTTP     | Data in plain text       |
| HTTPS    | Data encrypted (SSL/TLS) |

---

## 4. TLS Handshake Steps

1. **Client Hello** - Client sends supported cipher suites
2. **Server Hello** - Server chooses cipher suite, sends certificate
3. **Key Exchange** - Both parties generate session keys
4. **Encrypted Communication** - All data is now encrypted

---

## 5. Common Use Cases

- Website security (HTTPS)
- Email encryption
- VPN connections
- API security
- SSH connections

---

## 6. Related Topics

- [SSH](../Ssh.md)
- [HTTP and Web](./HTTP-and-Web.md)
