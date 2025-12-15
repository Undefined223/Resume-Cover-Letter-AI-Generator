import { NextRequest, NextResponse } from "next/server";
import Document from "@/app/models/Document";
import { connectDB } from "@/app/lib/db";
import { coverLetterPrompt } from "@/app/lib/prompts";
import { askLLM } from "@/app/lib/openrouter";
import { checkDailyLimit, incrementUsage } from "@/app/lib/usage";

export async function POST(req: NextRequest) {
    await connectDB();

    const { userId, data } = await req.json();

    const limit = await checkDailyLimit(userId);
    if (!limit.allowed) return NextResponse.json({ error: "limit" }, { status: 429 });

    const prompt = coverLetterPrompt(data);
    const output = await askLLM(prompt);

    await incrementUsage(userId);

    await Document.create({
        userId,
        type: "cover_letter",
        content: output,
    });

    return NextResponse.json({ output });
}
