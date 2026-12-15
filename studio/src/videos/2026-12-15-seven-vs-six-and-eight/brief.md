# Builder brief: 2026-12-15-seven-vs-six-and-eight

Question `amc_practice_amc10_counting_template:c5-060` (AMC 10, level 5). Two fair dice are rolled again and again; a sum
of 7 ends it (Ann wins), or a 6 and an 8 having both appeared ends it (Ben wins). P(Ann) = **63/88 = D** (correct_index 3).
`verify.py` checks it with an exact Markov chain over all 36 outcomes, a roll-by-roll probability-mass brute force,
a seeded Monte Carlo (200k games), both solutions' arithmetic, every trap value and the variant (Ann = 5/6).
58 narration lines. Hook pattern: **surprise** (true and checkable: 6-or-8 has 10 ways vs 6 ways for 7, yet Ann, the 7,
wins most games: 63/88 ≈ 72%). Sign-off: `<SignOff text="Happy solving!" />`. App-first: `"mp4": "pending"`, description
has a `CHAPTERS` placeholder line. `caption_digits: true`.

Title: "Dice Race: One 7 vs a 6 AND an 8 | AMC 10 Probability" (53 chars). **Thumb hook: "Ann or Ben?"** (no word shared
with the title).
Pairs considered: (1) "Dice Race: One 7 vs a 6 AND an 8" / "Ann or Ben?" — chosen: names the three sums (searchable digits)
and the asymmetry (one vs both); (2) "Seven vs Six AND Eight: Who Wins?" / "Ten Ways vs Six" — runner-up, but spelled-out
numbers don't match a "7 before 6 and 8" search; (3) "Ten Ways vs Six, Yet Seven Wins?" / "Ben Needs Both" — leans toward
the answer; (4) "Roll Until a 7: Can a 6 and 8 Beat It?" / "Who Wins?" (59 chars, thumb too generic); (5) "Two Dice, Three Sums,
One Race" / "7 or 6 + 8?" (no search words). Query test: "AMC 10 dice probability", "probability 7 before 6 and 8 two dice"
→ title + description lines 1 and 3.

## Shared visuals
- **Sum chips** (the core object): rounded rectangles 150×110, the sum as a big digit (Nunito 800, ≥ 72 px), a small
  "5 ways" / "6 ways" label under the chip (≥ 40 px) when ways are shown. Colours stay fixed for the whole video:
  **7 = Ann = secondary #7b61ff** (purple), **6 and 8 = Ben = primary #0cc281** (green), white digits. Ann/Ben name tags above their chips in the same colours.
  Answer-correct green #21c45d is only for answer badges, trap red #ef4343 only on trap cards.
- **Ways grid**: a 6×6 grid of two-dice outcomes (rows = die 1, cols = die 2, cells 70 px, each cell shows its sum as a
  small digit ≥ 28 px — the grid is a picture, the counts are said in big chips beside it). Sum-6 cells (5, an
  anti-diagonal) green, sum-7 cells (6, the main anti-diagonal) purple, sum-8 cells (5) green with a darker outline so 6
  and 8 can be told apart; all other 20 cells grey. The 6/7/8 cells are three neighbouring anti-diagonals: correct, draw
  them exactly (cell (r,c) has sum r+c, r,c = 1..6).
- **Roll strip**: a row of sum chips (smaller, 90×70) dropping in one at a time (~6 frames each, small pop), never all at
  once. Crossed-out chips: opacity 0.25 + grey diagonal strike.
- **Race bar**: a horizontal bar split into coloured segments by ways (e.g. 5 green | 6 purple), with the fraction for the
  winning side under it. Width proportional to ways, ≥ 900 px total.
- All maths at ≥ 56 px, `\dfrac` everywhere. Line indices are 0-based within each scene.

## Global rules
- **Never show 63/88 as the result (or highlight choice D) before sol1-add L2.** 25/88 as "Ben" first appears in sol2-overlap L3.
- Never show 72% before sol1-add L3. Never show 1/6 or 5/6 before variant-answer L3.
- Don't show "6/11" as Ann's total anywhere: it is only the second-stage race chance (keep it labelled "7 wins the race").
- Avoid any animation sweeping through values (no counters running from 0 to 63).

