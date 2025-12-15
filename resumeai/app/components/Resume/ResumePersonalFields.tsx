"use client";

import React from "react";

type Props = {
  personalStep?: boolean;
  fullName: string;
  setFullName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  location: string;
  setLocation: (v: string) => void;
  summary: string;
  setSummary: (v: string) => void;
  pictureDataUrl?: string | null;
  setPictureDataUrl?: (v: string | null) => void;
};

export default function ResumePersonalFields({ personalStep, fullName, setFullName, email, setEmail, phone, setPhone, location, setLocation, summary, setSummary, pictureDataUrl, setPictureDataUrl }: Props) {
  if (!personalStep) return null;
  return (
    <>
      <div className="p-3 border rounded bg-gray-50">
        <label className="text-sm font-medium">Optional profile picture</label>
        <p className="text-xs text-gray-600 mt-1">Add a headshot (JPEG/PNG) to include on your resume (optional)</p>
        <div className="mt-2 flex items-center gap-3">
          <input type="file" accept="image/*" onChange={e => {
            const file = e.target.files?.[0];
            if (!file || !setPictureDataUrl) return;
            const reader = new FileReader();
            reader.onload = () => setPictureDataUrl(reader.result as string);
            reader.readAsDataURL(file);
          }} />
          {setPictureDataUrl && (
            <div className="text-xs text-gray-500">You can change or remove the picture later.</div>
          )}
        </div>
        {pictureDataUrl && (
          <div className="mt-3 flex items-center gap-3">
            <img src={pictureDataUrl} alt="profile" className="w-20 h-20 object-cover rounded-full border" />
            {setPictureDataUrl && (
              <button type="button" onClick={() => setPictureDataUrl(null)} className="px-2 py-1 border rounded text-sm">Remove</button>
            )}
          </div>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col">
          <span className="text-sm font-medium">Full Name</span>
          <input value={fullName} onChange={e => setFullName(e.target.value)} className="mt-1 p-2 border rounded" />
        </label>
        <label className="flex flex-col">
          <span className="text-sm font-medium">Email</span>
          <input value={email} onChange={e => setEmail(e.target.value)} className="mt-1 p-2 border rounded" />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex flex-col">
          <span className="text-sm font-medium">Phone</span>
          <input value={phone} onChange={e => setPhone(e.target.value)} className="mt-1 p-2 border rounded" />
        </label>
        <label className="flex flex-col">
          <span className="text-sm font-medium">Location (City, State)</span>
          <input value={location} onChange={e => setLocation(e.target.value)} className="mt-1 p-2 border rounded" />
        </label>
      </div>

      <label className="flex flex-col">
        <span className="text-sm font-medium">Professional Summary (optional)</span>
        <textarea value={summary} onChange={e => setSummary(e.target.value)} rows={4} className="mt-1 p-2 border rounded font-mono" placeholder="Brief overview of your career and goals..." />
      </label>
      {/* show thumbnail if provided */}
    </>
  );
}
