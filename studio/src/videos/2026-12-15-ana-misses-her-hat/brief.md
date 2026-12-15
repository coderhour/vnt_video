# Build brief: 2026-12-15-ana-misses-her-hat

AMC 10-style explainer (app-first), question `amc_practice_amc10_counting_template:c2-049` (difficulty 5, probability).
Answer **8/9** = choice **B** (index 1). Variant (eight students, Ana not matched) answer **6/7**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and
list every reworded line). `caption_digits` is on, and `captions` overrides turn every "N over M" into `N/M`.
Line numbers below are 1-based within each scene (`at()` is 0-indexed). Coordinates: px on 1920×1080 (y down), stage above y ≈ 860.

Near-twin (same topic, linearity of expectation): `2026-12-01-ten-points-chord-crossings`. Keep visuals different (no
circle/chord art, no "pairs" grid). Related derangement videos (different questions, counting not expectation):
`2026-11-18-gifts-at-least-one`, `2026-11-18-one-back-in-seat`; don't reuse their gift/seat art either.

**No geometry figure.** Nothing is drawn to scale. Never draw a bar, number line or pie whose length encodes 8/9, 8/81,
4/5 or 6/7 before the reveal (a "fraction bar" for a chance would be a ruler). Chances appear only as KaTeX numbers.

## Question card (verbatim, bank prompt)
"Ten students leave their hats in a pile, and each student then takes one hat at random, with all ways equally likely.
Given that Ana did not get her own hat, what is the expected number of students who got their own hat?"
Choices in this order, chips lettered A–E (KaTeX `\dfrac`, ≥ 56 px): A `4/5`, B `8/9`, C `9/10`, D `1`, E `10/9`.
**The full question card AND the choice row are on screen from question L1 ("Hi, I'm Vantee.", ~4–5 s), i.e. by ~8 s.**
The question lines then only highlight parts of the card.

Hook pattern: **direct challenge** ("Can you predict…"). The bank names Ana, so the hook uses Ana; the assigned name
**Magnus** is the "one other student" in Solution 1 and the traps (the bank's clue called him Bo; Bo was in a recent hook).
The hook makes no size claim and rules out no choice.

## Shared visual: the hat room
Ten student tokens (circles ~84 px, Nunito initials, neutral grey `#e8e8ee`, text `#333`), in two rows of five, centred
in the left 60 % of the stage. Each has a small matching-colour hat icon (10 distinct soft colours, hat colour = owner's
token ring colour so "own hat" = colours match). Ana = first token, labelled "Ana" (violet ring `#7b61ff`); Magnus (from
sol1-ulric L2) = second token, labelled "Magnus" (green ring `#0cc281`). Others labelled only by colour, no names.
A "pile" = the 10 hat icons heaped in a box. Shuffles animate hats flying from the pile to heads, STEPPING (one hat per
head, never a hat floating between two heads at a rest frame). The 8-student variant uses 8 tokens.
Never show a shuffle that implies a count of matches as "the answer" (e.g. no tally "8/9 matched" or "1 matched" readouts).

## Global rules
- Never show `8/9`, a ✓ on chip B, `72/81`, or `9 × 8/81` before sol1-add L1; `8/9` itself first appears at sol1-add L3.
  `8/81` first appears in sol1-zoom L3. No "worlds" diagram before sol2.
- Never show `6/7`, `3/4` or `1/4` of the variant before variant-answer; `6/7` only at variant-answer L6. The variant and
  try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line. Every spoken result stays on
  screen ≥ 2 s.
- Fractions: `\dfrac` only (never `\tfrac`), digits ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880.
  One equation per row; never chain a false equation (every row below is a true equation; keep them as listed).
- Trap cards red `#ef4343`; the correct result green `#21c45d`. Chime at the END of sol1-add L3 and variant-answer L6.
- "x" in sol2 / variant is an italic violet `x` (never a capital E: E is a choice letter).

## Scenes

### intro (chapter "The question" at 0:00), 1 line, ≤ 14 words
Frame 0: the hat room, hats on heads after a shuffle; Ana's head wears a hat of another colour with a small red "✗ not
hers" tag; the other heads wear random hats (show a mix where exactly 2 of the others match — fine, it's one shuffle,
not the average; do NOT add a count). A "?" badge pulses over the other nine. A "Can you?" pill on "Can you predict".
Numbers on screen: none.

