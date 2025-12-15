import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/app/lib/db";
import { askLLM } from "@/app/lib/openrouter";

export async function POST(req: NextRequest) {
  await connectDB();
  const { text } = await req.json();
  if (!text) return NextResponse.json({ error: "missing_text" }, { status: 400 });

  const prompt = `Extract a JSON object from the following resume text with fields: name, email, phone, location, linkedin, website, headline, summary, experience (array of {company, title, start, end, location, bullets}), education (array of {school, degree, start, end}), skills (array), projects (array of {title, description, link})\n\nResume Text:\n${text}`;

  const output = await askLLM(prompt);

  // Try to parse JSON from LLM output
  let parsed = {};
  try {
    // heuristic: find first { ... } block
    const match = output.match(/\{[\s\S]*\}/);
    if (match) parsed = JSON.parse(match[0]);
  } catch (e) {
    // fallback: return raw output
    return NextResponse.json({ error: "parse_failed", output }, { status: 200 });
  }

  return NextResponse.json({ parsed, output });
}
