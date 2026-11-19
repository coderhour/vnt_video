# Builder brief: 2026-11-18-boys-girls-round-table

Question `amc_practice_amc8_counting_template:c1-208` (no bank figure). Answer **B = 72** (fix Leo; Zoe 2 ways; other
3 girls 3×2×1 = 6; other 3 boys 6; 2 × 6 × 6 = 72). Variant answer **24**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 46 lines. Hook pattern: **surprise** (a true fact:
spinning the table never changes a seating (no ratio or count in the hook, it would hint at the answer); payoff in
`traps` L5–L6).
`caption_digits: true` is set. Add `captions` overrides only where digits read oddly (e.g. "3 × 2 × 1 = 6" is fine as
"Three times two times one is six" → "3 × 2 × 1 is 6" if the digit pass leaves "times").

Choices (letters fixed): A `36`, B `72`, C `144`, D `288`, E `576`.
Prompt on screen: "Four boys and four girls sit around a round table with eight chairs. Seatings that are rotations of
each other count as the same. Boys and girls must alternate, and Leo must sit next to his sister Zoe. How many seatings
are there?"

## Global rules
- **Never show 72 / "B" as a result before `sol1-count` L4.** Never show 24 as the variant result before
  `variant-answer` L3 (the "24 ways" for four girls in `sol2` L2 is a different count and comes before the variant; fine).
  No counter or slider that sweeps through choice values (36, 72, 144, 288, 576) before the line that says it.
