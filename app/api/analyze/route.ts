import { NextResponse } from "next/server";
import { z } from "zod";
import { extractResumeInsights } from "@/lib/analyzer";
import { findJobMatches } from "@/lib/jobs";
import type { AnalysisResponse, JobPreference } from "@/lib/types";

const requestSchema = z.object({
  resumeText: z.string().min(40, "Resume must contain at least 40 characters"),
  preference: z.object({
    desiredRole: z.string().min(2),
    location: z.string().min(2),
    workStyle: z.enum(["remote", "hybrid", "onsite", "flexible"]),
    keywords: z.array(z.string()).max(12).default([]),
    minSalary: z.number().optional(),
    experienceLevel: z.enum(["junior", "mid", "senior", "lead", "any"]),
  }),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const { resumeText, preference } = requestSchema.parse(json);

    const preferenceWithFallback = ensureKeywords(preference);
    const insights = await extractResumeInsights(resumeText, preferenceWithFallback);
    const matches = await findJobMatches(insights, preferenceWithFallback);
    const digestToken = encodeDigest(insights, preferenceWithFallback);

    return NextResponse.json({
      insights,
      matches,
      digestToken,
    } satisfies AnalysisResponse);
  } catch (error) {
    console.error("Analysis route failure", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { message: "Invalid request", issues: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Unable to analyze resume at this time" },
      { status: 500 }
    );
  }
}

function ensureKeywords(preference: JobPreference): JobPreference {
  if (preference.keywords.length > 0) {
    return preference;
  }

  const defaults = preference.desiredRole
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.toLowerCase());

  return {
    ...preference,
    keywords: defaults.slice(0, 6),
  };
}

function encodeDigest(insights: any, preference: JobPreference): string {
  const payload = {
    insights,
    preference,
    issuedAt: Date.now(),
  };

  const base64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return base64;
}
