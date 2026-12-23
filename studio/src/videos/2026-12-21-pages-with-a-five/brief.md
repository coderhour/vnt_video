# Build brief: 2026-12-21-pages-with-a-five

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-171` (difficulty 5). Answer **34** (choice C, index 2).
Variant (402 digits, digit 4) answer **35**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, with a few `captions` overrides. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG and nothing is a length or area, so there is no off-scale concern. The only "proportion"
rule: the digit tape (below) before the pause shows ONLY the full 369 length, no segment split (the split hints at 159).

**Near-twins (publish spacing; keep visuals different):**
- `2026-10-30-page-digits` (digits = 2 × pages; finds the last page with a "count in groups" table). Our Step 1 is the same
  computation: do NOT use a group table. Use the **digit tape** below.
- `2026-11-29-printer-runs-out` (also ends at page 159; uses draining gauges / block bars) — no gauges, no block-bar chips.
- `2026-11-19-pages-sevens-vs-zeros` (same topic), `2026-11-12-complementary-counting` (Core Formula; worked example
  "three-digit numbers with at least one seven" — our Solution 2 uses the same idea on a different problem; don't copy its
  slot/choice-box visual, use the grid below).

Bank prompt (verbatim on the question card; the bank has no name, keep the card verbatim — "Trent" appears only in the
narration and as a small name tag on the intro book): "The pages of a book are numbered in order starting at \(1\), and the
page numbers use exactly \(369\) digits. How many of the page numbers have the digit \(5\) at least once?"
Choices (in this order): A 16, B 32, C 34, D 36, E 40.

Hook pattern: **direct challenge** to the viewer ("How fast can you find every page with a five from Trent's digit total?"). No size claim, no method named, no choice ruled out.

## Global rules
- **By ~8 s** the full question card AND the choice row (A–E chips, all five values) must be on screen: show the chips with
  the card on question L1 ("Hi, I'm Vantee."). Do NOT slide them in only when spoken on L4 (~20 s); on L4 just pulse each
  chip as its value is said.
- Never show **159** (or "last page" value, "60 pages", the tape split 9 | 180 | 180) before sol1-last L4–L6 where they're
  said. Never show **34**, a ✓, or a green C chip before sol1-lists L8. No 16 / 20 / 36 tallies, "two lists", "ones place",
  "tens place", or "overlap" anywhere in intro / question / asked / try1.
- Never show the variant's **170, 71, 17, 20 (variant), 44/144 or 35** before variant-answer. The variant and try2 cards
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears. Every spoken
  result stays on screen ≥ 2 s.
- Equations one per row, never chained: `16 + 20 = 36` then `36 − 2 = 34` (two rows). Same for `159 − 125 = 34`.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px. Use `\dfrac` if a fraction is ever written (`180 ÷ 3 = 60` is fine as is).
- Colours: ones-place list = primary green `#0cc281`; tens-place list = secondary violet `#7b61ff`; overlap cells
  (55, 155) striped green/violet with an amber ring; traps in error red `#ef4343`; the correct count in success `#21c45d`.
- Answer reveals (sol1-lists L8, variant-answer L6): chime at the END of the line.
- TTS: if `--check` drops "zero seven" or "zero zero" (sol2 L2/L4), reword minimally ("oh seven" is NOT ok; try "zero, seven")
  and list the change.

## Shared visual 1: the digit tape (Step 1, variant-answer)
A long horizontal bar, x 120 → 1800, y ≈ 300, height 70, rounded, light grey fill, label above it "369 digits".
Spending it: segments fill left to right in proportion to digits — 9 (1-digit pages, x 120→161), 180 (2-digit pages,
161→989), 180 (3-digit pages, 989→1800). Under each segment a label row. The third segment then splits into 60 small
3-cell bricks (draw ticks every 3 digits, ~13.5 px each; fine as a texture, the "×60" label carries the count).
Variant: same tape labelled "402 digits", segments 9 | 180 | 213 (213 → 71 bricks).

