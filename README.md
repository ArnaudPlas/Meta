# Prose — Ad Performance Analyzer

An AI-powered tool that evaluates Prose Hair ad copy against the psychology of women 25–45 who've struggled to find effective haircare solutions.

## What it does

Paste a headline + body copy and get back:

- **Scores (0–10)** on Emotional Resonance, Clarity, Specificity, and Urgency
- **Psychological trigger detection** — Social Proof, Pain Points, Transformation, Personalization, Authority, Exclusivity, Loss Aversion, Identity Alignment
- **Flagged weaknesses** with severity ratings (high / medium / low)
- **Specific rewrites** with before → after suggestions and expected impact
- **Overall score (0–100)** with a letter grade

Powered by **Claude Opus 4.6** with adaptive thinking — the model reasons deeply before scoring.

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Add your Anthropic API key
cp .env.example .env
# Edit .env and set ANTHROPIC_API_KEY=sk-ant-...

# 3. Run dev server (frontend + backend together)
npm run dev
```

Open **http://localhost:5173** in your browser.

## Architecture

```
Frontend (Vite + React + TypeScript)  →  http://localhost:5173
    │
    │  POST /api/analyze
    ▼
Backend (Express + TypeScript)        →  http://localhost:3001
    │
    │  Claude API (claude-opus-4-6, adaptive thinking)
    ▼
    JSON analysis result
```

The Vite dev server proxies `/api` requests to the Express backend so the API key stays server-side.

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start both frontend and backend in watch mode |
| `npm run server` | Backend only (with hot reload via tsx) |
| `npm run client` | Frontend only |
| `npm run build` | Production build of the frontend |

## Notes

- The API key never touches the browser — all Claude calls happen server-side
- Adaptive thinking lets Claude reason about tone, psychology, and conversion before scoring
- Analysis typically takes 10–20 seconds (thinking is thorough)