### question, 6 lines
L1: hat room shrinks to the left (scale 0.6); the full question card (right) + choice row (bottom of stage) appear.
L2: highlight "Ten students … pile" (number 10). L3: highlight "at random, with all ways equally likely".
L4: highlight "Ana did not get her own hat" (violet). L5: highlight "expected number of students who got their own hat".
L6: the five chips pulse in turn as said: 4/5, 8/9, 9/10, 1, 10/9 (no highlight on any one).

### asked, 2 lines
Right panel "What we know".
- L1: row "Expected number = the average count over many, many shuffles". Optional: 3 mini shuffles flip by (no counts shown).
- L2: big key-tool card: `expected count = sum of each student's chance` (text + `P_1 + P_2 + … + P_{10}` is fine as
  "chance₁ + chance₂ + … + chance₁₀" in words). Number: 10 only if the subscript is shown.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, question card + choice row visible, calm.

### sol1-ulric (chapter "Solution 1: one student at a time"), 6 lines
Hat room left, equation rows right.
- L1: Ana's token gets a "0" chip and dims ("adds nothing"). Row `Ana: 0`. Number: 0.
- L2: the other nine glow briefly; then Magnus's token is highlighted green; label "Magnus". Number: 9.
- L3: row `P(Magnus gets his hat) = \dfrac{1}{10}` (or "Magnus's own hat: 1/10"); his own-colour hat drops from a pile of
  10 onto him. Numbers: 1, 10.
- L4: Magnus's hat fixed; pile of 9 hats left, Ana's ringed ("1 is hers"). Row `Ana matches too: \dfrac{1}{9}` (8/9 is never shown: it equals choice B).
- L5: row `\dfrac{1}{10}\times\dfrac{1}{9}=\dfrac{1}{90}`, tag "both ✓".
- L6: row `\dfrac{1}{10}-\dfrac{1}{90}=\dfrac{8}{90}`, tag "Magnus ✓ AND Ana ✗".

