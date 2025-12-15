"use client";

import React from "react";

type Education = { school: string; degree: string; field: string; year: string };

type Props = {
  educationStep?: boolean;
  education: Education[];
  updateEducation: (idx: number, key: keyof Education, value: string) => void;
  addEducation: () => void;
  removeEducation: (idx: number) => void;
};

export default function ResumeEducationFields({ educationStep, education, updateEducation, addEducation, removeEducation }: Props) {
  if (!educationStep) return null;

  return (
    <>
      {education.map((edu, idx) => (
        <div key={idx} className="p-4 border rounded bg-gray-50">
          <div className="flex justify-between items-center mb-3">
            <h4 className="font-semibold">Education {idx + 1}</h4>
            {education.length > 1 && (
              <button type="button" onClick={() => removeEducation(idx)} className="text-sm text-red-600">Remove</button>
            )}
          </div>

          <label className="flex flex-col mb-3">
            <span className="text-xs font-medium">School / University</span>
            <input value={edu.school} onChange={e => updateEducation(idx, "school", e.target.value)} className="mt-1 p-2 border rounded text-sm" />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <label className="flex flex-col">
              <span className="text-xs font-medium">Degree (e.g., Bachelor, Master)</span>
              <input value={edu.degree} onChange={e => updateEducation(idx, "degree", e.target.value)} className="mt-1 p-2 border rounded text-sm" />
            </label>
            <label className="flex flex-col">
              <span className="text-xs font-medium">Field of Study</span>
              <input value={edu.field} onChange={e => updateEducation(idx, "field", e.target.value)} className="mt-1 p-2 border rounded text-sm" />
            </label>
          </div>

          <label className="flex flex-col">
            <span className="text-xs font-medium">Graduation Year</span>
            <input value={edu.year} onChange={e => updateEducation(idx, "year", e.target.value)} className="mt-1 p-2 border rounded text-sm" placeholder="e.g., 2020" />
          </label>
        </div>
      ))}

      <button type="button" onClick={addEducation} className="px-3 py-2 border rounded text-sm text-blue-600 font-medium">+ Add another degree</button>
    </>
  );
}
