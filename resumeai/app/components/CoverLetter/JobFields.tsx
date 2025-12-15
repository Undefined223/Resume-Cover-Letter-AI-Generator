"use client";

import React from "react";

type Props = {
  jobStep?: boolean;
  company: string;
  setCompany: (v: string) => void;
  hiringManager: string;
  setHiringManager: (v: string) => void;
  jobTitle: string;
  setJobTitle: (v: string) => void;
  jobDescription: string;
  setJobDescription: (v: string) => void;
};

export default function JobFields({ jobStep, company, setCompany, hiringManager, setHiringManager, jobTitle, setJobTitle, jobDescription, setJobDescription }: Props) {
  if (!jobStep) return null;
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col">
          <span className="text-sm font-medium">Company</span>
          <input value={company} onChange={e => setCompany(e.target.value)} className="mt-1 p-2 border rounded" />
        </label>
        <label className="flex flex-col">
          <span className="text-sm font-medium">Hiring Manager (optional)</span>
          <input value={hiringManager} onChange={e => setHiringManager(e.target.value)} className="mt-1 p-2 border rounded" />
        </label>
      </div>

      <label className="flex flex-col">
        <span className="text-sm font-medium">Job Title</span>
        <input value={jobTitle} onChange={e => setJobTitle(e.target.value)} className="mt-1 p-2 border rounded" />
      </label>

      <label className="flex flex-col">
        <span className="text-sm font-medium">Job Description / Posting (paste or leave blank)</span>
        <textarea value={jobDescription} onChange={e => setJobDescription(e.target.value)} rows={6} className="mt-1 p-2 border rounded font-mono" />
      </label>
    </>
  );
}
