Phase A feedback — my choice: base on Direction 2 "Buku Taipei", pushed toward MY
personal style below. Then do Phase B, light AND dark.

## 1. My style (non-negotiable)
Bold and playful, warm milk-cream base with strong contrasting accents, serif
headings + sans-serif body. It should feel fun to open every day, not corporate.

Palette (use these exact roles):
- Background "Milk Cream" #FAF3E3 (keep the subtle dot-paper texture from Dir 2)
- Card "Latte Foam" #F1E4C8, card alt #FFFBF2
- Text "Espresso" #2B1E16, secondary "Mocha" #6B5444, borders "Toasted Oat" #D9C7A3
- Accents: Tomato Pop #FF5A36, Mustard #FFC23D, Cobalt #2F5BFF, Matcha #8CC26B
- Never pure white #FFFFFF or pure black #000000.
Module accents: Lentera = Tomato, Tugas = Cobalt, Keuangan = Mustard, Jadwal = Matcha.
Check every text/background pair for WCAG AA; darken an accent for text if needed.

Typography: Fraunces (900, with an italic accent word, e.g. the greeting) for headings
and big numbers; Plus Jakarta Sans (500/700) for everything else.

Shapes & details:
- 2px Espresso borders + offset "sticker" shadows (4px 4px 0 #2B1E16), no blurry shadows.
- Card radius 20–24px; buttons and chips as pills.
- Keep Dir 2's dashed-outline chips, but fill them with the module accent tint.
- Balance card is the hero: a Tomato block, slightly tilted (about -1deg), big
  Fraunces number (hidden as dots until tapped).
- Header: no dark navy bar. Cream header with a personal greeting
  ("Selamat malam, Hafidz" with one word in Fraunces italic Tomato).
- Small doodle-style touches are welcome (a tiny lighthouse beam, stars, sparkles),
  but content readability comes first.

Dark mode: borrow the mood of Direction 3 "Kopi malam" but in my palette:
background Espresso #2B1E16, cards #3A2A20, text Milk Cream, same accents
(adjusted for contrast), borders and sticker shadows in a dark brown instead of black.

## 2. Button & press animation (important — I asked for this before)
All buttons, tappable chips/cards, and the bottom bar use a "sticker press":
- Rest: 2px Espresso border + offset shadow 4px 4px 0 #2B1E16.
- Hover (desktop): lift slightly — translate(-1px,-1px), shadow grows to 5px 5px 0.
- Press (pointerdown): the sticker sinks INTO its shadow — translate(4px,4px),
  shadow 0 0 0, plus a tiny squish scale(0.97). Duration ~80ms.
- Release: springs back with a playful overshoot bounce
  (cubic-bezier(.34,1.56,.64,1), ~280ms), slightly past rest, then settles.
- Primary "Kirim" button: on success, a quick pop (scale 1 → 1.08 → 1) and a small
  burst of 4–6 sparkle/confetti dots in the module accent color.
- Checkbox: check mark pops in with the same overshoot; to-do text strikes through
  with a left-to-right line animation.
- Progress bars fill with a small wiggle at the end.
- Toggles (theme, Mode ujian): knob slides with the same bounce easing.
- Use transform/opacity only (no layout shifts). With prefers-reduced-motion:
  no movement, only a color/shadow change on press.
Define reusable tokens in tokens.css (--ease-bounce, --dur-press, --dur-release,
--shadow-sticker, --shadow-sticker-hover) and document them in DESIGN.md.

## 3. Floating bottom bar (like my Lentera dashboard)
Replace the full-width bottom nav with a FLOATING PILL bar:
- Detached from the screen edges: ~12px from left/right/bottom, plus
  env(safe-area-inset-bottom). Content scrolls underneath; add bottom padding so
  the last card is never hidden.
- Sticker style: Latte Foam fill, 2px Espresso border, offset shadow, fully rounded.
  Dark mode: #3A2A20 fill, dark-brown shadow.
- 5 items: Hari ini · Butuh kamu (badge count) · [Perintah] · Lentera · Lainnya.
  The middle "Perintah" is a raised round Tomato button sitting slightly above the
  bar; it opens Kotak perintah as a bottom sheet.
- Active tab: a Mustard pill highlight that SLIDES between items with the bounce
  easing; the active icon does a small hop. On small screens show icons + only the
  active label; on wider screens show all labels.
- Hides by sliding down when I scroll down; reappears when I scroll up or stop.
- On Beranda, the top command input collapses into the floating "Perintah" button
  once it scrolls out of view.
- Desktop (>=1024px): the same pill floats as a vertical rail on the left.
- Tap targets >=44px; with prefers-reduced-motion: no slide/hop, just fade.

## 4. Fix the mock data (use my real life)
- Classes: Basic Electricity, Program Design (C++), English, Mandarin,
  Introduction to Computer Science.
- Assignment example: "HW4 Filter Op-Amp (Tinkercad)" — Basic Electricity.
- Lentera examples: faceless fact/story videos for channel "Rajar"
  (e.g. "Kenapa Listrik Bisa Nyetrum?").
- Money in NT$ and Rupiah. Update mock-data.json accordingly.

## 5. Deliver (Phase B)
Image mockups saved in mockups/phase-b/ and committed on branch desain-hub:
1. Beranda — light
2. Beranda — dark
3. Kotak perintah (bottom sheet open) — light
4. Kotak perintah — dark
5. Beranda mid-scroll — floating bar hidden, command collapsed into the Perintah button
6. Button states sheet — rest / hover / pressed for one button, plus the active
   tab highlight on the floating bar
>>> STOP and wait for my approval before Phase C.
