"use client";

import React from "react";

type Experience = { company: string; title: string; duration: string; bullets: string[] };

type Props = {
  experienceStep?: boolean;
  experience: Experience[];
  updateExperience: (idx: number, key: keyof Experience, value: any) => void;
  addExperience: () => void;
  removeExperience: (idx: number) => void;
};

export default function ResumeExperienceFields({ experienceStep, experience, updateExperience, addExperience, removeExperience }: Props) {
  if (!experienceStep) return null;

  const updateBullet = (expIdx: number, bulletIdx: number, value: string) => {
    const exp = experience[expIdx];
    const bullets = [...exp.bullets];
    bullets[bulletIdx] = value;
    updateExperience(expIdx, "bullets", bullets);
  };

  const addBullet = (expIdx: number) => {
    const exp = experience[expIdx];
    updateExperience(expIdx, "bullets", [...exp.bullets, ""]);
  };

  const removeBullet = (expIdx: number, bulletIdx: number) => {
    const exp = experience[expIdx];
    updateExperience(expIdx, "bullets", exp.bullets.filter((_, i) => i !== bulletIdx));
  };

  return (
    <>
      {experience.map((exp, expIdx) => (
        <div key={expIdx} className="p-4 border rounded bg-gray-50">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-semibold">Job {expIdx + 1}</h4>
            {experience.length > 1 && (
              <button type="button" onClick={() => removeExperience(expIdx)} className="text-sm text-red-600">Remove</button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <label className="flex flex-col">
              <span className="text-xs font-medium">Company</span>
              <input value={exp.company} onChange={e => updateExperience(expIdx, "company", e.target.value)} className="mt-1 p-2 border rounded text-sm" />
            </label>
            <label className="flex flex-col">
              <span className="text-xs font-medium">Job Title</span>
              <input value={exp.title} onChange={e => updateExperience(expIdx, "title", e.target.value)} className="mt-1 p-2 border rounded text-sm" />
            </label>
          </div>

          <label className="flex flex-col mb-3">
            <span className="text-xs font-medium">Duration (e.g., Jan 2020 - Present)</span>
            <input value={exp.duration} onChange={e => updateExperience(expIdx, "duration", e.target.value)} className="mt-1 p-2 border rounded text-sm" />
          </label>

          <div>
            <span className="text-xs font-medium">Accomplishments</span>
            {exp.bullets.map((bullet, bulletIdx) => (
              <div key={bulletIdx} className="flex gap-2 items-center mt-2">
                <input value={bullet} onChange={e => updateBullet(expIdx, bulletIdx, e.target.value)} className="flex-1 p-2 border rounded text-sm" placeholder="Achievement or responsibility..." />
                <button type="button" onClick={() => removeBullet(expIdx, bulletIdx)} className="text-xs text-red-600">Remove</button>
              </div>
            ))}
            <button type="button" onClick={() => addBullet(expIdx)} className="mt-2 text-xs text-blue-600">+ Add accomplishment</button>
          </div>
        </div>
      ))}

      <button type="button" onClick={addExperience} className="px-3 py-2 border rounded text-sm text-blue-600 font-medium">+ Add another job</button>
    </>
  );
}
