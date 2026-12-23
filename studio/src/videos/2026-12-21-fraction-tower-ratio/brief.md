# Build brief: 2026-12-21-fraction-tower-ratio

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c1-102` (difficulty 5). Answer **1/9** (Choice B,
index 1). Variant (top 1/2 + … + 1/7, bottom 6/1 + 5/2 + … + 1/6) answer **1/7**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, AND narration.json has a `"captions"` map (30 lines) that writes fractions as
`9/2` etc. It is keyed on the exact line text: **if you reword a line, update its `captions` key too**, or the fraction
caption silently falls back to "9 over 2". Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860 (captions below).

**No figure, so the off-scale rule is n/a.** The bank has no SVG. The "figure" is the big stacked fraction itself (the
"tower"): a KaTeX `\dfrac{\frac12+\frac13+\frac14+\cdots+\frac19}{\frac81+\frac72+\frac63+\cdots+\frac18}` at ≥ 64 px, on
screen from frame 0. Never draw bars/areas proportional to the sums before the reveal.

Bank prompt (verbatim on the question card): "What is \(\dfrac{\frac{1}{2}+\frac{1}{3}+\frac{1}{4}+\cdots+\frac{1}{9}}{\frac{8}{1}+\frac{7}{2}+\frac{6}{3}+\cdots+\frac{1}{8}}\)?"
Choices (in this order, lettered A–E): 1/10, 1/9, 1/8, 2/9, 8/9.

Hook pattern: **real-world setup** (assigned), character **Mabel**: "Mabel's calculator died halfway through this giant
fraction. Can you finish without one?" No size claim, no method, rules out nothing. Optional: a small grey calculator icon
with a blank screen next to the tower in the intro only (no digits on its screen).

Near-twins: none. Same topic only (fraction sums, different method): `2026-11-18-triple-product-fractions`,
`2026-11-19-sum-inverse-squares` (telescoping / estimation): keep visuals different (no telescoping cancel-cascade look).

## Global rules
- **The answer 1/9 is also the LAST TERM OF THE TOP.** Before `sol1-factor` line 4, never highlight, colour, pulse or
  link the top's 1/9 term, and never highlight chip B. Same in the variant: never highlight the top's 1/7 before
  `variant-sol` line 5. Neutral colour (#333) for the whole top sum until then.
- Full question card (verbatim bank prompt "What is ⟨tower⟩?") AND the A–E choice row are on screen by the END of
  `question` L1 (~4 s, well before 8 s). Later question lines only box rows and pulse chips.
- Every number spoken is on screen at that moment, and every spoken result stays on screen ≥ 2 s.
- No chained false equations: write `7/2 = 9/2 − 2/2` and `2/2 = 1` as separate rows, never `7/2 = 9/2 − 2/2 = … + 1`.
- Use `\dfrac` or `\frac` inside a `\dfrac`, never `\tfrac`. Math ≥ 48 px.
- Colours: "nine" pieces (9/m) primary green `#0cc281`; the "−1" / "1 +" pieces violet `#7b61ff`; traps red `#ef4343`;
  correct answer success `#21c45d`.
- Clocks: none.

## Scenes
**intro** (L1): the tower centred, big (≈ 96 px math). Title chip "AMC 8-style" top-left. No choices yet.

**question**: at the start of L1 ("Hi, I'm Vantee.") the tower slides into the question card (top-centre, y≈120–420) as
the verbatim prompt "What is ⟨tower⟩?", and the 5 chips (y≈520) A 1/10, B 1/9, C 1/8, D 2/9, E 8/9 pop in — all done by the
end of L1. L2: box the whole TOP row (neutral; never the 1/9 term alone). L3: box the bottom row. L4: small helper text
"top ÷ bottom = ?" under the card (not card text). L5–L6: pulse each chip as it is read.

**asked**: L1: two small tags "8 fractions" over the top and over the bottom; then a grey note "common denominator for the
top: 2520" (lcm(2..9) = 2520; it's the top only — don't attach it to the bottom). L2: the 2520 note crosses out lightly;
a dashed double-arrow links top row ↔ bottom row with a "?" (no 9 on it).

**try1** (pause, hold 5): `<Countdown seconds={5}>`, the question card + choice row still visible, calm.

**sol1-nine** (chapter "Solution 1: split the bottom"): the bottom row written out in full as 8 fraction tiles:
8/1, 7/2, 6/3, 5/4, 4/5, 3/6, 2/7, 1/8. L1: under 8/1 then 7/2, a small sum badge "8+1 = 9", "7+2 = 9". L2: badges for
the rest pop left→right ("6+3 = 9" … "1+8 = 9"), all green; banner "numerator + denominator = 9". L3: zoom on 7/2:
rows `7/2 = 9/2 − 2/2` then (new row) `2/2 = 1`. Hold.

**sol1-split**: L1: under each tile its split appears in turn: `9/m − 1` (9/m green, −1 violet); speak-sync: 6/3 → `9/3 − 1`,
8/1 → `9/1 − 1`, then the rest fill quickly. L2: row: `bottom = 9/1 + 9/2 + … + 9/8 − (1+1+…+1)` with the eight violet 1s
gathered into "− 8". L3: `9/1 = 9`, then `9 − 8 = 1` (separate rows); the 9/1 tile and the −8 merge into a single "1".
L4: `1 = 9/9` (green), and the bottom row becomes `9/2 + 9/3 + … + 9/9`.

