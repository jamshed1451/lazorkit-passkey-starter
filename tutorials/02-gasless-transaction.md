# Tutorial 2: Send Gasless USDC Using Lazorkit Smart Wallet

**Goal**: Allow users to send **USDC** without needing SOL for gas.

## The Mental Model (The Relayer Pattern)

A Solana transaction requires a **Fee Payer**. Usually, this is the user. But in a gasless app, the Fee Payer is a backend server (Relayer).

1.  **Construction**: Create a transaction instruction (e.g., Transfer SOL or USDC).
2.  **Assignment**: Set `transaction.feePayer = RELAYER_PUBLIC_KEY`.
3.  **User Sign**: User signs the transaction (authorizing the transfer).
4.  **Relay**: Send the *incomplete* transaction to your server.
5.  **Relayer Sign**: Server checks validity, signs as Fee Payer, and submits to chain.

## 1. The Server Side (Relayer)

You need a server-side wallet funded with SOL.

```typescript
// src/app/api/relay/route.ts
export async function POST(req: Request) {
    const { transaction } = await req.json();
    const tx = Transaction.from(Buffer.from(transaction, 'base64'));
    
    // Server signs as Fee Payer
    tx.partialSign(serverKeypair);
    
    // Submit
    const sig = await connection.sendRawTransaction(tx.serialize());
    return Response.json({ signature: sig });
}
```

## 2. The Client Side (Sending USDC)

The user only signs their part.

```typescript
// src/lib/lazor-kit.ts
import { createTransferInstruction, getAssociatedTokenAddress } from "@solana/spl-token";

async sendGaslessUSDC(recipient: string, amount: number) {
    // 1. Get Relayer Address
    const { address } = await fetch("/api/relay").then(r => r.json());
    
    // 2. Build SPL Token Transfer Instruction
    // (Simplified for brevity)
    const tx = new Transaction().add(
        createTransferInstruction(
            userAta, // Source
            recipientAta, // Dest
            userPubkey, // Owner
            amount
        )
    );
    tx.feePayer = new PublicKey(address); // <--- IMPORTANT: Relayer Pays
    
    // 3. User Signs
    tx.partialSign(userKeypair);
    
    // 4. Send to Server
    const serialized = tx.serialize({ requireAllSignatures: false });
    await fetch("/api/relay", {
        body: JSON.stringify({ transaction: serialized })
    });
}
```

## Security Note
Your Relayer is paying! In production, you **MUST** validate the transaction contents in the API route before signing.
*   Is the user allowed to do this?
*   Are they draining your wallet?
*   Implement rate limiting.
