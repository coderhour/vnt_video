# Build brief: 2026-12-14-grow-to-sixty-factors

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-397` (difficulty 5). Answer **20** (choice A,
index 0). Variant (smallest k with 2³·3·k having exactly 24 factors) answer **15**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Visuals are KaTeX rows, "option boxes" (one box per prime, labelled with its number of
options) and a candidate table. Nothing is drawn to scale, so no off-scale concern.

**Near-topic (not twins), keep visuals different:** `2026-11-19-sixteen-divisors` (smallest number with exactly 16
divisors) and, in this batch, `2026-12-14-triple-six-to-nine` (tripling n changes its divisor count). Don't reuse their
layouts (no divisor-grid tables, no "exponent ladder" from those videos).

Bank prompt (verbatim on the question card): "What is the smallest positive whole number \(k\) such that
\(2^3 \cdot 3^4 \cdot k\) has exactly \(60\) positive factors?"
Choices (in this order): A 20, B 25, C 30, D 40, E 60.

Hook pattern: **surprise claim** (assigned), with the assigned name Esme: "Esme multiplies this number by eight. Weirdly,
times seven gives it more factors!" (648·8 = 2⁶·3⁴ has 35 factors, 648·7 has 40: verify.py). It names no choice, makes no
size claim and states no count, so it rules nothing out. (The tempting "three of the choices work" fact is NOT used
pre-pause: since the answer is the smallest choice, it would narrow the answer.)

## Global rules
- **The 20 collision:** 2³·3⁴ has 20 factors and the answer is 20. Never show "20 factors", "4 × 5 = 20", or any 20 other
  than the choice chip before sol1-count L3. The intro/question/asked/try1 scenes show NO factor count at all.
- No ✓, green or highlight on 20 (chip or row), no "2⁵·3⁴·5" and no "6 × 5 × 2 = 60" before sol1-cases L11. On
  sol1-cases L7, `k = 20` appears as a neutral candidate row like the others (no ✓, no colour).
- Never show which choices work (25, 30 with "60 factors") before the pause.
- Variant: never show 15, "3 × 5", "3 options" for the threes, or any candidate k before variant-answer. The variant and
  try2 cards show only the variant question (no choices; it has none).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` if any fraction (none planned).
  Never chain false equations (write `4 × 5 = 20` and `k = 20` as two rows, never `k = 4×5 = 20 × 3`).
- `k` is always italic, brand purple `#7b61ff`. The base number `2³ · 3⁴` is dark text; the twos in teal `#0cc281`, the
  threes in amber, new prime 5 in purple.
