# NidhiBook - Secure Offline-First Business Management

## 1. Product Vision
NidhiBook is a production-grade, enterprise-scale, fully encrypted, offline-first desktop application designed for businesses to securely manage their Customers, Products, and Transactions. It serves as a unified financial and inventory overview system operating entirely within the localized constraints of the host machine, ensuring absolute data privacy.

## 2. Security Philosophy
Data sovereignty is the core pillar of NidhiBook:
- **Zero-Knowledge Architecture:** The cloud backend (Firebase) only verifies the subscription status. It never sees, touches, or transmits any operational business data.
- **Encryption at Rest:** All sensitive local data (customer PII, transaction values) is symmetrically encrypted in the SQLite database before being written to disk using AES-256-GCM.
- **Ephemeral Keying:** The master key is derived via Argon2, protected by the OS Secure Enclave (Keychain/Credential Vault), and resides only in volatile memory during an active session.

## 3. Architecture Overview
NidhiBook utilizes a 3-tier localized architecture:
- **Cloud Layer (Authentication):** Firebase Auth and Firestore handle subscription lifecycle and generic business metadata.
- **Local Application Layer (Backend):** An independent Express.js REST API runs locally (port 4578), powered by `better-sqlite3`. This layer handles all encryption, decryption, and database I/O.
- **Presentation Layer (Frontend):** A React (Vite) application rendered inside an isolated Electron window communicating rigidly with the local Express API over HTTP.

## 4. Folder Structure
```text
/NidhiBook
│
├── /main             # Electron Main Process (Window Management, Security)
├── /backend          # Express.js Local REST API (Controllers, Routes)
├── /database         # SQLite connection and Schema definitions
├── /encryption       # AES-256-GCM buffers and Argon2 Key derivation
├── /renderer         # React UI (Vite, TailwindCSS, Framer Motion)
│   └── /src
│       ├── /components
│       ├── /pages
│       ├── /context
│       └── /services # Firebase Auth Client Initialization
├── /types            # Global TypeScript Definitions
├── /utils            # Global utility helpers
```

## 5. Setup Guide
1. **Prerequisites:** Node LTS installed.
2. **Clone/Install:**
   ```bash
   git clone <repository-url>
   cd NidhiBook
   npm install
   ```
3. **Environment setup:**
   Create a `.env` file referencing the `.env.example` structure with your Firebase Client SDK configuration.

## 6. Development Workflow
The environment operates concurrently. We orchestrate Vite for the React frontend alongside `tsc` for the Node backend, encapsulated by Electron.
```bash
# Starts Express, Vite HMR, and the Electron Window
npm run dev
```

## 7. Encryption Design Explanation
NidhiBook employs symmetric encryption specifically utilizing **AES-256-GCM**. Every sensitive field string is transformed into a Buffer composing of the Initialization Vector (IV), the AuthTag, and the Ciphertext. 

Key generation happens primarily through a master password run against **Argon2** derivation. This derived buffer key is kept dynamically in the Express runtime memory and purged upon application close or session lock. 

## 8. Subscription Flow
1. User logs in via constraints applied by `firebase-admin` and the Firebase localized SDK.
2. The UI queries the Firestore `businesses` collection. 
3. If `subscriptionStatus === active` and `expiryDate > now`, the layout unlocks. 
4. A session token is issued to the local Express backend which validates the Firebase Token IDs to grant data-access mechanically.

## 9. Production Build Instructions
The project utilizes `electron-builder`. Code is obfuscated and node functionality is rigorously isolated from the renderer via `contextIsolation: true`.
```bash
npm run build         # Compiles Typescript to dist-electron and dist
npm run package:mac   # Builds .dmg installer
npm run package:win   # Builds .exe NSIS installer
npm run package:linux # Builds .AppImage installer
```

## 10. Future Android/iOS Integration Plan
The Express backend is structurally decoupled from the Electron shell process explicitly to allow future native clients (React Native / Flutter) to communicate with this identical local API instance over an authenticated local network (LAN) tunnel or securely synced encrypted payloads.
