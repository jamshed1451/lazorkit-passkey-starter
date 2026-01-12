import { NextResponse } from "next/server";
import { relayer } from "@/lib/server/relayer";

export async function POST(req: Request) {
    try {
        const { transaction } = await req.json();

        if (!transaction) {
            return NextResponse.json({ error: "Missing transaction" }, { status: 400 });
        }

        // Decode: Client sends base64 or array of numbers
        const txBuffer = Buffer.from(transaction, 'base64');

        const signature = await relayer.relayTransaction(txBuffer);

        return NextResponse.json({ signature });
    } catch (e: any) {
        console.error(e);
        return NextResponse.json({ error: "Relay failed: " + e.message }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({
        address: relayer.getPublicKey().toBase58()
    });
}
