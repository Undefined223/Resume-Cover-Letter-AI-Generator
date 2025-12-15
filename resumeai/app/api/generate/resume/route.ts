import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import User from "@/app/models/User";
import Document from "@/app/models/Document";
import { resumePrompt } from "@/app/lib/prompts";
import { askLLM } from "@/app/lib/openrouter";
import { checkDailyLimit, incrementUsage } from "@/app/lib/usage";

export async function POST(req:NextRequest) {
    await connectDB();

    const { userId, data } = await req.json();

    const limit = await checkDailyLimit(userId);
    if (!limit.allowed) return NextResponse.json({ error: "limit" }, { status: 429 });

    const prompt = resumePrompt(data);
    const output = await askLLM(prompt);

    await incrementUsage(userId);

    await Document.create({
        userId,
        type: "resume",
        content: output,
    });

    return NextResponse.json({ output });
}
