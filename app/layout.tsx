import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Job Sage Agent",
  description: "Analyze your resume and get daily personalized job matches.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-midnight-50 text-slate-900">
        <div className="mx-auto flex w-full max-w-6xl flex-col px-4 py-10 sm:px-8 lg:px-12">
          {children}
        </div>
      </body>
    </html>
  );
}