## Scenes
**intro** (chapter "The question", ≤ 8 s, figure from frame 0): two dice (pips) top centre; below, Ben's two green chips
6 and 8 with "5 + 5 = 10 ways" and Ann's purple chip 7 with "6 ways". L0: the "10 ways" and "6 ways" labels pop in, the
"10" side visibly bigger (bar 10 vs 6). L1: a flag/crown pops on Ann's 7 chip with "usually wins?!" — no number, no
percent.

**question**: question card top (prompt text, highlight "a sum of 7 appears (Ann wins)" in purple, "both a sum of 6 and a
sum of 8 have each appeared at least once (Ben wins)" in green), Choices row: A 25/88, B 3/8, C 6/11, D 63/88, E 96/121.
Full card up by ~8 s (within L0). L1 Mark the 7 clause, L2 Mark the 6-and-8 clause, L3 Mark "probability that Ann wins",
L4–L5 highlight each choice as it is read.

**asked**: card shrinks up. L0 name line. L1: two check boxes under "Ben needs": [ ] a 6, [ ] an 8, with a big "AND".
L2: under "Ann needs": [ ] one 7 "before Ben is done". L3: roll strip 6, 6, 7 drops in; Ben's "6" box ticks on the first 6,
the second 6 changes nothing (small "already have it"), the 7 drops → Ann's box ticks, "Ann wins" tag; Ben's 8 box stays
empty with a red ✗.

**try1** (pause): `PauseCard` / `<Countdown seconds={5}>`, question card + choices visible.

**sol1-count** (chapter "Solution 1: Cross out the boring rolls"): L0: the 6×6 ways grid draws in (row by row), label "36
ways". L1: sum-6 cells light up green with a "5" chip beside, then sum-7 purple "6", then sum-8 green "5" (in step with
the words). L2: the 20 grey cells pulse, a "2" cell and a "10" cell get a tag "changes nothing". L3: the 20 grey cells
cross out / fade to 0.15. L4: equation `5 + 6 + 5 = 16` and a label "rolls that matter".

**sol1-first**: grid shrinks to the left; right panel = tree. L0: a root node "first roll that matters". L1: branch 1
(purple) → "7", `\dfrac{6}{16} = \dfrac{3}{8}`, leaf "Ann wins" (purple tag). L2: branch 2 (green) → "6 or 8",
`\dfrac{10}{16} = \dfrac{5}{8}`, leaf "?" (to be filled).

**sol1-race**: L0: from the "6 or 8" leaf, suppose 6: Ben's 6 box ticks; in the grid the sum-6 cells cross out too (now only
5 green + 6 purple = 11 cells remain lit). L1: race bar 8 (5 ways, green) | 7 (6 ways, purple). L2: "11 rolls matter",
under the purple segment `\dfrac{6}{11}` "7 wins the race". L3: mirror case: a small second bar 6 (5) | 7 (6) → `\dfrac{6}{11}`
again. The tree's "6 or 8" branch now continues: → "7 wins race" `\dfrac{6}{11}` → "Ann wins", and the other way
`\dfrac{5}{11}` → "Ben wins" (grey, used again later).

**sol1-add**: L0: equation `P(\text{Ann}) = \dfrac{3}{8} + \dfrac{5}{8}\cdot\dfrac{6}{11}` (the two Ann-leaves of the tree
glow). L1: `= \dfrac{33}{88} + \dfrac{30}{88}`. L2: `= \dfrac{63}{88}`, then answer reveal (`Answer`, chime at the END
of the line): choice D highlighted green. Strong motion beat here. L3: `\dfrac{63}{88} \approx 0.716 \approx 72\%` small
under the answer; callback to the intro: "10 ways vs 6 ways" bar with the note "but Ben needs TWO hits".

