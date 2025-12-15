"use client";

import React from "react";

type Props = {
  resumeText: string;
  setResumeText: (v: string) => void;
  parsedPreview: any;
  parsing: boolean;
  handleFile: (f: File | null) => void;
  parseResume: (text?: string) => void;
  applyParsed: (p: any) => void;
  setParsedPreview: (p: any) => void;
};

export default function ResumeUploader({ resumeText, setResumeText, parsedPreview, parsing, handleFile, parseResume, applyParsed, setParsedPreview }: Props) {
  return (
    <div className="p-3 border rounded bg-gray-50">
      <label className="text-sm font-medium">Paste or upload a resume to auto-fill</label>
      <p className="text-xs text-gray-600 mt-1">Supports PDF, DOCX, and TXT files, or paste text directly</p>
      <textarea value={resumeText} onChange={e => setResumeText(e.target.value)} placeholder="Or paste resume text here..." rows={4} className="mt-2 w-full p-2 border rounded font-mono text-sm" />
      <div className="flex items-center gap-2 mt-2 flex-wrap">
        <input type="file" accept=".pdf,.docx,.doc,.txt,.md,.text" onChange={e => handleFile(e.target.files?.[0] ?? null)} className="text-sm" />
        <button type="button" onClick={() => parseResume()} disabled={parsing} className="px-3 py-1 bg-blue-600 text-white rounded text-sm whitespace-nowrap">
          {parsing ? 'Parsing...' : 'Auto-fill from resume'}
        </button>
      </div>
      {parsedPreview && (
        <div className="mt-3 text-sm text-gray-700">
          <strong>Parsed preview:</strong>
          <pre className="mt-1 p-2 bg-white border rounded max-h-40 overflow-auto text-xs">{JSON.stringify(parsedPreview, null, 2)}</pre>
          <div className="mt-2">
            <button type="button" onClick={() => applyParsed(parsedPreview)} className="px-3 py-1 border rounded text-sm">Apply parsed data</button>
            <button type="button" onClick={() => setParsedPreview(null)} className="ml-2 px-3 py-1 border rounded text-sm">Dismiss</button>
          </div>
        </div>
      )}
    </div>
  );
}
