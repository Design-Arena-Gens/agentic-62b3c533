"use client";

import { useEffect, useMemo, useState } from "react";
import type { JobListing } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface DigestPayload {
  matches: JobListing[];
  generatedAt: string;
}

export default function DigestPage({ searchParams }: { searchParams: { token?: string } }) {
  const [data, setData] = useState<DigestPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const token = searchParams.token;

  useEffect(() => {
    if (!token) {
      setError("Missing digest token.");
      return;
    }

    const run = async () => {
      try {
        const res = await fetch(`/api/digest?token=${encodeURIComponent(token)}`);
        if (!res.ok) {
          throw new Error("Unable to load digest feed");
        }
        const json = (await res.json()) as DigestPayload;
        setData(json);
        setError(null);
      } catch (err) {
        console.error(err);
        setError("Unable to synchronize matches right now.");
      }
    };

    run();
  }, [token]);

  const headline = useMemo(() => {
    if (!data?.matches?.length) return "No matches right now";
    return `Top ${data.matches.length} matches today`;
  }, [data?.matches]);

  return (
    <main className="flex flex-col gap-6 py-8">
      <header className="rounded-3xl border border-slate-200 bg-white p-8 shadow-lg shadow-midnight-100/60">
        <h1 className="text-3xl font-semibold text-midnight-900">Daily Job Feed</h1>
        <p className="mt-2 text-sm text-slate-500">
          {data?.generatedAt
            ? `Generated at ${formatDate(data.generatedAt)}`
            : "Fresh results will appear after syncing."}
        </p>
      </header>

      {error && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <section className="grid gap-4">
        <h2 className="text-xl font-semibold text-midnight-900">{headline}</h2>
        {data?.matches?.length ? (
          <div className="grid gap-4">
            {data.matches.map((job) => (
              <a
                key={job.id}
                href={job.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-md shadow-midnight-100/30 transition hover:border-midnight-200 hover:shadow-lg hover:shadow-midnight-200/40"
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
                <p className="line-clamp-4 text-sm text-slate-600">{job.description}</p>
              </a>
            ))}
          </div>
        ) : (
          <p className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
            The agent did not surface any new matches for this profile yet. Check again later or
            re-run the analysis to refresh your digest token.
          </p>
        )}
      </section>
    </main>
  );
}
