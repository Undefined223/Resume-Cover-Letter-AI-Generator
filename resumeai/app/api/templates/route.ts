import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import Template from "@/app/models/Template";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req: Request) {
    await connectDB();
    const url = new URL(req.url);
    const type = url.searchParams.get("type"); // resume or cover_letter
    const user = await getUserFromRequest(req);

    const query: any = {};
    if (type) query.type = type;
    if (!user || !user.isPremium) query.premium = false; // only non-premium templates for free users

    const templates = await Template.find(query).lean();
    return NextResponse.json({ templates });
}
