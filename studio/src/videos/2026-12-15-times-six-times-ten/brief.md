# Build brief: 2026-12-15-times-six-times-ten

AMC 10-style explainer (app-first), question `amc_practice_amc10_mock_test_template:c3-033` (difficulty 5). Answer **14**
(choice E, index 4). Variant (n ≤ 1500, 6n has 3× the divisors of n, 15n has 2×) answer **6**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for 6n / 10n / fractions. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins: keep visuals different.** `2026-12-14-triple-six-to-nine` (AMC 8: d(n)=6, d(3n)=9; it used a "power of
three goes up by one" idea) and `2026-12-14-ten-factors-times-six` (AMC 8: used a **factor grid** of rows/columns). Same
topic, different problem. Do NOT draw a divisor grid here. Our visual language is **prime "parts" as growth bars** (below).

**No figure.** Number theory: no to-scale concern. Nothing is drawn as a ruler.

Bank prompt (verbatim on the question card): "How many positive integers \(n \le 900\) have the property that \(6n\) has
exactly twice as many positive divisors as \(n\), and \(10n\) has exactly three times as many positive divisors as \(n\)?"
Choices (in this order, lettered A–E): 10, 11, 12, 13, 14.

Hook pattern: **real-world setup** (one story line: Fabian's secret number). It names no method, makes no size claim and
rules out no choice. Not trap-first: the most tempting trap (13) sits next to the answer.

## Global rules
- The full question card AND the A–E choice row are on screen by ~8 s (they appear at the start of `question`, L1).
- Never show 14, a ✓ on choice E, "18m", "m ≤ 50", 18, 50 or the list of m before sol1-form / sol1-count as scripted:
  18 first appears in sol1-form L1; "m ≤ 50" in sol1-count L1; the 14 and the ✓ on E only at sol1-count L4 ("Fourteen!").
- The lead-in line sol1-count L3 must not show a count: no running counter at all, chips only, then the big "14" on L4.
- Pre-pause scenes (intro, question, asked, try1): no prime factorization of n, no fractions, no 18, no 50.
- Variant: never show 6, 75, "m ≤ 20" or the m list before `variant-answer`. The variant / try2 cards show only the
  variant question (no choices). The variant's "6" appears only on variant-answer L6 ("Six!").
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Fractions as `\dfrac{3}{2}` (never `\tfrac`).
  No chained equations (`2·9 = 18` and `18·50 = 900` are separate rows). No "mod", no "≡", no "φ".
- Answer reveals (sol1-count L4, variant-answer L6): chime at the END of the line, strong motion beat.
- Trap cards red `#ef4343`; the correct count green `#21c45d`. Primes colour-coded everywhere: **2 = teal `#0cc281`,
  3 = purple `#7b61ff`, 5 = amber `#f59e0b`**, leftover m = grey `#6b7280`.

## Shared visual: the parts bars
n is shown as a row of four boxes: `2^a` (teal) · `3^b` (purple) · `5^c` (amber) · `m` (grey, "no 2, 3, 5"). Under each
prime box a vertical bar whose height = (power + 1) "divisor choices" (unit blocks). Multiplying by a prime adds one unit
block to that prime's bar (block drops in from above, labelled with the growth factor, e.g. `× 3/2`). The divisor count is
a box on the right: `count = (a+1)(b+1)(c+1) × (divisors of m)`. Reuse it (scaled ~0.6, top of stage) in sol1 scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a sealed envelope/card "Fabian's secret number n" with a "?" and two machine arrows: `× 6 → divisors × 2` and
`× 10 → divisors × 3` (the arrows light up on "double" and "triple"). Numbers: 6, 10 (2 and 3 as "double/triple" text).

### question, 5 lines
L1 ("Hi, I'm Vantee."): the full prompt card + the five choice chips A–E (10, 11, 12, 13, 14) appear together (on screen
by ~8 s). L2: highlight "positive integers n ≤ 900". L3: highlight the 6n clause. L4: highlight the 10n clause.
L5: choice chips pulse one by one as read.

### asked, 2 lines
- L1: "8" with its divisor chips 1, 2, 4, 8 popping under it, and "4 divisors". Numbers: 8, 4, 1, 2.
- L2: two goal rows: `divisors of 6n = 2 × divisors of n` and `divisors of 10n = 3 × divisors of n`, plus "n ≤ 900".
  Numbers: 6, 10, 2, 3 (900 already on the card above).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips visible, calm.

### sol1-recipe (chapter "Solution 1: watch each prime grow"), 2 lines
- L1: rule card "Add 1 to each prime's power, then multiply". Numbers: 1.
- L2: `50 = 2 × 5^2`; then a teal bar of 2 blocks (powers 0–1) and an amber bar of 3 blocks (powers 0–2), row
  `(1 + 1)(2 + 1) = 2 × 3 = 6` (every part equal, so one row is fine). Numbers: 50, 2, 5, 1, 3, 6.

### sol1-growth, 4 lines
- L1: the four-box parts row for n appears (`2^a · 3^b · 5^c · m`). Then a `× 6 = × 2 × 3` chip; a teal block and a
  purple block hover over the 2 and 3 bars. Numbers: 6, 2, 3.
- L2: growth table, row 1: teal bar 1 block → 2 blocks, label "no 2s: 1 → 2, × 2". Numbers: 1, 2.
- L3: rows 2 and 3: "one 2: 2 → 3, × 3/2"; "two 2s: 3 → 4, × 4/3". Each bar grows by one block. Numbers: 2, 3, 3/2, 4, 4/3.
- L4: a pill "one more copy of a prime: at most × 2 — exactly × 2 only if the prime was missing". Numbers: 2.

### sol1-ten, 4 lines
- L1: `× 10 = × 2 × 5`: teal and amber bars get a hovering block; target pill "× 3". Numbers: 10, 2, 5, 3.
- L2: row `3/2 × 3/2 = 9/4`, then `9/4 < 3` in red (two separate rows). Numbers: 3/2, 9/4, 3.
- L3: row `2 × 3/2 = 3` (green): one factor tagged "missing prime", the other "appears once". Numbers: 2, 3/2, 3.
- L4: two case cards side by side: **Case 1** "one 2, no 5s" and **Case 2** "one 5, no 2s". Numbers: 1, 0 (as words fine).

### sol1-six, 4 lines
- L1: Case 2 card zooms: teal bar 1 → 2 blocks, label "× 2 already". Numbers: 6, 2.
- L2: purple bar gets its block → "× more than 1" → total "more than × 2"; Case 2 card is struck red ("Impossible").
  (A trap story strike: the case is impossible, so the strike is right.)
- L3: Case 1 card highlighted green. Row `× 3/2` (teal) then row `2 ÷ 3/2 = 4/3` for the threes. Numbers: 3/2, 4/3.
- L4: purple bar 3 → 4 blocks with label "two 3s". Numbers: 3, 4, 2.

### sol1-form, 2 lines
- L1: parts row fills in: `2^1 · 3^2 · 5^0 · m`, row `2 × 3^2 = 18`, then `n = 18 × m` with grey m tag "no 2, 3 or 5".
  Numbers: 2, 3, 18.
- L2: check card, three rows: `18 → 6 divisors`, `6 × 18 = 108 → 12 divisors`, `10 × 18 = 180 → 18 divisors`, each with
  a green "12 = 2 × 6" / "18 = 3 × 6" tag. Numbers: 18, 6, 108, 12, 180.

### sol1-count, 4 lines
- L1: rows `18 × m ≤ 900` then `m ≤ 50`. Numbers: 18, 900, 50.
- L2: a 1–50 number strip (5 rows of 10). Multiples of 2, 3, 5 fade grey quickly; the survivors light up in green chips
  as spoken: 1, 7, 11, 13, 17, 19, 23, 29 (step in one at a time with the voice, never all at once).
- L3: 31, 37, 41, 43, 47, 49 light up (49 with a small "7 × 7" note). No running counter.
- L4: big "14" + choice E turns green with ✓ (strong beat, chime at line end). Numbers: 14.

### sol2 (chapter "Solution 2: repeat every thirty"), 4 lines
- L1: the strip re-laid as rows of 30: `30 = 2 × 3 × 5`. Numbers: 2, 3, 5, 30.
- L2: row 1–30 with its 8 green chips (1, 7, 11, 13, 17, 19, 23, 29); badge "8". Numbers: 1, 30, 8, 2, 3, 5.
- L3: the chips 1–19 group (1, 7, 11, 13, 17, 19) slides down by +30 onto 31, 37, 41, 43, 47, 49; badge "6".
  Numbers: 31, 50, 30, 20, 6.
- L4: row `8 + 6 = 14`; pill "long list → repeat every 30". Numbers: 8, 6, 14.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by its letter + value; voiced card full opacity, others dimmed.
- L1 (D, 13): the 14 chips with 1 and 49 each blinking out in turn → "13"; then both relight green with tag "no 2, 3, 5".
  Numbers: 13, 1, 49, 2, 3, 5.
- L2 (C, 12): only the primes 7…47 highlighted (12 chips), 1 and 49 dimmed → "12". Numbers: 12, 7, 47.
- L3 (A, 10 and B, 11): strip cut at 40 → "10"; cut at 41 → "11". Numbers: 10, 40, 11, 41.
- L4: row `18 × 50 = 900` (green), the strip extends to 50. Numbers: 18, 50, 900.

### variant (chapter "Your turn: times six, times fifteen"), 2 lines
Card: "How many positive integers n ≤ 1500: 6n has 3 times as many divisors as n, and 15n has twice as many?"
L1 highlights "n ≤ 1500", L2 the two clauses. Numbers: 1500, 6, 3, 15.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Times six, times fifteen: the answer"), 6 lines
Reuse the parts bars (2 teal, 3 purple, 5 amber).
- L1: `× 6 → × 3`: row `2 × 3/2 = 3`, tag "one of 2s/3s missing, the other once". Numbers: 6, 3, 2, 3/2.
- L2: `× 15 → × 2`: "no 3s" case: purple bar × 2 already, amber block can't fit → struck red. Numbers: 15, 2.
- L3: "one 3, no 2s": rows `× 3/2` then `2 ÷ 3/2 = 4/3` → amber bar 3 → 4 blocks, "two 5s". Numbers: 3/2, 4/3, 2.
- L4: rows `3 × 5^2 = 75`, `n = 75 × m`, `75 × 20 = 1500` → `m ≤ 20`. Numbers: 3, 5, 75, 20.
- L5: chips 1, 7, 11, 13, 17, 19 light up on a 1–20 strip. No counter.
- L6: big green "6" (chime at line end).

### recap (chapter "Recap"), 2 lines
- L1: card "One more copy of a prime: at most × 2. Pin each power, then count." (beside it the tiny growth table
  1→2 ×2, 2→3 ×3/2, 3→4 ×4/3 as a reminder; numbers already said earlier: fine for a recap card, keep it small).
  Prefer text only if the table feels busy.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy factoring!" />`.

## Title + thumb options (pick: 1)
1. "6n Has 2× the Divisors, 10n Has 3× | AMC 10 Number Theory" (57) · thumb "Double, Then Triple?"
2. "Times 6 Doubles, Times 10 Triples | AMC 10 Number Theory" (56) · thumb "Secret Number n?"
3. "Divisors Double at 6n, Triple at 10n | AMC 10 Number Theory" (59) · thumb "Which n Work?"
4. "n ≤ 900: Double and Triple the Divisors | AMC 10 Number Theory" (62, too long) · "×6 and ×10?"
5. "Fabian's Number: 6n vs 10n Divisors | AMC 10 Number Theory" (58) · "Double, Then Triple?"
Why 1: it states the whole puzzle in symbols a searcher types ("6n", "10n", "divisors"); 2 hides the word "divisors"
behind the hook's second half.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Double, Then Triple?"**. Figure: the intro's secret-number card "n" with the two
machine arrows `× 6 → divisors × 2` and `× 10 → divisors × 3` (teal/amber), big. Never 14, no choice row, no 18.

## SignOff text
"Multiply a few numbers by six tonight and recount their divisors. Happy factoring!" → `SignOff` text "Happy factoring!".
