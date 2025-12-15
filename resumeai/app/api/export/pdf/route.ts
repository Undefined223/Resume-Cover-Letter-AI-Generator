import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import Template from "@/app/models/Template";
import { getUserFromRequest } from "@/app/lib/auth";
import Mustache from "mustache";
import puppeteer from "puppeteer"; // or puppeteer-core with chrome-aws-lambda if serverless

export async function POST(req: Request) {
    await connectDB();
    const { templateId, data } = await req.json();
    const user = await getUserFromRequest(req);
    if (!user || !user.isPremium) return NextResponse.json({ error: "upgrade_required" }, { status: 403 });

    const template = await Template.findById(templateId);
    if (!template) return NextResponse.json({ error: "template_not_found" }, { status: 404 });

    const html = template.htmlTemplate
        ? Mustache.render(template.htmlTemplate, data)
        : `<pre>${Mustache.render(template.template, data)}</pre>`;

    // Launch puppeteer
    const browser = await puppeteer.launch({ args: ["--no-sandbox", "--disable-setuid-sandbox"] });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
    await browser.close();

    return new Response(pdfBuffer, {
        status: 200,
        headers: {
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename="document.pdf"`
        }
    });
}
