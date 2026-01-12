import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";

export async function POST(req: Request) {
    try {
        const { username, publicKey } = await req.json();

        if (!username || !publicKey) {
            return NextResponse.json({ error: "Missing fields" }, { status: 400 });
        }

        const user = await db.createUser(username, publicKey);
        return NextResponse.json(user);
    } catch (e: any) {
        return NextResponse.json({ error: e.message }, { status: 500 });
    }
}
