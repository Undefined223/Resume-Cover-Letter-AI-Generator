"use client";

import React from "react";

type Props = {
  skillsStep?: boolean;
  skills: string[];
  updateSkill: (idx: number, value: string) => void;
  addSkill: () => void;
  removeSkill: (idx: number) => void;
};

export default function ResumeSkillsFields({ skillsStep, skills, updateSkill, addSkill, removeSkill }: Props) {
  if (!skillsStep) return null;

  return (
    <>
      <div className="p-3 border rounded bg-gray-50">
        <label className="text-sm font-medium">Professional Skills</label>
        <p className="text-xs text-gray-600 mt-1">Add technical, soft, or language skills separated by category or proficiency</p>
        <div className="mt-3 space-y-2">
          {skills.map((skill, idx) => (
            <div key={idx} className="flex gap-2 items-center">
              <input
                value={skill}
                onChange={e => updateSkill(idx, e.target.value)}
                className="flex-1 p-2 border rounded text-sm"
                placeholder="e.g., JavaScript, React, Project Management"
              />
              <button type="button" onClick={() => removeSkill(idx)} className="text-sm text-red-600">Remove</button>
            </div>
          ))}
        </div>
        <button type="button" onClick={addSkill} className="mt-3 px-3 py-2 border rounded text-sm text-blue-600 font-medium">+ Add skill</button>
      </div>
    </>
  );
}
