"use client";

import React from "react";

type Props = {
  renderedPreview: string | null;
  result: string | null;
};

export default function Preview({ renderedPreview, result }: Props) {
  if (!renderedPreview && !result) return null;
  return (
    <div>
      <h3 className="font-semibold mt-6">Preview</h3>
      <pre className="mt-2 p-4 bg-gray-50 border rounded whitespace-pre-wrap">{renderedPreview || result}</pre>
    </div>
  );
}
