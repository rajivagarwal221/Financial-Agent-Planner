# Financial Agent Planner

An AI financial advisor chat for students and young earners. Ask about budgets, savings, expenses or investing and the agent answers using your own context: profile, goals, savings missions and live stock quotes. Built as the "AI Agent Manager" for the PacPay app.

## Features

- Chat with an AI financial advisor that remembers the conversation
- Answers grounded in your profile, missions and spending context
- Live stock quotes and price history from Finnhub
- Firebase sign-in and user data
- Runs on Google Gemini, with an optional local model fallback via Ollama / LiteLLM (`config.yaml`)

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Zustand, Framer Motion, Recharts, Firebase, Google Generative AI SDK, Finnhub API.

## Getting started

```bash
git clone https://github.com/rajivagarwal221/Financial-Agent-Planner.git
cd Financial-Agent-Planner
npm install
cp .env.example .env.local   # add GEMINI_API_KEY, NEXT_PUBLIC_FINNHUB_API_KEY, Firebase config
npm run dev                  # http://localhost:3000
```

## Project structure

```text
src/
  app/page.tsx            agent chat UI
  app/api/chat/route.ts   server route that calls the AI service
  services/aiService.ts   prompt building, Gemini / local model calls
  lib/finnhub.ts          market data client
  lib/firebase.ts         Firebase setup
  store/                  Zustand stores (auth, user, stocks)
  components/agent/       chat header and UI pieces
financial-planner/        earlier Vite + React prototype
config.yaml               LiteLLM model routing
```

## Security

Keys live in `.env.local`, which git ignores. Anything prefixed `NEXT_PUBLIC_` ends up in the browser, so restrict those keys to your domain where the provider allows it.