**sol1-factor**: L1: `bottom = 9 × (1/2 + 1/3 + … + 1/9)` — the 9 slides out front. L2: copy of the top row slides down onto
the bracket and they match (glow the WHOLE bracket, not one term); `bottom = 9 × top`. L3: `top ÷ bottom = ` with an empty
slot (no number). L4 (reveal, strong motion beat): `1/9` in success green fills the slot; chip B turns green. Hold 1.2 s.

**sol2** (chapter "Solution 2: grow the top"): L1: `9 × top = 9/2 + 9/3 + … + 9/9`. L2: under 9/2: `9 × 1/2 = 9/2` then
`9/2 = 1 + 7/2` (violet 1, green 7/2). L3: `9/3 = 1 + 6/3`, `9/4 = 1 + 5/4`. L4: `9/8 = 1 + 1/8`, `9/9 = 1 + 0`.
(Show all 8 splits as a column, j = 2…9; the middle ones 9/5…9/7 may appear without narration.) L5: the eight violet 1s fly
together into "8", relabelled `8/1`; the green leftovers line up: `7/2, 6/3, …, 1/8` (the `0` from 9/9 fades). L6: the row
`8/1 + 7/2 + 6/3 + … + 1/8` overlays the bottom row from the card: match; `9 × top = bottom`, small `1/9` again (green).
L7: two small cards side by side: "Split the bottom" vs "Build it from the top" with the tip text "spot the multiplier".

**traps** (chapter "Common traps"): L1: chips D 2/9 and E 8/9 in red outline; "top < 2". L2: `1/2 + 1/3 + 1/4 + 1/5 < 1 1/3`
and `1/6 + 1/7 + 1/8 + 1/9 ≤ 2/3` (two separate rows), then `top < 2`. L3: `8/1 + 7/2 = 11 1/2`, so `bottom > 11`.
L4: `answer < 2/11`; a short number line 0…1/4 with a tick at 2/11, 2/9 just right of it, 8/9 as an arrow off the right
end ("way bigger"); cross out D and E. (This number line is not to scale-critical; keep 2/9 visibly right of 2/11.)
L5: chip C 1/8 red; the false equation `bottom = 8 × top` in red with a ✗. L6: "8 = biggest numerator" pointing at 8/1;
then `bottom − 8 × top = top` (true, green), i.e. one whole top short. L7: chip A 1/10 red; badge "numerator + denominator
= 10?" ✗. L8: badge corrected to "= 9" ✓; then 1/10, 1/9, 1/8 shown on the same 0…1/4 number line, all left of 2/11,
bunched together: "size check can't tell these apart" → "exact match can". Don't colour 1/9 green here beyond chip B
(already revealed, fine).

**variant** (chapter "Your turn: a variant"): new tower `\dfrac{\frac12+\frac13+\cdots+\frac17}{\frac61+\frac52+\cdots+\frac16}`
with L1 (top) and L2 (bottom) boxed like the question card. No choices. Never highlight the 1/7 term.

**try2** (pause, hold 5): `<Countdown seconds={5}>`, variant tower visible.

**variant-sol**: L1: badges "6+1 = 7", "5+2 = 7", … under the bottom tiles. L2: `bottom fraction = 7/m − 1`. L3:
`7/1 − 6 = 1` then `1 = 7/7` (separate rows). L4: `bottom = 7 × top`, `top ÷ bottom = ` empty slot. L5: `1/7` green.

**recap** (chapter "Recap"): L1: big-idea card: "Rewrite one sum, term by term, until it matches the other." L2: "The shared
sum cancels." with the two towers' top rows struck through together. L3: sign-off:
`<SignOff start={at(scene, 2, 0.1)} text="Look for the hidden match!" />`.

## Thumb (`Thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook (96 px): **"Calculator Died?"** (2 words; not in the title). Figure: the big tower, top and
bottom rows clearly readable at 0.25 scale (use `\frac12+\frac13+\cdots+\frac19` over `\frac81+\frac72+\cdots+\frac18`,
≥ 110 px), optional small blank calculator icon. No answer, no choice row, no 1/9 highlight.

## Titles (5 title + thumb pairs)
1. "16 Fractions, One Tower: What's It Worth? | AMC 8 Fractions" + "Calculator Died?" ← picked
2. "Sixteen Fractions, One Exact Answer | AMC 8 Fractions" + "Calculator Died?"
3. "Calculator Dead, Giant Fraction Left | AMC 8 Fractions" + "Finish It?"
4. "Top Sum Over Bottom Sum: What's the Ratio? | AMC 8 Fractions" + "Add These?"
5. "16 Fractions in One Giant Fraction: Value? | AMC 8 Fractions" + "Calculator Died?"
Picked 1 over 2: a number from the problem plus the concrete "tower" picture, with the question shape; 2's "exact answer"
is vague. No 9, no method words ("cancel", "match") in title or thumb.
Query test: "AMC 8 fraction sum problem", "sum of fractions divided by sum of fractions" → "AMC 8 Fractions" in the title,
"sums of fractions" / "1/2 + 1/3 + … + 1/9" in description lines 1 and 4.
