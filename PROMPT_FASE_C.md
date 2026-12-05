Phase B approved — great work. Apply these fixes, then continue with Phase C and
Phase D exactly as described in PROMPT_ANTIGRAVITY.md (no extra stop between C and D).

## Fixes to apply
1. Top command bar button: use Tomato (primary action color), not Cobalt.
   Cobalt is reserved for the Tugas module only.
2. Deadline urgency chip ("Besok 23:59"): don't use Tomato (that's Lentera's accent).
   Add a dedicated urgency style token (--urgent): Espresso fill, Milk Cream text,
   small Mustard clock icon; overdue = same chip with a pulsing dot.
3. Health card: no jargon. "2/3 GAS OK" → "2 dari 3 sistem lancar" and name the one
   with a problem (e.g. "Bot jadwal belum jalan sejak 07:00").
4. Dark mode: sticker shadows are almost invisible. Give cards a slightly lighter
   border (#5A4232) and use #160E09 shadows so cards still separate from the background.
5. Beranda: when "Butuh kamu" has items, show a compact preview card right below the
   command bar (top 2 items + "Lihat semua 3"), styled as a Mustard-tinted sticker.
6. Kotak perintah: route chips in ONE horizontally scrollable row (no wrapping).
7. Saldo card when revealed: show NT$ and Rp as two separate lines (mock both).

## Phase C additions
- Desktop layout (>=1024px): floating vertical rail on the left, Beranda as a
  2-column grid (left: saldo + Butuh kamu + Jadwal; right: Tugas + Lentera + Kesehatan).
- Keep every motion rule from PROMPT_FASE_B.md as CSS in tokens.css + index.html
  (sticker press, bounce release, success burst, checkbox pop, progress wiggle,
  sliding mustard pill, hide-on-scroll bar, collapsing command button,
  prefers-reduced-motion fallbacks).
- All data must come from mock-data.json through ONE function (e.g. loadData()),
  so it can later be swapped for my real backends without touching the UI.
- Keep it a static site: index.html + tokens.css + mock-data.json (+ optional
  app.js). No framework, no build step.

## Phase D
Screenshots of all 7 screens at 375px and 1280px, light and dark, saved in
screenshots/ and committed on branch desain-hub. Then write a short REPORT.md:
what was built, the contrast check results, and any open questions.
