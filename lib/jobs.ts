import type { JobListing, JobPreference, ResumeInsights } from "./types";

interface ArbeitnowJob {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  salary: string;
  created_at: string;
}

interface ArbeitnowResponse {
  data: ArbeitnowJob[];
  links: {
    next?: string;
  };
}

const JOB_API = "https://www.arbeitnow.com/api/job-board-api";
const MAX_JOB_PAGES = 3;

export async function findJobMatches(
  insights: ResumeInsights,
  preference: JobPreference
): Promise<JobListing[]> {
  const jobs = await collectJobs(preference);
  const ranked = jobs
    .map((job) => ({
      listing: job,
      score: scoreJob(job, insights, preference),
    }))
    .filter((payload) => payload.score > 0.2)
    .sort((a, b) => b.score - a.score)
    .slice(0, 12)
    .map((payload) => ({ ...payload.listing, score: Number(payload.score.toFixed(3)) }));

  return ranked;
}

async function collectJobs(preference: JobPreference): Promise<JobListing[]> {
  const jobs: JobListing[] = [];
  let nextUrl: string | undefined = JOB_API;
  let page = 0;

  while (nextUrl && page < MAX_JOB_PAGES) {
    const response = await fetch(nextUrl, {
      headers: {
        "User-Agent": "AgenticJobMatcher/1.0 (+https://agentic-62b3c533.vercel.app)",
      },
      next: {
        revalidate: 60 * 60,
      },
    });

    if (!response.ok) {
      console.error("Failed fetching jobs", response.status, await response.text());
      break;
    }

    const json = (await response.json()) as ArbeitnowResponse;
    jobs.push(
      ...json.data.map((job) => normalizeJob(job, preference))
    );

    nextUrl = json.links?.next ?? undefined;
    page += 1;
  }

  return jobs;
}

function normalizeJob(job: ArbeitnowJob, preference: JobPreference): JobListing {
  return {
    id: job.slug,
    title: job.title,
    company: job.company_name,
    location: job.location || (job.remote ? "Remote" : ""),
    remote: job.remote,
    url: job.url,
    description: truncate(job.description, 500),
    salary: job.salary || undefined,
    publishedAt: job.created_at,
    source: "Arbeitnow",
    tags: [...job.tags, ...job.job_types],
    score: 0,
  };
}

function scoreJob(
  job: JobListing,
  insights: ResumeInsights,
  preference: JobPreference
): number {
  let score = 0;

  const normalizedTitle = job.title.toLowerCase();
  const normalizedDesired = preference.desiredRole.toLowerCase();

  if (normalizedTitle.includes(normalizedDesired)) {
    score += 0.35;
  }

  const keywords = new Set(
    [
      ...preference.keywords.map((k) => k.toLowerCase()),
      ...insights.topSkills.map((skill) => skill.toLowerCase()),
      ...insights.suggestedTitles.map((title) => title.toLowerCase()),
    ].filter(Boolean)
  );

  const text = `${job.title} ${job.description} ${job.tags.join(" ")}`.toLowerCase();
  let keywordHits = 0;
  keywords.forEach((keyword) => {
    if (!keyword) return;
    if (text.includes(keyword)) keywordHits += 1;
  });
  score += Math.min(keywordHits * 0.05, 0.35);

  if (preference.workStyle === "remote" && job.remote) {
    score += 0.15;
  }
  if (
    preference.workStyle === "onsite" &&
    job.location.toLowerCase().includes(preference.location.toLowerCase())
  ) {
    score += 0.15;
  }
  if (preference.workStyle === "hybrid" && (job.remote || job.location)) {
    score += 0.1;
  }

  if (preference.location && job.location) {
    const locationMatch = job.location
      .toLowerCase()
      .includes(preference.location.toLowerCase());
    if (locationMatch) {
      score += 0.1;
    }
  }

  const senioritySignals = {
    junior: ["junior", "entry", "associate"],
    mid: ["mid", "intermediate", "ii", "mid-level"],
    senior: ["senior", "lead", "principal"],
    lead: ["lead", "principal", "head"],
    any: [],
  };

  const desiredSignals = senioritySignals[preference.experienceLevel];
  if (desiredSignals.length) {
    desiredSignals.forEach((signal) => {
      if (normalizedTitle.includes(signal)) score += 0.1;
    });
  }

  return Math.min(score, 1);
}

function truncate(text: string, limit: number): string {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit)}…`;
}
