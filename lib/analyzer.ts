import { openai } from "./openai";
import type { JobPreference, ResumeInsights } from "./types";

const FALLBACK_STRENGTHS = [
  "Adaptability",
  "Collaboration",
  "Continuous learning",
  "Problem solving",
];

export async function extractResumeInsights(
  resumeText: string,
  preference: JobPreference
): Promise<ResumeInsights> {
  if (!resumeText.trim()) {
    throw new Error("Resume text is required");
  }

  if (!openai) {
    return heuristicInsights(resumeText, preference);
  }

  const prompt = `You are an expert career coach AI. Analyze the resume content below and produce a concise JSON response. Resume inside triple quotes.
"""
${resumeText}
"""
Preferences: ${JSON.stringify(preference)}
Return JSON with fields: summary (2 sentences), topSkills (array of 6 skills ordered by strength), strengths (array of 4 bullet points), suggestedTitles (array of 5 tailored job titles), areasToImprove (array of 3 actionable suggestions).`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are a precise JSON-only career coach assistant." },
      { role: "user", content: prompt },
    ],
    temperature: 0.4,
    max_tokens: 600,
  });

  const text = response.choices[0]?.message?.content?.trim() ?? "";

  try {
    const parsed = JSON.parse(text);
    return {
      summary: parsed.summary ?? heuristicSummary(resumeText),
      topSkills: Array.isArray(parsed.topSkills)
        ? parsed.topSkills.slice(0, 8)
        : heuristicSkills(resumeText),
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.slice(0, 4)
        : FALLBACK_STRENGTHS,
      suggestedTitles: Array.isArray(parsed.suggestedTitles)
        ? parsed.suggestedTitles.slice(0, 5)
        : heuristicTitles(preference),
      areasToImprove: Array.isArray(parsed.areasToImprove)
        ? parsed.areasToImprove.slice(0, 3)
        : [
            "Add measurable achievements",
            "Highlight recent projects",
            "Tailor resume for target roles",
          ],
    } satisfies ResumeInsights;
  } catch (error) {
    console.warn("Failed to parse OpenAI output", error, text);
    return heuristicInsights(resumeText, preference);
  }
}

function heuristicInsights(
  resumeText: string,
  preference: JobPreference
): ResumeInsights {
  return {
    summary: heuristicSummary(resumeText),
    topSkills: heuristicSkills(resumeText),
    strengths: FALLBACK_STRENGTHS,
    suggestedTitles: heuristicTitles(preference),
    areasToImprove: [
      "Add metrics to demonstrate impact",
      "Tailor resume keywords to job descriptions",
      "Highlight recent tools or technologies",
    ],
  };
}

function heuristicSummary(resumeText: string): string {
  const sentences = resumeText.split(/[.!?]\s+/).filter(Boolean);
  return sentences.slice(0, 2).join(". ") || "Experienced professional seeking new opportunities.";
}

function heuristicSkills(resumeText: string): string[] {
  const tokens = resumeText
    .replace(/[^a-zA-Z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());
  const frequency: Record<string, number> = {};
  tokens.forEach((token) => {
    if (token.length < 3) return;
    frequency[token] = (frequency[token] ?? 0) + 1;
  });
  const common = Object.entries(frequency)
    .filter(([token]) => /^[a-z]+$/.test(token))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([token]) => token);
  return common.length > 0 ? common : ["communication", "leadership", "strategy"];
}

function heuristicTitles(preference: JobPreference): string[] {
  const base = preference.desiredRole
    ? [preference.desiredRole]
    : ["Product Manager", "Software Engineer", "Data Analyst"];
  const suffix = preference.workStyle === "remote" ? " (Remote)" : "";
  return base.map((title) => `${title}${suffix}`);
}
