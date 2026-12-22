# Builder brief: 2026-12-22-root-pair-floor

Question `amc_practice_amc10_algebra_template:c2-048` (AMC 10, level 4): for how many positive integers n is
⌊√n + √(n+1)⌋ = 20? Choices A 9, B 10, C 11, D 20, E 21. Answer **B, 10** (n = 100 … 109). Variant: target 15 → **8** (n = 56 … 63).
`verify.py` asserts all of it (exact integer arithmetic). 60 lines. Hook: trap-first (assigned). Sign-off "Keep exploring!".
Title: "Floor of √n + √(n+1) Is 20: How Many n? | AMC 10 Algebra". Thumb hook: **"Think It's 11?"**.

Below, "S" = √n + √(n+1) (on screen always write it out; never use the letter S on screen or in voice).
Line numbers are 0-based within the scene.

## Global rules
- Never show "10" as a COUNT / answer chip / choice highlight before `sol1-count` L1 ("…which makes ten numbers").
  (√100 = 10 in sol1-low is fine: it's a root value, not the count.) The green check on choice B only at `sol1-count` L2.
- No "n = 100 … 109" range bracket before `sol1-count` L0. In sol1-low / sol1-high, individual edge n's (99, 100, 109, 110) get ✓/✗ only.
- Never show the variant answer 8 or the range 56…63 before `variant-solve` L3 (n ≥ 56 at L1 and n ≤ 63 at L2 are fine).
- No spoken decimals. Decimals may appear only as faint dot positions on the number line (no decimal labels), except
  `sol2-gap` L3 shows 99.75 and L4 shows 109.75 because the voice says "ninety-nine and three quarters" (put "99¾" or 99.75; for L4 the voice
  doesn't say it, so show `n ≤ 109.75 → n ≤ 109`, small, that's the working row; acceptable since it's the in-between step).
- The ⌊ ⌋ floor brackets must be clearly drawn (KaTeX `\left\lfloor … \right\rfloor`), ≥ 48 px.

## Shared figure: the number line ("ruler")
Horizontal number line from 19.8 to 21.2 (main question) with big ticks + labels at 20 and 21; a soft green band [20, 21) with a
closed dot at 20 and open dot at 21 (the "floor = 20 zone"). Dot positions for S (exact to scale, use these):
n=99 → 19.950, 100 → 20.050, 101 → 20.149, 102 → 20.248, 103 → 20.347, 104 → 20.445, 105 → 20.543, 106 → 20.640,
107 → 20.736, 108 → 20.833, 109 → 20.928, 110 → 21.024. 2√n (trap, used in traps scene): 99 → 19.900, 100 → 20.000,
109 → 20.881, 110 → 20.976. Dots near the edges are close to the ticks (0.05, 0.024): zoom the line enough (≈ 1200 px for 1.4 units)
so 21.024 is visibly to the RIGHT of 21 and 20.976 visibly LEFT. Label dots only with their n (e.g. "n=110"), not with decimals.
Variant line: 14.8 to 16.2, ticks 15 and 16: n=55 → 14.900, 56 → 15.033, 63 → 15.937, 64 → 16.062; 2√56 = 14.967 (left of 15).

## Scenes
**intro** (L0, chapter "The question"): from frame 0 the question formula big: ⌊√n + √(n+1)⌋ = 20, "How many n?". A red trap chip
"11?" appears on "eleven" and gets a red strike on "It's wrong". Keep ≤ 8 s.

**question** L0: full question card (text + formula + 5 choice chips A–E). L1: define floor with one tiny example row,
e.g. ⌊20.9⌋ = 20, ⌊21⌋ = 21 (show as KaTeX, the voice doesn't read them, so keep them small-ish but ≥ 48 px and fade in on L1).
L2: name line only (no extra visual).

**asked** L0: highlight √n and √(n+1) (two colours: primary green #0cc281 and purple #7b61ff, keep these colours for the two roots
all video); show `20 ≤ √n + √(n+1) < 21` under the formula and bring in the ruler with the [20, 21) band. L1: "count n" goal pill.

**try1** pause card, `<Countdown seconds={5}>`, question still visible.

**sol1-guess** (chapter "Solution 1: Guess, then check the edges")
- L0: `√n + √(n+1) ≈ 2√n` (≈ sign).
- L1: `2√n = 20 → √n = 10 → n ≈ 100`. L2: `2√n = 21 → √n = 10.5 → n ≈ 110` (10.5 shown, voice says "ten and a half"; 10.5² = 110.25 may be shown small).
- L3: on the ruler, n arrow pointing right with "n ↑ ⇒ sum ↑" (no dots yet).
- L4: a "Guess ≠ proof" stamp; two edge flags "bottom edge" near 20, "top edge" near 21.

**sol1-low**
- L0: row `√99 < 10`, `√100 = 10` → L1: `√99 + √100 < 20` and the n=99 dot appears LEFT of 20, red ✗ "too small".
- L2: `√100 + √101 = 10 + √101 > 20` (show `√101 > 10`); n=100 dot appears just right of 20, green ✓.
- L3: pill "first n: 100".

**sol1-high** (the squaring rows, right panel, one idea per row; ruler stays at the top)
- L0: general identity row `(√a + √b)² = a + b + 2√(ab)` with a, b in the two root colours.
- L1: n=109: `(√109 + √110)² = 219 + 2√(109·110)` with `109 + 110 = 219` highlighted.
- L2: highlight the middle term `2√(109·110)` (Mark sweep).
- L3: `109 × 110 = 11990 < 12100 = 110²` → `√(109·110) < 110`.
- L4–L5: `(√109+√110)² < 219 + 220 = 439 < 441 = 21²` → n=109 dot just LEFT of 21, green ✓ "still 20".
- L6: n=110: `(√110 + √111)² = 221 + 2√(110·111)`.
- L7: `110 × 111 = 12210 > 12100 = 110²`.
- L8: `(√110+√111)² > 221 + 220 = 441 = 21²`.
- L9: n=110 dot just RIGHT of 21, red ✗ "too big".

**sol1-count**
- L0: all dots n=100…109 fill in (step one by one, left to right, dot to dot — NO counter yet), bracket "n = 100 … 109".
- L1: `109 − 100 + 1 = 10` (first time 10 is a count). L2: Answer reveal "B · 10" with chime at the END of the line; choice B green.

**sol2-square** (chapter "Solution 2: Trap the square") — algebra stack, one idea per row, ≤ x 1880:
- L0: title pill "works for any target".
- L1: `(√n + √(n+1))² = 2n + 1 + 2√(n² + n)`  (show the in-between `n + (n+1) + 2√(n(n+1))` first, then the simplified row).
- L2: `n² < n² + n`. L3: `n² + n < (n + ½)² = n² + n + ¼` (use \dfrac{1}{2}, \dfrac{1}{4}).
- L4: `n < √(n² + n) < n + ½`.
- L5: `×2, then + (2n+1)` arrows → `4n + 1 < (√n + √(n+1))² < 4n + 2`. Box this row (the key result).
- Visual idea: a small integer number line with ticks 4n, 4n+1, 4n+2, 4n+3 and the square shown as a short bar strictly between 4n+1 and 4n+2.

**sol2-gap**
- L0: zoom that mini line: the open gap between 4n+1 and 4n+2, no tick inside (label "no whole number here").
- L1: `20² = 400 ≤ (…)² < 441 = 21²`.
- L2: 400 shown as a tick that cannot be inside the gap → `4n + 1 ≥ 400`.
- L3: `n ≥ 99.75 → n ≥ 100` (or 99¾). L4: `4n + 2 ≤ 441 → n ≤ 109.75 → n ≤ 109`.
- L5: `n = 100, …, 109 → 10 numbers` (green). L6: "When to pick it" card: "big target / messy edges".

**traps** (chapter "Common traps") — trap cards in red #ef4343, each with its sum/working:
- L0–L1: card C "11": `400 ≤ (2√n)² = 4n < 441 → n = 100 … 110 → 11`.
- L2: on the ruler (19.8–21.2) show the n=110 pair: 2√110 dot (hollow, red) just LEFT of 21 and the real sum dot (solid) just RIGHT of 21; label "2√110 < 21 < √110 + √111". Arrow "2√n is a bit too small".
- L3: card A "9": `109 − 100 = 9` with the forgotten end (100) circled; correct `109 − 100 + 1 = 10` small beside.
- L4: card D "20": `(√n + √(n+1))² ≠ n + (n+1)` — middle term `2√(n(n+1))` crossed out in red.
- L5: `400 ≤ 2n + 1 < 441 → n = 200 … 219 → 20`. L6: big "(a+b)² ≠ a² + b²"-style reminder with the roots: `(√n + √(n+1))² ≠ n + (n+1)`.
- L7: card E "21": `400 ≤ 2n + 1 ≤ 441 → n = 200 … 220 → 21` (the ≤ 441 highlighted).

**variant** (chapter "Your turn: a variant") L0: `⌊√n + √(n+1)⌋ = 15`, "How many n?". **try2**: pause card, `<Countdown seconds={5}>`.

**variant-solve**
- L0: `15² = 225 ≤ (…)² < 256 = 16²`. L1: `4n + 1 ≥ 225 → n ≥ 56`. L2: `4n + 2 ≤ 256 → n ≤ 63.5 → n ≤ 63`.
- L3: `n = 56, …, 63 → 8` + Answer chip 8 (chime at line end). Variant ruler (14.8–16.2) may show dots n=55 ✗, 56 ✓, 63 ✓, 64 ✗.
- L4: trap card: `225 ≤ 4n < 256 → n = 57 … 63 → 7`, with 2√56 dot (14.967) LEFT of 15 vs real sum dot for 56 (15.033) RIGHT of 15.

**recap** (chapter "Recap") L0: key-idea card: "Square the sum → trap it between next-door whole numbers" with the boxed
`4n + 1 < (√n + √(n+1))² < 4n + 2`. L1: the gap picture again, "no whole number inside". L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, lib/Thumb.tsx ThumbFrame)
Chip "AMC 10 Practice". Hook 96 px: "Think It's **11?**" with "11?" in red #ef4343. Figure: the floor formula huge,
`⌊√n + √(n+1)⌋ = 20` (the two roots in green/purple), and below it the [20, 21) ruler band with a few unlabelled dots, the last one
with a red "?" just at the 21 tick. No answer, no count, no choices.
