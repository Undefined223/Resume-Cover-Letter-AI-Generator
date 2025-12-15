import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import Template from "@/app/models/Template";
import { getUserFromRequest } from "@/app/lib/auth";
import Mustache from "mustache";
import { Document, Packer, Paragraph, TextRun } from "docx";

export async function POST(req: Request) {
    await connectDB();
    const { templateId, data } = await req.json();
    const user = await getUserFromRequest(req);
    if (!user || !user.isPremium) return NextResponse.json({ error: "upgrade_required" }, { status: 403 });

    const template = await Template.findById(templateId);
    if (!template) return NextResponse.json({ error: "template_not_found" }, { status: 404 });

    const rendered = Mustache.render(template.template, data);

    const doc = new Document({
        sections: [{
            properties: {},
            children: rendered.split("\n").map(line => new Paragraph({ children: [new TextRun(line)] }))
        }]
    });

    const buffer = await Packer.toBuffer(doc);
    return new Response(buffer, {
        status: 200,
        headers: {
            "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "Content-Disposition": `attachment; filename="document.docx"`
        }
    });
}
