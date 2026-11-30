# Build brief: 2026-11-29-marble-gift-ratio

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-157` (difficulty 5). Answer **209** (choice D,
index 3). Variant (Gus/Hana stickers 5:4, gift fewer than 30, then 1:2) answer **126**.
`narration.json` (50 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (plus a few `captions` overrides). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No bank figure.** Ratio word problem. Visuals: two marble jars (pre-pause), then a bar model (Ella's bar / Finn's bar
cut into equal parts), equation rows and choice chips. Nothing is a measured length, so no to-scale risk; the jar fills are
schematic (see intro).

Bank prompt (verbatim on the question card): "Ella and Finn had marbles in the ratio \(7:4\). Ella gave Finn fewer than
\(40\) marbles, and then the ratio of Ella's marbles to Finn's was \(5:6\). What is the largest possible total number of
marbles?"
Choices (in this order, lettered A–E): 176, 187, 198, 209, 220.

Hook pattern: **real-world setup** ("Ella hands Finn some marbles, and suddenly Finn is ahead. How many marbles, at most?").
Not trap-first on purpose: the tempting trap 220 is the choice right next to the answer. The hook makes no size claim,
rules out no choice and names no method.

## Global rules
- **Full question card AND the A–E choice row on screen by ~8 s** (by question L2 at the latest; chips can highlight
  one by one as L4 reads them, but they are visible from the start of the question scene).
- Never show 209, a ✓ on D, "19", "k ≤ 19", "2k", "11k", "11 parts" or any bar model before sol1-cap L4 / sol1 (the bar
  model and k first appear in sol1-parts). Pre-pause scenes (intro, question, asked, try1) show only: the jars, the ratio
  tags 7 : 4 and 5 : 6, the gift tag "fewer than 40", the prompt and the choices. No "11", no "same total" text.
- The answer 209 first appears as text on sol1-cap L4 ("Two hundred nine!", its own line): big green `209`, D chip turns
  green with ✓, chime at line end. L3 shows `11 × 19 = ?` (the "?" swaps to 209 on L4).
- Never show the variant's answer 126, "14", "3 : 6" or "9 parts" before variant-answer. The variant and try2 cards show
  only the variant question (no choices). 126 first appears on variant-answer L6 (its own line), chime at line end.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction. Write ratios
  as `7 : 4` (spaced colon).
- Trap cards use error red `#ef4343`; the correct answer success `#21c45d`. Ella = primary `#0cc281`, Finn = secondary
  `#7b61ff` (bars, jars, labels) throughout; the gift (moved parts) = amber `#f5a623`.
- Strike only false statements: in traps, 176/187/198 are TRUE possible totals: no strike, mark them "works, but smaller"
  (grey ✓). 220 is struck (its gift breaks the rule).

## Shared visual: the bar model (from sol1-parts on)
Two horizontal bars, left-aligned at x = 360, part width 110 px, height 90 px, 8 px gap between rows:
- Ella (y ≈ 300): 7 parts → x 360–1130. Finn (y ≈ 420): 4 parts → x 360–800. Each part a rounded cell with a small "k".
- After the gift: Ella 5 parts (x 360–910), Finn 6 parts (x 360–1020). Animate the gift as Ella's last 2 cells (amber)
  sliding down onto the end of Finn's bar. Both "before" and "after" have 11 cells: equal cell width keeps it honest.
Variant bars: Gus 5 parts / Hana 4 parts → Gus 3 / Hana 6 (same cell size, 9 cells each).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: two glass jars side by side (Ella left, Finn right, names under them) full of loose marbles, schematic fills:
Ella 70 %, Finn 40 % of jar height, tag `7 : 4` between them. On "hands Finn some marbles" a small handful (amber) arcs
from Ella's jar to Finn's; fills tween to 50 % / 60 % and the tag becomes `5 : 6`. "Finn is ahead" → a small crown/arrow
on Finn's jar. Don't draw 7 and 4 marbles (that would hint parts): many small marbles, uncountable. Numbers: 7, 4, 5, 6
(on the tags only; L1 says none, so keep the tags small and secondary). "How many marbles, at most?" → a "?" badge.

