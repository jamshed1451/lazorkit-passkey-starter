# LazorKit Integration Example ⚡

> **Productive in 5 minutes.** A copy-paste ready starter template for building Passkey-authenticated, Gasless Solana applications using the LazorKit SDK.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![Solana](https://img.shields.io/badge/Solana-Devnet-green)](https://solana.com/)

## 🚀 Overview

This repository demonstrates the power of **LazorKit** to abstract away seed phrases and gas fees, delivering a Web2-like UX on Solana.

**Key Features:**
*   **🔑 Passkey Authentication**: "One-click" login using device biometrics (WebAuthn simulated flow).
*   **⛽ Gasless Transactions**: Users sign intents; your server (Relayer) pays the gas.
*   **🔄 Session Persistence**: Secure, persistent login sessions.
*   **🛡️ Full Stack Architecture**: Includes a production-ready API structure (`/api/auth`, `/api/relay`).
*   **🎨 Premium UI**: Built with TailwindCSS and shadcn/ui.

## 📦 Getting Started in 5 Minutes

### 1. Clone & Install
```bash
git clone https://github.com/your-username/lazorkit-demo.git
cd lazorkit-demo
npm install
```

### 2. Configure Environment
Most defaults work out-of-the-box for Devnet.
```bash
cp .env.example .env.local
```
*Optional: Add your custom RPC URL in `.env.local` if Devnet is congested.*

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## 🏗️ Architecture: How it Works

Understanding the "Mental Model" of a Gasless App:

### 1. Authentication (Client + Server)
*   **User Device**: Generates a Passkey (Public/Private Keypair). Private key never leaves the device's Secure Enclave.
*   **Server**: Verifies the Passkey signature and creates a User Session.
*   **Result**: A non-custodial wallet address is mapped to the user.

### 2. The Gasless Flow (Meta-Transactions)
1.  **User Intent**: User wants to send 1 SOL.
2.  **Client Signature**: SDK builds a transaction but sets the **Fee Payer** to the **Relayer**. User signs *only* the transfer instruction.
3.  **Relay Request**: Client sends the partially signed transaction to `POST /api/relay`.
4.  **Relayer Execution**: Server verifies the tx, signs as the **Fee Payer** (paying the gas), and broadcasts to Solana.

## 📚 Documentation & Tutorials

We treat documentation as a product. Use these guides to integrate LazorKit into your own app:

### 🔰 Basics
*   [**Tutorial 1: Passkey Authentication Flow**](./tutorials/1-passkey-wallet.md) - How to replace `Connect Wallet` with `Sign In`.

### 🚀 Advanced
*   [**Tutorial 2: Implementing a Gasless Relayer**](./tutorials/2-gasless-transactions.md) - Deep dive into constructing Relayer transactions.

## 💻 Tech Stack

*   **Framework**: Next.js 14 (App Router)
*   **Styling**: TailwindCSS, Framer Motion
*   **Blockchain**: @solana/web3.js
*   **Database**: In-Memory (Mock) - *Easy to swap for Postgres/Supabase*

## 🤝 Contributing

PRs are welcome! We are looking for community examples using React Native and Mobile Wallet Adapter.

## 📄 License

MIT © 2026 LazorKit Community
