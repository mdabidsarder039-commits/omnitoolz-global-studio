import React, { useEffect, useMemo, useState } from 'react';
import { Download, Plus, Printer, RotateCcw, Trash2 } from 'lucide-react';

interface ExpEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  highlights: string;
}

interface EduEntry {
  id: string;
  degree: string;
  school: string;
  year: string;
}

interface ResumeState {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  skills: string;
  accentStyle: 'indigo' | 'minimal';
  experience: ExpEntry[];
  education: EduEntry[];
}

const DEFAULT_RESUME: ResumeState = {
  fullName: 'Tariqul Hasan',
  title: 'Senior Full-Stack Product Engineer',
  email: 'mdabidsarder039@gmail.com',
  phone: '+880 1700-000000',
  location: 'Dhaka, Bangladesh (Remote)',
  website: 'github.com/tariqul-dev',
  summary:
    'Product-focused software engineer with 6+ years building fast, privacy-first web applications, design systems, and scalable TypeScript architectures.',
  skills: 'TypeScript, React 19, Next.js, Tailwind CSS, Node.js, HTML5 Canvas, PostgreSQL, Web Performance',
  accentStyle: 'indigo',
  experience: [
    {
      id: 'exp-1',
      role: 'Lead Frontend Architect',
      company: 'CloudCraft Systems',
      period: '2023 – Present',
      highlights:
        'Architected zero-latency client-side document tools serving 120k+ monthly active users; reduced bundle size by 42%.',
    },
    {
      id: 'exp-2',
      role: 'Software Engineer',
      company: 'Vertex Digital Studio',
      period: '2020 – 2023',
      highlights:
        'Led migration to TypeScript and modular component libraries across 5 commercial SaaS products.',
    },
  ],
  education: [
    {
      id: 'edu-1',
      degree: 'B.Sc. in Computer Science & Engineering',
      school: 'University of Engineering & Technology',
      year: '2016 – 2020',
    },
  ],
};

export const ResumeBuilder: React.FC = () => {
  const [cv, setCv] = useState<ResumeState>(() => {
    try {
      const saved = localStorage.getItem('omnitoolz-resume-draft');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_RESUME;
  });

  useEffect(() => {
    try {
      localStorage.setItem('omnitoolz-resume-draft', JSON.stringify(cv));
    } catch {
      // ignore
    }
  }, [cv]);

  const addExp = () => {
    setCv((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        { id: String(Date.now()), role: 'Role Title', company: 'Company', period: '2024 – Present', highlights: '' },
      ],
    }));
  };

  const addEdu = () => {
    setCv((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: String(Date.now()), degree: 'Degree / Certification', school: 'Institution', year: '2024' },
      ],
    }));
  };

  const resumeBlob = useMemo(() => {
    const esc = (str: string) =>
      str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const accent = cv.accentStyle === 'indigo' ? '#4f46e5' : '#0f172a';
    const expHtml = cv.experience
      .map(
        (exp) => `
      <div style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;">
          <div><strong>${esc(exp.role)}</strong> <span style="color:#475569;">— ${esc(exp.company)}</span></div>
          <span style="font-family:monospace;font-size:12px;color:#64748b;">${esc(exp.period)}</span>
        </div>
        ${exp.highlights ? `<p style="margin:4px 0 0;font-size:12.5px;color:#475569;line-height:1.5;">${esc(exp.highlights)}</p>` : ''}
      </div>`
      )
      .join('');

    const eduHtml = cv.education
      .map(
        (edu) => `
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;">
        <div><strong>${esc(edu.degree)}</strong> — ${esc(edu.school)}</div>
        <span style="font-family:monospace;color:#64748b;">${esc(edu.year)}</span>
      </div>`
      )
      .join('');

    const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>${esc(cv.fullName || 'Resume')} — CV</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; max-width: 780px; margin: 36px auto; padding: 0 24px; }
  h2 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: ${accent}; margin: 22px 0 8px; }
</style>
</head>
<body>
  <div style="border-bottom:2px solid ${accent};padding-bottom:16px;">
    <h1 style="margin:0;font-size:26px;">${esc(cv.fullName)}</h1>
    <div style="margin-top:4px;font-size:14px;font-weight:600;color:${accent};">${esc(cv.title)}</div>
    <div style="margin-top:8px;font-size:12px;color:#64748b;">${[cv.email, cv.phone, cv.location, cv.website].filter(Boolean).map(esc).join(' · ')}</div>
  </div>
  ${cv.summary ? `<h2>Summary</h2><p style="font-size:13px;line-height:1.55;color:#334155;">${esc(cv.summary)}</p>` : ''}
  ${cv.experience.length ? `<h2>Experience</h2>${expHtml}` : ''}
  ${cv.education.length ? `<h2>Education</h2>${eduHtml}` : ''}
  ${cv.skills ? `<div style="border-top:1px solid #e2e8f0;margin-top:20px;padding-top:10px;"><h2>Core Competencies</h2><p style="font-size:13px;color:#334155;">${esc(cv.skills)}</p></div>` : ''}
