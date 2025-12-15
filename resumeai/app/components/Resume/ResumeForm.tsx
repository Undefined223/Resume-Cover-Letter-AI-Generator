"use client";

import React, { useState, useEffect } from "react";
import ResumeUploader from "../CoverLetter/ResumeUploader";
import ResumePersonalFields from "./ResumePersonalFields";
import ResumeExperienceFields from "./ResumeExperienceFields";
import ResumeEducationFields from "./ResumeEducationFields";
import ResumeSkillsFields from "./ResumeSkillsFields";
import TemplateSelector from "../CoverLetter/TemplateSelector";
import Preview from "../CoverLetter/Preview";

type Props = {
  personalStep?: boolean;
  experienceStep?: boolean;
  educationStep?: boolean;
  skillsStep?: boolean;
  templateStep?: boolean;
  reviewStep?: boolean;
  onNext?: () => void;
  onBack?: () => void;
};

export default function ResumeForm({ personalStep, experienceStep, educationStep, skillsStep, templateStep, reviewStep, onNext, onBack }: Props) {
  // Personal info
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [summary, setSummary] = useState("");
  // Optional profile picture (data URL)
  const [pictureDataUrl, setPictureDataUrl] = useState<string | null>(null);

  // Experience
  const [experience, setExperience] = useState<Array<{ company: string; title: string; duration: string; bullets: string[] }>>([
    { company: "", title: "", duration: "", bullets: [""] },
  ]);

  // Education
  const [education, setEducation] = useState<Array<{ school: string; degree: string; field: string; year: string }>>([
    { school: "", degree: "", field: "", year: "" },
  ]);

  // Skills
  const [skills, setSkills] = useState<string[]>([""]);

  // Templates
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [renderedPreview, setRenderedPreview] = useState<string | null>(null);
  const [loadingTemplates, setLoadingTemplates] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Resume parsing / uploader state
  const [resumeText, setResumeText] = useState("");
  const [parsedPreview, setParsedPreview] = useState<any>(null);
  const [parsing, setParsing] = useState(false);

  const showNext = !!onNext;
  const showBack = !!onBack;

  // Load templates on template step
  useEffect(() => {
    if (!templateStep) return;
    let mounted = true;
    (async () => {
      setLoadingTemplates(true);
      try {
        const res = await fetch("/api/templates?type=resume");
        if (!res.ok) throw new Error("Failed to load templates");
        const json = await res.json();
        if (mounted) {
          const list = json.templates || [];
          setTemplates(list);
          // Auto-select ATS-friendly template if present
          if (!selectedTemplateId && list.length) {
            const ats = list.find((t: any) => /ats|ats-friendly|ats friendly/i.test(t.name || '')) || list.find((t: any) => t.isAts) || list.find((t: any) => !t.premium);
            if (ats) setSelectedTemplateId(ats._id);
          }
        }
      } catch (e) {
        console.error("Templates load error", e);
      } finally {
        setLoadingTemplates(false);
      }
    })();
    return () => { mounted = false; };
  }, [templateStep]);

  const applyTemplate = async (save = false, templateIdParam?: string) => {
    const templateIdToUse = templateIdParam ?? selectedTemplateId;
    if (!templateIdToUse) return null;
    
    const data = {
      personal: {
        name: fullName,
        email,
        phone,
        location,
        headline: "", // optional
        summary,
        picture: pictureDataUrl,
      },
      experiences: experience.map((exp: any) => ({
        company: exp.company,
        title: exp.title,
        start: exp.duration ? exp.duration.split("-")[0]?.trim() : "",
        end: exp.duration ? exp.duration.split("-")[1]?.trim() : "",
        bullets: exp.bullets?.filter((b: string) => b.trim()) || [],
      })),
      education: education.map((edu: any) => ({
        school: edu.school,
        degree: edu.degree,
        field: edu.field,
        start: edu.year ? edu.year.split("-")[0]?.trim() : "",
        end: edu.year ? edu.year.split("-")[1]?.trim() : "",
      })),
      skills: skills.filter(s => s.trim()),
    };

    try {
      const res = await fetch("/api/templates/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ templateId: templateIdToUse, data, save }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Template render failed");
      setRenderedPreview(json.rendered || json.renderedHtml || "");
      return json;
    } catch (err: any) {
      setError(err.message || "Template apply error");
      return null;
    }
  };

  const updateExperience = (idx: number, key: keyof (typeof experience)[0], value: any) => {
    const copy = [...experience];
    copy[idx] = { ...copy[idx], [key]: value };
    setExperience(copy);
  };

  const addExperience = () => setExperience([...experience, { company: "", title: "", duration: "", bullets: [""] }]);
  const removeExperience = (idx: number) => setExperience(experience.filter((_, i) => i !== idx));

  const updateEducation = (idx: number, key: keyof (typeof education)[0], value: string) => {
    const copy = [...education];
    copy[idx] = { ...copy[idx], [key]: value };
    setEducation(copy);
  };

  const addEducation = () => setEducation([...education, { school: "", degree: "", field: "", year: "" }]);
  const removeEducation = (idx: number) => setEducation(education.filter((_, i) => i !== idx));

  const updateSkill = (idx: number, value: string) => {
    const copy = [...skills];
    copy[idx] = value;
    setSkills(copy);
  };

  const addSkill = () => setSkills([...skills, ""]);
  const removeSkill = (idx: number) => setSkills(skills.filter((_, i) => i !== idx));

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/generate/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: null,
          data: {
            fullName,
            email,
            phone,
            location,
            picture: pictureDataUrl,
            summary,
            experience,
            education,
            skills: skills.filter(s => s.trim()),
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Generation failed");
      setResult(json.output);
    } catch (err: any) {
      setError(err.message || "Error");
    } finally {
      setLoading(false);
    }
  };

  // Resume parsing helpers
  const applyParsedResume = (p: any) => {
    if (!p) return;
    if (p.name) setFullName(p.name);
    if (p.email) setEmail(p.email);
    if (p.phone) setPhone(p.phone);
    if (p.location) setLocation(p.location || p.address || "");
    if (p.summary || p.headline) setSummary(p.summary || p.headline || "");
    if (p.skills && Array.isArray(p.skills)) setSkills(p.skills.length ? p.skills : [""]);

    if (p.education && Array.isArray(p.education) && p.education.length) {
      const ed = p.education.map((e: any) => ({
        school: e.school || e.institution || "",
        degree: e.degree || "",
        field: e.field || e.major || "",
        year: e.year || e.graduation || "",
      }));
      setEducation(ed);
    }

    if (p.experience && Array.isArray(p.experience) && p.experience.length) {
      const ex = p.experience.map((e: any) => ({
        company: e.company || e.employer || "",
        title: e.title || e.position || "",
        duration: e.duration || e.range || "",
        bullets: Array.isArray(e.bullets) ? e.bullets : (e.description ? [e.description] : [""]),
      }));
      setExperience(ex);
    }
  };

  const parseResume = async (text?: string) => {
    const payload = (text ?? resumeText) || "";
    if (!payload.trim()) return;
    setParsing(true);
    setParsedPreview(null);
    try {
      const res = await fetch('/api/parse/resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: payload })
      });
      const json = await res.json();
      if (json.parsed) {
        setParsedPreview(json.parsed);
        applyParsedResume(json.parsed);
      } else {
        setParsedPreview({ raw: json.output || json });
      }
    } catch (e: any) {
      setParsedPreview({ error: e.message });
    } finally {
      setParsing(false);
    }
  };

  const handleFile = async (file: File | null) => {
    if (!file) return;
    setParsing(true);
    setParsedPreview(null);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/upload/resume', { method: 'POST', body: formData });
      const json = await res.json();
      if (!res.ok) {
        setError(json.message || json.error || 'Upload failed');
        setParsing(false);
        return;
      }
      const extracted = json.text || '';
      setResumeText(extracted);
      // parse extracted
      try {
        const pres = await fetch('/api/parse/resume', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: extracted })
        });
        const pjson = await pres.json();
        if (pjson.parsed) {
          setParsedPreview(pjson.parsed);
          applyParsedResume(pjson.parsed);
        } else {
          setParsedPreview({ raw: extracted.slice(0, 500) + '...' });
        }
      } catch (pe) {
        setParsedPreview({ raw: extracted.slice(0, 500) + '...' });
      }
    } catch (e: any) {
      setError(e.message || 'Upload failed');
    } finally {
      setParsing(false);
    }
  };

  return (
    <form onSubmit={reviewStep ? handleSubmit : (e) => e.preventDefault()} className="space-y-6">
      <ResumeUploader
        resumeText={resumeText}
        setResumeText={setResumeText}
        parsedPreview={parsedPreview}
        parsing={parsing}
        handleFile={handleFile}
        parseResume={parseResume}
        applyParsed={applyParsedResume}
        setParsedPreview={setParsedPreview}
      />

      <ResumePersonalFields
        personalStep={personalStep}
        fullName={fullName}
        setFullName={setFullName}
        email={email}
        setEmail={setEmail}
        phone={phone}
        setPhone={setPhone}
        location={location}
        setLocation={setLocation}
        summary={summary}
        setSummary={setSummary}
        pictureDataUrl={pictureDataUrl}
        setPictureDataUrl={setPictureDataUrl}
      />

      <ResumeExperienceFields
        experienceStep={experienceStep}
        experience={experience}
        updateExperience={updateExperience}
        addExperience={addExperience}
        removeExperience={removeExperience}
      />

      <ResumeEducationFields
        educationStep={educationStep}
        education={education}
        updateEducation={updateEducation}
        addEducation={addEducation}
        removeEducation={removeEducation}
      />

      <ResumeSkillsFields
        skillsStep={skillsStep}
        skills={skills}
        updateSkill={updateSkill}
        addSkill={addSkill}
        removeSkill={removeSkill}
      />

      <TemplateSelector templateStep={templateStep} templates={templates} loadingTemplates={loadingTemplates} selectedTemplateId={selectedTemplateId} setSelectedTemplateId={setSelectedTemplateId} applyTemplate={applyTemplate} onNext={onNext} />

      <div className="flex items-center gap-4">
        {showBack && <button type="button" onClick={onBack} className="px-3 py-2 border rounded">Back</button>}
        {showNext && <button type="button" onClick={onNext} className="px-4 py-2 bg-blue-600 text-white rounded">Next</button>}
        {reviewStep && (
          <>
            {renderedPreview ? (
              <>
                <button type="button" onClick={async () => { setLoading(true); await applyTemplate(true); setLoading(false); }} disabled={loading} className="px-4 py-2 bg-green-600 text-white rounded">
                  {loading ? "Saving..." : "Save Resume"}
                </button>
                <button type="button" onClick={() => { setResult(null); setError(null); }} className="px-3 py-2 border rounded">Clear</button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => handleSubmit()} disabled={loading} className="px-4 py-2 bg-blue-600 text-white rounded">
                  {loading ? "Generating..." : "Generate Resume"}
                </button>
                <button type="button" onClick={() => { setResult(null); setError(null); }} className="px-3 py-2 border rounded">Clear</button>
              </>
            )}
          </>
        )}
      </div>

      {error && <div className="text-red-600">{error}</div>}

      <Preview renderedPreview={renderedPreview} result={result} />
    </form>
  );
}
