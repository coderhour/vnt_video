# Build brief: 2026-12-14-triple-six-to-nine

AMC 8-style explainer, question `amc_practice_amc8_number_theory_template:c1-196` (difficulty 5). Answer **2** (choice B,
index 1): n = 12 and 75. Variant (n < 100, 6 divisors, 2n has 9) answer **3** (n = 18, 50, 98).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides for the "3n" / "2n" lines. Line numbers below are
1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-11-18-divisors-720-six`** (same topic: six-divisor shapes, recipe shown on 12). Keep visuals
different: that video used divisor lists and a "recipe" built on 12; here use **prime-power block stacks** (below), the
recipe on **20**, and never a list of 720's divisors. Also related: `2026-11-30-square-triples-divisors` (AMC 10, divisor
count after squaring); don't reuse its look.

**No figure.** Number theory: block stacks, equation rows, candidate chips. Nothing drawn to scale, so no off-scale concern.

Bank prompt (verbatim on the question card): "How many positive integers \(n\) less than \(100\) have exactly \(6\)
positive divisors, while \(3n\) has exactly \(9\) positive divisors?"
Choices (in this order, lettered A–E): 1, 2, 3, 4, 5.

Hook pattern: **real-world / surprise claim** ("Tessa triples a number with six divisors, and it ends up with nine!").
The assigned trap-first was NOT used: the bank's two traps (1 and 3) are both next to the answer 2. The hook makes no size
claim and rules out no choice (it doesn't say "which ones" or "only one").

## TTS notes
- "three n" / "two n" must be read as "three N". If `--check` hears "three and" / "three in", reword to "three times n"
  only on that line and list the change. Never start a line with a bare "n" (none does now).
- "Choice A, one, …": if "A" is swallowed, keep "Choice A".
- "six thousand five hundred sixty-one" must stay whole.

## Global rules
- Never show 2 as the answer, a ✓ on choice B, the pair "12 and 75" together as THE answer, or "n = 3 × p²" before
  sol1-shape L3. 12 and 75 first appear in sol1-list L1; ✓ on B only at sol1-list L4.
- Pre-pause scenes (intro, question, asked, try1) show no 12, 75, 36, 225, no "3²", no "p²", no "square".
- Never show the variant's 18 / 50 / 98 / 3 before variant-answer. variant + try2 show only the variant question (no choices).
- Shown == said: the numbers listed per line are the new numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for fractions (never `\tfrac`).
- No chained false equations: write `3 × 4 = 12` and `d(12) = 6` as separate rows; never `3×4=12→6`.
- Don't write "d(n)" on screen; write "12: 6 divisors". Write `3n`, `2n` with italic n.
- Reveals (sol1-list L4, variant-answer L5): chime at the END of the line. Traps in error red `#ef4343`, correct in
  success `#21c45d`; the prime 3 always in secondary violet `#7b61ff`, other primes in primary green `#0cc281`.

## Shared visual: block stacks (the "recipe")
A number is drawn as one vertical stack of square blocks per prime (block 70 px, 8 px gap), the prime under the stack
as a label, the power = number of blocks. Above each stack a small chip "k + 1 options". Between stacks a "×", and at the
right "= N divisors". Tripling = one violet 3-block drops onto the 3-stack (or a new 3-stack appears). Reuse this in
sol1-recipe, sol2 and the variant answer. Stage centre x ≈ 960, stacks sit on a baseline at y ≈ 640.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a mystery number tile "n" (big, centre-left, x ≈ 620) with a badge "6 divisors", an arrow "× 3" to a tile "3n"
(x ≈ 1300) with a badge "9 divisors" that pops in on "nine". Small name tag "Tessa". Numbers: 6, 3, 9. No choices yet.