### question, 4 lines
Jars shrink to the top-left (scale 0.5). Full prompt card + the A–E choice row appear at L1 ("Hi, I'm Vantee.").
- L2: highlight "ratio 7:4" on the card. Numbers: 7, 4.
- L3: highlight "fewer than 40" (amber) and "5:6". Numbers: 40, 5, 6.
- L4: highlight "largest possible total"; chips pulse in turn as read: 176, 187, 198, 209, 220.

### asked, 2 lines
"What we know" panel:
- L1: row "Marbles only move Ella → Finn. None lost, none added." (an arrow between the mini jars). No numbers.
- L2: row "Goal: the biggest total" + row "gift < 40" (amber). Numbers: 40.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-parts (chapter "Solution 1: count the parts"), 3 lines
- L1: the bar model "before": Ella's 7 cells, then Finn's 4 cells, built cell by cell. Labels "7 parts", "4 parts".
  Numbers: 7, 4.
- L2: tag `7 : 4` with note "can't be simplified" and each cell gets "k" (one cell zooms: "k marbles"). Numbers: 7, 4.
- L3: bracket over both bars: `7 + 4 = 11 parts`, row `total = 11k`. Numbers: 7, 4, 11.

### sol1-fixed, 5 lines
- L1: a "total stays the same" lock badge on the `total = 11k` row. No numbers.
- L2: the "after" bars (below the before bars, or morph in place with a ghost of "before"): Ella 5 cells, Finn 6 cells;
  `5 + 6 = 11 parts` (motion beat on "eleven parts again!"). Numbers: 5, 6, 11.
- L3: row "same total, same 11 parts → each part is still k". Numbers: 11.
- L4: Ella's last 2 cells turn amber and slide to Finn: row `7 − 5 = 2 parts`. Numbers: 7, 5, 2.
- L5: Finn's bar: `6 − 4 = 2 parts` ✓ (green). Numbers: 4, 6, 2.

### sol1-cap, 4 lines
- L1: row `gift = 2k < 40` (amber). Numbers: 2, 40.
- L2: row `k < 20` → `k = 19` (biggest whole number). Numbers: 20, 19.
- L3: row `total = 11k = 11 × 19 = ?`. Numbers: 11, 19.
- L4: "?" → big green **209**; D chip ✓, chime at the end. Numbers: 209.

### sol1-check, 3 lines
Bars with numbers inside instead of "k".
- L1: `Ella: 7 × 19 = 133`, `Finn: 4 × 19 = 76`. Numbers: 7, 19, 133, 4, 76.
- L2: amber `gift: 2 × 19 = 38 < 40` ✓. Numbers: 2, 19, 38, 40.
- L3: `133 − 38 = 95`, `76 + 38 = 114`; then `95 : 114 = 5 : 6` with "÷ 19" arrows. Numbers: 95, 114, 19, 5, 6
  (133, 76, 38 already shown).

### sol2 (chapter "Solution 2: test from the top"), 6 lines
Choice row large across the top; a pointer starts at E.
- L1: pointer on E (220), "start with the biggest". No new numbers.
- L2: all five chips get a small "÷ 11 ✓" tag; then E: `220 ÷ 11 = 20` per part. Numbers: 11, 220, 20.
- L3: `Ella: 7 × 20 = 140` → `after: 5 × 20 = 100`. Numbers: 7, 140, 5, 6, 100 (5 : 6 tag, 20 shown).
- L4: amber `gift = 140 − 100 = 40`, then red `40 < 40?` ✗ and E chip struck. Numbers: 40.
- L5: pointer to D: `209 ÷ 11 = 19`, `gift = 2 × 19 = 38` ✓ green. Numbers: 209, 19, 2, 38.
- L6: "When to use it" pill: "asks for the largest + choices given → test from the top". No numbers.