### sol1-zoom, 3 lines
- L1: row `P(Ana misses) = \dfrac{9}{10}`. Visual: a 10-tile strip of "shuffle worlds"? NO (that's a ruler). Instead a
  label "We only look at shuffles where Ana missed" with a magnifier icon. Numbers: 9, 10.
- L2: row `\dfrac{8}{90} ÷ \dfrac{9}{10}`. Numbers: 8, 90, 9, 10.
- L3: row `\dfrac{8}{90} × \dfrac{10}{9} = \dfrac{80}{810}` then row `\dfrac{80}{810} = \dfrac{8}{81}`; boxed "Magnus:
  8/81". Numbers: 8, 90, 10, 9, 80, 810, 81.

### sol1-add, 3 lines
- L1: the nine other tokens each get a small `8/81` chip, one after another (stepping). Row `9 × \dfrac{8}{81}`.
  Numbers: 9, 8, 81.
- L2: row `= \dfrac{72}{81}`, then `\dfrac{72 ÷ 9}{81 ÷ 9}` (no result yet). Numbers: 72, 81, 9.
- L3: big `\dfrac{8}{9}` in green; chip B turns green with ✓ (the strong motion beat). Chime at line end. Numbers: 8, 9.

### sol2 (chapter "Solution 2: two worlds"), 8 lines
Two panels side by side ("World 1: Ana matches", "World 2: Ana misses"), built during the scene. Panels are the SAME
size (no area encoding chance).
- L1: row `10 × \dfrac{1}{10} = 1` labelled "no news: average matches". Numbers: 10, 1.
- L2: split into two panels; World 1 label + chance chip `1/10`. Numbers: 1, 10 (and "2" in "two worlds" only as the
  word; don't add a numeral).
- L3: World 1: Ana's hat matches; the other nine shuffle nine hats; row `9 × \dfrac{1}{9} = 1` → "1 + 1 = 2 matches on
  average". Numbers: 9, 1, 2. (The `9 × 1/9` row explains "one more match"; it's said as "the other nine shuffle nine hats".)
- L4: World 2 panel: chance chip `9/10`, average `x` (violet). Numbers: 2, 9, 10.
- L5: row `\dfrac{1}{10} × 2 + \dfrac{9}{10} × x = 1`. Numbers: 1, 10, 2, 9.
- L6: row `\dfrac{1}{10} × 2 = \dfrac{1}{5}`; then row `\dfrac{9}{10} × x = 1 − \dfrac{1}{5} = \dfrac{4}{5}`.
  Numbers: 1, 10, 2, 5, 9, 4.
- L7: row `x = \dfrac{4}{5} × \dfrac{10}{9} = \dfrac{40}{45}` then row `\dfrac{40}{45} = \dfrac{8}{9}` ✓ green.
  Numbers: 9, 10, 4, 5, 40, 45, 8.
- L8: "When to use it" pill: "the plain average is easy, and one world is a smaller copy of the puzzle". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by the chip (letter + value). The voiced card is full opacity, others dim.
- L1–L2 (C, 9/10): row `9 × \dfrac{1}{10} = \dfrac{9}{10}` (L1). L2: Ana's token holds a hat in Magnus's colour (a
  possible shuffle), arrow "could be Magnus's"; row `\dfrac{8}{81} < \dfrac{1}{10}` with "his chance drops"; then strike
  the `9/10` trap result (not a true equation: strike only the card's "= answer?" tag). Numbers L1: 9, 10, 1. L2: 8, 81, 1, 10.
- L3–L4 (D, 1): row `9 × \dfrac{1}{9} = 1` with tag "as if Ana's hat left the pile" (L3). L4: Ana's hat drawn back in
  the pile; row "Magnus's real chance: `\dfrac{8}{81}`, not `\dfrac{1}{9}`". Numbers L3: 1, 9. L4: 8, 81, 1, 9.
- L5–L6 (A, 4/5): L5 the nine chips `8/90` (what you'd get if…, red outline). L6 row `9 × \dfrac{8}{90} = \dfrac{4}{5}`,
  then a green arrow "÷ 9/10 missing" (the zoom step). Numbers L5: 4, 5, 8, 90. L6: 9, 8, 90, 4, 5, 10.
- L7–L8 (E, 10/9): L7 row `1 ÷ \dfrac{9}{10} = \dfrac{10}{9}` (red). L8: Ana's token "1/10 → 0", Magnus "1/10 → 8/81"
  with down arrows; tag "the average drops, it can't rise". Numbers L7: 10, 9, 1. L8: 0 (and the already-shown 1/10, 8/81).
  (Stories for A and E are not in the bank's choice_notes, so they're worded "what you'd get if…".)

### variant (chapter "Your turn: eight students"), 2 lines
8 tokens + pile of 8 hats; Ana violet with "✗". Card: "8 students, Ana did not get her own hat. Expected number of
students with their own hat?" Numbers: 8. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Eight students: the answer"), 6 lines
- L1: row `8 × \dfrac{1}{8} = 1`. Numbers: 8, 1.
- L2: World 1 panel: chip `1/8`; "other 7 add 1 more → 2". Numbers: 1, 8, 7, 2.
- L3: row `\dfrac{1}{8} × 2 + \dfrac{7}{8} × x = 1`. Numbers: 1, 8, 2, 7.
- L4: row `\dfrac{1}{8} × 2 = \dfrac{1}{4}` then `\dfrac{7}{8} × x = 1 − \dfrac{1}{4} = \dfrac{3}{4}`. Numbers: 1, 4, 7, 8, 3.
- L5: row `x = \dfrac{3}{4} ÷ \dfrac{7}{8}` (no result yet). Numbers: 7, 8.
- L6: big green `\dfrac{6}{7}` badge (chime at line end). Numbers: 6, 7.

### recap (chapter "Recap"), 2 lines
- L1: card "Expected count = sum of each person's chance, even after news arrives." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy hat hunting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"Who Got Theirs?"** Figure: the hat room big — Ana's token with a wrong-colour
hat and a red ✗, the other heads with "?" hats. Never 8/9, no choice row, no fractions.

## Title + thumb pairs
1. "Ana's Wrong Hat: Expected Matches? | AMC 10 Probability" (55) + "Who Got Theirs?" ← **picked**
2. "Ana Missed Her Hat. Now What? | AMC 10 Probability" (50) + "Can You Predict It?"
3. "Ten Hats, One Miss: Expected Matches? | AMC 10 Probability" (58) + "Ana's Hat Is Wrong"
4. "Hat Mix-Up With a Clue | AMC 10 Expected Value" (46) + "Ana Missed. Now?"
5. "Ana Got the Wrong Hat: Who Got Theirs? | AMC 10 Probability" (59) + "Expected Matches?"
Pick 1 over 5: it carries the search word "Expected" (query test: "AMC 10 expected value problem", "hat check
problem expected matches"), and its thumb hook shares no key word with it; 5 needs its thumb to carry "Expected".
