import { NextRequest, NextResponse } from "next/server";
import User from "@/app/models/User";
import { connectDB } from "@/app/lib/db";

export async function POST(req: NextRequest) {
    await connectDB();

    const { userId } = await req.json();

    await User.findByIdAndUpdate(userId, {
        isPremium: true,
        adsEnabled: false,
    });

    return NextResponse.json({ success: true });
}
