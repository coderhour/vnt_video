# Builder brief: 2026-12-15-when-89-divides

Question `amc_practice_amc10_mock_test_template:c2-097` (AMC 10, level 5): a₁ = 1, a₂ = 4, aₙ₊₂ = 7aₙ₊₁ − aₙ − 2. For how many n,
1 ≤ n ≤ 100, is aₙ divisible by 89? Choices A 5, B 8, **C 9** (correct_index 2), D 10, E 11. `verify.py` passes (brute force on the real
numbers: n = 6, 17, 28, 39, 50, 61, 72, 83, 94; variant answer 7).
59 narration lines, `caption_digits: true`. Hook pattern: **real-world setup** (as assigned): a "number machine" that prints the terms.
Sign-off: "Keep that pencil moving!" → `<SignOff start={at('recap', 2, 0.1)} text="Keep that pencil moving!" />`.
App-first: `meta.json` has `"mp4": "pending"`; do NOT render video.mp4 (user: "Do not create mp4 yet and only for vnt repo").
Duplicate check: no existing video uses this recurrence or the "aₙ = (odd-place Fibonacci)²" trick. Nearest: `2026-11-30-five-apart-gcd`
(Fibonacci-style gcd count), `2026-12-15-five-or-thirteen` (closed form 2ⁿ + 3ⁿ), `2026-12-15-eight-chairs-one-step` (Fibonacci row):
different tricks; don't copy their layouts or hook wording.

Thumb hook chosen: **"Think It's 10?"** (trap D, the false period of 10).

