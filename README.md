# PR Review AI
> A Frynox product

An AI-powered code review tool built with Next.js 14, GPT-4o, and the GitHub REST API. Paste any public GitHub PR URL and get instant, structured feedback — inline issue comments, severity ratings, per-file assessments, and a final verdict.

![Next.js](https://img.shields.io/badge/Next.js_14-black?style=flat&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![GPT-4o](https://img.shields.io/badge/GPT--4o-10a37f?style=flat&logo=openai&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0ea5e9?style=flat&logo=tailwindcss&logoColor=white)

---

## Features

- **Verdict + Score** — APPROVE / REQUEST_CHANGES / NEEDS_DISCUSSION with a 1–10 quality score ring
- **Inline issues** — Critical / Warning / Suggestion, each with file path, line number, comment, and optional code fix
- **Per-file assessments** — a short AI-written summary for every file in the diff
- **Positives list** — what the PR does well
- **Large diff handling** — diffs over ~15k tokens are truncated intelligently (most-changed files first) with a UI warning
- **Demo mode** — works without any API key using a pre-built example review
- **Review history** — last 5 reviewed PRs saved in localStorage for quick access
- **Copy as Markdown** — export the full review to clipboard with one click
- **Two-column layout** — sticky sidebar with PR metadata + history on 1080p+ screens
- **Mobile responsive**
- **Deploy-ready for Vercel**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + CSS Variables |
| AI | OpenAI API (gpt-4o) |
| Data | GitHub REST API (public PRs, no auth required) |
| Fonts | Syne · Instrument Sans · JetBrains Mono |
| Deploy | Vercel |

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/your-username/pr-review-ai
cd pr-review-ai
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Required — get yours at https://platform.openai.com/api-keys
OPENAI_API_KEY=sk-...

# Optional — increases GitHub rate limit from 60 → 5000 req/hour
# Create at https://github.com/settings/tokens (no scopes needed for public repos)
GITHUB_TOKEN=ghp_...
```

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Deploy to Vercel

1. Push this repo to GitHub
2. Import it at [vercel.com/new](https://vercel.com/new)
3. Add `OPENAI_API_KEY` (and optionally `GITHUB_TOKEN`) in **Settings → Environment Variables**
4. Click Deploy

No separate backend needed — everything runs on Next.js API Routes.

---

## How It Works

### Step 1 — Fetch PR data (`/api/fetch-pr`)

1. Parses the URL to extract `owner`, `repo`, and `pull_number`
2. Calls `GET /repos/{owner}/{repo}/pulls/{pull_number}` for metadata
3. Calls `GET /repos/{owner}/{repo}/pulls/{pull_number}/files` for per-file diffs
4. Sorts files by most-changed; if total diff exceeds ~60k characters (~15k tokens), excess patches are dropped and the UI shows a warning

### Step 2 — AI review generation (`/api/review`)

The diff and metadata are sent to `gpt-4o` with a structured system prompt requesting a JSON response:

```json
{
  "summary": "2-3 sentence overall assessment",
  "verdict": "APPROVE | REQUEST_CHANGES | NEEDS_DISCUSSION",
  "score": 8,
  "issues": [
    {
      "file": "src/api.ts",
      "line": "42",
      "severity": "critical | warning | suggestion",
      "comment": "Explanation of the issue",
      "suggestion": "// Optional improved code snippet"
    }
  ],
  "positives": ["Things the PR does well"],
  "summary_by_file": [{ "file": "src/api.ts", "assessment": "..." }]
}
```

`response_format: json_object` guarantees valid JSON output. Temperature is set to `0.3` for consistent analysis.

### Demo mode

If the submitted URL matches the hardcoded demo URL in `lib/demo.ts`, both API routes return pre-written fixture data — no API calls are made. This lets you showcase the full UI without any API keys.

---

## Project Structure

```
app/
  page.tsx                  # Home: PR URL input + history
  review/[id]/page.tsx      # Review results with loading skeleton
  api/
    fetch-pr/route.ts       # GitHub API proxy
    review/route.ts         # OpenAI review generation

components/
  VerdictBadge.tsx          # APPROVE / REQUEST_CHANGES / NEEDS_DISCUSSION badge
  IssueCard.tsx             # Single issue with severity, file, line, and code fix
  ReviewSummary.tsx         # Full review layout with score ring
  PRHistory.tsx             # localStorage-backed recent reviews

lib/
  github.ts                 # GitHub API helpers + URL parser + diff truncation
  openai.ts                 # OpenAI client + prompt builder
  types.ts                  # Shared TypeScript interfaces
  demo.ts                   # Hardcoded demo PR + review data
```

---

## UI Design

- **Theme:** Terminal Noir — deep `#04070e` background with electric cyan (`#22d3ee`) accent
- **Fonts:** [Syne](https://fonts.google.com/specimen/Syne) for display, [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) for body, [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) for code
- **Layout:** Two-column on ≥1280px (sticky sidebar + main content), single column on mobile
- Subtle animated dot grid background, radial glow on the hero, shimmer animation on the headline
- Score ring glows in green / amber / red matching the quality score
- Skeleton uses a shimmer wave matching the card shapes

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | Yes | OpenAI API key for GPT-4o access |
| `GITHUB_TOKEN` | No | GitHub personal access token (raises rate limit to 5000 req/hr) |
