# Tutorial 2: Implementing Gasless Transactions

**Goal**: Allow users to interact with the blockchain even if they have **0 SOL**.

## The Mental Model (The Relayer Pattern)

A Solana transaction requires a **Fee Payer**. Usually, this is the user. But in a gasless app, the Fee Payer is a backend server (Relayer).

1.  **Construction**: Create a transaction instruction (e.g., Transfer SOL).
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

## 2. The Client Side

The user only signs their part.

```typescript
// src/lib/lazor-kit.ts
async sendGasless(recipient: string, amount: number) {
    // 1. Get Relayer Address (Who is paying?)
    const { address } = await fetch("/api/relay").then(r => r.json());
    
    // 2. Build Transaction
    const tx = new Transaction().add(SystemProgram.transfer({...}));
    tx.feePayer = new PublicKey(address); // <--- IMPORANT
    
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
