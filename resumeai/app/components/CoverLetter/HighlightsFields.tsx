"use client";

import React from "react";

type Props = {
  highlightsStep?: boolean;
  reasons: string[];
  setReasons: (v: string[]) => void;
  highlights: string[];
  setHighlights: (v: string[]) => void;
  updateArray: (arr: string[], setArr: (v: string[]) => void, idx: number, value: string) => void;
  addItem: (arr: string[], setArr: (v: string[]) => void) => void;
  removeItem: (arr: string[], setArr: (v: string[]) => void, idx: number) => void;
};

export default function HighlightsFields({ highlightsStep, reasons, setReasons, highlights, setHighlights, updateArray, addItem, removeItem }: Props) {
  if (!highlightsStep) return null;
  return (
    <>
      <div>
        <h4 className="font-medium">Why you want this job (reasons)</h4>
        {reasons.map((r, i) => (
          <div key={i} className="flex gap-2 items-center mt-2">
            <input value={r} onChange={e => updateArray(reasons, setReasons, i, e.target.value)} className="flex-1 p-2 border rounded" />
            <button type="button" onClick={() => removeItem(reasons, setReasons, i)} className="text-sm text-red-600">Remove</button>
          </div>
        ))}
        <button type="button" onClick={() => addItem(reasons, setReasons)} className="mt-2 text-sm text-blue-600">Add reason</button>
      </div>

      <div className="mt-4">
        <h4 className="font-medium">Top achievements to highlight</h4>
        {highlights.map((h, i) => (
          <div key={i} className="flex gap-2 items-center mt-2">
            <input value={h} onChange={e => updateArray(highlights, setHighlights, i, e.target.value)} className="flex-1 p-2 border rounded" />
            <button type="button" onClick={() => removeItem(highlights, setHighlights, i)} className="text-sm text-red-600">Remove</button>
          </div>
        ))}
        <button type="button" onClick={() => addItem(highlights, setHighlights)} className="mt-2 text-sm text-blue-600">Add achievement</button>
      </div>
    </>
  );
}
