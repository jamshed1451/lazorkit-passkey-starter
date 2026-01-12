# Tutorial 1: The Passkey Authentication Flow

**Goal**: Replace the scary "Connect Wallet" button with a friendly "Sign In" experience that uses device biometrics (FaceID/TouchID).

## The Mental Model

In a traditional dApp:
1. User installs Phantom/Backpack.
2. User manages Seed Phrase.
3. App connects to Extension.

In a **LazorKit** app:
1. App asks device to generate a **Passkey** (Keypair).
2. Private Key is stored in the device's **Secure Enclave** (Keychain).
3. Public Key is sent to your Backend to create a **User Profile**.

## 1. Implementation Steps

### A. Initialize the Client
Access the SDK via a React Context to maintain state across your app.

```tsx
// src/contexts/LazorkitContext.tsx
const sdk = new LazorkitClient({
    rpcUrl: process.env.NEXT_PUBLIC_RPC_URL
});
```

### B. Registration (Sign Up)
When a user clicks "Create Account":

```tsx
// Inside your Component
const handleRegister = async () => {
    // 1. SDK commands device to generate secure keys
    // 2. SDK sends Public Key to your /api/auth/register endpoint
    const user = await sdk.registerPasskey("username");
    console.log("Wallet Created:", user.walletAddress);
};
```

### C. Login (Sign In)
On returning visits, we "rehydrate" the session.

```tsx
// Inside LazorkitContext.tsx (Auto-Login)
useEffect(() => {
    const storedId = localStorage.getItem("user_id");
    if (storedId) {
        sdk.rehydrateSession(storedId);
    }
}, []);
```

## Why this matters?
*   **Zero Onboarding**: Users don't even know they have a wallet.
*   **Non-Custodial**: You (the dev) never see their Private Key.
*   **Cross-Device**: Passkeys can sync via iCloud/Google Password Manager.
