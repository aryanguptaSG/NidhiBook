# NidhiBook Desktop Application
**Highly Secure, Offline-First, Customer & Transaction Management for Windows, macOS, and Linux.**

## Product Vision
NidhiBook empowers businesses with a completely private, offline-capable desktop management system. The core philosophy is that "The Cloud" is only for verifying subscriptions—data strictly never leaves the local business machine. The application achieves fintech-grade privacy by isolating the React user interface from a locally embedded, highly secure Express.js server that encrypts all operational data locally via SQLite.

## Security Philosophy
1. **Zero-Knowledge Backend:** The cloud API and Firestore instances only track Business Subscription logic (expiry date, active status), absolutely zero PII or transaction data reaches the cloud.
2. **Offline First:** After an initial login and subscription verification, the app behaves beautifully offline until the subscription cache expires.
3. **Database Encryption:** All critical records (Name, Phone, Aadhaar, Address) in the embedded `better-sqlite3` database are symmetrically encrypted via `AES-256-GCM` before entry.
4. **OS Protected:** Encryption keys are never stored in plain text code. Master keys are kept in the Operating System's secure keychain (Windows Credential Vault / macOS Keychain / Linux Secret Service).

## Setup Guide & Development

### Requirements
- Node.js LTS (v20+)
- Python, node-gyp (required to build `better-sqlite3` native binaries)
- Firebase Admin SDK credentials

### Running Locally
```bash
npm install
npm run dev
# This command runs Concurrent:
# 1. Vite Server (React Renderer)
# 2. tsc compilation (Express & Electron Main)
# 3. Electron Window
```

## Encryption Design
The system uses the `crypto` native Node package.
- A strong 32-byte key is derived from the Master Key (using `Argon2` or `pbkdf2`).
- A unique 16-byte IV is generated per database row insert.
- Fields are encrypted and stored in `BLOB` columns as `[16-byte IV][16-byte AuthTag][Ciphertext]`.
- React knows nothing about this; Express acts as an intermediary, returning rich JSON. 

## Subscription Flow
1. **Launch:** React app asks Firebase Auth for status.
2. **Login Input:** Email/Password via Firebase.
3. **Validation:** Frontend fetches Firestore `businesses/{uid}`.
4. **Local Init:** If `status === active`, pass validation material to the Express backend to initialize or unlock the SQLite database.
5. **Cache:** Store offline timestamp cache. 

## Production Build
We use `electron-builder` to package the app.
```bash
npm run build
npm run package:win
npm run package:mac
npm run package:linux
```
The build pipeline bundles React statically, transpiles Express and Electron main, and restricts permissions securely.

## Future Android/iOS Integration Plan
While NidhiBook currently keeps operational data strictly local to the PC, future mobile app integrations will utilize a completely self-hosted LAN Sync protocol. The mobile app would connect to the desktop Express server over Local Wi-Fi (LAN) to act as a secondary client, ensuring the Zero-Knowledge Cloud philosophy remains unbroken.
