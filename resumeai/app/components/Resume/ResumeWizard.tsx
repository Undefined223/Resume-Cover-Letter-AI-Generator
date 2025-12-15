"use client";

import React, { useState } from "react";
import ResumeForm from "./ResumeForm";

type StepKey = "personal" | "experience" | "education" | "skills" | "template" | "review";

export default function ResumeWizard() {
  const [step, setStep] = useState<StepKey>("personal");

  const next = () => setStep(s => (s === "personal" ? "experience" : s === "experience" ? "education" : s === "education" ? "skills" : s === "skills" ? "template" : "review"));
  const back = () => setStep(s => (s === "review" ? "template" : s === "template" ? "skills" : s === "skills" ? "education" : s === "education" ? "experience" : "personal"));

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <ProgressBar step={step} />
      <div className="mt-4">
        <div>
          {step === "personal" && (
            <>
              <h2 className="text-xl font-semibold">Personal Information</h2>
              <p className="text-sm text-gray-500 mt-2">Name, email, phone, and location</p>
            </>
          )}
          {step === "experience" && (
            <>
              <h2 className="text-xl font-semibold">Work Experience</h2>
              <p className="text-sm text-gray-500 mt-2">Add your job history and accomplishments</p>
            </>
          )}
          {step === "education" && (
            <>
              <h2 className="text-xl font-semibold">Education</h2>
              <p className="text-sm text-gray-500 mt-2">Schools, degrees, and certifications</p>
            </>
          )}
          {step === "skills" && (
            <>
              <h2 className="text-xl font-semibold">Skills</h2>
              <p className="text-sm text-gray-500 mt-2">Technical and professional skills</p>
            </>
          )}
          {step === "template" && (
            <>
              <h2 className="text-xl font-semibold">Choose Template</h2>
              <p className="text-sm text-gray-500 mt-2">Select a professional resume template</p>
            </>
          )}
          {step === "review" && (
            <>
              <h2 className="text-xl font-semibold">Review & Download</h2>
              <p className="text-sm text-gray-500 mt-2">Preview and save your resume</p>
            </>
          )}

          <div className="mt-4">
            <ResumeForm
              personalStep={step === "personal"}
              experienceStep={step === "experience"}
              educationStep={step === "education"}
              skillsStep={step === "skills"}
              templateStep={step === "template"}
              reviewStep={step === "review"}
              onNext={next}
              onBack={back}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ step }: { step: StepKey }) {
  const steps = ["personal", "experience", "education", "skills", "template", "review"];
  const idx = steps.indexOf(step);
  return (
    <div>
      <div className="flex items-center justify-between text-sm text-gray-500">
        {steps.map((s, i) => (
          <div key={s} className={`flex-1 text-center ${i <= idx ? "text-blue-600 font-semibold" : ""}`}>
            {s}
          </div>
        ))}
      </div>
      <div className="w-full bg-gray-200 h-2 rounded mt-2">
        <div className="bg-blue-600 h-2 rounded" style={{ width: `${((idx + 1) / steps.length) * 100}%` }} />
      </div>
    </div>
  );
}