- Answer reveals (sol1-cases L11, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; working-but-not-smallest choices (25, 30) use amber, not red, with a tag
  "works, but bigger"; the answer uses success `#21c45d`.

## Shared visual: option boxes
A row of tall boxes, one per prime: box "2" with label "4 options" (0–3 twos), box "3" with "5 options" (0–4 threes),
and later a box "5" with "2 options" / "3 options". Under the row the product: `4 × 5`. Reuse it in sol1, sol2 and the
variant (variant boxes: "2" → 4 options, "3" → 2 options).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: big `2^3 \cdot 3^4` center stage, with two arrows out of it: `× 8` and `× 7`. On "by eight" the ×8 arrow
lights; on "times seven gives it more factors" the ×7 arrow gets a "more factors!" burst. Show NO factor counts (no 35,
no 40). A small "Esme" name tag on the left. Numbers on screen: 2, 3, 4, 8, 7.

### question, 5 lines
**The full question card AND the choice row are on screen by ~8 s**: both slide in at the START of L1 ("Hi, I'm
Vantee."), before they're read.
- L2: highlight `2^3 \cdot 3^4` in the card. Numbers: 2, 3, 4.
- L3: highlight "positive whole number k". No new numbers.
- L4: highlight "smallest" and "exactly 60 positive factors". Numbers: 60.
- L5: the five choice chips pulse one by one as said: 20, 25, 30, 40, 60 (lettered A–E).

### asked, 2 lines
Right panel "What we know".
- L1: row `2^3 \cdot 3^4 \cdot k` → "exactly 60 factors" (a target flag with 60). Numbers: 60.
- L2: row "Many k could work → we want the SMALLEST" (SMALLEST in purple caps). No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the card + choice row visible, calm.

### sol1-count (chapter "Solution 1: list every way"), 3 lines
- L1: `2^3 \cdot 3^4` at top. No new numbers.
- L2: option boxes appear: box "2" lists `0, 1, 2, 3` twos → "4 options"; box "3" lists `0, 1, 2, 3, 4` → "5 options".
  Numbers: 0, 3, 4, 5 (the listed exponents are part of this).
- L3: rows `4 × 5 = 20 factors` and `60 ÷ 20 = 3` shown as "need ×3" (a target arrow 20 → 60 labelled "× 3"). Numbers: 4,
  5, 20, 60, 3.

### sol1-cases, 12 lines
Left: the option boxes (2 / 3), live. Right: a candidate table with columns `twos × threes × new` and `k`. Rows appear as
said.
- L1: three move-arrows into the boxes: "+ twos", "+ threes", "+ new prime". No numbers.
- L2: row `twos × threes ≥ 4 × 5 = 20` → "new primes: at most ×3" (`60 ÷ 20 = 3`). Numbers: 20, 3.
- L3: table header "No new prime: twos × threes = 60"; rows `12 × 5` and `10 × 6` (k column empty). Numbers: 60, 12, 5, 10, 6.
- L4: fill k: `12 × 5` → `k = 2^8 = 256`; `10 × 6` → `k = 2^6 \cdot 3 = 192`. A grey row "other splits → bigger". Numbers: 256, 192.
- L5: box "5" appears (purple), tag "smallest new prime". Numbers: 5.
- L6: box "5" gets "2 options" (use it or not), "× 2"; header "One new prime 5: twos × threes = 30". Numbers: 2, 30.
- L7: row `6 × 5 × 2` → `k = 2^2 \cdot 5` and a separate row `k = 4 × 5 = 20` (twos box grows 4 → 6). Numbers: 6, 5, 2, 4, 20.
- L8: row `5 × 6 × 2` → `k = 2 × 3 × 5 = 30`. Numbers: 5, 6, 2, 3, 30.
- L9: box "5" turns into "5²: 3 options", "× 3"; row `4 × 5 × 3` → `k = 25`. Numbers: 5, 2 (exponent), 3, 4, 20 (the
  "stays at twenty"), 25.
- L10: all five candidate k values pulse together (no sorting, no sweep, nothing singled out). No new numbers.
- L11: the column sorts (256, 192, 30, 25, 20) and the 20 row and the 20 choice chip turn green with ✓ (strong motion beat; chime at line end). Numbers: 20, "A".
- L12: row `2^5 \cdot 3^4 \cdot 5` and row `6 × 5 × 2 = 60`. Numbers: 2, 5, 3, 4, 6, 60.

### sol2 (chapter "Solution 2: test from the smallest"), 5 lines
- L1: the choice row, an arrow walking left → right over the chips "test in order". No new numbers.
- L2: pill "The answer is one of these → first one that works wins". No numbers.
- L3: rows `20 = 4 × 5`; box "2" grows 4 → 6 options (show `4 → 6`, never "1.5"); box "5" appears with 2 options.
  Numbers: 20, 4, 5, 6, 2.
- L4: row `6 × 5 × 2 = 60` and a green "works, stop" stamp on the 20 chip. Numbers: 6, 5, 2, 60.
- L5: "When to use it" pill: "time is short" / "Solution 1 proves nothing smaller works". Numbers: 1 (as in caption).

### traps (chapter "Common traps"), 7 lines
One card per wrong choice, voiced card full opacity, others dimmed.
- L1 (25, amber): `2^3 \cdot 3^4 \cdot 5^2` → `4 × 5 × 3 = 60` ✓ "works", then `20 < 25` "not the smallest". Numbers: 25, 60, 20.
- L2 (30, amber): `2^4 \cdot 3^5 \cdot 5` with tags "extra 2", "extra 3", "+ 5" on the boxes, "works", then `20 < 30`.
  Numbers: 30, 2, 3, 5, 20 (the "60 factors" for 30 is not spoken here: don't show it).
- L3 (40, red): row `60 − 20 = 40` (the subtraction story). Numbers: 40, 60, 20.
- L4: `40 = 8 × 5` → `2^6 \cdot 3^4 \cdot 5` → `7 × 5 × 2 = 70` red "too many". Numbers: 40, 8, 5, 7, 2, 70.
- L5 (60, red): the 60 in the question card circled with an arrow to the 60 chip "copied". Numbers: 60.
- L6: `60 = 4 × 3 × 5` → `6 × 6 × 2 = 72` red. Numbers: 60, 4, 3, 5, 6, 2, 72.
- L7: habit card "Several k work? List them all, THEN pick the smallest." No numbers.

### variant (chapter "Your turn"), 2 lines
Variant card: "What is the smallest positive whole number \(k\) such that \(2^3 \cdot 3 \cdot k\) has exactly \(24\)
positive factors?" L1 shows `2^3 \cdot 3`; L2 the full card with the 24 highlighted. Numbers: 2, 3, 24. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Your turn: the answer"), 6 lines
- L1: option boxes "2": 4 options, "3": 2 options; rows `4 × 2 = 8 factors`, "need × 3". Numbers: 2, 3, 4, 8.
- L2: rows `5^2` → "× 3" → `k = 25`; `5` → "× 2". Numbers: 5, 2, 3, 25.
- L3: box "2" 4 → 6; row `k = 4 × 5 = 20` as a candidate (two rows: `4 × 5` and `k = 20`). Numbers: 4, 6, 5, 20.
- L4: box "3" 2 → 3, green tag "same growth, cheaper". Numbers: 2, 3.
- L5: candidate column 25, 20, ? (no new numbers).
- L6: big `k = 15`, then `3 × 5` (chime at line end). Numbers: 15, 3, 5. No check row.

### recap (chapter "Recap"), 3 lines
- L1: card "Add 1 to each exponent, then multiply → number of factors". Numbers: 1.
- L2: card "Target count? List every way to grow it, keep the smallest k". No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Happy factor hunting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Times 7 Beats Times 8?"**. Figure: big `2^3 \cdot 3^4` with two arrows `× 7` and
`× 8`, the ×7 one glowing. Never 20, no choice row, no factor counts.

## Title + thumb pairs (5)
1. `2³·3⁴·k Has 60 Factors: Smallest k? | AMC 8 Number Theory` + "Times 7 Beats Times 8?"  ← picked
2. `Smallest k for Exactly 60 Factors? | AMC 8 Number Theory` + "Grow It to 60"
3. `Exactly 60 Factors: What's the Smallest k? | AMC 8 Factors` + "Multiply Just Right"
4. `648 × k Has 60 Factors: Find k | AMC 8 Number Theory` + "Which k Wins?"
5. `Multiply to Hit 60 Factors: Smallest k? | AMC 8 Divisors` + "Pick the Cheapest"
Pick 1: the exact expression is what a searching kid types, and the hook (the intro's surprise) shares no word with it;
#2 is runner-up but more generic. "Pick the Cheapest" names the method, so it's out.

## meta.json
See `videos/2026-12-14-grow-to-sixty-factors/meta.json` (title, description without chapters, pinned_comment).
