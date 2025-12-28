# Job Sage Agent

A Next.js agent that ingests a resume, extracts actionable insights using OpenAI (or heuristics when the key is absent), and surfaces ranked job opportunities from public job boards. Each analysis issues a shareable digest URL that can be polled daily for fresh matches.

## Features

- Resume insight brief with skills, strengths, and improvement areas
- Live job aggregation from Arbeitnow with scoring tuned to your profile
- Shareable digest feed for daily automations (Zapier, Slack, email, etc.)
- Clean Tailwind UI optimized for Vercel deployment

## Getting Started

```bash
npm install
npm run dev
```

Set `OPENAI_API_KEY` to unlock richer insights; without it, the agent falls back to deterministic heuristics.

## Deployment

```bash
npm run build
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-62b3c533
```

After deployment, verify the production endpoint:

```bash
curl https://agentic-62b3c533.vercel.app
```
