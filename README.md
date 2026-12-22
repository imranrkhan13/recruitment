# Aria AI Recruiter

A full-stack AI recruiting workspace that calls candidates, runs a structured phone screen, and brings the screening result back into a simple web dashboard.

Aria is built for the first round of hiring: add a candidate, click **Call**, let the Bolna voice agent ask the screening questions, then review the score, recommendation, notes, and answers in the app.

## Highlights

- **Real outbound AI calls** through Bolna Voice AI
- **Public landing page** (white & green theme) with product walkthrough, preview, fallbacks, security and FAQ
- **Clean recruiter dashboard** with Add, Candidates, and Results views
- **Structured 5-question phone screen** for consistent first-round evaluation
- **Live call status polling** for both demo and real calls, with an on-page progress stepper
- **Automatic result display** from Bolna webhook or execution lookup
- **Local demo mode** for testing without placing real calls (the default), with a simulated queued → ringing → in-progress → completed call
- **Private by default** - one owner account (email + password) protects every candidate, result and decision
- **Server-side storage** - Postgres (Neon free tier) in production, local JSON file for development; an unreachable database falls back to the local file instead of crashing
- **Local auth fallback** - without `BOOTSTRAP_SECRET`, local dev prints a one-time setup code in the terminal; production stays fail-closed
- **Offline handling** - the landing page always loads, and the auth screen shows a retry state when the backend is unreachable
- **Human decision gate** - the AI score is a suggestion; shortlist/reject always comes from the recruiter
- **Immutable published results** - a changed payload for an existing screening waits for human approval instead of overwriting it
- **Responsive, minimal UI** built with React, Vite, Zustand, and plain CSS

## Product Flow

```text
Recruiter adds candidate
        ↓
Clicks Call in dashboard
        ↓
Express backend starts Bolna call
        ↓
Aria voice agent screens candidate
        ↓
Bolna returns transcript / extracted data
        ↓
Dashboard shows score, recommendation, and answers
```

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Zustand, Lucide Icons |
| Backend | Node.js, Express |
| Voice AI | Bolna outbound calling API |
| Styling | Minimal custom CSS |
| Data | Postgres via `DATABASE_URL` (Neon free tier), local JSON file fallback |

## Features

### Candidate Intake

Recruiters can add a candidate with name, email, phone number, role, and company. Candidates are saved locally so the workflow survives page refreshes.

### One-Click Calling

The Candidates view starts a Bolna outbound call from the configured agent. The backend formats phone numbers into E.164 format and sends candidate context as `user_data`: candidate id, name, phone, role, company, and field.

### Role-Aware Questions

The Bolna prompt in `bolna-agent-config.json` asks one dynamic role-depth question:

- Technical roles get a project, architecture, debugging, system design, or skill-depth question.
- Sales roles get prospecting, objection handling, quota, pipeline, negotiation, or closing questions.
- Marketing roles get campaign, audience, channel, metric, or testing questions.
- Operations/support/HR/finance roles get process, stakeholder, customer, reporting, or ownership questions.
- Unknown roles get a general role-relevant project question.

### Status Tracking

After a real call starts, the frontend polls `/api/call-status/:callId`. When the execution is complete, the backend fetches the Bolna execution payload and saves the screening result.

### Screening Results

The Results view displays:

- Overall score
- PASS / REJECT recommendation
- Role category
- Candidate phone and role
- Notes or transcript summary
- Strengths and risks
- Answers for background, motivation, skills, availability, and salary
- Per-question scores when Bolna returns them

The Candidates view also shows a compact result preview under the matching candidate once the screening is saved.

### Demo Mode

Set `MOCK_BOLNA_CALLS=true` (or simply leave `ALLOW_REAL_CALLS=false`) to simulate calls without ringing a real phone. A demo call moves through queued, ringing, in-progress and completed, then saves a clearly-labelled sample result with a transcript, answers and score. The flow works end to end with no external keys or database.

### Landing Page

Unauthenticated visitors see a public landing page at `/` (no candidate data is exposed). It includes a hero, how-it-works, feature grid, finished-screen preview, fallbacks, security notes and FAQ. Signing in opens the workspace at `#/app`; signed-in users can return to the landing page from the sidebar.

## Setup

```bash
npm install --legacy-peer-deps
```

Create or update `.env`:

```bash
# Postgres connection string (Neon free tier works). Without it the app
# stores data in a local aria-data.json file.
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

BOLNA_API_KEY=your_bolna_api_key_here
BOLNA_AGENT_ID=your_bolna_agent_uuid_here

# Real calls ring real phones and spend Bolna credits. Off by default.
ALLOW_REAL_CALLS=false

PORT=3001
COMPANY_NAME=Aria AI

# Required for the screening webhook: the endpoint is disabled until
# this is set, and Bolna must send it as the x-webhook-token header.
WEBHOOK_TOKEN=long_random_secret
```

