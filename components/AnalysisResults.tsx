"use client";

import { useMemo, useState } from "react";
import type { AnalysisResponse } from "@/lib/types";
import { copyToClipboard, formatCurrency, formatDate } from "@/lib/utils";

interface AnalysisResultsProps {
  data: AnalysisResponse | null;
  loading: boolean;
}

export default function AnalysisResults({ data, loading }: AnalysisResultsProps) {
  const [copied, setCopied] = useState(false);

  const digestUrl = useMemo(() => {
    if (!data?.digestToken) return "";
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    return `${origin}/digest?token=${data.digestToken}`;
  }, [data?.digestToken]);

  if (loading) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white/80 p-8 shadow-lg shadow-midnight-100/60">
        <p className="text-sm font-medium text-slate-500">Crunching your data…</p>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white/60 p-8 shadow-md shadow-midnight-100/60">
        <h2 className="text-lg font-semibold text-slate-700">Insights will appear here</h2>
        <p className="mt-2 text-sm text-slate-500">
          Submit your resume and preferences to unlock a tailored job radar.
        </p>
      </section>
    );
  }

  const { insights, matches } = data;

  return (
    <section className="grid gap-8">
      <article className="rounded-3xl border border-slate-100 bg-white p-8 shadow-lg shadow-midnight-100/60">
        <header className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-midnight-900">Resume insight brief</h2>
          <p className="text-sm text-slate-500">Agent-curated summary of your positioning.</p>
        </header>
        <p className="mt-4 text-sm leading-relaxed text-slate-700">{insights.summary}</p>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <InsightColumn title="Top skills" items={insights.topSkills} highlight />
          <InsightColumn title="Strength signals" items={insights.strengths} />
          <InsightColumn title="Growth edges" items={insights.areasToImprove} />
        </div>

        <div className="mt-6">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Suggested job titles
          </h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {insights.suggestedTitles.map((title) => (
              <span
                key={title}
                className="rounded-full bg-midnight-100 px-3 py-1 text-xs font-semibold text-midnight-700"
              >
                {title}
              </span>
            ))}
          </div>
        </div>
      </article>

      <article className="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-midnight-100/60">
        <header className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-midnight-900">Fresh matches</h2>
          <p className="text-sm text-slate-500">
            Ranked opportunities pulled live from public feeds. Scores reflect profile fit.
          </p>
        </header>
        <div className="mt-6 grid gap-4">
          {matches.length === 0 && (
            <p className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-500">
              No direct matches right now. Adjust keywords or try a broader role.
            </p>
          )}
          {matches.map((job) => (
            <a
              key={job.id}
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-white to-midnight-50 p-5 transition hover:border-midnight-200 hover:shadow-lg hover:shadow-midnight-200/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold text-midnight-900 group-hover:text-midnight-600">
                    {job.title}
                  </h3>
                  <p className="text-sm text-slate-500">
                    {job.company} • {job.remote ? "Remote" : job.location || "Flexible"}
                  </p>
                </div>
                <span className="rounded-full bg-midnight-100 px-3 py-1 text-xs font-semibold text-midnight-700">
                  Fit score {Math.round(job.score * 100)}%
                </span>
              </div>
              <p className="line-clamp-3 text-sm text-slate-600">{job.description}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                {job.salary && <span>📈 {job.salary}</span>}
                {job.publishedAt && <span>🗓️ {formatDate(job.publishedAt)}</span>}
                <span>🔗 {job.source}</span>
              </div>
            </a>
          ))}
        </div>
      </article>

      <article className="rounded-3xl border border-slate-100 bg-white p-8 shadow-xl shadow-midnight-100/60">
        <header className="flex flex-col gap-2">
          <h2 className="text-xl font-semibold text-midnight-900">Daily digest</h2>
          <p className="text-sm text-slate-500">
            Subscribe this feed to your calendar or automation tool. We regenerate matches on each hit.
          </p>
        </header>

        <div className="mt-6 grid gap-3">
          <code className="rounded-2xl bg-slate-100 px-4 py-3 text-xs text-slate-700 break-all">
            {digestUrl}
          </code>
          <button
            type="button"
            onClick={async () => {
              if (!digestUrl) return;
              await copyToClipboard(digestUrl);
              setCopied(true);
              setTimeout(() => setCopied(false), 2500);
            }}
            className="w-fit rounded-xl bg-midnight-600 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white shadow-lg shadow-midnight-500/40 transition hover:bg-midnight-700 focus:outline-none focus:ring-2 focus:ring-midnight-300"
          >
            {copied ? "Copied!" : "Copy digest URL"}
          </button>
          <ul className="mt-4 list-inside list-disc text-xs text-slate-500">
            <li>Add the URL as an RSS source to Zapier, IFTTT, or cron jobs.</li>
            <li>
              Use Vercel scheduled functions to ping `/api/digest?token=...` daily and pipe results into
              Notion, Slack, or email.
            </li>
            <li>The endpoint streams fresh matches every time it&apos;s requested.</li>
          </ul>
        </div>
      </article>
    </section>
  );
}

function InsightColumn({
  title,
  items,
  highlight,
}: {
  title: string;
  items: string[];
  highlight?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-slate-50/80 p-4 ${
        highlight ? "shadow-lg shadow-midnight-100/60" : "shadow-inner"
      }`}
    >
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <ul className="mt-3 space-y-2 text-sm text-slate-700">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
