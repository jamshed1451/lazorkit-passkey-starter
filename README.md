# Lazorkit Passkey Starter

## What This Repo Shows
- **Passkey-based Solana wallet** (No Seed Phrases)
- **Gasless USDC transfers** (Relayer-paid fees)
- **Session persistence** across devices

## Quick Start (5 mins)
1. ### 1. Clone & Install
> **Fork this repo to start your project**
    ```bash
    git clone https://github.com/your-username/lazorkit-passkey-starter.git
    cd lazorkit-passkey-starter
    npm install
    ```
2.  **Configure Env**
    ```bash
    cp .env.example .env.local
    ```
    *Note: The mock Relayer will log its address in the console. Send it some Devnet SOL.*
3.  **Run**
    ```bash
    npm run dev
    ```

## Key Concepts

### 🔥 Why Passkeys > Seed Phrases?
Users hate seed phrases. Passkeys use the Secure Enclave on their phone (FaceID/TouchID) to hold the private key. It's safer and easier.

```mermaid
graph LR
    A[User] -->|Click Create| B(Browser)
    B -->|FaceID/TouchID| C{Secure Enclave}
    C -->|Generate Key| D[Passkey Stored]
    D -->|Public Key| E[Smart Wallet]
```

### ⛽ How Gasless Works (Mental Model)
1.  **Intent**: User says "Send 10 USDC".
2.  **Sign**: User signs this intent with their Passkey.
3.  **Relay**: Your backend (Relayer) receives the intent, pays the gas fee, and submits it to Solana.

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Relayer
    participant Solana
    
    User->>App: "Send 10 USDC"
    App->>User: Request Passkey Sig
    User->>App: Signs Intent
    App->>Relayer: {tx, signature}
    Relayer->>Relayer: Verify & Sign as Payer
    Relayer->>Solana: Submit Transaction
    Solana-->>App: Confirmed
```

## Tutorials
- [**Create a Passkey-Based Solana Wallet in 5 Minutes**](tutorials/01-passkey-wallet.md)
- [**Send Gasless USDC Using Lazorkit Smart Wallet**](tutorials/02-gasless-transaction.md)

## Live Demo
[Deploy to Vercel](https://vercel.com/new)
