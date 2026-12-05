You are the lead product designer for my personal "hub" app. You are free to propose
completely new visual styles. Work in phases and STOP for my approval where marked.

## Context (what already exists — don't rebuild these)
I'm a university student (Taiwan, Indonesian speaker) with three personal systems,
all built as mobile-first PWAs on GitHub Pages + Google Apps Script backends:
1. Lentera — AI agent "office" that produces faceless animated videos for my
   YouTube/TikTok channel "Rajar" (research → script → voice → render on my laptop).
2. AI Study Team — multi-model AI team that helps with my university assignments
   (Director, Researcher, Writer, Verifier, QC, Tutor), results on web + LINE.
3. Personal dashboard — finance (NT$ and Rupiah), schedule, and to-do, fed by LINE bots.
The hub will sit above all three: one app, one lock, one place to see my day and
send commands. Working name "Mercusuar" (lighthouse over the "lanterns") — you may
propose better names.

Existing styles, for reference only (you do NOT have to follow them):
- Lentera: cream #FAF3E3 + espresso #2B1E16, tomato/mustard accents, Fraunces +
  Plus Jakarta Sans, thick borders, offset "sticker" shadows.
- AI Study Team: "Permen warung" — cream, candy red #C8261A, yellow, Bricolage
  Grotesque + Rubik.

## Screens to design
1. Lock screen (biometric unlock, one tap).
2. Beranda "Hari ini": today's classes, to-dos, nearest assignment deadlines with
   countdown + team status, Lentera videos in progress + latest finished video,
   balance (HIDDEN by default, tap to reveal), today's spending, laptop worker
   online/offline.
3. Kotak perintah: one input; as I type, show a chip predicting where it goes
   (Tugas / Video / Uang / Jadwal / To-do) that I can change before sending.
4. Kotak masuk "Butuh kamu": everything waiting on me (questions from the study
   Director, videos that failed QC, renders waiting for the laptop).
5. Module tabs: Tugas, Lentera, Keuangan, Jadwal — summary views with a link
   "Buka aplikasi lengkap".
6. Kesehatan sistem: last run per backend, free-AI quota per provider, last error.
7. Pengaturan: connection per backend (URL + token fields), biometric lock,
   light/dark/auto theme, "Mode ujian" (focus mode).
Each module should get its own accent color inside one shared system.

## Requirements
- Mobile-first (375px), also good on desktop (1280px). Light AND dark mode.
- Vanilla HTML/CSS/JS, single index.html + tokens.css, no framework, no build step
  (must run on GitHub Pages as-is). Max 2 Google Fonts families. Inline SVG icons.
- Accessibility: WCAG AA contrast (4.5:1 text), visible focus, tap targets >=44px,
  respect prefers-reduced-motion.
- UI copy in casual Indonesian (e.g. "Hari ini", "Butuh kamu", "Lagi dikerjain").
- Use ONLY mock data from mock-data.json (schema below). No real data, keys, or
  network calls to my backends.
- Avoid generic "AI app" looks (purple gradients, glassmorphism, neon glow) unless
  you can justify it for this specific user. Make it feel personal and fun to open
  daily.

## Mock data schema (create mock-data.json with realistic sample values)
{
  "today": {"date": "...", "classes": [{"time","course","room"}],
            "todos": [{"title","done","due"}]},
  "tugas": [{"id","title","course","deadline","status":
             "queued|working|needs_answer|done|failed","qc","progress"}],
  "lentera": {"queue": [{"title","stage","progress"}],
              "latest": {"title","duration","thumbnail"}},
  "keuangan": {"saldo_twd","saldo_idr","spent_today_twd","locked": true},
  "jadwal": [{"start","end","title","source"}],
  "inbox": [{"source","text","action"}],
  "system": {"worker_online","worker_last_seen",
             "backends": [{"name","ok","last_run"}],
             "quota": [{"provider","used","limit"}]}
}

## Phases
A) Propose 4 clearly different style directions as IMAGE mockups of the Beranda
   screen (same content in all four), each with a name, palette, fonts, and a
   one-line "why it fits me". At least one should not be cream-based.
   >>> STOP and wait for my choice or my comments on the images.
B) Refine the chosen direction from my comments (I may mix: "colors of 2, shapes
   of 4"). Show Beranda + Kotak perintah mockups.
   >>> STOP and wait for approval.
C) Build: DESIGN.md (palette with hex + roles, type scale, spacing, radius,
   shadows, motion, components, do/don't), tokens.css (CSS variables for light +
   dark), and a clickable prototype index.html covering all 7 screens using
   mock-data.json. Check contrast of every text/background pair and list results.
D) Verify in the browser: screenshots of every screen at 375px and 1280px, light
   and dark. Report what you built and any open questions.

## Rules
- Work only inside this folder. Use git: commit on the branch "desain-hub"
  (already created), never push to main, never touch other projects, backends,
  or secret files.
- Ask me before installing anything or creating accounts.