### traps (chapter "Common traps"), 6 lines
- L1–L3 (E, 220): red card. L1: chip E 220. L2: row `2k ≤ 40 → k = 20` (red "≤" highlighted) → `11 × 20 = 220`.
  Numbers L2: 40, 20. L3: number line 36…40 with "fewer than 40 → at most 39" and 40 struck red; struck `220`.
  Numbers L3: 40, 39.
- L4–L6 (A, B, C): grey "works, but smaller" card. L4: chips A, B, C get grey ✓ (values 176, 187, 198 already on the
  chips). L5: rows `176 = 11 × 16 → gift 32`, `187 = 11 × 17 → gift 34`, `198 = 11 × 18 → gift 36`. Numbers: 11, 16, 17,
  18, 32, 34, 36. L6: `19 > 18` and the D chip green "largest". Numbers: 19 (18 shown).

### variant (chapter "Your turn: a new ratio"), 3 lines
Two sticker jars (Gus, Hana) with tags `5 : 4` → `1 : 2`, gift tag "fewer than 30". L1: 5, 4. L2: 30, 1, 2. L3: "Largest
total?" No bars, no choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "New ratio: the answer"), 7 lines
- L1: `5 + 4 = 9 parts` vs `1 + 2 = 3 parts`, red ≠. Numbers: 5, 4, 9, 1, 2, 3.
- L2: `1 : 2 = 3 : 6` (×3 arrows), `3 + 6 = 9 parts` ✓. Numbers: 1, 2, 3, 6, 9.
- L3: variant bars Gus 5 → 3 cells, 2 amber cells slide to Hana. Numbers: 5, 3, 2.
- L4: `2k < 30 → k < 15 → k = 14`. Numbers: 2, 30, 15, 14.
- L5: `total = 9 × 14 = ?`. Numbers: 9, 14.
- L6: big green **126** (chime at line end). Numbers: 126.
- L7: `Gus: 70 − 28 = 42`, `Hana: 56 + 28 = 84`, `42 : 84 = 1 : 2` ✓. Numbers: 70, 28, 42, 84, 1, 2. (56 is shown
  but not spoken: show Hana's row as `Hana ends with 84` only, no 56, to keep shown == said.)

### recap (chapter "Recap"), 4 lines
- L1: card "Find what never changes: the total." No numbers.
- L2: card "Write both ratios with the same number of parts → the gift is a count of parts." No numbers.
- L3: card "Use the limit on the gift → the biggest part size." No numbers.
- L4: `<SignOff start={at(scene, 3, 0.1)} text="Mind the limit!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Under 40 Given"** (amber "40"). Figure: the two jars, Ella (green) → Finn (purple)
with an amber handful arcing between them, tags `7 : 4` → `5 : 6`. Never 209, no choice row, no bars, no "11".

## Title + thumb pairs (picked: 1)
1. `7:4 Becomes 5:6: Biggest Total? | AMC 8 Ratio Problem` / "Under 40 Given" ← picked
2. `One Gift Flips 7:4 to 5:6. How Many Marbles? | AMC 8 Ratios` / "Finn Pulls Ahead"
3. `Ella Gives Finn Marbles: How Many, Tops? | AMC 8 Ratios` / "7:4 → 5:6?"
4. `7:4 to 5:6, Under 40 Moved: Max Total? | AMC 8 Ratios` / "Biggest Jar?"
5. `Ella and Finn: 7:4 Becomes 5:6. Max Total? | AMC 8 Ratio Problem` (64, too long) / "One Handful"
Why 1 beat 2: numbers first, the ask ("biggest total") reads in 32 chars, and it ends with the search words "AMC 8 Ratio
Problem"; 2 says "how many" without the "largest" that makes the puzzle. Query test: "AMC 8 ratio problem", "ratio 7:4
to 5:6 marbles", "largest possible total ratio" → ratio / 7:4 / 5:6 / marbles / largest total are in the title or the
first description lines.

## meta.json — written at videos/2026-11-29-marble-gift-ratio/meta.json (builder adds chapters).
