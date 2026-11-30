# Builder brief: 2026-11-19-die-vs-larger-of-two

Question `amc_practice_amc8_mixed_template:c1-538` (no bank figure). Answer **55/216, choice A** (index 0).
`verify.py` checks every number below. Do not change any maths or line meaning. 49 lines (aim ~6:30).
Hook pattern: guess-first ("One die versus the best of two. How often does the lone die win? Guess!").

`caption_digits` is on. Fractions are spoken "fifty-five over two hundred sixteen"; add `captions` overrides where
needed so they show as `55/216`, `5/12`, `91/216`, `1/2`, `125/216`, `225/1296`, `25/144`.
TTS: "Ann" is heard as "and" at a line start. No line starts with "Ann"/"Ann's" now; keep it that way if you reword
(put "Here's the question." / "This time," / "Say" in front, or use "she/her").

**No-spoiler rules.** Nothing pre-pause can be measured, so no figure needs drawing off-scale. Never show 55/216
(or "55" as a total) before sol1-total L3; never show 25/144 or 225 before variant-answer L3/L6 (225 first at L3,
25/144 only at L6). The hook/intro must not show any choice value or "1 in 4".

## Visual language (all scenes)
- Characters: two simple name chips (no faces/likenesses), **Ann** in primary green `#0cc281`, **Ben** in secondary
  purple `#7b61ff`. Everything Ann's = green, Ben's = purple. Do NOT reuse the movie-night look/props of
  `2026-11-19-ana-ben-die-race` (no movie/popcorn/clapper); this video is "one die vs the best of two".
- Dice: drawn pip faces ≥ 90 px. Ann has ONE die; Ben has TWO dice with a "keeps the larger" bracket/arrow pointing
  to the larger face (on a match, the bracket points to the shared value).
- **The 6×6 grid** (Solution 1, traps B/C, variant): Ben's die 1 down the left (1–6, top to bottom), Ben's die 2
  across the top (1–6, left to right), digits ≥ 48 px, cells ≈ 70–80 px, grid at x ≈ 200–760, y ≈ 180–740.
  Axis labels "Ben's 1st die" (left) and "Ben's 2nd die" (top). Shaded cells (Ann wins) = green fill. The cells
  with both dice < a are the TOP-LEFT (a−1)×(a−1) square: draw it as a growing square from the top-left corner.
- Right panel x ≈ 900–1860: tally / equation rows, KaTeX ≥ 56 px, `\dfrac` everywhere. Stage above y ≈ 860.
- Trap marks: `#ef4343` ✕ / strike, never a cell fill. Success `#21c45d` for the answer badge.

## Scenes (L = line number, 1-based; "shows" = numbers that must be on screen on that line)

**intro** (1 line, 15 words; figure from frame 0) — one green die on the left vs two purple dice on the right with
the "best of two" bracket, a big "?" between. Text "1 die vs the best of 2". Shows: 1, 2. No choices yet.

**question** — full question card by ~6–8 s, with the five choices row (KaTeX `\dfrac`): A 55/216, B 5/12,
C 91/216, D 1/2, E 125/216. L1 highlight "Ann · one die"; L2 highlight "Ben · two dice · keeps the larger";
L3 highlight "greater than". L4 "Hi, I'm Vantee." (shared clip).

**asked** — L1: Ben's two dice glow ("2 tries"), a small "tie → not Ann's win" note: equal faces (e.g. 4 vs 4)
with a ✕ under Ann. L2 goal pill: "P(Ann > Ben's larger)". Shows: 2.

**try1** — pause card, `hold: 5`, `<Countdown seconds={5}>`, question + choices still visible.

**sol1-key** (chapter "Solution 1: one number at a time")
- L1: Ann's die cycles faces 1…6 (step, no tween through invalid states), lands on a placeholder "a".
- L2: rule card: "Ben's larger < Ann's number ⇔ BOTH dice < Ann's number" — show an example pair (2, 3) vs Ann 4 ✓
  and (2, 5) vs Ann 4 ✗ (the 5 is not below 4).
- L3: draw the empty 6×6 grid; row "6 × 6 = 36". Shows: 36, 6, 6.

**sol1-grids**
- L1: Ann's die shows 4. Highlight rows 1–3 and columns 1–3. Shows: 4, 1, 2, 3.
- L2: the top-left 3×3 square fills green, counter "3 × 3 = 9", label "9 of 36". Shows: 3, 3, 9, 36.
- L3: two mini grids (small 6×6 thumbnails, ~25 px cells) in a row of six slots: Ann 1 → empty grid "0";
  Ann 2 → single top-left cell "1 × 1 = 1". Shows: 1, 0, 2, 1.
- L4: Ann 3 → 2×2 "2 × 2 = 4"; Ann 5 → 4×4 "4 × 4 = 16". Shows: 3, 4, 5, 16 (and 2, 2 / 4, 4).
- L5: Ann 6 → 5×5 "5 × 5 = 25". Now all six mini grids in order 1–6 with counts 0, 1, 4, 9, 16, 25 under them;
  "squares!" sparkle on the corner squares. Shows: 6, 5, 5, 25.

**sol1-total**
- L1: row "0 + 1 + 4 + 9 + 16 + 25 = 55" (the 55 lands on the spoken word).
- L2: six full grids (stack) labelled "Ann: 1, 2, 3, 4, 5, 6 — each equally likely". Shows: 6, 36.
- L3: "6 × 36 = 216", then "55 wins out of 216". Shows: 6, 36, 216, 55.
- L4: answer reveal `\dfrac{55}{216}` + choice A highlighted, soft chime at END of line (strong motion beat here).
- L5: "≈ 0.25 — a bit more than 1 in 4" chip next to the answer (55/216 ≈ 0.2546). Shows: 1, 4.

