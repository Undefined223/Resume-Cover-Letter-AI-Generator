"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/app/contexts/LanguageContext";
import ResumeUploader from "./ResumeUploader";
import TemplateSelector from "./TemplateSelector";
import PersonalFields from "./PersonalFields";
import JobFields from "./JobFields";
import HighlightsFields from "./HighlightsFields";
import Preview from "./Preview";

type Props = {
  minimal?: boolean;
  jobStep?: boolean;
  templateStep?: boolean;
  highlightsStep?: boolean;
  reviewStep?: boolean;
  onNext?: () => void;
  onBack?: () => void;
};

export default function CoverLetterForm({ minimal, jobStep, templateStep, highlightsStep, reviewStep, onNext, onBack }: Props) {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [hiringManager, setHiringManager] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [reasons, setReasons] = useState<string[]>([""]);
  const [highlights, setHighlights] = useState<string[]>([""]);
  const [tone, setTone] = useState("confident");
  const [lengthPref, setLengthPref] = useState("short");
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Resume parsing
  const [resumeText, setResumeText] = useState("");
  const [parsedPreview, setParsedPreview] = useState<any>(null);
  const [parsing, setParsing] = useState(false);
  // Templates
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [renderedPreview, setRenderedPreview] = useState<string | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const updateArray = (arr: string[], setArr: (v: string[]) => void, idx: number, value: string) => {
    const copy = [...arr];
    copy[idx] = value;
    setArr(copy);
  };
  const addItem = (arr: string[], setArr: (v: string[]) => void) => setArr([...arr, ""]);
  const removeItem = (arr: string[], setArr: (v: string[]) => void, idx: number) => setArr(arr.filter((_, i) => i !== idx));

  const applyParsed = (p: any) => {
    if (!p) return;
    if (p.name) setName(p.name);
    if (p.email) setEmail(p.email);
    if (p.phone) setPhone(p.phone);
    if (p.headline) setJobTitle(p.headline);
    if (p.summary) setHighlights([p.summary]);
    if (p.experience && Array.isArray(p.experience) && p.experience.length) {
      const bullets: string[] = [];
      p.experience.slice(0, 2).forEach((exp: any) => {
        if (exp.bullets && Array.isArray(exp.bullets)) bullets.push(...exp.bullets.slice(0, 2));
      });
      if (bullets.length) setHighlights(h => [...bullets, ...h]);
    }
  };

  const parseResume = async (text?: string) => {
    const payloadText = text ?? resumeText;
    if (!payloadText.trim()) return;
    setParsing(true);
    setParsedPreview(null);
    try {
      const res = await fetch('/api/parse/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: payloadText })
      });
      const json = await res.json();
      if (json.parsed) {
        setParsedPreview(json.parsed);
        applyParsed(json.parsed);
      } else {
        setParsedPreview({ raw: json.output || json });
      }
    } catch (e: any) {
      setParsedPreview({ error: e.message });
    } finally {
      setParsing(false);
    }
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;

    setError(null);
    setParsing(true);
    setParsedPreview(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload/resume", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();
      if (!res.ok) {
        setError(`Upload failed: ${json.message || json.error || "Unknown error"}`);
        setParsing(false);
        return;
      }

      const extractedText = json.text;
      setResumeText(extractedText);
      
      // Now parse the extracted text
      try {
        const parseRes = await fetch("/api/parse/resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: extractedText }),
        });
        const parseJson = await parseRes.json();
        if (parseJson.parsed) {
          setParsedPreview(parseJson.parsed);
          applyParsed(parseJson.parsed);
        } else {
          setParsedPreview({ raw: parseJson.output || "Extracted text (could not parse)" });
        }
      } catch (parseErr: any) {
        setParsedPreview({ raw: extractedText.slice(0, 500) + "..." });
      }
    } catch (e: any) {
      setError(`File upload failed: ${e.message}`);
    } finally {
      setParsing(false);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const data = {
      jobDescription: jobDescription || `${jobTitle} at ${company}`,
      user: { name, email, phone },
      reasons: reasons.filter(r => r.trim()),
      highlights: highlights.filter(h => h.trim()),
      tone,
      length: lengthPref,
      jobTitle,
      company,
      hiringManager,
    };

    try {
      const res = await fetch("/api/generate/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: null, data }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Generation failed");
      setResult(json.output);
    } catch (err: any) {
      setError(err.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  // Load templates when template step becomes active
  React.useEffect(() => {
    if (!templateStep) return;
    let mounted = true;
    (async () => {
      setLoadingTemplates(true);
      try {
        const res = await fetch("/api/templates?type=cover_letter");
        if (!res.ok) throw new Error("Failed to load templates");
        const json = await res.json();
        if (mounted) setTemplates(json.templates || []);
      } catch (e) {
        console.error("Templates load error", e);
      } finally {
        setLoadingTemplates(false);
      }
    })();
    return () => { mounted = false; };
  }, [templateStep]);

  const applyTemplate = async (save = false, templateIdParam?: string) => {
    const templateIdToUse = templateIdParam ?? selectedTemplateId;
    if (!templateIdToUse) return null;
    const data = {
      personal: {
        name,
        email,
        phone,
        headline: jobTitle,
        summary: highlights.filter(h => h.trim()).join(" • "),
      },
      job: {
        title: jobTitle,
        company,
        location: "",
        managerName: hiringManager,
      },
      hiring: {
        managerName: hiringManager,
      },
      highlights: highlights.filter(h => h.trim()),
      reasons: reasons.filter(r => r.trim()),
      jobDescription: jobDescription || `${jobTitle} at ${company}`,
      tone,
      length: lengthPref,
    };

    try {
      const res = await fetch("/api/templates/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: templateIdToUse, data, save }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Template render failed");
      setRenderedPreview(json.rendered || json.renderedHtml || "");
      return json;
    } catch (err: any) {
      setError(err.message || "Template apply error");
      return null;
    }
  };

  // Minimal / job / highlights / review flow buttons
  const showNext = !!onNext;
  const showBack = !!onBack;

  return (
    <form onSubmit={reviewStep ? handleSubmit : (e) => e.preventDefault()} className="space-y-6">
      <ResumeUploader
        resumeText={resumeText}
        setResumeText={setResumeText}
        parsedPreview={parsedPreview}
        parsing={parsing}
        handleFile={handleFile}
        parseResume={parseResume}
        applyParsed={applyParsed}
        setParsedPreview={setParsedPreview}
      />

      <TemplateSelector templateStep={templateStep} templates={templates} loadingTemplates={loadingTemplates} selectedTemplateId={selectedTemplateId} setSelectedTemplateId={setSelectedTemplateId} applyTemplate={applyTemplate} onNext={onNext} />

      <PersonalFields minimal={!!(minimal || !jobStep)} name={name} setName={setName} email={email} setEmail={setEmail} phone={phone} setPhone={setPhone} />

      <JobFields jobStep={jobStep} company={company} setCompany={setCompany} hiringManager={hiringManager} setHiringManager={setHiringManager} jobTitle={jobTitle} setJobTitle={setJobTitle} jobDescription={jobDescription} setJobDescription={setJobDescription} />

      <HighlightsFields highlightsStep={highlightsStep} reasons={reasons} setReasons={setReasons} highlights={highlights} setHighlights={setHighlights} updateArray={updateArray} addItem={addItem} removeItem={removeItem} />

      {/* Tone/length always shown on review step or if not split */}
      {(!minimal && (highlightsStep || reviewStep)) && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <label className="flex flex-col">
            <span className="text-sm">Tone</span>
            <select value={tone} onChange={e => setTone(e.target.value)} className="mt-1 p-2 border rounded">
              <option value="confident">Confident</option>
              <option value="friendly">Friendly</option>
              <option value="formal">Formal</option>
            </select>
          </label>
          <label className="flex flex-col">
            <span className="text-sm">Length</span>
            <select value={lengthPref} onChange={e => setLengthPref(e.target.value)} className="mt-1 p-2 border rounded">
              <option value="short">Short (~150-200 words)</option>
              <option value="medium">Medium (~200-300 words)</option>
              <option value="long">Long (~300-450 words)</option>
            </select>
          </label>
        </div>
      )}

      <div className="flex items-center gap-4">
        {showBack && <button type="button" onClick={onBack} className="px-3 py-2 border rounded">Back</button>}
        {showNext && <button type="button" onClick={onNext} className="px-4 py-2 bg-blue-600 text-white rounded">Next</button>}
        {reviewStep && (
          <>
            {renderedPreview ? (
              <>
                <button type="button" onClick={async () => { setLoading(true); await applyTemplate(true); setLoading(false); }} disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded">
                  {loading ? "Saving..." : "Save Cover Letter"}
                </button>
                <button type="button" onClick={() => { setResult(null); setError(null); }} className="px-3 py-2 border rounded">Clear</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => handleSubmit()} disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
                  {loading ? "Generating..." : "Generate Cover Letter"}
                </button>
                <button type="button" onClick={() => { setResult(null); setError(null); }} className="px-3 py-2 border rounded">Clear</button>
              </>
            )}
          </>
        )}
      </div>

      {error && <div className="text-red-600">{error}</div>}

      <Preview renderedPreview={renderedPreview} result={result} />
    </form>
  );
}
