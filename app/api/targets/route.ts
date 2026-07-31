import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/db";
import Target from "@/models/Target";

// GET /api/targets
export async function GET() {
    try {
        const session = await auth();
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        await connectToDatabase();
        let targetDoc = await Target.findOne({
            userId: session.user.id,
        }).lean();

        if (!targetDoc) {
            return NextResponse.json({ targets: null });
        }

        return NextResponse.json({ targets: targetDoc });
    } catch (error) {
        console.error("Error fetching targets:", error);
        return NextResponse.json(
            { error: "Failed to fetch targets" },
            { status: 500 },
        );
    }
}

// PUT /api/targets
export async function PUT(req: Request) {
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

        const updated = await Target.findOneAndUpdate(
            { userId: session.user.id },
            { $set: body },
            { new: true, upsert: true },
        ).lean();

        return NextResponse.json({ targets: updated });
    } catch (error) {
        console.error("Error updating targets:", error);
        return NextResponse.json(
            { error: "Failed to update targets" },
            { status: 500 },
        );
    }
}