- **Central object: the round table** (draw it yourself, SVG). Table = circle, center (960, 450), radius 150, soft
  wood/neutral fill. 8 chairs at radius 250: chair k (k = 0..7, clockwise from the top) at
  `(960 + 250·sin(45°·k), 450 − 250·cos(45°·k))`. Chair 0 = top. Chairs = rounded squares ~90 px; kids = discs ~80 px
  sitting on chairs with a name (≥ 32 px label inside or just outside the disc; names aren't maths, but keep them big).
  Leave room: when equation rows are on screen, shift the table left (center x ≈ 620) and use a right panel x 1150–1880.
- Colors: boys = purple `#7b61ff`, girls = orange `#f5a524`. A chair "for boys" gets a purple outline, "for girls" an
  orange outline. Leo and Zoe have a bold ring and are linked by a small heart/link icon when side by side.
  Names: boys **Leo**, Max, Sam, Ben; girls **Zoe**, Ivy, Kim, Joy. Variant girls: **Zoe**, **Mia**, Ivy, Kim.
  Avoid "Ann" and single letters A–E as names (they clash with choice letters).
- **Spinning** = the whole ring of kids rotates as one rigid ring by whole chairs (45° steps, eased), chairs stay put.
  Every resting state is a full, valid seating. A tally "same seating" stays the same through a spin.
- Equation rows: KaTeX ≥ 48 px, one idea per row, rows end before x ≈ 1880. Stage above y ≈ 860. Trap red `#ef4343`;
  success `#21c45d`; primary `#0cc281`; text `#333`. No "!" factorial, no "n!" anywhere: write `3 \times 2 \times 1`.
- Shown == said: the numbers listed per line must be on screen during that line, and nothing extra.
- Before the pause (intro, question, asked, try1) the figure can't be "measured", but don't show any count, product or
  ×n tally either. Showing one example seating (Leo beside Zoe) is fine.

## intro (1 line, chapter "The question")
- L0 (frame 0): table with one valid seating (top chair Leo, Zoe at chair 1, then alternating). Big label "8 chairs".
  The ring spins one chair, then another; a label "same seating!" stays green. Then a caption chip
  (no chip).
  Shown: 8.

## question (6 lines). Full prompt + choices on screen by ~8 s.
- L0: the prompt card appears in full at the START of L0 (top); table shrinks aside (center x ≈ 1500, scale 0.6).
  Mark-sweep "Four boys and four girls", "eight chairs". Shown: 4, 4, 8.
- L1: mark "rotations of each other count as the same"; the small table does one spin step.
- L2: mark "alternate" and "Leo must sit next to his sister Zoe"; ring Leo + Zoe.
- L3: mark "How many seatings".
- L4: choices row pops in at the START of L4 and each chip highlights as it is read: A 36, B 72, C 144, D 288, E 576.
  Poster fallback ~0.5 s after the row is in.
- L5: name line (shared clip). Nothing new.

## asked (2 lines)
- L0: three rule chips appear one by one: "1  boy, girl, boy, girl" (alternating purple/orange dots ring),
  "2  Leo beside Zoe" (heart link). Shown: 1, 2 (chip numbers).
- L1: chip "3  a spin = the same seating" with a curved spin arrow; the table spins one step. Shown: 3.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-fix, Solution 1: seat by seat (3 lines)
- L0: empty table (chairs only). A Leo disc appears to the side.
- L1: show a full sample seating with Leo at chair 5; the ring spins step by step until Leo is at chair 0 (top). Label
  "spin until Leo is on top".
- L2: Leo locked at the top (small padlock icon on his chair), the other kids fade out (chairs empty). Chip
  "rotations: done ✓".

## sol1-chairs (2 lines)
- L0: chairs 1 and 7 (beside Leo) get orange outlines with a girl icon. Shown: no numbers (the "two chairs" are the two
  highlighted chairs).
- L1: outlines go around: chairs 1, 3, 5, 7 orange; 0, 2, 4, 6 purple. Tallies "4 girls' chairs" and "4 boys' chairs
  (Leo's included)". Shown: 8 (small "8 chairs" label), 4, 4.

## sol1-count (5 lines), right panel equation rows
- L0: Zoe ghost hops between chair 1 and chair 7 (step, not slide), both glow. Row `\text{Zoe: } 2`. Shown: 2.
- L1: Zoe settles in chair 1 (any one of her 2 choices; a faint "or here" ghost stays on chair 7). Ivy, Kim, Joy at the
  side; chairs 3, 5, 7 get small "3", "2", "1" choice badges as each girl sits. Shown: 3, 3, 2, 1.
- L2: row `3 \times 2 \times 1 = 6` (girls). Shown: 3, 2, 1, 6.
- L3: Max, Sam, Ben fill chairs 2, 4, 6 the same way; row `3 \times 2 \times 1 = 6` (boys). Shown: 3, 6 (and the row's
  digits).
- L4: row `2 \times 6 \times 6 = 72`; at the END of L4 the answer badge "72 — choice B" + chime (chime at line end, not
  over "seventy-two"). Shown: 2, 6, 6, 72, B.

## sol2, Solution 2: the fair share (9 lines)
- L0: Leo locked at the top again; the Zoe heart icon struck out softly (grey "no Zoe rule" tag). No numbers.
- L1: boys' chairs fill; row `\text{boys: } 6`. Shown: 6.
- L2: four girls (Zoe, Ivy, Kim, Joy) fill chairs 1, 3, 5, 7 with badges 4, 3, 2, 1; row
  `4 \times 3 \times 2 \times 1 = 24`. Shown: 4, 3, 2, 1, 24.
- L3: row `6 \times 24 = 144` with tag "no Zoe rule". Shown: 6, 24, 144.
- L4: four equal bars (or four equal stacks of mini-table icons) next to chairs 1, 3, 5, 7, labelled "Zoe here" each,
  all the SAME height. **No number on the bars** (don't show 36). Shown: 4 (the four chairs).
- L5: on a mini table, Zoe and Ivy swap chairs (two curved arrows), "matching seating" tag; then Zoe/Kim, Zoe/Joy.
  No numbers.
- L6: bars for chairs 1 and 7 turn green (beside Leo), chairs 3 and 5 grey. Row `2 \text{ out of } 4 = \text{half}`.
  Shown: 2, 4.
- L7: row `144 \div 2 = 72` + "Same answer!" check. Shown: 144, 2, 72.
- L8: rule card: "Equally likely spots? Count without the rule, then take the share." No numbers.

## traps (7 lines), red trap cards, one per line (card = choice letter + value + the working, shown as "what you'd get")
- L0: card A `36`: mini table with Zoe only in chair 1 (chair 7 crossed: "forgot this side"); row
  `1 \times 6 \times 6 = 36`. Shown: 36, 1, 6, 6.
- L1: same card, second reason: a seating and its mirror image side by side, with "mirror ≠ spin" and row
  `72 \div 2 = 36` (red tag "mirror images are different here"). Shown: 36, 72, 2.
- L2: card C `144`: row `6 \times 24 = 144`, tag "no Leo–Zoe rule". Shown: 144, 6, 24.
- L3: card D `288`: mini table with chairs 0, 2, 4, 6 locked purple ("set boys' chairs"); Leo hops chair to chair among
  those 4. Row `4 \times 72 = 288`. Shown: 288, 4, 72.
- L4: same table, a seating spins by 2 chairs at a time: spins "0, 2, 4, 6 chairs" listed, each one lands boys on purple
  chairs; tally "×4: same seating". Make the "0" visibly the unspun original. Shown: 2, 4 (and 0, 2, 4, 6 as spin labels).
- L5: card E `576`: Leo hops through all 8 chairs; row `8 \times 72 = 576`. Shown: 576, 8, 72.
- L6: one seating spins through all 8 positions with tally 1…8 "same seating"; no chip
  Shown: 8.

## variant, Your turn: two sisters (2 lines)
- L0: card "Your turn!" + a fresh table, chairs outlined purple/orange alternating (no kids seated). Shown: 4, 4.
- L1: Leo disc with Zoe and Mia discs on both sides of him (floating beside the table, NOT seated), label
  "Leo between Zoe and Mia" and "How many seatings?". No choices, no numbers.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, Two sisters: the answer (4 lines)
- L0: Leo locked at the top; chairs 1 and 7 marked with a "sister" heart.
- L1: Zoe in chair 1 + Mia in chair 7, then they swap (step, two arrows). Row `\text{sisters: } 2`. Shown: 2.
- L2: Ivy, Kim fill chairs 3, 5 with badges 2, 1; row `2 \times 1 = 2`; boys fill 2, 4, 6 with badges 3, 2, 1; row
  `3 \times 2 \times 1 = 6` (boys). Shown: 2, 1, 2, 3, 6.
- L3: row `2 \times 2 \times 6 = 24`; at the END of L3 the answer badge "24 seatings" + chime. Shown: 2, 2, 6, 24.

## recap (3 lines)
- L0: rule card "Round table: fix one person's seat → no more spins." (padlock on the top chair icon).
- L1: second row "Then fill seat by seat and multiply the choices." (chain of chair icons with × between). No numbers.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Save me a seat!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice"; hook at 96 px: **"Spin It: Same Seating?"**; figure: the round table, big, with 8 seated kids in
alternating purple/orange, Leo and Zoe side by side with the heart link, and a bold curved spin arrow around the table.
No numbers (no 72, no 576, no "7 of 8"), no choices.

## meta.json (step 7)
- title: `Spin the Table: Same Seating or New? | AMC 8 Counting` (54 chars)
- description:
```
Four boys and four girls alternate around a round table, and Leo must sit next to his sister Zoe. How many different seatings are there?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on circular arrangements, solved by fixing one seat and counting seat by seat, and by a fair-share symmetry count. (Level 5 of 5)
Why does spinning the table matter, and how many seatings does it turn into repeats?
Then try a twist on your own: Leo sits between his two sisters.

<chapter lines from tts.py>
```
- pinned_comment: `Four boys and four girls sit around a round table with eight chairs. Rotations count as the same, boys and girls alternate, and Leo must sit next to his sister Zoe. How many seatings are there? Comment your answer before you watch the solution!`
- question_id: `amc_practice_amc8_counting_template:c1-208`, created `2026-11-18`, posts `[]`, no status.
