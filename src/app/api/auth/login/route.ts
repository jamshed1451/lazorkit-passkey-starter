import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";

export async function POST(req: Request) {
    try {
        const { id, publicKey } = await req.json();

        let user = null;
        if (id) {
            user = await db.getUser(id);
        } else if (publicKey) {
            // In a real app we'd query by PubKey, but our Mock DB is simple.
            // We'd rely on ID for now, or just return mock success if we trust the client keypair.
            return NextResponse.json({ error: "Search by Public Key not implemented in Mock DB" }, { status: 501 });
        }

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        return NextResponse.json(user);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
