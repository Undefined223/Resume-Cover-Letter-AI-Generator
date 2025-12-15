import { NextResponse } from "next/server";

type Suggestion = { level: 'info'|'warning'|'error', message: string };

function scoreFromChecks(checks: number, total: number) {
  if (total === 0) return 0;
  return Math.round((checks / total) * 100);
}

function extractSections(text: string) {
  const secs = {
    experience: /(^|\n)\s*(experience|work experience|professional experience)\s*\n/i.test(text),
    education: /(^|\n)\s*(education)\s*\n/i.test(text),
    skills: /(^|\n)\s*(skills)\s*\n/i.test(text),
    projects: /(^|\n)\s*(projects)\s*\n/i.test(text),
  };
  return secs;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const text = body?.text || '';
    const jobDescription = body?.jobDescription || '';
    if (!text || typeof text !== 'string') return NextResponse.json({ error: 'missing_text' }, { status: 400 });

    const suggestions: Suggestion[] = [];
    const sections = extractSections(text || '');

    // Required sections
    const requiredChecks = [
      { ok: sections.experience, name: 'Experience section' },
      { ok: sections.education, name: 'Education section' },
      { ok: sections.skills, name: 'Skills section' },
    ];

    let passCount = 0;
    for (const c of requiredChecks) {
      if (c.ok) passCount++;
      else suggestions.push({ level: 'warning', message: `${c.name} missing — add a clear heading and entries.` });
    }

    // Length
    const wordCount = (text.match(/\w+/g) || []).length;
    if (wordCount < 200) suggestions.push({ level: 'warning', message: `Resume is short (${wordCount} words). Consider adding more detail.` });
    else passCount++;

    // Bullets
    const bullets = (text.match(/^\s*[-•\u2022]\s+/gm) || []).length;
    if (bullets < 3) suggestions.push({ level: 'info', message: 'Few bullet points detected — use concise bullets for achievements.' });
    else passCount++;

    // Keyword overlap with job description
    let keywordScore = 0;
    if (jobDescription && typeof jobDescription === 'string') {
      const jdWords = Array.from(new Set(jobDescription.toLowerCase().match(/\w+/g) || [])).slice(0,200);
      const resumeWords = (text.toLowerCase().match(/\w+/g) || []);
      let matches = 0;
      for (const w of jdWords) if (resumeWords.includes(w)) matches++;
      keywordScore = Math.round((matches / (jdWords.length || 1)) * 100);
      if (keywordScore < 20) suggestions.push({ level: 'warning', message: `Low keyword overlap with job description (${keywordScore}%). Add relevant keywords.` });
      else suggestions.push({ level: 'info', message: `Keyword overlap with job description: ${keywordScore}%` });
      passCount += keywordScore > 20 ? 1 : 0;
    }

    const totalChecks = 3 + 1 + 1 + (jobDescription ? 1 : 0); // sections + length + bullets + optional keyword
    const score = scoreFromChecks(passCount, totalChecks);

    return NextResponse.json({ score, suggestions, metrics: { wordCount, bullets, keywordScore, sections } });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || String(e) }, { status: 500 });
  }
}
