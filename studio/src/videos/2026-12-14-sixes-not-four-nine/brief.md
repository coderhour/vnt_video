# Build brief: 2026-12-14-sixes-not-four-nine

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-825` (difficulty 5). Answer **50** (choice B,
index 1). Variant (1 to 250, multiples of 5 but neither 2 nor 3) answer **17**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-10-30-multiples-of-4-6-9`** (same numbers 4, 6, 9, but a union count up to 1000 with a Venn diagram).
Keep visuals different: **no Venn diagram anywhere**. This video uses a locker-code motif, number tiles that get crossed
out, and a repeating 36-cell strip. Space the two apart when publishing.

**No figure.** The bank has no SVG; nothing is drawn to scale, so there is no off-scale concern. The 25 blocks in sol2 are
drawn as 25 equal cells of one bar (no lengths labelled).

Bank prompt (verbatim on the question card): "How many three-digit numbers are multiples of \(6\) but multiples of neither
\(4\) nor \(9\)?"  Choices (in this order): A 25, B 50, C 75, D 100, E 150.

Hook pattern: **real-world setup** (one story line about Lars's locker code, then the question). No size claim, no method,
rules out no choice.

## Global rules
- The full question card AND the A–E choice row must be on screen by ~8 s (show both from the start of `question` L1, before
  the voice reads them).
- Never show 50 as a result, a ✓ on chip B, or "50 multiples of 18" before sol1-answer L2. (50 appears only as choice chip B
  until then.) The count of multiples of 18 (50) first appears in traps L1.
- Pre-pause scenes (intro, question, asked, try1) show no 12, 18, 36, 2, 25-as-result, "add back" or any hint of method.
- Never show the variant's answer 17, nor 16 / 8 / "add back" for the variant, before variant-answer. Variant and try2
  cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Never write a chained false equation. Write divisions as "999 ÷ 12 → 83" or "12 fits 83 times", never "999 ÷ 12 = 83".
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880; `\dfrac` only (never `\tfrac`). No "mod", no "≡".
- Answer reveals (sol1-answer L2, sol2-blocks L5, variant-answer L5): soft chime at the END of the line.
- Trap cards in error red `#ef4343`; correct result in success `#21c45d`. Rule chips: "÷ 6 ✓" green `#0cc281`,
  "÷ 4 ✗" and "÷ 9 ✗" red.

## Shared visual: the locker + rule chips
A rounded locker door (grey-blue, ~360×480) with a 3-digit code window: three tiles "? ? ?" (purple `#7b61ff`). To its right
three stacked rule chips: "÷ 6 ✓", "÷ 4 ✗", "÷ 9 ✗". Scaled ~0.5 at the top-left in solution scenes as a reminder.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the locker big, centred-left, code tiles "? ? ?" shimmering; the three rule chips pop in on "Six divides it" (÷6 ✓)
and "four and nine don't" (÷4 ✗, ÷9 ✗). A small "Lars" name tag on the locker. Numbers on screen: 6, 4, 9 (and three ? tiles).

### question, 4 lines
Locker shrinks to the top-left (scale 0.5). Prompt card + the 5 choice chips (A 25, B 50, C 75, D 100, E 150) appear at L1
start ("Hi, I'm Vantee.").
- L2: highlight "three-digit numbers" and "multiples of 6".
- L3: highlight "neither 4 nor 9".
- L4: each chip pulses as it's read.

### asked, 2 lines
- L1: a range bar "100 … 999" under a "multiple of 6" label. Numbers: 6, 100, 999.
- L2: the ÷4 ✗ and ÷9 ✗ chips slide next to the bar. Numbers: 4, 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + choice row still visible, calm.

### sol1-sixes (chapter "Solution 1: cross out, one rule at a time"), 3 lines
A horizontal strip of tiles (first ~6 and last ~3 shown, "…" between): 102, 108, 114, … , 984, 990, 996.
- L1: tile 102 glows; row "102 = 6 × 17".
- L2: tile 996 glows; row "996 = 6 × 166".
- L3: row "17 to 166: 166 − 16 = 150"; a big counter pill "150 multiples of 6" (stays for the scene chain).

### sol1-four, 3 lines
- L1: ÷4 chip highlights; row "4 and 6 first meet at 12". Tiles that are multiples of 12 in the strip (108, 120, …, 984,
  996) get a red strike as the line ends.
- L2: rows "Up to 999: 12 fits 83 times" and "below 100: 8".
- L3: row "83 − 8 = 75 crossed out"; counter animates 150 → "150 − 75 = 75 left".

### sol1-nine, 6 lines
- L1: ÷9 chip highlights; row "6 and 9 first meet at 18".
- L2: tile "108" pops up with two tags "÷ 18 ✓" and "÷ 12 ✓", and its existing red strike flashes ("already crossed out").
- L3: row "18 × even → multiple of 36 → ÷ 4" (words "even" and "36"); those are already struck.
- L4: row "18 × ODD: still on the list" (ODD in purple).
- L5: rows "18 × 7 = 126" … "18 × 55 = 990".
- L6: an odd-number row 1, 3, 5, 7, 9, …, 55 with a "28 odd numbers" tag; 1, 3, 5 get struck; tag "25 left".

### sol1-answer, 2 lines (hold 1.2)
- L1: row "75 − 25 = ?" (the ? in purple). Nothing else.
- L2: "?" becomes **50** (green), chip B gets ✓ and glows, locker code tiles flash green. Chime at end of line.

### sol2-why (chapter "Solution 2: a pattern every 36"), 4 lines
- L1: row "code = 6 × (whole number)".
- L2: rows "6 = 2 × 3", "4 = 2 × 2" → tag "number must be odd". Numbers: 6, 2, 4 (both factors shown as 2s; one 2 highlighted
  as "one factor of two", the 4 row's two 2s highlighted).
- L3: rows "9 = 3 × 3" → tag "not a multiple of 3".
- L4: six tiles 1–6; 2, 3, 4, 6 fade/strike, 1 and 5 stay green; row "6 × 1 = 6", "6 × 5 = 30".

### sol2-blocks, 6 lines (hold 0.8)
- L1: a strip of 36 small cells numbered 1–36 (labels only on 6 and 30, which are lit green). Row "remainder 6 or 30 ÷ 36".
- L2: the strip slides along (one block → next block) showing two lit cells per block; tag "2 per block".
- L3: one long bar "100 … 999 = 900 numbers" splits into 25 equal cells; tag "900 ÷ 36 → 25 blocks".
- L4: row "2 × 25 = ?" (no total label, no dot count yet).
- L5: "?" → **50** green, "Same answer!" pill. Chime at end of line.
- L6: small note "range = whole blocks → use the pattern".

### traps (chapter "Common traps"), 5 lines
Trap cards (red) stacked on the right, each with its working:
- L1: card A "25 = 150 − 75 − 50" with labels "twelves" under 75, "eighteens" under 50.
- L2: a few tiles (108, 144, 180) show two strikes each; row "150 − 75 − 50 + 25 = 50" in green (the add-back fix).
- L3: card C "75 = 150 − 75" + tag "forgot 9".
- L4: card D "100 = 150 − 50" + tag "forgot 12".
- L5: card E "150" + tag "nothing taken away".

### variant (chapter "Your turn: a variant"), 2 lines
Card: "How many numbers from 1 to 250 are multiples of 5 but multiples of neither 2 nor 3?" L1 shows the first half, L2 the rest.

### try2 (pause, hold 5)
`<Countdown seconds={5}>` with the variant card.

### variant-answer, 5 lines (hold 1.2)
- L1: row "multiples of 5: 50".
- L2: rows "multiples of 10: 25", "multiples of 15: 16" (red, taken away).
- L3: row "multiples of 30: 8, taken away twice → add back" (green).
- L4: row "50 − 25 − 16 + 8 = ?".
- L5: ? → **17** green. Chime at end of line.

### recap (chapter "Recap"), 3 lines (hold 1.5)
- L1: card "Start with the main group. Take away each rule you don't want."
- L2: second row "Taken away twice → add back once." (the 108 tile with two strikes, then one strike removed).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Filter them both ways!" />`. Spoken sign-off:
  "Pick three numbers of your own tonight, and filter them both ways!"

## Thumb (`Thumb` export, ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Crack Lars's Code?"**. Figure: the locker with "? ? ?" code tiles and the three
rule chips "÷ 6 ✓ / ÷ 4 ✗ / ÷ 9 ✗", big. No answer, no choices, no captions.

## Title + thumb-hook candidates
1. "Multiple of 6, Not 4 or 9: How Many? | AMC 8 Number Theory" + "Crack Lars's Code?"  **← picked**
2. "Lars's Locker Code: How Many Options? | AMC 8 Number Theory" + "6 Yes, 4 and 9 No"
3. "Sixes That Dodge 4 and 9: How Many? | AMC 8 Number Theory" + "Which Codes Survive?"
4. "3-Digit Multiples of 6, Neither 4 Nor 9 | AMC 8 Counting" + "Crossed Out Twice?"
5. "Divisible by 6, Not 4 or 9: Count Them | AMC 8 Number Theory" + "Lars's Locker?"
Picked 1 over 3: it holds the exact search words a parent types ("multiple of 6 not 4 or 9"); "Crossed Out Twice?" hints the trap/method, so it lost.
