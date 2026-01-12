import { Connection, Keypair, Transaction, sendAndConfirmTransaction, PublicKey } from "@solana/web3.js";
import bs58 from "bs58";
import fs from "fs";
import path from "path";

const KEYPATH = path.join(process.cwd(), "relayer-keypair.json");

class RelayerService {
    private connection: Connection;
    private keypair: Keypair;

    constructor() {
        const rpcUrl = process.env.NEXT_PUBLIC_RPC_URL || "https://api.devnet.solana.com";
        this.connection = new Connection(rpcUrl, "confirmed");
        this.keypair = this.loadOrGenerateKeypair();

        console.log("==================================================");
        console.log("🚀 RELAYER SERVICE STARTED");
        console.log("Address:", this.keypair.publicKey.toBase58());
        console.log("Ensure this address has SOL to pay for gas!");
        console.log("==================================================");

        this.checkBalance();
    }

    private loadOrGenerateKeypair(): Keypair {
        // 1. Try Environment Variable
        if (process.env.RELAYER_PRIVATE_KEY) {
            try {
                return Keypair.fromSecretKey(bs58.decode(process.env.RELAYER_PRIVATE_KEY));
            } catch (e) {
                console.error("Invalid RELAYER_PRIVATE_KEY in env");
            }
        }

        // 2. Try Local File
        if (fs.existsSync(KEYPATH)) {
            try {
                const secret = JSON.parse(fs.readFileSync(KEYPATH, 'utf-8'));
                return Keypair.fromSecretKey(new Uint8Array(secret));
            } catch (e) {
                console.error("Failed to load relayer keyfile");
            }
        }

        // 3. Generate New
        const kp = Keypair.generate();
        fs.writeFileSync(KEYPATH, JSON.stringify(Array.from(kp.secretKey)));
        return kp;
    }

    private async checkBalance() {
        try {
            const balance = await this.connection.getBalance(this.keypair.publicKey);
            console.log(`Relayer Balance: ${balance / 1000000000} SOL`);
            if (balance < 10000000) { // 0.01 SOL
                console.log("⚠️ LOW BALANCE: Requesting Airdrop...");
                try {
                    const sig = await this.connection.requestAirdrop(this.keypair.publicKey, 1000000000);
                    await this.connection.confirmTransaction(sig);
                    console.log("✅ Airdrop successful");
                } catch (e) {
                    console.log("❌ Airdrop failed (Rate limited likely). Please fund manually.");
                }
            }
        } catch (e) {
            console.error("Failed to check relayer balance");
        }
    }

    async relayTransaction(serializedTx: Buffer): Promise<string> {
        // Deserialize the transaction
        const transaction = Transaction.from(serializedTx);

        // Sign as Fee Payer
        transaction.partialSign(this.keypair);

        // Send
        // Note: In a real app, you would verify the instructions here to ensure
        // the user isn't draining the relayer or doing unauthorized actions.

        const sig = await this.connection.sendRawTransaction(transaction.serialize());
        return sig;
    }

    getPublicKey(): PublicKey {
        return this.keypair.publicKey;
    }
}

// Singleton
export const relayer = new RelayerService();