### question, 4 lines
Tiles shrink to the top (y ≈ 150). The full prompt card appears on L1 ("Hi, I'm Vantee.") so the question is on screen
by ~5 s; the choice row arrives on L2 (by ~8 s, all five chips, then highlighted one by one on L4).
- L2: highlight "less than 100". L3: highlight "exactly 6" and "3n … exactly 9". L4: chips A 1, B 2, C 3, D 4, E 5 pulse
  as said.

### asked, 2 lines
- L1: row "10 → 1, 2, 5, 10" (four chips) and "4 divisors". Numbers: 10, 4, 1, 2, 5.
- L2: goal card: "n < 100", "n: 6 divisors", "3n: 9 divisors". Numbers: 100, 6, 9.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-recipe (chapter "Solution 1: start from three n"), 3 lines
- L1: row `20 = 2² × 5`; block stacks: 2-stack of 2 green blocks, 5-stack of 1 green block. Numbers: 20, 2, 5.
- L2: chip above the 2-stack "0, 1 or 2 twos → 3", above the 5-stack "in or out → 2". Numbers: 0, 1, 2, 3, 5.
- L3: `3 × 2 = 6 divisors`; rule pill "add 1 to each power, then multiply". Numbers: 3, 2, 6, 1.

### sol1-nine, 4 lines
- L1: tile "3n: 9 divisors". Numbers: 3, 9.
- L2: two recipe cards side by side: "9" and "3 × 3". Numbers: 9, 3.
- L3: card "9" expands: one stack of 8 blocks, labelled `p⁸`; then the block colour turns violet and the label becomes `3⁸`
  with note "3n is a multiple of 3". Numbers: 8, 3.
- L4: row `3⁸ = 6561`, then a separate row `n = 6561 ÷ 3 = 2187` with "> 100" and the card struck red. Numbers: 6561, 100
  (2187 appears on screen as the division result; acceptable since "way over one hundred" is said — or omit 2187 and show
  just "n > 100"; prefer omitting it).

### sol1-shape, 4 lines
- L1: card "3 × 3": two stacks of 2 blocks; the left one turns violet and gets label 3, the right one green with label "p".
  Numbers: 3, 2 (the powers).
- L2: row `3n = 9 × p²` (9 = the violet stack). Numbers: 9.
- L3: one violet block lifts off (÷ 3): row `n = 3 × p²`, note "p ≠ 3". Numbers: 3.
- L4: recipe chips above n's stacks: 3-stack "2 options", p-stack "3 options", `2 × 3 = 6 ✓`. Numbers: 2, 3, 6.

### sol1-list, 4 lines
Candidate table, one row per prime: p | 3 × p² | verdict.
- L1: rows `p = 2: 3 × 4 = 12` and `p = 5: 3 × 25 = 75` (green). Numbers: 2, 3, 4, 12, 5, 25, 75.
- L2: row `p = 7: 3 × 49 = 147` with red "≥ 100, too big"; a faded "11, 13, …" arrow. Numbers: 7, 3, 49, 147.
- L3: check rows `36: 9 divisors` and `225: 9 divisors` (3 × 12, 3 × 75 drawn as small arrows from 12 and 75). Numbers: 36,
  225, 9.
- L4: big green "2"; choice B gets ✓ (strong motion beat). Chime at line end.

### sol2 (chapter "Solution 2: watch the threes"), 7 lines
Block stacks: a generic n with a violet 3-stack and green "other primes" stacks.
- L1: a violet block drops onto the 3-stack; label "power of 3: +1". Numbers: 3, 1.
- L2: green stacks get a lock icon "unchanged".
- L3: case card "no 3": a new violet single-block stack appears, chip "×2"; row `6 × 2 = 12` with "not 9" in red.
  Numbers: 3, 2, 6, 12, 9.
- L4: case card "one 3": 3-stack goes from 1 to 2 blocks, chip "2 → 3 options"; row `6 × \dfrac{3}{2} = 9` green.
  Numbers: 3, 2, 6, 9.
