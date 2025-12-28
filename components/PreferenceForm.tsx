"use client";

import { useState } from "react";
import type { JobPreference } from "@/lib/types";

export interface PreferenceFormProps {
  onSubmit: (payload: { resumeText: string; preference: JobPreference }) => Promise<void>;
  busy: boolean;
}

const DEFAULT_PREFERENCE: JobPreference = {
  desiredRole: "Software Engineer",
  location: "Remote",
  workStyle: "remote",
  keywords: [],
  minSalary: undefined,
  experienceLevel: "mid",
};

export default function PreferenceForm({ onSubmit, busy }: PreferenceFormProps) {
  const [resumeText, setResumeText] = useState("");
  const [preference, setPreference] = useState<JobPreference>(DEFAULT_PREFERENCE);
  const [keywordDraft, setKeywordDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!resumeText.trim()) {
      setError("Paste your resume or summary first.");
      return;
    }
    setError(null);
    await onSubmit({ resumeText, preference });
  };

  const addKeyword = () => {
    const trimmed = keywordDraft.trim();
    if (!trimmed) return;
    if (preference.keywords.includes(trimmed)) {
      setKeywordDraft("");
      return;
    }
    setPreference((prev) => ({
      ...prev,
      keywords: [...prev.keywords, trimmed].slice(0, 12),
    }));
    setKeywordDraft("");
  };

  const removeKeyword = (keyword: string) => {
    setPreference((prev) => ({
      ...prev,
      keywords: prev.keywords.filter((item) => item !== keyword),
    }));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-6 rounded-3xl bg-white p-8 shadow-xl shadow-midnight-100/60"
    >
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold text-midnight-900 sm:text-3xl">
          Job Discovery Agent
        </h1>
        <p className="text-sm text-slate-500">
          Paste your resume, set your preferences, and let the agent craft a personalized job feed.
        </p>
      </header>

      <div className="grid gap-3">
        <label className="text-sm font-medium text-slate-600" htmlFor="resume">
          Resume or LinkedIn summary
        </label>
        <textarea
          id="resume"
          name="resume"
          placeholder="Paste your resume content here..."
          className="h-48 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 shadow-inner focus:border-midnight-400 focus:outline-none focus:ring-2 focus:ring-midnight-200"
          value={resumeText}
          onChange={(event) => setResumeText(event.target.value)}
        />
      </div>

      <div className="grid gap-4 rounded-2xl border border-slate-100 bg-slate-50/50 p-6">
        <h2 className="text-lg font-semibold text-slate-800">Preference snapshot</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset className="grid gap-2">
            <label className="text-sm font-medium text-slate-600" htmlFor="role">
              Target role
            </label>
            <input
              id="role"
              type="text"
              required
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 focus:border-midnight-400 focus:outline-none focus:ring-2 focus:ring-midnight-200"
              value={preference.desiredRole}
              onChange={(event) =>
                setPreference((prev) => ({ ...prev, desiredRole: event.target.value }))
              }
            />
          </fieldset>

          <fieldset className="grid gap-2">
            <label className="text-sm font-medium text-slate-600" htmlFor="location">
              Location focus
            </label>
            <input
              id="location"
              type="text"
              required
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 focus:border-midnight-400 focus:outline-none focus:ring-2 focus:ring-midnight-200"
              value={preference.location}
              onChange={(event) =>
                setPreference((prev) => ({ ...prev, location: event.target.value }))
              }
            />
          </fieldset>

          <fieldset className="grid gap-2">
            <label className="text-sm font-medium text-slate-600" htmlFor="workStyle">
              Preferred work style
            </label>
            <select
              id="workStyle"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 focus:border-midnight-400 focus:outline-none focus:ring-2 focus:ring-midnight-200"
              value={preference.workStyle}
              onChange={(event) =>
                setPreference((prev) => ({
                  ...prev,
                  workStyle: event.target.value as JobPreference["workStyle"],
                }))
              }
            >
              <option value="remote">Remote</option>
              <option value="hybrid">Hybrid</option>
              <option value="onsite">On-site</option>
              <option value="flexible">Flexible</option>
            </select>
          </fieldset>

          <fieldset className="grid gap-2">
            <label className="text-sm font-medium text-slate-600" htmlFor="experience">
              Experience level
            </label>
            <select
              id="experience"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 focus:border-midnight-400 focus:outline-none focus:ring-2 focus:ring-midnight-200"
              value={preference.experienceLevel}
              onChange={(event) =>
                setPreference((prev) => ({
                  ...prev,
                  experienceLevel: event.target.value as JobPreference["experienceLevel"],
                }))
              }
            >
              <option value="junior">Junior / Entry</option>
              <option value="mid">Mid-level</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead / Principal</option>
              <option value="any">Any</option>
            </select>
          </fieldset>
        </div>

        <fieldset className="grid gap-2">
          <label className="text-sm font-medium text-slate-600">Key skills or tech (max 12)</label>
          <div className="flex flex-wrap gap-2">
            {preference.keywords.map((keyword) => (
              <span
                key={keyword}
                className="group flex items-center gap-2 rounded-full bg-midnight-100 px-3 py-1 text-xs font-medium text-midnight-800"
              >
                {keyword}
                <button
                  type="button"
                  className="text-midnight-500 transition hover:text-midnight-800"
                  onClick={() => removeKeyword(keyword)}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <div className="flex flex-col items-start gap-3 sm:flex-row">
            <input
              type="text"
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 focus:border-midnight-400 focus:outline-none focus:ring-2 focus:ring-midnight-200"
              value={keywordDraft}
              onChange={(event) => setKeywordDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addKeyword();
                }
              }}
              placeholder="e.g. TypeScript, Growth Marketing, Terraform"
            />
            <button
              type="button"
              onClick={addKeyword}
              className="rounded-xl bg-midnight-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-midnight-500/40 transition hover:bg-midnight-700 focus:outline-none focus:ring-2 focus:ring-midnight-300"
            >
              Add keyword
            </button>
          </div>
        </fieldset>

        <fieldset className="grid gap-2">
          <label className="text-sm font-medium text-slate-600" htmlFor="salary">
            Minimum salary (optional, USD)
          </label>
          <input
            id="salary"
            type="number"
            min="0"
            step="1000"
            className="w-48 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700 focus:border-midnight-400 focus:outline-none focus:ring-2 focus:ring-midnight-200"
            value={preference.minSalary ?? ""}
            onChange={(event) =>
              setPreference((prev) => ({
                ...prev,
                minSalary: event.target.value ? Number(event.target.value) : undefined,
              }))
            }
          />
        </fieldset>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="flex items-center justify-center gap-2 rounded-2xl bg-midnight-600 px-6 py-3 text-sm font-semibold uppercase tracking-wide text-white shadow-lg shadow-midnight-600/40 transition hover:bg-midnight-700 focus:outline-none focus:ring-2 focus:ring-midnight-300 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? "Analyzing…" : "Analyze resume"}
      </button>
    </form>
  );
}
