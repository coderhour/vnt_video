# Build brief: 2026-12-01-five-in-a-row-lcm

AMC 10-style explainer, question `amc_practice_amc10_number_theory_template:c2-051` (difficulty 5). Answer **16**
(choice B, index 1). Variant (same five numbers, n from 1 to 150, product = 12 × LCM) answer **26**. App-first:
`meta.json` has `"mp4": "pending"`; replace its `CHAPTERS` placeholder line with the tts.py chapter list.
`narration.json` (60 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, list
every reworded line). `caption_digits` is on; `captions` overrides the lines with maths. Line numbers below are 1-based
within each scene (`at()` is 0-indexed). Coordinates: px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "For how many integers \(n\) with \(1 \le n \le 100\) is
\(n(n+1)(n+2)(n+3)(n+4)\) equal to \(24\) times \(\operatorname{lcm}(n, n+1, n+2, n+3, n+4)\)?" Choices A–E: 8, 16, 17, 25, 33.

Hook pattern: **surprise** (assigned; fits: 8·9·10·11·12 = 95040 = 24 × 3960 exactly, true and checkable). It shows one
working n (8), not the count. Sign-off: `<SignOff start={at(recap, 1, 0.1)} text="See you at the next one!" />`.
Title: "Five in a Row: Product = 24 × LCM? | AMC 10 Number Theory" (57 chars).
Thumb hook: **"Which n Work?"** (shares no word with the title).
Pairs considered: (1) "Five in a Row: Product = 24 × LCM? | AMC 10 Number Theory" / "Which n Work?" (chosen);
(2) "Product vs LCM: The Hidden 24 | AMC 10 Number Theory" / "Five in a Row?"; (3) "n(n+1)…(n+4) = 24·LCM? | AMC 10
Number Theory" / "Count the Extras"; (4) "8×9×10×11×12 Is 24 × the LCM! | AMC 10 Number Theory" / "Who Else?";
(5) "Think It's 25? Five Numbers and the LCM | AMC 10 Number Theory" / "Not Every 4th!". Chosen beat (4) because "five in a
row / product / LCM" are the words people search and it stays under 60; (4)'s long digit string is a smear on phones.

## Visual vocabulary
- **Number tiles**: five rounded squares 170 × 130, white fill, 4 px border `#333`, number at 64 px, centred on
  y = 380 at x = 560, 760, 960, 1160, 1360 (equal steps; nothing else implied by spacing). Label above at 40 px grey:
  `n`, `n+1`, … `n+4` when generic.
- **Prime chips**: small circles r = 22 under a tile, stacked downward from y = 480, step 52, digit "2" (secondary
  `#7b61ff` fill, white digit) or "3" (primary `#0cc281`). Other primes (5, 7, 11, 13 …) grey `#9ca3af` chips.
- **Kept vs extra**: the LCM's kept chips (the tallest stack of each prime) get a gold ring `#f59e0b` + tag "LCM keeps";
  every other chip of that prime gets a dashed outline ("extra"), then slides to an "Extras" tray on the
  right (x 1500–1860, y 300–700) where they multiply up: `2·2·2 = 8`, `× 3 = 24`.
- **Rows of twelve** (sol2, variant): a 12-column grid of cells 120 × 62, x from 180 (col 1 centre 240, step 125 →
  col 12 centre 1615), rows from y = 230 with step 66 (9 rows fit to y ≈ 760 for 1..108; for the variant draw rows 1–2,
  a "⋮" row, and the last two rows 133–144, 145–150 only, so it fits above 860). Column headers 1–12 at 40 px.
  Winners fill success `#21c45d` (white digit); fails stay white; a fail being explained flashes red `#ef4343`.

## Scenes
- **intro** (L1): tiles 8 9 10 11 12 on screen from frame 0, then the row `8·9·10·11·12 = 95040` (KaTeX 60 px, y = 600)
  and on "EXACTLY twenty-four times their LCM" `= 24 × 3960` with `lcm = 3960` small under it. L2: a big "?" pops over
  a generic tile row label `n … n+4`. No answer anywhere.
- **question**: full question card (prompt + 5 choice chips 8, 16, 17, 25, 33) by ~8 s. L3 "Hi, I'm Vantee." no visual change.
- **asked**: L1 the five generic tiles `n … n+4` with a "×" between them → "product"; next to it `lcm(…)`. L2 the goal
  `product = 24 × lcm`, highlight (Mark) "24", and a counter chip "n = 1 … 100: how many?".
