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

// Simulated Client
export class LazorkitClient {
    private connection: Connection;
    private user: UserProfile | null = null;

    constructor(options: SetupOptions) {
        this.connection = new Connection(options.rpcUrl);
        console.log("Lazorkit Client initialized with RPC:", options.rpcUrl);
    }

    // Simulate Passkey Registration
    async registerPasskey(username: string): Promise<UserProfile> {
        console.log("Registering passkey for:", username);
        await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate delay

        // Simulate creating a smart wallet address deterministically
        const mockAddress = Keypair.generate().publicKey;

        this.user = {
            id: "user_" + Math.random().toString(36).substring(2, 8),
            username,
            walletAddress: mockAddress.toBase58(),
            hasPasskey: true,
        };

        return this.user;
    }

    // Simulate Passkey Login
    async loginWithPasskey(): Promise<UserProfile> {
        console.log("Logging in with passkey...");
        await new Promise((resolve) => setTimeout(resolve, 1000));

        if (!this.user) {
            // Return a mock user if none exists for demo
            const mockAddress = Keypair.generate().publicKey;
            this.user = {
                id: "user_demo",
                username: "Demo User",
                walletAddress: mockAddress.toBase58(),
                hasPasskey: true
            }
        }
        return this.user;
    }

    async logout() {
        this.user = null;
    }

    // Simulate Session Restoration from LocalStorage
    async rehydrateSession(storedId: string): Promise<UserProfile | null> {
        console.log("Restoring session for ID:", storedId);
        await new Promise((resolve) => setTimeout(resolve, 500));

        // Reconstruct user from "storage"
        // In reality, SDK would verify valid session token
        const mockAddress = Keypair.generate().publicKey;
        this.user = {
            id: storedId,
            username: "Returning User",
            walletAddress: mockAddress.toBase58(),
            hasPasskey: true,
        };
        return this.user;
    }

    getUser() {
        return this.user;
    }

    // Simulate Gasless Transaction
    async sendGaslessTransaction(
        recipient: string,
        amountLamports: number
    ): Promise<string> {
        if (!this.user) throw new Error("User not logged in");

        console.log(`Sending ${amountLamports} lamports to ${recipient} (Gasless)`);
        await new Promise((resolve) => setTimeout(resolve, 2000));

        // In a real scenario, this would sign user intent via passkey and send to relayer
        // Here we just return a mock signature
        return "sig_mock_" + Math.random().toString(36).substring(2) + "_gasless_tx";
    }
}
