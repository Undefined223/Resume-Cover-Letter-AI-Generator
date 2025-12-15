"use client";

import React, { useState } from "react";
import CoverLetterForm from "./CoverLetterForm";

type StepKey = "personal" | "job" | "highlights" | "template" | "review";

export default function CoverLetterWizard() {
  const [step, setStep] = useState<StepKey>("personal");

  const next = () => setStep(s => (s === "personal" ? "job" : s === "job" ? "highlights" : s === "highlights" ? "template" : "review"));
  const back = () => setStep(s => (s === "review" ? "template" : s === "template" ? "highlights" : s === "highlights" ? "job" : "personal"));
  return (
    <div className="bg-white rounded-lg shadow p-6">
      <ProgressBar step={step} />
      <div className="mt-4">
        <div>
          {step === "personal" && (
            <>
              <h2 className="text-xl font-semibold">Personal</h2>
              <p className="text-sm text-gray-500 mt-2">Name, contact info, and quick headline</p>
            </>
          )}
          {step === "job" && (
            <>
              <h2 className="text-xl font-semibold">Job</h2>
              <p className="text-sm text-gray-500 mt-2">Job details & job description</p>
            </>
          )}
          {step === "highlights" && (
            <>
              <h2 className="text-xl font-semibold">Highlights</h2>
              <p className="text-sm text-gray-500 mt-2">Top achievements and reasons</p>
            </>
          )}
          {step === "review" && (
            <>
              <h2 className="text-xl font-semibold">Review & Generate</h2>
              <p className="text-sm text-gray-500 mt-2">Preview and finalize your cover letter</p>
            </>
          )}

          <div className="mt-4">
            <CoverLetterForm
              minimal={step === "personal"}
              jobStep={step === "job"}
              highlightsStep={step === "highlights"}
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
  const steps = ["personal", "job", "highlights", "template", "review"];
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

// The form is rendered once above and step headings are shown there.