Real outbound calls only happen when `ALLOW_REAL_CALLS=true`, **both**
Bolna credentials are set, and the candidate number is on
`REAL_CALL_ALLOWLIST` (E.164). Otherwise every call is a local demo with a
clearly labelled sample result - safe for demos and testing.

For local development without `BOOTSTRAP_SECRET`, the server prints a
one-time setup code in the terminal. Use it on the first-run setup screen.
In production (`NODE_ENV=production`), setup stays locked until
`BOOTSTRAP_SECRET` is configured.

## Run

Start frontend and backend together:

```bash
npm start
```

Then open:

```text
http://localhost:5173
```

Backend runs on:

```text
http://localhost:3001
```

## Bolna Requirements

For real phone calls, make sure:

- `BOLNA_API_KEY` is a valid API key from the Bolna dashboard.
- `BOLNA_AGENT_ID` is the real UUID of your Bolna agent.
- `MOCK_BOLNA_CALLS=false`.
- Candidate phone numbers include country code, or are 10-digit Indian numbers that can be converted to `+91...`.
- Your Bolna account has outbound calling enabled and enough credits.

The backend uses:

```text
POST https://api.bolna.ai/call
Authorization: Bearer <api_key>
```

It also checks execution data from:

```text
GET https://api.bolna.ai/agent/:agent_id/execution/:execution_id
```

## API

### `POST /api/initiate-call`

Starts a candidate screening call.

```json
{
  "candidateId": "candidate_123",
  "candidateName": "Priya Sharma",
  "phoneNumber": "9876543210",
  "roleApplied": "Software Engineer"
}
```

### `GET /api/call-status/:callId`

Fetches call status from Bolna. If the call is complete, the backend saves the result.

### `POST /api/webhook/screening-complete`

Receives post-call results from Bolna or a custom webhook function.

### `GET /api/screenings`

Returns all saved screening results.

### `DELETE /api/screenings/:id`

Deletes one screening result.

## Agent Screen

Aria asks five questions:

1. Background and recent work
2. Interest in the role
3. Experience and key skills
4. Notice period and start date
5. Salary expectation

The result should include exact extracted fields. Configure the Bolna `save_screening` tool using `bolna-agent-config.json`, and point the tool URL to your public backend:

```text
https://YOUR_PUBLIC_BACKEND_URL/api/webhook/screening-complete
```

For local testing, use a tunnel such as ngrok and replace `YOUR_PUBLIC_BACKEND_URL` with the tunnel URL. If you leave the tool pointed at `webhook.site`, the app will not receive webhook results, though the backend can still try to fetch completed execution data through Bolna polling.

Map extracted values to fields like:

```text
candidate_id
candidate_name
phone_number
role_applied
role_category
overall_score
recommendation
notes
strengths
risks
answer_q1
answer_q2
answer_q3
answer_q4
answer_q5
score_q1
score_q2
score_q3
score_q4
score_q5
```

## Scripts

```bash
npm run dev      # Vite frontend
npm run server   # Express backend
npm start        # frontend + backend
npm run build    # production build
npm run lint     # ESLint
```

## Privacy and Safety

- First visit asks you to create the **owner account** (email + password, 12+ characters, stored as a salted hash) - but only with the private **setup code** (`BOOTSTRAP_SECRET`), so a stranger who finds the URL before you cannot claim the workspace. Setup stays closed until that secret is configured. Every candidate, result and decision endpoint requires sign-in; 5 failed logins lock the IP for 15 minutes.
- The webhook is **fail-closed**: it is disabled until `WEBHOOK_TOKEN` is set, and then only accepts posts carrying that secret.
- Real calls stay off until `ALLOW_REAL_CALLS=true` - credentials alone never place a call.

## How Decisions Work

- Aria's PASS/REJECT and scores are **suggestions from the AI screen**, shown as "AI suggestion".
- Shortlisting or rejecting a candidate is always a **human action** in the app. No score ever changes a decision on its own.
- Once a result is published it is **immutable**: a changed payload for the same call (a webhook retry with new data, for example) is stored as a pending update that you approve or keep current. Identical retries are ignored, and your decision is never reset by incoming data.

## Current Limitations

- With `DATABASE_URL` set, data survives restarts and redeploys. Without it (local JSON file), data survives restarts but not redeploys on hosts with an ephemeral filesystem.
- The backend serves the built frontend from the same URL, so `VITE_API_URL` is only needed when the API runs on a different origin.
- Real call success depends on Bolna credentials, agent configuration, credits, and phone routing, and requires `ALLOW_REAL_CALLS=true`.

## Demo Checklist

1. Start the app with `npm start`.
2. Add a candidate.
3. Go to Candidates.
4. Click **Call**.
5. Wait for call status updates.
6. Open Results to see the screening outcome.

For assignment demos where you do not want to dial a real number, set `MOCK_BOLNA_CALLS=true` and repeat the same flow.