</body>
</html>`;

    return new Blob([html], { type: 'text/html;charset=utf-8' });
  }, [cv]);

  const [resumeDataUrl, setResumeDataUrl] = useState<string>('');
  const [resumePreviewUrl, setResumePreviewUrl] = useState<string>('');
  const safeResumeName = cv.fullName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'resume';

  useEffect(() => {
    if (!resumeBlob) {
      setResumeDataUrl('');
      setResumePreviewUrl('');
      return;
    }
    let cancelled = false;
    const objUrl = URL.createObjectURL(resumeBlob);
    setResumePreviewUrl(objUrl);
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled && typeof reader.result === 'string') {
        setResumeDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(resumeBlob);
    return () => {
      cancelled = true;
      reader.abort();
      URL.revokeObjectURL(objUrl);
    };
  }, [resumeBlob]);

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      {/* Left Editor */}
      <div className="no-print space-y-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 xl:col-span-5">
        <div className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Resume / CV Editor
            </h3>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCv(DEFAULT_RESUME);
                  try {
                    localStorage.removeItem('omnitoolz-resume-draft');
                  } catch {
                    // ignore storage errors
                  }
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <a
                href={resumeDataUrl || undefined}
                download={`omnitoolz-${safeResumeName}-cv-${Date.now()}.html`}
                aria-disabled={!resumeDataUrl}
                tabIndex={!resumeDataUrl ? -1 : undefined}
                onPointerDown={(e) => {
                  if (resumeDataUrl) {
                    e.currentTarget.download = `omnitoolz-${safeResumeName}-cv-${Date.now()}.html`;
                  }
                }}
                onClick={(e) => {
                  if (!resumeDataUrl) {
                    e.preventDefault();
                    return;
                  }
                  e.currentTarget.download = `omnitoolz-${safeResumeName}-cv-${Date.now()}.html`;
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 ${
                  !resumeDataUrl ? 'pointer-events-none opacity-45' : ''
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
            </div>
          </div>
          {resumePreviewUrl && (
            <p className="text-center text-[11px] text-slate-400 sm:text-right">
              Having trouble saving?{' '}
              <a
                href={resumePreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-indigo-500 underline hover:text-indigo-400"
              >
                Open file directly
              </a>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">Template Theme</span>
          <div className="flex gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => setCv({ ...cv, accentStyle: 'indigo' })}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                cv.accentStyle === 'indigo'
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Modern Indigo
            </button>
            <button
              type="button"
              onClick={() => setCv({ ...cv, accentStyle: 'minimal' })}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                cv.accentStyle === 'minimal'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              Classic Minimal
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="text"
            value={cv.fullName}
            onChange={(e) => setCv({ ...cv, fullName: e.target.value })}
            placeholder="Full Name"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={cv.title}
            onChange={(e) => setCv({ ...cv, title: e.target.value })}
            placeholder="Target Role / Title"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={cv.email}
            onChange={(e) => setCv({ ...cv, email: e.target.value })}
            placeholder="Email"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={cv.phone}
            onChange={(e) => setCv({ ...cv, phone: e.target.value })}
            placeholder="Phone"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={cv.location}
            onChange={(e) => setCv({ ...cv, location: e.target.value })}
            placeholder="Location"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
          <input
            type="text"
            value={cv.website}
            onChange={(e) => setCv({ ...cv, website: e.target.value })}
            placeholder="Portfolio / LinkedIn"
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Professional Summary
          </label>
          <textarea
            rows={2}
            value={cv.summary}
            onChange={(e) => setCv({ ...cv, summary: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Core Skills (comma separated)
          </label>
          <input
            type="text"
            value={cv.skills}
            onChange={(e) => setCv({ ...cv, skills: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs text-slate-900 dark:text-slate-100"
          />
        </div>

        {/* Experience */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Work Experience
            </span>
            <button
              type="button"
              onClick={addExp}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400"
            >
              <Plus className="h-3.5 w-3.5" /> Add Role
            </button>
          </div>
          {cv.experience.map((exp, idx) => (
            <div key={exp.id} className="space-y-1.5 rounded-lg border border-slate-200 dark:border-slate-800 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) => {
                    const copy = [...cv.experience];
                    copy[idx] = { ...exp, role: e.target.value };
                    setCv({ ...cv, experience: copy });
                  }}
                  placeholder="Role"
                  className="flex-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-medium text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() =>
                    setCv({ ...cv, experience: cv.experience.filter((e) => e.id !== exp.id) })
                  }
                  className="text-rose-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => {
                    const copy = [...cv.experience];
                    copy[idx] = { ...exp, company: e.target.value };
                    setCv({ ...cv, experience: copy });
                  }}
                  placeholder="Company"
                  className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={exp.period}
                  onChange={(e) => {
                    const copy = [...cv.experience];
                    copy[idx] = { ...exp, period: e.target.value };
                    setCv({ ...cv, experience: copy });
                  }}
                  placeholder="Period"
                  className="rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
                />
              </div>
              <textarea
                rows={2}
                value={exp.highlights}
                onChange={(e) => {
                  const copy = [...cv.experience];
                  copy[idx] = { ...exp, highlights: e.target.value };
                  setCv({ ...cv, experience: copy });
                }}
                placeholder="Key achievements & impact..."
                className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Education
            </span>
            <button
              type="button"
              onClick={addEdu}
              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400"
            >
              <Plus className="h-3.5 w-3.5" /> Add Degree
            </button>
          </div>
          {cv.education.map((edu, idx) => (
            <div key={edu.id} className="grid grid-cols-12 items-center gap-1.5">
              <input
                type="text"
                value={edu.degree}
                onChange={(e) => {
                  const copy = [...cv.education];
                  copy[idx] = { ...edu, degree: e.target.value };
                  setCv({ ...cv, education: copy });
                }}
                placeholder="Degree"
                className="col-span-5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={edu.school}
                onChange={(e) => {
                  const copy = [...cv.education];
                  copy[idx] = { ...edu, school: e.target.value };
                  setCv({ ...cv, education: copy });
                }}
                placeholder="School"
                className="col-span-4 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                value={edu.year}
                onChange={(e) => {
                  const copy = [...cv.education];
                  copy[idx] = { ...edu, year: e.target.value };
                  setCv({ ...cv, education: copy });
                }}
                placeholder="Year"
                className="col-span-2 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() =>
                  setCv({ ...cv, education: cv.education.filter((e) => e.id !== edu.id) })
                }
                className="col-span-1 flex justify-center text-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Right Resume Paper Preview */}
      <div className="xl:col-span-7">
        <div className="print-only-container rounded-xl border border-slate-200 dark:border-slate-800 bg-white p-8 text-slate-900 shadow-sm sm:p-10">
          <div
            className={`border-b pb-5 ${
              cv.accentStyle === 'indigo' ? 'border-indigo-600' : 'border-slate-900'
            }`}
          >
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">{cv.fullName}</h1>
            <p
              className={`mt-1 text-sm font-semibold ${
                cv.accentStyle === 'indigo' ? 'text-indigo-600' : 'text-slate-700'
              }`}
            >
              {cv.title}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span>{cv.email}</span>
              <span aria-hidden="true">·</span>
              <span>{cv.phone}</span>
              <span aria-hidden="true">·</span>
              <span>{cv.location}</span>
              {cv.website && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{cv.website}</span>
                </>
              )}
            </div>
          </div>

          {cv.summary && (
            <section className="mt-5">
              <h2
                className={`text-xs font-bold uppercase tracking-wider ${
                  cv.accentStyle === 'indigo' ? 'text-indigo-600' : 'text-slate-800'
                }`}
              >
                Summary
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{cv.summary}</p>
            </section>
          )}

          {cv.experience.length > 0 && (
            <section className="mt-6">
              <h2
                className={`text-xs font-bold uppercase tracking-wider ${
                  cv.accentStyle === 'indigo' ? 'text-indigo-600' : 'text-slate-800'
                }`}
              >
                Experience
              </h2>
              <div className="mt-3 space-y-4">
                {cv.experience.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="text-sm font-bold text-slate-900">
                        {exp.role} <span className="font-normal text-slate-600">— {exp.company}</span>
                      </div>
                      <span className="font-mono text-xs text-slate-500 shrink-0 tabular-nums">
                        {exp.period}
                      </span>
                    </div>
                    {exp.highlights && (
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{exp.highlights}</p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {cv.education.length > 0 && (
            <section className="mt-6">
              <h2
                className={`text-xs font-bold uppercase tracking-wider ${
                  cv.accentStyle === 'indigo' ? 'text-indigo-600' : 'text-slate-800'
                }`}
              >
                Education
              </h2>
              <div className="mt-2.5 space-y-2">
                {cv.education.map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-900">{edu.degree}</span>
                      <span className="text-slate-600"> — {edu.school}</span>
                    </div>
                    <span className="font-mono text-slate-500 tabular-nums">{edu.year}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {cv.skills && (
            <section className="mt-6 border-t border-slate-100 pt-4">
              <h2
                className={`text-xs font-bold uppercase tracking-wider ${
                  cv.accentStyle === 'indigo' ? 'text-indigo-600' : 'text-slate-800'
                }`}
              >
                Core Competencies
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">{cv.skills}</p>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
