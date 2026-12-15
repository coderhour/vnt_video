# Build brief: 2026-12-14-self-powers-end-six

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-346` (difficulty 5). Answer **15** (choice D,
index 3). Variant (n from 1 to 60, nⁿ ends in 4) answer **6**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-17-units-digit-self-powers`** (units digit of the SUM 1¹+…+12¹²). Same topic (self-powers, last-digit
cycles), different question (a count, not a sum). Keep visuals different: that video used a list of 12 terms; this one is
built on the **1–50 number board** below and a **cycle wheel** per last digit. Space them apart when publishing.

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern. The only pre-pause visual
is the neutral number board (no colours that hint at which n work).

Bank prompt (verbatim on the question card): "For how many positive integers \(n\) from \(1\) to \(50\) does \(n^n\) have
units digit \(6\)?"
Choices (in this order, lettered A–E): 10, 12, 13, 15, 20.

Hook pattern: **direct challenge** with the assigned name Imre ("Imre's challenge: fifty giant powers. Can you catch every
one ending in six?"). No size claim, no method, no choice ruled out.

## Captions (add to `captions` in narration.json if the auto caption reads badly)
"n to the power n" / "n to the n" → `nⁿ`; "fifty to the fiftieth" → `50⁵⁰`; "two to the fourth" → `2⁴`, "eight to the
fourth" → `8⁴`; "twenty-two to the twenty-second" → `22²²`; "n squared" → `n²`.

## TTS notes
- "n" alone as a variable: if `--check` hears "and"/"in", reword minimally ("the number n") and list it.
- Lists of numbers must keep every number; if one drops, give it a noun.

## Global rules
- Never show 15, a ✓ on the D chip, or any green/red marking on the board before sol1-add L2. Running tallies (5, 5, 2, 3)
  appear only on the lines that say them; never a running total ("10", "12") during Solution 1.
- Pre-pause scenes (intro, question, asked, try1): the board is neutral; no cycles, no "multiple of 4", no crossed-out cells.
- Never show the variant answer 6, the list 2, 18, 22, 38, 42, 58, or "3 + 3" before variant-answer L3–L4. variant and
  try2 show only the variant question (no choices).
- Shown == said: numbers listed per line are the new numbers on screen for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction, never `\tfrac`.
- Never write chained equations (`5+5+2+3=15` is one equation, fine; never `6×6=36→6=…`).
- Answer reveals (sol1-add L2, variant-answer L5): chime at the END of the line.
- Trap cards use error red `#ef4343`; correct n use success `#21c45d`; primary `#0cc281`, secondary `#7b61ff`.

## Shared visual 1: the number board
1–50 in a 5-row × 10-column grid, **arranged by last digit**: columns = last digit 1,2,…,9,0 (left to right), rows = tens
(row 1: 1–10, row 2: 11–20, … row 5: 41–50). Cell ~110×86 px, number at 48 px, centred ~ (960, 430) full size. Each cell
shows `n` with a tiny grey superscript `n` (i.e. reads as nⁿ: "12¹²"). Board is the anchor of Solution 1: columns get
crossed out (grey, 30% opacity) or tinted per line. Scaled 0.6 board on the left (x 80–760) whenever a right panel is used.

## Shared visual 2: the cycle wheel
A small ring of the last digits of 1st, 2nd, 3rd, 4th powers (e.g. 2 → 4 → 8 → 6 → back to 2), with arrows; the "6"
station highlighted green. Exponent labels 1,2,3,4 outside the ring. Used for 4 (2-station ring 4 ↔ 6), 2 and 8 (4-station
rings). For 6: a 1-station loop (6 → 6).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the number board (neutral, all nⁿ), title chip "Imre's challenge" top-left. A "6?" badge pulses top-right on
"ending in six". Numbers on screen: 50 (board), 6.

### question, 5 lines
Board shrinks to the left (0.6); question card on the right appears on L1 with the full prompt; choice row (A 10, B 12,
C 13, D 15, E 20) enters on L3–L4, each chip as said. Full card + choice row on screen by ~8 s (L1 starts ~4 s).
- L2: highlight "nⁿ" and "units digit 6" in the prompt.
- L5 ("Hi, I'm Vantee."): no new visual.

### asked, 2 lines
- L1: a long ribbon of 85 grey digits scrolls under the card with "50⁵⁰ = 85 digits" label; the last digit box at its right
  end glows (it is 0, but don't stress it). Underline "units digit = last digit". Numbers: 50, 85.
- L2: the ribbon collapses to only its last-digit box; caption-goal pill "count the n with nⁿ ending in 6". Numbers: 6.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choices visible, calm.

### sol1-rule (chapter "Solution 1: one last digit at a time"), 4 lines
- L1: a generic row `…☐ × …☐ → …☐` with the three last-digit boxes glowing (no numbers: none are spoken). Board back
  full size.
- L2: row `16ᵏ ends like 6ᵏ` (k in violet). Numbers: 16, 6.
- L3: odd columns (1,3,5,7,9) cross out grey, one sweep, label "odd ⇒ odd". Numbers: none new.
- L4: column 0 crosses out, label "ends in 0". Then columns 2,4,6,8 brighten with headers "2 4 6 8". Numbers: 0, 2, 4, 6, 8.

### sol1-six, 2 lines
- L1: wheel for 6 (one station looping) + row `6 × 6 = 36`. Numbers: 6, 36.
- L2: column 6 cells (6, 16, 26, 36, 46) turn green one by one with the voice; tally chip "5" under the column. Numbers:
  6, 16, 26, 36, 46, 5.

### sol1-four, 3 lines
- L1: wheel 4 ↔ 6 with exponent labels "odd" / "even". Numbers: 4, 6.
- L2: labels "odd power → 4", "even power → 6"; an "even!" tag on the column-4 header. 
- L3: column 4 cells (4, 14, 24, 34, 44) turn green one by one; tally "5". Numbers: 4, 14, 24, 34, 44, 5.

### sol1-two-eight, 5 lines
- L1: wheel for 2: 2 → 4 → 8 → 6, exponents 1,2,3,4; 6 station green with "every 4th step". Numbers: 2, 4, 8, 6.
- L2: row "power = n → n must be a multiple of 4". Numbers: 4.
- L3: column 2: 12 and 32 turn green, 2, 22, 42 get a red ✗. Tally "2". Numbers: 12, 32, 2, 22, 42.
- L4: wheel for 8: 8 → 4 → 2 → 6, 6 station green. Numbers: 8, 4, 2, 6.
- L5: column 8: 8, 28, 48 turn green (18, 38 get a quiet grey ✗, not spoken, no number text added). Tally "3". Numbers: 8, 28, 48, 3.

### sol1-add, 2 lines (hold 1.2)
- L1: the four tallies fly into a row `5 + 5 + 2 + 3 =` with an empty answer slot. Numbers: 5, 5, 2, 3.
- L2: `15` drops into the slot (Answer component), D chip ✓ green. Chime at END of line. Board shows the 15 green cells.

### sol2 (chapter "Solution 2: group by fours"), 9 lines
New layout: two bins at the bottom-left of the stage, "multiple of 4" and "2 more than a multiple of 4", and a right panel
of rows. Keep the board OFF for this scene (different visual).
- L1: row "ends in 2, 4, 6, 8 → 4th power ends in 6". Numbers: 2, 4, 6, 8, 4, 6.
- L2: rows `2⁴ = 16`, `8⁴ = 4096` (separate rows). Numbers: 2, 4, 16, 8, 4096.
- L3: row `n = 4k: nⁿ = (n⁴)ᵏ → ends in 6` (stack of 4th powers drawn as k stacked "…6" blocks). Numbers: 4, 6.
- L4: multiples of 4 drop into bin 1: 4, 8, …, 48 (12 chips, "12" count); 20 and 40 fade red and leave; count "10".
  Numbers: 12, 50, 20, 40, 0, 10.
- L5: bin 2 label lights up. Numbers: 2, 4.
- L6: row `nⁿ = n² × (…6)`, then a text row "…6 × an even last digit → keeps that digit" (no worked products: they
  aren't spoken). Numbers: 6.
- L7: row "n² ends in 6 only if n ends in 4 or 6". Numbers: 2, 6, 4, 6.
- L8: bin 2 gets 6, 14, 26, 34, 46; row `10 + 5 = 15`. Numbers: 6, 14, 26, 34, 46, 10, 5, 15.
- L9: pill "huge lists: 1 to 1000". Numbers: 1, 1000.

### traps (chapter "Common traps"), 5 lines
Trap cards in red, each with its choice chip; board small on the left to point at columns.
- L1: card "A · 10": the 6-column greens on the small board blink off; the count chip shows "10". Numbers: 10, 6.
- L2: card "E · 20": all of columns 2, 4, 6, 8 light up (20 cells). Numbers: 20, 2, 4, 6, 8.
- L3: row `22²² ends in 4` (red), with "needs a multiple of 4". Numbers: 4, 22.
- L4: card "C · 13": 12 and 32 blink off. Numbers: 13, 12, 32.
- L5: card "B · 12": 8, 28, 48 blink off. Numbers: 12, 3.

### variant (chapter "Your turn: ending in four"), 1 line
Card: "For how many n from 1 to 60 does nⁿ end in **4**?" (FOUR emphasized in violet). No choices. Numbers: 1, 60, 4.

### try2 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` with the variant card.

### variant-answer (chapter "Ending in four: the answer"), 5 lines
Board extended to 1–60 (6 rows × 10), same last-digit columns.
- L1: odd columns, column 0 and column 6 cross out. Numbers: 0, 6.
- L2: column 4 crosses out with tag "→ 6". Numbers: 4, 6.
- L3: wheel for 2 with the "4" station highlighted (2nd step); 2, 22, 42 turn green. Numbers: 4, 2, 22, 42.
- L4: wheel for 8, "4" station (2nd step); 18, 38, 58 turn green; row `3 + 3 =` with empty slot. Numbers: 18, 38, 58, 3, 3.
- L5: `6` drops into the slot. Chime at END of line.

### recap (chapter "Recap"), 2 lines
- L1: the four wheels (2, 4, 6, 8) side by side, small, with "find where the power lands" under them.
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Pick a last digit tonight and race around its cycle. Catch you at the next power!" />`

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Too Big to Compute?"** Figure: a 3-row slice of the board as big nⁿ tiles
(e.g. 12¹², 26²⁶, 47⁴⁷, 38³⁸, 50⁵⁰ …) each with a "?" last-digit box, plus a big violet "…6" badge. No answer, no greens,
no choice row. Check at 0.25 scale.

## Title + thumb pairs (picked #1)
1. "50 Giant Powers: Which End in 6? | AMC 8 Units Digits" + "Too Big to Compute?"  ← picked
2. "nⁿ Ends in 6: How Many From 1 to 50? | AMC 8 Units Digit" + "Imre's Challenge"
3. "Can You Beat Imre's Power Challenge? | AMC 8 Units Digit" + "Which End in 6?"
4. "n to the n, Last Digit 6: How Many? | AMC 8 Number Theory" + "Count the Sixes"
5. "12¹², 26²⁶, 50⁵⁰…: Which End in 6? | AMC 8 Units Digits" + "Last Digit Only"
#1 beats #2: a concrete "50 giant powers" reads in the feed without knowing nⁿ notation, and its thumb hook shares no word.
Query test: "AMC 8 units digit problem", "units digit of n^n", "which powers end in 6" → title + description line 1.
