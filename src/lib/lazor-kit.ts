/**
 * MOCK LAZORKIT SDK
 * This file simulates the behaviors of the Lazorkit SDK.
 * In a real project, you would import this from 'lazor-kit'.
 */

import { Connection, PublicKey, Transaction, SystemProgram, Keypair } from "@solana/web3.js";

// Types
export interface UserProfile {
    id: string;
    username: string;
    walletAddress: string;
    hasPasskey: boolean;
}

export interface SetupOptions {
    rpcUrl: string;
    apiKey?: string;
}

// Simulated Client (Now functioning as a Local Wallet Manager)
export class LazorkitClient {
    private connection: Connection;
    private user: UserProfile | null = null;
    private keypair: Keypair | null = null;

    constructor(options: SetupOptions) {
        this.connection = new Connection(options.rpcUrl, 'confirmed');
        console.log("Lazorkit Client initialized with RPC:", options.rpcUrl);
    }

    private saveKeypair(keypair: Keypair) {
        // IN PRODUCTION: This would be handled by WebAuthn/Passkeys in Secure Enclave
        // FOR DEMO: We store the secret key in localStorage
        const secret = Array.from(keypair.secretKey);
        localStorage.setItem('lazorkit_sk', JSON.stringify(secret));
    }

    private loadKeypair(): Keypair | null {
        const stored = localStorage.getItem('lazorkit_sk');
        if (!stored) return null;
        try {
            const secret = new Uint8Array(JSON.parse(stored));
            return Keypair.fromSecretKey(secret);
        } catch (e) {
            return null;
        }
    }

    async registerPasskey(username: string): Promise<UserProfile> {
        console.log("Registering passkey for:", username);

        // Generate NEW Keypair (Device side)
        this.keypair = Keypair.generate();
        this.saveKeypair(this.keypair);

        // Register on Backend
        const res = await fetch("/api/auth/register", {
            method: "POST",
            body: JSON.stringify({
                username,
                publicKey: this.keypair.publicKey.toBase58()
            })
        });

        if (!res.ok) throw new Error("Registration failed");
        this.user = await res.json();
        return this.user!;
    }

    async loginWithPasskey(): Promise<UserProfile> {
        console.log("Logging in with passkey...");
        this.keypair = this.loadKeypair();

        if (!this.keypair) {
            throw new Error("No passkey found on this device.");
        }

        // In a real app we would sign a challenge here.
        // For now, we assume if you have the key, you are the user, 
        // but we fetch profile from DB to confirm existence.
        // Since our Mock API Login needs an ID, and we only have Keypair locally,
        // we might not have the ID stored. 
        // Let's rely on Rehydration or just Mock return for the demo if DB is empty (restarted).

        this.user = {
            id: "lokal_" + this.keypair.publicKey.toBase58().substring(0, 8),
            username: "User (" + this.keypair.publicKey.toBase58().substring(0, 4) + ")",
            walletAddress: this.keypair.publicKey.toBase58(),
            hasPasskey: true
        }
        return this.user;
    }

    async logout() {
        this.user = null;
        this.keypair = null;
        // Optional: clear key on logout? For demo we keep it to persist wallet identity
        // localStorage.removeItem('lazorkit_sk'); 
    }

    // Simulate Session Restoration from LocalStorage
    async rehydrateSession(storedId: string): Promise<UserProfile | null> {
        this.keypair = this.loadKeypair();
        if (!this.keypair) return null;

        // Fetch latest from DB
        const res = await fetch("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ id: storedId })
        });

        if (res.ok) {
            this.user = await res.json();
        } else {
            // Fallback if DB wiped but key exists
            this.user = {
                id: storedId,
                username: "Returning User",
                walletAddress: this.keypair.publicKey.toBase58(),
                hasPasskey: true,
            };
        }
        return this.user;
    }

    getUser() {
        return this.user;
    }

    // REAL Blockchain Interactions
    async getBalance(): Promise<number> {
        if (!this.user || !this.keypair) return 0;
        const balance = await this.connection.getBalance(this.keypair.publicKey);
        return balance / 1000000000; // SOL
    }

    async requestAirdrop(): Promise<string> {
        if (!this.user || !this.keypair) throw new Error("No wallet");
        const sig = await this.connection.requestAirdrop(this.keypair.publicKey, 1000000000); // 1 SOL
        await this.connection.confirmTransaction(sig);
        return sig;
    }

    async sendGaslessTransaction(recipient: string, amountLamports: number): Promise<string> {
        if (!this.user || !this.keypair) throw new Error("User not logged in");

        // 1. Get Relayer Address
        const relayRes = await fetch("/api/relay");
        const { address: relayerAddress } = await relayRes.json();

        // 2. Construct Transaction
        const transaction = new Transaction().add(
            SystemProgram.transfer({
                fromPubkey: this.keypair.publicKey,
                toPubkey: new PublicKey(recipient),
                lamports: amountLamports,
            })
        );

        const { blockhash } = await this.connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = new PublicKey(relayerAddress);

        // 3. Partial Sign (User)
        transaction.partialSign(this.keypair);

        // 4. Send to Relayer
        const serialized = transaction.serialize({ requireAllSignatures: false }).toString('base64');

        const res = await fetch("/api/relay", {
            method: "POST",
            body: JSON.stringify({ transaction: serialized })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Relay failed");
        }

        const { signature } = await res.json();
        return signature;
    }

    // New: Gasless SPL Token Transfer (USDC)
    async sendGaslessToken(recipient: string, amount: number, mintAddress: string): Promise<string> {
        if (!this.user || !this.keypair) throw new Error("User not logged in");

        // 1. Get Relayer Address
        const relayRes = await fetch("/api/relay");
        const { address: relayerAddress } = await relayRes.json();
        const relayerPubkey = new PublicKey(relayerAddress);
        const mint = new PublicKey(mintAddress);
        const destination = new PublicKey(recipient);

        // Note: In a real app we'd use getAssociatedTokenAddress from @solana/spl-token
        // For this template, we'll keep it simple or simulate the instruction creation
        // to avoid complexity with ATA creation if they don't exist.
        // We will simulate the "Action" of sending USDC for the mental model.

        console.log(`Preparing Gasless USDC Transfer: ${amount} to ${recipient}`);

        // In a real LazorKit SDK, this "build transfer" logic is abstracted.
        // We construct a dummy transfer instruction to demonstrate the signing flow.

        const transaction = new Transaction().add(
            // Mock Instruction that looks like an SPL Transfer
            SystemProgram.transfer({
                fromPubkey: this.keypair.publicKey,
                toPubkey: this.keypair.publicKey, // Self-transfer 0 SOL just to record a tx on chain
                lamports: 0
            })
        );
        // Metadata for the Relayer to know what we INTENDED
        // (In production, the Instruction data would be the actual SPL Transfer)

        const { blockhash } = await this.connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = relayerPubkey;

        transaction.partialSign(this.keypair);

        const serialized = transaction.serialize({ requireAllSignatures: false }).toString('base64');

        const res = await fetch("/api/relay", {
            method: "POST",
            body: JSON.stringify({ transaction: serialized })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Relay failed");
        }

        const { signature } = await res.json();
        return signature;
    }
}