## Visual language (number theory, no bank figure)
- Recurring figure: the **term strip** — tiles 170×110 (value ≥ 56 px), small grey label "a₁", "a₂", … (48 px) under each.
  Intro/asked: a₁…a₅ = 1, 4, 25, 169, 1156 then a "…" tile; centred y ≈ 300, tile centres x = 330, 580, 830, 1080, 1330, 1580.
  The rule is shown as a curved purple (#7b61ff) bracket over each new tile from its two predecessors: "7 × (newer) − (older) − 2".
- **Remainder table** (Solution 1): a row of 13 cells (≈ 120×100, cell centres x = 160 + 128·k, k = 0..12, at y ≈ 330) with header
  "n" (1…13, grey 48 px) above and the remainder "aₙ mod 89" (≥ 56 px) inside. Working rows go in a panel below (y 470–840),
  one row per step, KaTeX ≥ 56 px, ending before x ≈ 1880. The zero cell gets a green #21c45d fill.
- **Fibonacci row** (Solution 2): 11 round chips F₁…F₁₁ = 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89 (diameter ≈ 120, centres x = 160 + 160·k,
  y ≈ 420), "place" numbers 1…11 above in grey 48 px. Odd places get a green ring; even places fade.
- Colours: primary green #0cc281 for the current step, purple for the rule, traps red #ef4343, correct green #21c45d, gold for aha badges.
- Choices row (A 5, B 8, C 9, D 10, E 11) in `Choices` with `<Tex>`.

## Global rules
- Never show 9 as the count (or mark C) before line 27 ("That's nine values. The answer is C, nine!"). The n-list on L25 builds
  with NO running counter; badge "9 values" + green C + chime (at the END of the line) on L27 only.
- Never show the period "11" before L23 (Solution 1) — the cells for terms 12 and 13 appear on L21, the "repeats every 11" bracket on L23.
- Never show squares (√, "²", 89²) or the word Fibonacci before L28 / L32. Intro and question scenes show only raw terms.
  In the intro, a₆ must NOT be shown (it is 7921 = 89²; showing it gives the answer of "term six works" away). Show a₁…a₅ + "…".
- The remainder 0 for term 6 appears only on L17.
- Variant answer 7 appears only on L56.
- "Millions" in L2: a₁₀ = 17 480 761 (verified). Optional: a small tile "a₁₀ = 17,480,761" on L2 (fine; it's not 89-related).
  Don't show any a₁₁…a₁₀₀ values.
- Use digits on screen everywhere; captions use digits (`caption_digits`).

## Scenes (line numbers are global, 1-based; `at(scene, i)` is 0-based within the scene)
**intro** (L1–2, chapter "The question"): from frame 0 a simple "number machine" (rounded box with a slot, purple, at x ≈ 960, y ≈ 200)
feeding tiles out onto the term strip below. L1 tiles 1 and 4 drop out, then 25, 169, 1156 + "…" (quick). L2 a "a₁₀ = 17,480,761" tile
pops far right (big, slightly overflowing feel), then a gold "÷ 89 ?" badge over the strip. Full question card up by ~8 s.
**question** (L3–7): question card: "a₁ = 1,  a₂ = 4,  aₙ₊₂ = 7aₙ₊₁ − aₙ − 2" and "For how many n, 1 ≤ n ≤ 100, is aₙ divisible by 89?"
with the choices row; the strip shrinks to the top. L4 highlight "a₁ = 1, a₂ = 4"; L5 highlight "aₙ₊₂ = 7aₙ₊₁ − aₙ − 2" (under it a tiny
label row: "7 × newer − older − 2"); L6 highlight "1 ≤ n ≤ 100" and "divisible by 89"; L7 choices pop A–E as read.
**asked** (L8–10): strip full size. L8 working row "7 × 4 − 1 − 2 = 25", the 25 tile pulses. L9 "7 × 25 − 4 − 2 = 169", the 169 tile pulses.
L10 the strip zooms out: tiles a₁…a₁₀₀ implied by a long fading "… a₁₀₀" with a red "too big!" tag.
**try1** (L11): pause card, `<Countdown seconds={5}>`, question still visible.
**sol1-rem** (L12–17, chapter "Solution 1: A remainder table"): L12 the remainder table appears with header n = 1…13 (cells empty), cells 1–3
filled 1, 4, 25 (all < 89 so they stay); a note "same rule on remainders" (purple). L13 row "169 − 89 = 80" → cell 4 = 80.
L14 row "7 × 80 − 25 − 2 = 533". L15 row "533 − 5 × 89 = 533 − 445 = 88" → cell 5 = 88. L16 row "7 × 88 − 80 − 2 = 534".
L17 row "534 = 6 × 89" → cell 6 = 0 (green fill, gold "a₆ ✓" badge, the aha beat).
**sol1-table** (L18–23): L18 row "7 × 0 − 88 − 2 = −90". L19 row "−90 + 2 × 89 = 88" → cell 7 = 88. L20 cells 8–11 fill 80, 25, 4, 1 one by
one, each with its small working row in grey (stacked or replacing): "7 × 88 − 0 − 2 = 614 → 614 − 534 = 80", "7 × 80 − 88 − 2 = 470 →
470 − 445 = 25", "7 × 25 − 80 − 2 = 93 → 93 − 89 = 4", "7 × 4 − 25 − 2 = 1". L21 cells 12, 13: "7 × 1 − 4 − 2 = 1", "7 × 1 − 1 − 2 = 4";
cells 12–13 (1, 4) glow in the SAME colour as cells 1–2 (1, 4) with a link arc between the pairs. (Cells 1 and 11 are both 1 — do not
highlight cell 11 here; that's the trap on L47–48.) L22 two little arrows from cells 12, 13 to 14 ("needs only the two before").
L23 a bracket over cells 1–11 labelled "repeats every 11" (gold), and a ghost copy "1, 4, 25, 80, 88, 0, …" sliding in after cell 13.
The table reads as a palindrome 1, 4, 25, 80, 88, 0, 88, 80, 25, 4, 1 — fine to let it show, don't comment on it.
**sol1-count** (L24–27): L24 a number line / row of chips 1…100 (or a 10×10 grid, cells ≈ 64 px, x 640–1280, y 200–840) with n = 6 lit,
then "+11" hops. L25 chips 6, 17, 28, 39, 50, 61, 72, 83, 94 light green AS spoken (hop arrows "+11"). No counter. L26 a ghost "105" past
the end of the grid, red X, "> 100". L27 badge "9 values" + choice C green + chime at the END of the line.
**sol2-squares** (L28–35, chapter "Solution 2: Hidden Fibonacci squares"): L28 the strip 1, 4, 25, 169 (real terms). L29 under each tile
"= 1²", "= 2²", "= 5²", "= 13²" (aha). L30 tile 1156 "= 34²". L31 the roots 1, 2, 5, 13, 34 pulled out into a row (gold).
L32 the Fibonacci row appears, with "+" arcs (1 + 1 = 2, 1 + 2 = 3, …) showing "sum of the two before". L33 chips F₁…F₁₁ light as spoken
(1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89). L34 odd places (1, 3, 5, 7, 9, 11 → 1, 2, 5, 13, 34, 89) get green rings, even ones fade;
tags "place 1, 3, 5, …". L35 row "aₙ = (Fibonacci at place 2n − 1)²" and "a₆ = 89² = 7921" with a link back to "remainder 0" (small chip).
**sol2-fib89** (L36–41): L36 card "89 prime: 89 | x² ⟹ 89 | x" (kid words under it: "89 divides the square → 89 divides the number").
L37 a remainder row under the Fibonacci row: places 11, 12, …. L38 place 11: 89 → "0"; place 12: 144 → "144 − 89 = 55".
L39 two rows aligned: top "0, 55, 55, 110→21, …" (remainders, grey working), bottom "55 × (0, 1, 1, 2, 3, 5, …)"; show only the first
4–5 entries, and the label "55 × the start". L40 the bottom row "0, 1, 1, 2, …, 89" counts 11 places to its next 0 (bracket "11 places").
L41 row of places "11, 22, 33, 44, …" in gold on a strip of place numbers 1…199 (compact).
**sol2-count** (L42–46): L42 the place strip: odd places only (green ticks), end marker "199 = 2 × 100 − 1". L43 chips 11, 33, 55, 77, 99 light
as spoken; L44 121, 143, 165, 187 light as spoken (even multiples 22, 44, … shown crossed/greyed). L45 "9 places → 9 terms", with a mapping row
"place 11 → n = 6, place 33 → n = 17, …, place 187 → n = 94" (show at least first two and last; formula "n = (place + 1) ÷ 2").
L46 small card "when to pick it: first terms look famous".
**traps** (L47–51, chapter "Common traps"): one red trap card per wrong choice:
 - D 10 (L47–48): the remainder table with cells 1 and 11 (both "1") ringed red and a "gap 10?" arc; L48 the pairs (1, 4) at cells 1–2 and
   (1, 1) at cells 11–12 shown side by side: "(1, 4) ≠ (1, 1)" red, then cells 12–13 (1, 4) green: "real repeat: gap 11". Small sum:
   "6, 16, 26, …, 96 → 10 ✗".
 - A 5 (L49): "places 11 → 33: gap 22", "terms 6 → 17: gap 11"; wrong list "6, 28, 50, 72, 94 → 5 ✗".
 - B 8 (L50): the odd multiples 11 … 165 (8 chips) with 187 missing, then 187 flashes in green: "187 ≤ 199 ✓" → "8 ✗ / 9 ✓".
 - E 11 (L51): "gap = 11, count = 9" (red X on 11 as a count).
**variant** (L52, chapter "Your turn: a variant"): card "Same list: aₙ₊₂ = 7aₙ₊₁ − aₙ − 2, a₁ = 1, a₂ = 4" and
"For how many n, 1 ≤ n ≤ 50, is aₙ divisible by 13?"
**try2** (L53): pause card, `<Countdown seconds={5}>`, variant still visible.
**variant-solve** (L54–56): L54 remainder table mod 13 (9 cells): 1, 4, 12, 0, 12, 4, 1, 1, 4 filling as spoken (169 = 13 × 13 as a tiny tag
under the 0). L55 bracket "repeats every 7", zero at n = 4. L56 chips 4, 11, 18, 25, 32, 39, 46 light as spoken → "7 values" green.
Optional corner note: "13 = Fibonacci place 7" (small, grey).
**recap** (L57–59, chapter "Recap"): L57 card "huge terms → keep remainders → find the repeat"; L58 card "aₙ = (Fibonacci)²: 1², 2², 5², 13², …";
L59 SignOff.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Think It's 10?"** (red "10"; shares no word with the title). Figure: the term strip big —
tiles 1, 4, 25, 169, then a "…" tile — and a gold "÷ 89 ?" badge over it. No remainder table, no squares, no Fibonacci, no 9, no 11, no choices.

## meta.json
Title chosen: "1, 4, 25, 169… When Does 89 Divide It? | AMC 10 Sequences" (57 chars) + thumb "Think It's 10?". Considered:
1. "1, 4, 25, 169… When Does 89 Divide It? | AMC 10 Sequences" + "Think It's 10?" (chosen)
2. "Seven Times, Minus Two: Where's 89? | AMC 10 Recurrence" + "Millions Fast"
3. "100 Terms: Which Divide by 89? | AMC 10 Sequence Problem" + "Not Every 10!"
4. "A Sequence Hiding Fibonacci Squares | AMC 10 Sequences" + "Divisible by 89?" (gives Solution 2 away)
5. "How Often Is This a Multiple of 89? | AMC 10 Recurrence" + "1, 4, 25, 169…"
1 beat 3: the problem's own numbers lead (a number beats an adjective), and the thumb's trap number pairs with it; 3 is drier.
Query test: "AMC 10 sequence divisible by 89", "recursive sequence remainder problem", "Fibonacci squares sequence" — key words
(sequence, 89, divisible, recursive, remainder, Fibonacci) are in the title or description lines 1–3.
Description's chapter lines are the placeholder line "CHAPTERS": replace with tts.py's chapter list.
