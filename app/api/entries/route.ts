import { NextResponse } from "next/server";
import { auth } from "@/auth";
import Entry from "@/models/Entry";
import { connectToDatabase } from "@/lib/db";

export async function GET(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        const { searchParams } = new URL(req.url);
        const dateKey = searchParams.get("dateKey");

        await connectToDatabase();
        const entries = await Entry.find({ userId: session.user.id, dateKey })
            .sort({ createdAt: 1 })
            .lean();

        const formatted = entries.map((doc: any) => ({
            ...doc,
            id: doc._id.toString(),
        }));

        return NextResponse.json({ entries: formatted });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch entries" },
            { status: 500 },
        );
    }
}

// POST /api/entries
export async function POST(req: Request) {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        const body = await req.json();

        await connectToDatabase();
        const newEntry = await Entry.create({
            ...body,
            userId: session.user.id, // Enforce authenticated user ID
        });

        return NextResponse.json({
            entry: {
                ...newEntry.toObject(),
                id: newEntry._id.toString(),
            },
        });
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to save entry" },
            { status: 500 },
        );
    }
}