## Shared visual 2: the page grid (Solution 1, Solution 2, traps)
A hundred-chart style grid of pages 1–159: 16 rows (0–9, 10–19, …, 150–159) × 10 columns (ones digit 0–9), cell
~52 × 38 px, centered at x ≈ 600, top y ≈ 150 (fits to y ≈ 760). The cell for 0 is blank (not a page). Numbers 22 px
inside cells are texture; the counts that matter are shown big at the right (x ≈ 1150–1800) at ≥ 56 px.
Row labels left ("0s", "10s", … "150s"), column header "ones digit 0 … 9" on top.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: an open book (simple flat drawing), page corners showing a few page numbers (e.g. 7, 48, 103 — no 5s), a small
name tag "Trent" on the cover edge, and the digit tape below it labelled "369 digits" (one solid bar, no split). A "?"
badge hovers over the page corners. Numbers on screen: 369 (and the decorative page numbers).

### question, 4 lines
Book + tape shrink to the top-left; the full prompt card appears on L1 with the A–E choice chips under it (see the 8 s rule).
- L2: highlight "numbered in order starting at 1".
- L3: highlight "exactly 369 digits".
- L4: highlight "the digit 5 at least once"; pulse each chip as its value is said: 16, 32, 34, 36, 40.

### asked, 2 lines
Right panel "What we need" with two rows.
- L1: row 1 "Where does the book end?" (book icon + "last page = ?"); row 2 "Which pages show a 5?". No numbers.
- L2: a row "at least once = a single 5 anywhere is enough". No example pages (shown == said; and never 55 here, it
  would hint the overlap). Numbers: 5.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible, calm.

### sol1-last (chapter "Step 1: find the last page"), 6 lines
Digit tape centered at y ≈ 300, "369 digits" above it.
- L1: a "budget" coin-purse icon at the tape's left end; the tape's fill is "unspent" (light grey).
- L2: segment 1 fills (x 120→161, green-grey) with label "1–9: 9 × 1 = 9". Numbers: 1, 9, 1, 9.
- L3: segment 2 fills (161→989) with label "10–99: 90 × 2 = 180". Numbers: 10, 99, 90, 2, 180.
- L4: a row "9 + 180 = 189" under the first two segments; then the remaining part gets "369 − 189 = 180" (two rows,
  not chained). Numbers: 1, 99, 189, 180.
- L5: the remaining segment gets brick ticks every 3; row "180 ÷ 3 = 60". Numbers: 100, 3, 180, 3, 60.
- L6: the last brick lights up with a page tag "100 … 159"; badge "last page: 159". Numbers: 60, 100, 159.

### sol1-lists (chapter "Solution 1: two lists"), 8 lines
The page grid appears (pages 1–159).
- L1: a place-value chip "hundreds | tens | ones" above the grid; a "5" token hops into the ones slot, then the tens
  slot; the hundreds slot shows a fixed grey "1". Numbers: 5, 1.
- L2: column "ones digit 5" sweeps green top to bottom: cells 5, 15, 25, … 155 light up one by one (fast, ~0.15 s each).
  Numbers: 5, 15, 25, 155.
- L3: right side "ones digit 5: 16 pages" (green). Numbers: 5, 155, 10, 16.
- L4: rows "50s" and "150s" sweep violet left to right. Numbers: 5, 50, 59, 150, 159.
- L5: right side "tens digit 5: 2 × 10 = 20 pages" (violet). Numbers: 10, 20.
- L6: cells 55 and 155 flash amber (striped green/violet), with a "counted twice?" arrow; a tag "each = 1 page". Numbers: 55, 155, 1.
- L7: rows `16 + 20 = 36` then `36 − 2 = ?` (the "?" stays). Numbers: 16, 20, 36, 2.
- L8: "?" → **34**, big success-green badge "34 pages", choice chip C turns green with ✓. Chime at line end.

