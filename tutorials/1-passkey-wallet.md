# Tutorial 1: Creating a Passkey-based Wallet

In this tutorial, we will walk through how to integrate Passkey authentication using the LazorKit SDK. This replaces traditional seed phrases with secure device biometrics.

## 1. Setup the LazorKit Client

First, initialize the SDK client. It is best practice to wrap this in a React Context Provider to make the client accessible throughout your app.

```tsx
// src/contexts/LazorkitContext.tsx
import { LazorkitClient } from "lazor-kit";

const client = new LazorkitClient({
  rpcUrl: "https://api.devnet.solana.com",
  // Add your API Key if required
  apiKey: "YOUR_API_KEY" 
});
```

## 2. Registering a User (Passkey Creation)

When a new user signs up, you call the `registerPasskey` method. This prompts the browser's native passkey dialog (FaceID/TouchID).

```tsx
const registerUser = async (username: string) => {
  try {
    const userProfile = await client.registerPasskey(username);
    console.log("Wallet created:", userProfile.walletAddress);
  } catch (error) {
    console.error("Registration failed:", error);
  }
};
```

**What happens under the hood?**
1.  The SDK requests a WebAuthn credential creation.
2.  The user authenticates with their device.
3.  A new key pair is generated; the private key stays on the device (secure enclave).
4.  A Smart Wallet is deployed (or calculated) for this public key.

## 3. Logging In

For returning users, use `loginWithPasskey`.

```tsx
const login = async () => {
  try {
    const userProfile = await client.loginWithPasskey();
    console.log("Welcome back:", userProfile.username);
  } catch (error) {
    console.error("Login failed:", error);
  }
};
```

## 4. Hook It Up to UI

Create a simple button to trigger the flow:

```tsx
import { useLazorkit } from "@/contexts/LazorkitContext";

export function LoginButton() {
  const { login, isLoading } = useLazorkit();

  return (
    <button onClick={login} disabled={isLoading}>
      {isLoading ? "Verifying..." : "Sign in with Passkey"}
    </button>
  );
}
```

That's it! You now have a secure, non-custodial wallet system without managing seed phrases.
