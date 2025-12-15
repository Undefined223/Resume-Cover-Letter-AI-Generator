import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import Document from "@/app/models/Document";
import { getUserFromRequest } from "@/app/lib/auth";

export async function GET(req: Request) {
    await connectDB();
    const user = await getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const url = new URL(req.url);
    const type = url.searchParams.get("type");
    const query: any = { userId: user._id };
    if (type) query.type = type;

    let docs = await Document.find(query).sort({ createdAt: -1 }).lean();
    if (!user.isPremium) {
        // limit to 5 per type
        const grouped: Record<string, any[]> = {};
        docs.forEach(d => {
            grouped[d.type] = grouped[d.type] || [];
            if (grouped[d.type].length < 5) grouped[d.type].push(d);
        });
        const limited = Object.values(grouped).flat();
        return NextResponse.json({ documents: limited });
    }

    return NextResponse.json({ documents: docs });
}
