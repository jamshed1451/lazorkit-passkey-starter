# Tutorial 2: Implementing Gasless Transactions

Gasless transactions allow users to interact with the blockchain without needing to hold SOL for transaction fees. The fees are paid by a "Relayer" (which can be you or a third-party service). LazorKit makes this easy.

## 1. Concept

Standard Transaction:
User (pays gas) -> Blockchain

Gasless Transaction:
User (signs intent) -> Relayer (pays gas + submits) -> Blockchain

## 2. Sending a Transaction

Using the LazorKit SDK, sending a gasless transaction is similar to a standard one, but you use the `sendGaslessTransaction` method (or similar high-level API provided by the SDK).

```tsx
// src/components/SendForm.tsx
import { useLazorkit } from "@/contexts/LazorkitContext";
import { useState } from "react";

export function SendForm() {
  const { client, user } = useLazorkit();
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState(1000); // Lamports

  const handleSend = async () => {
    if (!client) return;

    try {
      console.log("Sending transaction...");
      
      // The SDK handles creating the instruction, asking user for passkey signature,
      // and forwarding to the relayer.
      const signature = await client.sendGaslessTransaction(
        recipient, 
        amount
      );
      
      console.log("Transaction confirmed:", signature);
      alert("Transfer successful!");
    } catch (error) {
      console.error("Transfer failed:", error);
    }
  };

  return (
    <div>
      <input 
        placeholder="Recipient Address" 
        value={recipient} 
        onChange={e => setRecipient(e.target.value)} 
      />
      <button onClick={handleSend}>Send Gasless</button>
    </div>
  );
}
```

## 3. Configuration (Optional)

In a production environment, you may need to configure the Relayer URL or API key when initializing the client if you are using a custom relayer.

```tsx
const client = new LazorkitClient({
  rpcUrl: "...",
  relayerUrl: "https://your-relayer.com/api/relay", // Optional override
});
```

## 4. Verification

After sending, you can verify the transaction on the Solana Explorer. The "Payer" of the transaction will be the Relayer's address, while the "Signer" of the instruction authorization will be the user's Smart Wallet.

This allows for a seamless "Web2" experience where users just click "Pay" and it works, without worrying about SOL balances.
