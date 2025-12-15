"use client";

import React, { useState } from "react";

export default function AtsPage() {
  const [text, setText] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setError(null);
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/upload/resume', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || json.error || 'Upload failed');
      setText(json.text || '');
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  const runCheck = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/ats/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, jobDescription: jobDesc }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Check failed');
      setResult(json);
    } catch (e: any) {
      setError(e.message || String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">ATS Resume Checker</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Upload resume (PDF/DOCX/TXT)</label>
          <input type="file" accept=".pdf,.docx,.txt,.md" onChange={e => handleFile(e.target.files?.[0] ?? null)} className="mt-2" />
          <label className="block text-sm font-medium mt-4">Or paste resume text</label>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={12} className="w-full p-2 border rounded mt-1" />
        </div>
        <div>
          <label className="block text-sm font-medium">Job description (optional)</label>
          <textarea value={jobDesc} onChange={e => setJobDesc(e.target.value)} rows={6} className="w-full p-2 border rounded mt-1" />
          <div className="mt-4 flex gap-2">
            <button onClick={runCheck} disabled={loading || !text.trim()} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50">{loading ? 'Checking...' : 'Check ATS'}</button>
            <button onClick={() => { setText(''); setJobDesc(''); setResult(null); setError(null); }} className="px-4 py-2 border rounded">Clear</button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        {error && <div className="text-red-600">{error}</div>}
        {result && (
          <div className="bg-white border rounded p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold">Score: {result.score ?? '—'}</div>
                <div className="text-sm text-gray-500">Word count: {result.metrics?.wordCount ?? '—'}, bullets: {result.metrics?.bullets ?? '—'}</div>
              </div>
            </div>
            <div className="mt-4">
              <h3 className="font-medium">Suggestions</h3>
              <ul className="list-disc ml-5 mt-2">
                {(result.suggestions || []).map((s: any, i: number) => (
                  <li key={i} className={s.level === 'warning' ? 'text-yellow-700' : s.level === 'error' ? 'text-red-700' : 'text-gray-700'}>{s.message}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
