import { NextRequest, NextResponse } from "next/server";
import mammoth from "mammoth";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";
// pdfjs-dist will be imported lazily inside PDF extraction to avoid
// referencing browser globals during module evaluation.
import { execFileSync } from "child_process";

// Polyfill minimal DOMMatrix for Node environments (pdfjs expects it)
if (typeof globalThis.DOMMatrix === "undefined") {
    // Minimal stub sufficient for pdfjs to load in most cases
    // If pdfjs requires more features this can be extended.
    // This avoids the ReferenceError: DOMMatrix is not defined
    // thrown when loading pdfjs in Node/Turbopack.
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    globalThis.DOMMatrix = class DOMMatrix {
        constructor() { }
    };
}

async function extractTextFromDOCX(buffer: Buffer): Promise<string> {
    try {
        const result = await mammoth.extractRawText({ buffer });
        return result.value || "";
    } catch (e) {
        console.error("DOCX parse error:", e);
        return "";
    }
}

function extractTextFromTXT(buffer: Buffer): string {
    return buffer.toString("utf-8");
}

async function extractTextFromPDF(filePath: string): Promise<string> {
    try {
        const fileBuffer = fs.readFileSync(filePath);
        // Import pdfjs dynamically here so the module is evaluated after
        // we've polyfilled any required globals (like DOMMatrix).
        const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.js");
        const pdf = await pdfjsLib.getDocument({ data: fileBuffer }).promise;
        let fullText = "";

        for (let i = 0; i < pdf.numPages; i++) {
            const page = await pdf.getPage(i + 1);
            const textContent = await page.getTextContent();
            const pageText = textContent.items
                .filter((item: any) => item.str)
                .map((item: any) => item.str)
                .join(" ");
            fullText += pageText + "\n";
        }

        return fullText;
    } catch (e) {
        console.error("PDF parse error:", e);
        // Try CLI fallback (pdftotext) if pdfjs failed
        try {
            const out = execFileSync("pdftotext", ["-layout", filePath, "-"], {
                encoding: "utf8",
                maxBuffer: 10 * 1024 * 1024,
            });
            return out || "";
        } catch (cliErr) {
            console.error("pdftotext fallback failed:", cliErr);
            return "";
        }
    }
}

// Helper to parse multipart form data
async function parseFormData(req: NextRequest) {
    const uploadDir = path.join(os.tmpdir(), "resumeai-uploads");
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
        return { file: null, filePath: null };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop();
    const filePath = path.join(uploadDir, `resume-${Date.now()}.${ext}`);

    fs.writeFileSync(filePath, buffer);
    return { file, filePath };
}

export async function POST(req: NextRequest) {
    let uploadedFilePath: string | null = null;

    try {
        const { file, filePath } = await parseFormData(req);

        if (!file) {
            return NextResponse.json({ error: "no_file" }, { status: 400 });
        }

        uploadedFilePath = filePath;
        const filename = file.name.toLowerCase();
        const fileType = file.type;
        let text = "";

        // Handle DOCX
        if (
            fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            filename.endsWith(".docx")
        ) {
            const buffer = fs.readFileSync(filePath);
            text = await extractTextFromDOCX(buffer);
        }
        // Handle TXT, MD
        else if (
            fileType === "text/plain" ||
            filename.endsWith(".txt") ||
            filename.endsWith(".text") ||
            filename.endsWith(".md")
        ) {
            const buffer = fs.readFileSync(filePath);
            text = extractTextFromTXT(buffer);
        }
        // Handle PDF
        else if (fileType === "application/pdf" || filename.endsWith(".pdf")) {
            text = await extractTextFromPDF(filePath);
        } else {
            return NextResponse.json(
                {
                    error: "unsupported_format",
                    message: "Supported formats: PDF, DOCX, TXT",
                },
                { status: 400 }
            );
        }

        if (!text || text.trim().length === 0) {
            return NextResponse.json(
                {
                    error: "empty_file",
                    message: "File appears to be empty or unreadable",
                },
                { status: 400 }
            );
        }

        return NextResponse.json({ text });
    } catch (error: any) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: "upload_failed", message: error.message },
            { status: 500 }
        );
    } finally {
        // Clean up uploaded file
        if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
            try {
                fs.unlinkSync(uploadedFilePath);
            } catch (e) {
                console.error("Failed to clean up file:", e);
            }
        }
    }
}