- L5: case card "two 3s": chip "3 → 4"; row `6 × \dfrac{4}{3} = 8` red "No". Numbers: 3, 4, 6, 8.
- L6: row `3⁵ = 243` red "too big"; then summary row `n = 3 × p²` (p ≠ 3). Numbers: 3, 5 (243 may appear as the value of
  3⁵: say-and-show mismatch is small; prefer showing just `3⁵` with "too big").
- L7: "When to use it" pill: "one prime gets multiplied in → watch only its power".

### traps (chapter "Common traps"), 7 lines
One red card per wrong choice, headed by letter + value; voiced card full opacity, others dimmed.
- L1 (A, 1): row "12 ✓ … stop" and a faded 75 that pops back in green "missed". Numbers: 1, 12, 75.
- L2 (C, 3): chips 12, 75, 147; 147 struck with "≥ 100". Numbers: 3, 147, 100.
- L3 (E, 5): pill "9 is odd → 3n is a perfect square?". Numbers: 5, 3, 9.
- L4: chips 3, 12, 27, 48, 75 (n with 3n a square).
- L5: row `3 × 48 = 144`, then a separate row `144: 15 divisors` red. Numbers: 3, 48, 144, 15.
- L6 (D, 4): the chip 3 struck ("2 divisors"); 4 chips remain. Numbers: 4, 3, 2.
- L7: 27 struck "4 divisors", 48 struck "10 divisors"; 12 and 75 glow green. Numbers: 27, 4, 48, 10, 12, 75.
(verify.py checks every number in these stories: 3n square ⇒ n ∈ {3, 12, 27, 48, 75}, d(144) = 15, d(27) = 4, d(48) = 10.)

### variant (chapter "Your turn: double it"), 2 lines
Card: "n < 100, n: 6 divisors, 2n: 9 divisors. How many n?" Numbers: 100, 6, 2, 9. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Double it: the answer"), 5 lines
- L1: row `2⁸ = 256`, then `n = 128` red "too big". Numbers: 2, 8, 128 (256 optional; prefer omitting it).
- L2: stacks: 2-stack of 2 blocks (green-yellow), p-stack of 2 blocks; rows `2n = 4 × p²` and `n = 2 × p²`. Numbers: 2, 4.
- L3: rows `p = 3: 18`, `p = 5: 50`, `p = 7: 98`, `p = 11: 242` red "too big". Numbers: 3, 18, 5, 50, 7, 98, 11, 242.
- L4: "6 divisors ✓" ticks beside 18, 50, 98. Numbers: 6.
- L5: green badge "3" (chime at line end).

### recap (chapter "Recap"), 3 lines
- L1: card "Work out what the bigger number must look like, then undo the change." (no numbers)
- L2: card "Divisors: add 1 to each power, then multiply." Numbers: 1.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Catch you at the next one!" />`.

## Titles (5 title + thumb-hook pairs)
1. `n Has 6 Divisors, 3n Has 9: How Many n? | AMC 8 Divisors` (56) — thumb "Triple It: Which Ones?"
2. `Triple It: 6 Divisors Become 9? | AMC 8 Number Theory` (53) — thumb "n < 100 Only"
3. `6 Divisors Before, 9 After Tripling | AMC 8 Number Theory` (57) — thumb "Which n Work?"
4. `Times 3 Turns 6 Divisors Into 9 | AMC 8 Number Theory` (53) — thumb "Count Them All"
5. `When Does 3n Have 9 Divisors? | AMC 8 Number Theory` (51) — thumb "Six Becomes Nine"
**Pick 1**: it states the whole puzzle in search words ("6 divisors", "3n", "9", "AMC 8 Divisors"); #2 hides the "n < 100"
counting ask and reads vaguer.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Triple It: Which Ones?"** Figure: the intro's two tiles big: "n · 6 divisors"
→ "× 3" (violet) → "3n · 9 divisors", with a "?" on the n tile. Never 2, 12, 75, no choice row.