**sol2-setup** (chapter "Solution 2: Count the overlap"): L0: `P(\text{Ann}) = 1 - P(\text{Ben})`. L1: an endless roll
strip scrolling (seeded sums, e.g. 4, 9, 6, 11, 6, 3, 8, 5, 7, …), with "…" at the end. L2: in that strip, the first 7 is
ringed purple; the 6 and the 8 that come before it are ringed green: "both before the first 7 → Ben". L3: small race bar
6 (5) | 7 (6). L4: `P(6 \text{ before } 7) = \dfrac{5}{11}` and `P(8 \text{ before } 7) = \dfrac{5}{11}` as two rows. L5:
`P(6 \text{ or } 8 \text{ before } 7) = \dfrac{5}{8}` with a pointer back to the "first roll that matters" (mini tree from
sol1-first, green branch).

**sol2-overlap**: Venn diagram centre: circle "6 before 7" and circle "8 before 7", overlap = "both" (Ben). L0: the left
circle fills (5/11), then the right (5/11); the overlap gets darker = counted twice, with a "×2" tag. L1: the whole union
("either", 5/8) is subtracted: the outer parts fade, only the overlap remains. L2: `P(\text{both}) = \dfrac{5}{11} +
\dfrac{5}{11} - \dfrac{5}{8}`. L3: `= \dfrac{80}{88} - \dfrac{55}{88} = \dfrac{25}{88}` and a "Ben" tag on the overlap.
L4: `P(\text{Ann}) = 1 - \dfrac{25}{88} = \dfrac{63}{88}`, "Same answer!" pill (green check). L5: tip card: "needs BOTH →
P(A) + P(B) − P(A or B)".

**traps** (chapter "Common traps"): one red trap card per choice, the choice chip on the left, the working on the right.
L0: A `\dfrac{25}{88}` = "Ben's chance" (show `1 - \dfrac{25}{88}` with the "1 −" missing in red). L1–L2: B `\dfrac{3}{8}`
= `\dfrac{6}{16}`: the tree's first purple branch only, with the second (green → 7 wins) branch flashing "forgot this
path". L3–L4: C `\dfrac{6}{11}` = race bar 8 (5) | 7 (6) only; the tree's first step greyed with "skipped: 7 can win at
once (3/8)". L5–L6: E `\dfrac{96}{121} = 1 - \left(\dfrac{5}{11}\right)^2 = 1 - \dfrac{25}{121}`; then the Venn overlap
labelled "really \dfrac{25}{88}, not \dfrac{25}{121}" and one roll strip with an early 7 that strikes out BOTH circles at once.

**variant** (chapter "Your turn: a variant"): sum chips 7 (Ann, purple) vs 4 and 10 (Ben, green). L0: Ben's chips change
from 6, 8 to 4, 10. L1: "P(Ann) = ?" card.

**try2** (pause): `<Countdown seconds={5}>`, variant card visible.

**variant-answer**: L0: chips with ways: 4 → 3, 10 → 3, 7 → 6 (optionally the 6×6 grid with those diagonals lit: sum 4 = 3
cells, sum 10 = 3 cells, sum 7 = 6 cells). L1: `3 + 3 + 6 = 12`, `\dfrac{6}{12} = \dfrac{1}{2}` "a 4 or a 10 first".
L2: race bar other number (3) | 7 (6): `\dfrac{3}{9} = \dfrac{1}{3}`. L3: `P(\text{Ben}) = \dfrac{1}{2}\cdot\dfrac{1}{3} =
\dfrac{1}{6}`, then `P(\text{Ann}) = 1 - \dfrac{1}{6} = \dfrac{5}{6}` with a green answer badge (chime at line end).

**recap** (chapter "Recap"): L0: key-idea card "Cross out the rolls that change nothing" with the grid's grey cells fading.
L1: "Then it's a simple race" + a race bar. L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Ann or Ben?" at 96 px, "Ann" in purple #7b61ff, "Ben" in green #0cc281, "or" and "?" in
#333. Figure: two big dice (pips) on the left; on the right, one big purple sum chip "7" facing two green chips "6" "8"
joined by a bold "AND" (or "+"), with a "VS" between the 7 and the pair. No fractions, no percentages, no choice row, no
answer.
