"use client";

import React from "react";

type Props = {
  templateStep?: boolean;
  templates: any[];
  loadingTemplates: boolean;
  selectedTemplateId: string | null;
  setSelectedTemplateId: (id: string | null) => void;
  applyTemplate: (save?: boolean, templateId?: string) => Promise<any>;
  onNext?: () => void;
};

export default function TemplateSelector({ templateStep, templates, loadingTemplates, selectedTemplateId, setSelectedTemplateId, applyTemplate, onNext }: Props) {
  if (!templateStep) return null;
  const [previewHtml, setPreviewHtml] = React.useState<string | null>(null);
  const [loadingPreview, setLoadingPreview] = React.useState(false);
  const previewCache = React.useRef<Map<string, string | null>>(new Map());
  const hoveredTemplate = React.useRef<string | null>(null);

  const fetchPreview = async (templateId: string | null) => {
    if (!templateId) {
      setPreviewHtml(null);
      return null;
    }
    if (previewCache.current.has(templateId)) {
      const cached = previewCache.current.get(templateId) || null;
      setPreviewHtml(cached);
      return cached;
    }
    setLoadingPreview(true);
    try {
      const json = await applyTemplate(false, templateId);
      const html = (json && (json.renderedHtml || json.rendered)) || null;
      previewCache.current.set(templateId, html);
      setPreviewHtml(html);
      return html;
    } catch (e) {
      previewCache.current.set(templateId, null);
      setPreviewHtml(null);
      return null;
    } finally {
      setLoadingPreview(false);
    }
  };

  React.useEffect(() => {
    // Auto-preview when selection changes
    let mounted = true;
    (async () => {
      if (!selectedTemplateId) {
        if (mounted) setPreviewHtml(null);
        return;
      }
      if (mounted) await fetchPreview(selectedTemplateId);
    })();
    return () => { mounted = false; };
  }, [selectedTemplateId]);
  return (
    <div className="p-3 border rounded bg-gray-50">
      <label className="text-sm font-medium">Choose a template</label>
      <p className="text-xs text-gray-600 mt-1">Select a cover letter template to render your data into.</p>
      <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left: template list */}
        <div className="lg:col-span-1">
          {loadingTemplates && <div className="text-sm text-gray-500">Loading templates...</div>}
          {!loadingTemplates && templates.length === 0 && <div className="text-sm text-gray-500">No templates available.</div>}
          <div className="space-y-2">
            {templates.map(t => (
              <div key={t._id} className={`p-2 border rounded cursor-pointer ${selectedTemplateId === t._id ? 'border-blue-600 bg-blue-50' : 'bg-white hover:bg-gray-100'}`} onMouseEnter={() => {
                hoveredTemplate.current = t._id;
                fetchPreview(t._id);
              }} onMouseLeave={() => {
                hoveredTemplate.current = null;
                // restore selected template preview if any
                if (selectedTemplateId) fetchPreview(selectedTemplateId);
                else setPreviewHtml(null);
              }}>
                <label className="cursor-pointer flex items-start gap-2" onClick={() => {
                  setSelectedTemplateId(t._id);
                }}>
                  <input type="radio" name="template" checked={selectedTemplateId === t._id} readOnly className="mt-1" />
                  <div className="flex-1">
                    <div className="font-medium text-sm">{t.name}</div>
                    <div className="text-xs text-gray-500">{t.description}</div>
                  </div>
                </label>
                <div className="mt-2">
                  <button type="button" onClick={() => setSelectedTemplateId(t._id)} className="px-2 py-1 text-xs border rounded bg-white hover:bg-gray-100">Select</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Right: full document preview */}
        <div className="lg:col-span-2 border rounded bg-white p-4 shadow">
          <div className="text-sm font-medium mb-2">Document Preview</div>
          <div className="border rounded p-4 bg-gray-50" style={{ minHeight: 600, maxHeight: 'calc(100vh - 200px)', overflow: 'auto' }}>
            {loadingPreview && <div className="text-sm text-gray-500">Rendering preview...</div>}
            {!loadingPreview && !previewHtml && <div className="text-sm text-gray-500 text-center py-20">Select a template to see a full preview of the design and layout.</div>}
            {!loadingPreview && previewHtml && (
              <div style={{ backgroundColor: 'white', padding: '40px 30px', minHeight: '100%', fontFamily: 'Arial, sans-serif' }} dangerouslySetInnerHTML={{ __html: previewHtml }} />
            )}
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="button" disabled={!selectedTemplateId} onClick={async () => { await applyTemplate(false); if (onNext) onNext(); }} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50">Render & Continue</button>
        <button type="button" onClick={() => { setSelectedTemplateId(null); setPreviewHtml(null); }} className="px-4 py-2 border rounded">Clear</button>
      </div>
    </div>
  );
}