**sol2-three** (chapter "Solution 2: three dice, who's on top?")
- L1: three dice in a row (Ann green, Ben purple ×2), "6 × 6 × 6 = 216". Shows: 6, 6, 6, 216.
- L2: a podium / "highest" crown over Ann's die; note "strictly highest — no tie at top". Shows: 3.

**sol2-distinct**
- L1: example (5, 2, 3) all different; row "6 × 5 × 4 = 120" with the counts appearing under dice 1, 2, 3
  ("6 choices, 5 left, 4 left"). Shows: 6, 5, 4, 120.
- L2: three copies of the crown, one per die, "each equally likely"; row "120 ÷ 3 = 40" (render as
  `\dfrac{120}{3} = 40`). Shows: 120, 3, 40. Label: "Ann on top: 40".

**sol2-match**
- L1: Ben's dice both 1 (1, 1); Ann's die steps 2, 3, 4, 5, 6 → "5 ways". Shows: 1, 2, 6, 5.
- L2: a staircase list: "1,1 → 5 · 2,2 → 4 · 3,3 → 3 · 4,4 → 2 · 5,5 → 1", row "5 + 4 + 3 + 2 + 1 = 15".
  Also show "6,6 → 0" faded (Ann can't beat double sixes). Shows: 2, 4, 3, 2, 1, 5, 15.
- L3: examples of "other" cases with ✕: (4 | 4, 2) tie at top, (3 | 5, 3) below one. No numbers spoken
  beyond the dice faces.
- L4: "40 + 15 = 55", then "55/216 ✓" matching Solution 1. Shows: 40, 15, 55, 216.
- L5: tip card: "Fair question: which of 3 dice is on top? → each 1/3". Shows: 3.

**traps** (chapter "Common traps"; one card per wrong choice, red ✕ on the choice, the working beside it)
- L1: card B `\dfrac{5}{12}`: Ben with ONE die (a 6-wide strip / 6×6 grid of Ann vs one die). Shows: 5/12.
- L2: counts per Ann number 0, 1, 2, 3, 4, 5 → "0+1+2+3+4+5 = 15", "15/36 = 5/12". Shows: 0–5, 15, 36.
- L3: card C `\dfrac{91}{216}`: "tie counted as a win" — e.g. Ann 4 vs Ben (4, 2) marked "tie ≠ win".
  Shows: 91/216.
- L4: squares now include the diagonal: "1 + 4 + 9 + 16 + 25 + 36 = 91" (show one mini grid with the 4×4 square
  for Ann 4 vs the correct 3×3). Shows: 1, 4, 9, 16, 25, 36, 91.
- L5: card D `\dfrac{1}{2}`: a balance scale tipped toward Ben's two dice; "not a fair game: Ben gets 2 tries".
  Shows: 1/2, 2.
- L6: card E `\dfrac{125}{216}`: label "Ben's chance, not Ann's". Shows: 125/216.
- L7: row "216 − 91 = 125" with 91 labelled "Ann ties or wins". Shows: 216, 91, 125.
- L8: habit card: "larger of the dice < n ⇔ EVERY die < n".

**variant** (chapter "Your turn: the best of three") — Ann's one die vs Ben's THREE dice with a "keeps the largest"
bracket. Text "P(Ann > Ben's largest of 3)?". No numbers besides 3. Do NOT show any cube or total.

**try2** — pause card, `hold: 5`, `<Countdown seconds={5}>`, variant question still visible.

**variant-answer** (chapter "Best of three: the answer")
- L1: rule "all 3 of Ben's dice < Ann's number".
- L2: a 3×3×3 cube (isometric little cubes) for Ann = 4, "3 × 3 × 3 = 27"; then label "cubes!". Shows: 4, 3, 27.
- L3: row of six counts under Ann 1–6: 0, 1, 8, 27, 64, 125, then "= 225". Shows: 0, 1, 8, 27, 64, 125, 225.
- L4: "6 × 6 × 6 × 6 = 1296" (four dice: Ann's + Ben's three). Shows: 6 (×4), 1296.
- L5: `\dfrac{225}{1296}`, then "÷ 9" on top and bottom. Shows: 225, 1296, 9.
- L6: reveal `\dfrac{25}{144}`, soft chime at END of line. Shows: 25/144.

**recap** (chapter "Recap")
- L1: card "Fix one player's number → count the other's ways to land below it".
- L2: "add over every number ÷ all outcomes", with the 0+1+4+9+16+25 = 55 → 55/216 row small beneath as the example.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Roll some dice and test it!" />`.

## Thumb (`Thumb` export, `ThumbFrame`, chip "AMC 8 Practice")
Hook (96 px): **"1 Die vs Best of 2"**. Figure: one big green die (e.g. showing 5) facing two purple dice (e.g. 3 and 6)
with the "best of 2" bracket on the larger, a big "?" between them. No answer, no fraction, no choices, no captions.

## meta.json (as of now)
- title: `One Die vs the Best of Two: Guess the Chance | AMC 8 Probability` (63 chars)
- description:
```
Ann rolls one die. Ben rolls two dice and keeps the larger. What's the chance Ann's number is higher?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on dice probability with the larger of two rolls, solved by fixing one roll at a time on a 6-by-6 grid and with a three-dice symmetry trick. (Level 5 of 5)
Vantee solves it two ways, explains every wrong choice, and gives you a best-of-three challenge.

<chapter lines from tts.py>
```
- pinned_comment: `Ann rolls one fair die. Ben rolls two fair dice and keeps the larger number. What's the probability that Ann's number is greater than Ben's? Comment your answer before you watch the solution!`
- created `2026-11-19`, question_id `amc_practice_amc8_mixed_template:c1-538`, `"mp4": "pending"` if app-first as the batch does, `posts: []`.