- **try1**: pause card, `<Countdown seconds={5}>`, question still visible.
- **sol1-idea**: L1–3 small demo panel: "LCM keeps the biggest power", "product keeps every copy", "ratio = extras"
  (three short text rows, left x = 140, y = 220/290/360, 48 px). L4 tiles 8–12 with chips: 8 → 2,2,2; 9 → 3,3; 10 → 2,5;
  11 → 11; 12 → 2,2,3. Grow the 2-chips on L4 in order 8, 10, 12. L5: 8's three 2s get gold rings ("LCM keeps"),
  10's one 2 and 12's two 2s slide to the Extras tray: `2·2·2 = 8`. L6: 9's two 3s gold, 12's one 3 slides over:
  tray now `8 × 3`. L7: 5 and 11 chips get gold (alone, kept), tray resolves `= 24` with the one strong beat (chime at line end).
- **sol1-big**: L1–2 five generic slots n … n+4 (width 4 gap between ends, label "span 4"), and a ruler of multiples of p
  with tick marks 5 apart sliding along: at most one tick ever inside the window (step it slot to slot, not a smooth
  tween). L3: grey chips crossed out; text "only 2s and 3s matter".
- **sol1-three**: generic five slots. L1 two placements: tick slot 1 & 4, or slot 2 & 5 (two 3-multiples) vs only slot 3.
  L2 "3 apart → not both multiples of 9" (show `9 ∤ both`, e.g. 9 and 12 as an example: 9 has two 3s, 12 one).
  L3 one 3-chip slides to the tray: "extra = 3". L4 highlight slot 3 (`n+2`) red-ish outline: only one multiple, "extra = 1".
  L5 highlight slots 1&4 then 2&5 in green: "extra = 3".
- **sol1-two**: three small panels in a column (y = 230, 430, 630), each with five slots; evens shaded.
  L2–3 panel "n odd": evens at slots 2, 4; one gets a single 2-chip, tray "2" (red "too small").
  L4–6 panel "4 | n": evens slots 1, 3, 5; slot 3 has exactly one 2; slots 1 and 5: one shows `4 but not 8` (two chips),
  the other gold "≥ 3 twos, LCM keeps". Tray `4 × 2 = 8` in green on L6.
  L7–8 panel "n even, 4 ∤ n": slots 1 and 5 one chip each, slot 3 gold (kept); tray `2 × 2 = 4` red "too small".
- **sol1-count**: L1 rule card: `4 | n` and `3 ∤ (n+2)` (KaTeX 60 px, centre). L2 the list `4, 8, 12, …, 100` → "25".
  L3–4 strike through `4, 16, 28, …, 100` (step 12) in red → "9". L5 `25 − 9 = 16`, choice B chip glows green + chime at line end.
- **sol2-rows**: L1–2 build the 12-column grid row by row (rows 1–12, 13–24, … up to 97–100: 9 rows; last row partial,
  4 cells). L3 in row 1, cells 8 and 12 go green. L4 cell 4 flashes red with `4 + 2 = 6` above it. L5 columns 8 and 12
  fill green down rows 1–8 (step row by row, ghost counter "×2 per row"). L6 `8 × 2 = 16` at right. L7 row 9 (97–100)
  outlined; columns 1–4 grey "no winners" (100 is in column 4, same as 4: fails). L8 big "16" again.
- **traps**: four red trap cards stacked (x 140–1780), each with its arithmetic:
  A: "only multiples of 12" → `12, 24, …, 96` = **8** (L1–2; show 8, 20, 32 in green as missed);
  C: "used n+2 instead of n+1" → `0 mod 12: 8` + `4 mod 12: 9` = `8 + 9 = 17`, chips 4, 16 red "sneak in", 8, 20 "drop out" (L3–4);
  D: "every multiple of 4" → **25** (L5); E: "only multiples of 3" → `100 ÷ 3 → 33` (L6, worded as "what you'd get").
- **variant**: card "n = 1 … 150, product = 12 × lcm. How many n?" (L1).
- **try2**: pause card `<Countdown seconds={5}>`, variant card visible.
- **var-sol**: L1 `12 = 4 × 3`, rule `3 ∤ (n+2)`. L2 `n even, 4 ∤ n`. L3 row 1 of the grid: cells 2, 6 green, 10 red
  `10 + 2 = 12`. L4 compressed grid (rows 1–2, ⋮, row 133–144): columns 2 and 6 green, `12 × 2 = 24`. L5 last partial row
  145–150 outlined. L6 cells 146 and 150 green, `24 + 2 = 26`, answer badge "26" (chime at line end).
- **recap**: key-idea card: "product ÷ lcm = the extra prime copies" + small example tray `2·2·2 × 3 = 24`. L2 SignOff.

## Thumb (`Thumb`, 1280×720, ThumbFrame, chip "AMC 10 Practice")
Hook "Which n Work?" at 96 px (primary/ink). Figure: the five generic tiles `n  n+1  n+2  n+3  n+4` big, with a `×` between
each and below them `= 24 × LCM` with "24" in the secondary colour; a few 2/3 prime chips under the tiles as decoration.
No 16, no choice row, no captions.
