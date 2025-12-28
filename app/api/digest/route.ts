import { NextResponse } from "next/server";
import { findJobMatches } from "@/lib/jobs";
import type { AnalysisResponse, JobPreference, ResumeInsights } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.json({ message: "Missing token" }, { status: 400 });
  }

  try {
    const decoded = Buffer.from(token, "base64url").toString("utf8");
    const payload = JSON.parse(decoded) as {
      insights: ResumeInsights;
      preference: JobPreference;
      issuedAt: number;
    };

    const matches = await findJobMatches(payload.insights, payload.preference);

    const response: Pick<AnalysisResponse, "matches"> & {
      generatedAt: string;
    } = {
      matches,
      generatedAt: new Date().toISOString(),
    };

    return NextResponse.json(response, {
      headers: {
        "Cache-Control": "s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  } catch (error) {
    console.error("Digest route failure", error);
    return NextResponse.json(
      { message: "Invalid digest token" },
      { status: 400 }
    );
  }
}
