import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import Template from "@/app/models/Template";
import Mustache from "mustache";
import { getUserFromRequest } from "@/app/lib/auth";
import Document from "@/app/models/Document";

export async function POST(req: Request) {
    await connectDB();
    const { templateId, data, save } = await req.json(); // data = user's input json
    const user = await getUserFromRequest(req);
    const template = await Template.findById(templateId);
    if (!template) return NextResponse.json({ error: "Not found" }, { status: 404 });

    if (template.premium && (!user || !user.isPremium)) {
        return NextResponse.json({ error: "premium_required" }, { status: 403 });
    }

    // Render text
    const rendered = Mustache.render(template.template, data);

    // Optionally render HTML if htmlTemplate exists
    let renderedHtml = null;
    if (template.htmlTemplate) {
        renderedHtml = Mustache.render(template.htmlTemplate, data);
    }

    if (save && user) {
        await Document.create({
            userId: user._id,
            type: template.type === "resume" ? "resume" : "cover_letter",
            content: rendered,
        });
    }

    return NextResponse.json({ rendered, renderedHtml });
}
