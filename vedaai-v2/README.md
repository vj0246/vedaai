# VedaAI — AI Assessment Creator

> Open-source AI-powered question paper generator for teachers.
> Fully free to run. No credit card. No paid APIs.

[![MIT License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org)
[![Deploy on Vercel](https://img.shields.io/badge/Deploy-Vercel-black)](https://vercel.com)

---

## What it does

Teachers fill a form → AI generates a structured CBSE-format question paper → download as PDF.

---

## Free services used

| Service | What for | Cost |
|---|---|---|
| [MongoDB Atlas M0](https://cloud.mongodb.com) | Database + cache | **Free forever** |
| [Groq](https://console.groq.com) | LLM (Llama 3.3 70B) | **Free tier — no credit card** |
| [Vercel Hobby](https://vercel.com) | Hosting | **Free forever** |

**Total monthly cost: $0**

---

## Deploy in 10 minutes

### Step 1 — MongoDB Atlas (5 min)

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → **Sign up free**
2. Click **Build a Database** → choose **M0 Free** → pick any region → **Create**
3. Create a database user (username + password — save these)
4. Under **Network Access** → **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`)
5. Click **Connect** → **Drivers** → copy the connection string
6. Replace `<password>` in the string with your password

Your URI looks like:
```
mongodb+srv://myuser:mypassword@cluster0.abc12.mongodb.net/vedaai?retryWrites=true&w=majority
```

---

### Step 2 — Groq API key (2 min)

1. Go to [console.groq.com](https://console.groq.com) → **Sign up free** (Google/GitHub login)
2. Click **API Keys** in the left menu → **Create API Key**
3. Name it anything → copy the key (starts with `gsk_`)

Free tier gives you **14,400 requests/day** — enough for hundreds of papers.

---

### Step 3 — Deploy to Vercel (3 min)

#### Option A — GitHub (recommended)

1. Fork this repo on GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → import your fork
3. Under **Environment Variables**, add:

| Name | Value |
|---|---|
| `MONGODB_URI` | your Atlas connection string from Step 1 |
| `GROQ_API_KEY` | your Groq key from Step 2 |

4. Click **Deploy** — done. Vercel gives you a live URL instantly.

#### Option B — CLI

```bash
# 1. Clone
git clone https://github.com/yourusername/vedaai
cd vedaai

# 2. Install Vercel CLI
npm i -g vercel

# 3. Deploy
vercel

# 4. Set env vars
vercel env add MONGODB_URI
vercel env add GROQ_API_KEY

# 5. Redeploy with env vars
vercel --prod
```

---

## Local development

```bash
# 1. Clone
git clone https://github.com/yourusername/vedaai
cd vedaai

# 2. Install
npm install

# 3. Create env file
cp .env.example .env.local
# Edit .env.local with your MONGODB_URI and GROQ_API_KEY

# 4. Run
npm run dev
# → http://localhost:3000
```

---

## Architecture

```
Browser
├── Zustand  → form state + assignments (localStorage)
├── SSE hook → GET /api/assignments/:id/generate
│              streams: queued → processing → complete
└── PDF lib  → @react-pdf/renderer (client-side, lazy)

Next.js API Routes (Vercel Functions)
├── POST /api/assignments          → create + validate
├── GET  /api/assignments          → list all
├── GET  /api/assignments/:id      → single
├── DEL  /api/assignments/:id      → delete
├── GET  /api/assignments/:id/paper → fetch paper
└── GET  /api/assignments/:id/generate  ← SSE stream
        ├── MongoDB cache check (same DB, no extra service)
        ├── Build prompt  (lib/promptBuilder.ts)
        ├── Groq API call (lib/llm.ts)
        │   └── JSON mode enforced + Zod validates output
        └── Store result → stream complete event
```

## Project structure

```
vedaai/
├── app/
│   ├── api/assignments/          API routes
│   ├── assignments/              List page (Screen 1 + 2)
│   ├── assignments/create/       Form page (Screen 3)
│   └── assignments/[id]/output/  Paper page (Screen 4 + 5)
├── components/layout/            Sidebar, TopBar, AppLayout
├── hooks/                        useGenerationSSE
├── lib/
│   ├── cache.ts                  MongoDB TTL cache
│   ├── llm.ts                    Groq + Zod validation
│   ├── models.ts                 Mongoose schemas
│   ├── promptBuilder.ts          CBSE prompt builder
│   ├── PaperDocument.tsx         react-pdf A4 layout
│   └── generatePdf.ts            Client-side PDF download
└── store/                        Zustand stores
```

## Contributing

PRs welcome. Please open an issue first for major changes.

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m 'Add your feature'`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

## License

MIT — see [LICENSE](LICENSE)