### sol2 (chapter "Solution 2: count the pages with no five"), 9 lines
Same grid, now the pages WITHOUT a 5 are the focus: pages with a 5 fade to light grey with a strike, the rest stay white.
- L1: title "Count the misses". No numbers.
- L2: rows 0s–90s outlined (pages 1–99); a chip "07 = page 7" (two-slot tile `0 | 7`). Numbers: 1, 99, 07, 7.
- L3: two slots "tens: 9 choices" "ones: 9 choices" (digits 0–9 with 5 crossed out); row `9 × 9 = 81`. Numbers: 5, 9, 9, 81.
- L4: the blank 0 cell highlights as "00 — not a page"; row `81 − 1 = 80` and badge "80 with no 5". Numbers: 00, 80, 5.
- L5: rows 100s–150s outlined; tens slot shows 0 1 2 3 4 (5 crossed); "5 choices". Numbers: 100, 159, 5, 0, 4, 5.
- L6: ones slot "9 choices"; row `5 × 9 = 45`. Numbers: 9, 5, 9, 45, 5.
- L7: row `80 + 45 = 125` "pages with no 5". Numbers: 80, 45, 125, 5.
- L8: row `159 − 125 = 34`, "Same answer!" green. Numbers: 159, 125, 34.
- L9: a tip card "Digit can hide in many places? Count the misses." No numbers.

### traps (chapter "Common traps"), 5 lines
Small grid at left (x ≈ 450), trap cards at right, red.
- L1: card "A · 16": only the ones column green; cells 52 and 158 pulse red "missed!". Numbers: 16, 5, 52, 158.
- L2: card "D · 36": `16 + 20 = 36`; cells 55, 155 show a "×2" tag. Numbers: 36, 55, 155.
- L3: under the D card: "36 = fives printed (55 and 155 have two each), not pages". Numbers: 36.
- L4: card "B · 32": a green "−2" tag on the ones-list count and a violet "−2" tag on the tens-list count
  ("overlap taken out from each list"), then the rows `2 + 2 = 4` and `36 − 4 = 32` (separate rows, never chained).
  Numbers: 32 (the 2, 4, 36 are shown as the working; keep them small).
- L5: card "E · 40": a ceiling line at 36 "both lists, no overlap removed = 36 max"; 40 sits above it. Numbers: 40, 36.

### variant (chapter "Your turn: 402 digits"), 2 lines
Card: "Another book's page numbers use exactly 402 digits. How many of its page numbers have the digit 4 at least once?"
A fresh tape labelled "402 digits" (no split). No choices.
- L1: Numbers: 402. L2: Numbers: 4.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, the variant card visible.

### variant-answer, 6 lines
- L1: tape 9 | 180 | rest; rows `402 − 189 = 213`. Numbers: 189, 213.
- L2: `213 ÷ 3 = 71`; tag "100 … 170", badge "last page: 170". Numbers: 213, 3, 71, 170.
- L3: a compact grid for 1–170 (17 rows + the single cell 170): column 4 sweeps green; "ones digit 4: 17". Numbers: 4, 14, 164, 17.
- L4: rows 40s and 140s sweep violet; "tens digit 4: 20". Numbers: 40, 49, 140, 149, 20.
- L5: cells 44, 144 amber; rows `17 + 20 = 37` then `37 − 2 = ?`. Numbers: 44, 144, 17, 20, 2.
- L6: "?" → **35**, green badge. Chime at line end.

### recap (chapter "Recap"), 2 lines, hold 2.0 (keep it: the chapter needs ≥ 10 s)
- L1: two-step card: "1. Spend the digits → last page" "2. Count each place, remove the overlap once".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Catch you later!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Hunt the Fives"** (3 words, no title words). Figure: the open book, big, page
corners showing 15, 52, 150 with the 5s in green, and a "369 digits" tape tag. No answer, no choices, no 34/159.

## Title + thumb pairs (picked: 1)
1. `369 Digits: Which Pages Show a 5? | AMC 8 Counting` (50) / "Hunt the Fives"
2. `Only 369 Digits: How Many Pages Have a 5? | AMC 8 Counting` (59) / "Find Every Five"
3. `Pages With a 5 in a 369-Digit Book | AMC 8 Counting` (51) / "Spot the Fives"
4. `A Book Printed With 369 Digits: Find the 5s | AMC 8 Counting` (60) / "Where's the End?"
5. `369 Digits, Then Count the 5s | AMC 8 Counting` (46) / "Page Hunt"
Pick 1 over 2: shorter, the hook reads whole in ~33 chars and keeps the number up front; 2 opens like a "How many" title.
