"use client";

import { useState } from "react";
import PreferenceForm from "@/components/PreferenceForm";
import AnalysisResults from "@/components/AnalysisResults";
import type { AnalysisResponse, JobPreference } from "@/lib/types";

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async ({
    resumeText,
    preference,
  }: {
    resumeText: string;
    preference: JobPreference;
  }) => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, preference }),
      });
      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        throw new Error(json.message ?? "Failed to analyze resume");
      }
      const json = (await response.json()) as AnalysisResponse;
      setAnalysis(json);
    } catch (err) {
      console.error(err);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid gap-10 py-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12">
      <div className="lg:sticky lg:top-10 lg:self-start">
        <PreferenceForm onSubmit={handleSubmit} busy={loading} />
        {error && (
          <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>
      <AnalysisResults data={analysis} loading={loading} />
    </main>
  );
}
