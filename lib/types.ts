export type WorkStyle = "remote" | "hybrid" | "onsite" | "flexible";

export interface JobPreference {
  desiredRole: string;
  location: string;
  workStyle: WorkStyle;
  keywords: string[];
  minSalary?: number;
  experienceLevel: "junior" | "mid" | "senior" | "lead" | "any";
}

export interface ResumeInsights {
  summary: string;
  topSkills: string[];
  strengths: string[];
  suggestedTitles: string[];
  areasToImprove: string[];
}

export interface JobListing {
  id: string;
  title: string;
  company: string;
  location: string;
  remote: boolean;
  url: string;
  description: string;
  salary?: string;
  publishedAt?: string;
  source: string;
  tags: string[];
  score: number;
}

export interface AnalysisResponse {
  insights: ResumeInsights;
  matches: JobListing[];
  digestToken: string;
}
