# Builder brief: 2026-11-18-juice-jugs-pour-back

Question `amc_practice_amc8_mock_test_template:c2-046` (no bank figure). Answer **D = 65%** (pour = 1 L since 50 is
halfway between 30 and 70; B keeps 3 L with 2.1 L juice, gets back 1 L at 50%: 2.6 / 4 = 65%). Variant answer **56%**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 51 lines. Hook pattern: **trap-first** (the trap = 60%,
choice C; paid off in `traps` L2–L4).
`caption_digits: true` is set. Add `captions` overrides where digits read oddly: "26 over 40" → `26/40`, `13/20`,
`65/100`, `28/50`, `56/100`; "a tenth of a liter" → "1/10 of a liter".

Choices (letters fixed): A `50%`, B `55%`, C `60%`, D `65%`, E `70%`.
Prompt on screen: "Jug A holds 1 liter of a drink that is 30% juice. Jug B holds 4 liters of a drink that is 70% juice.
Ben pours from jug B into jug A until jug A is 50% juice. Then he pours the same amount from jug A back into jug B.
What percent of the drink in jug B is juice now?"

## How this differs from its cousins (keep it different)
`2026-10-31-juice-jugs` (water + juice, known 5 L pours, a "juice never disappears" total shortcut) and
`2026-11-18-tank-drain-twice` (8×8 tank grid, rows drained). This one: the pour is HIDDEN and found from the 50%
target; Solution 1 counts **scoops in 10-wide strips** (jugs drawn as stacks of strips, not a square grid); Solution 2 is a
**percent seesaw** (number line + pivot + weight blocks). Don't reuse the cousins' tank art or total-juice shortcut.

## Global rules
- **Never show 65 / "D" as a result before `sol1-back` L5.** Never show 56 (or 28/50) before `variant-answer` L5.
  Never show "1 L" as the pour amount before `sol1-pour` L0 (it's the guess there; confirmed L3).
  No percent readout that sweeps through choice values (no live "jug B: 70% → 65%" counter tween; jump between said values).
- **Scoop strips (Solution 1, variant-answer):** a scoop = 1/10 liter = one square cell. A jug is drawn as a rounded jug
  outline holding horizontal **strips of 10 cells** (1 strip = 1 liter). Juice cell orange `#f5a524`, water cell pale blue
  `#cfe8fb`. An evenly mixed jug always has the SAME number of juice cells in every strip (that's what "evenly mixed" means here; the prompt never says "stirred", so don't label it that):
  jug B at the start = 4 strips × (7 juice + 3 water); jug A after the pour = 2 strips × (5 + 5). Pours move ONE whole strip.
  Counters under each jug: "scoops: __" and "juice: __" (orange), changing only when the line says the new number.
- Before the pause (intro, question, asked, try1): **draw OFF-scale / unknown**: two plain jugs with blended-color liquid
  (no cells), labels "A: 1 L, 30%" and "B: 4 L, 70%", a curved arrow B→A tagged "? L" and a return arrow A→B tagged
  "same ? L". Don't draw liquid levels after the pour, and no strips, so nobody can read 1 L or 65% off the picture.
- Seesaw (sol2, variant-answer L0): a horizontal beam = percent number line with labelled ticks ONLY at the values said
  (30, 50, 70; variant 20, 40, 60). Weights are boxes labelled in liters ("1 L", "3 L") that sit ON the beam at their
  percent. A triangle pivot under the balance point. Tilt the beam slightly while the pivot is "?" and level it when the
  line says the point.
- Equation rows on a right panel, one idea per row, KaTeX ≥ 48 px, `\dfrac`, rows end before x ≈ 1880. Stage above
  y ≈ 860. Trap red `#ef4343` for trap cards and strikes (strike a whole row incl. its result); success `#21c45d`;
  primary `#0cc281`; text `#333`; seesaw beam purple `#7b61ff`.
- No jargon on screen ("concentration", "weighted average", "lever rule", "alligation" are out). Use "mix", "balance point".
- Shown == said: numbers listed per line must be on screen during that line, and nothing extra.

## intro (1 line, chapter "The question")
- L0 (frame 0): the two off-scale jugs + "? L" arrows (see global rule); jug B with a big "?" on it. A red trap tag "60%?"
  next to jug B, which gets a red strike / shake on "Jug B says otherwise". Shown: 60.

## question (5 lines), full prompt + choices on screen by ~8 s
- L0: prompt card appears in full at the START of L0 (top); jugs shrink aside. Mark-sweep "1 liter" / "30% juice". Shown: 1, 30.
- L1: mark "4 liters" / "70% juice". Shown: 4, 70.
- L2: mark "until jug A is 50% juice"; arrow B→A pulses ("? L"). Shown: 50.
- L3: mark "the same amount ... back"; return arrow pulses ("same ? L").
- L4: mark the question. **At the END of L4 the choices row pops in** (A 50%, B 55%, C 60%, D 65%, E 70%); not read.
  Poster fallback: ~0.5 s after the choices appear.

## asked (3 lines)
- L0: name line (shared clip). Question card shrinks to the top; jugs stay.
- L1: the "? L" tag grows and gets a purple outline: "how much? not told". A green chip "clue: A ends at 50%". Shown: 50.
- L2: two step chips: "1. find the pour" → "2. follow it back into B".

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-scoops, Solution 1: count scoops (3 lines)
- L0: one cell enlarges with label "1 scoop = 1/10 liter". Shown: 1/10.
- L1: jug A turns into 1 strip: 3 orange + 7 blue cells (orange first, counted in 1-2-3). Row `30\% \text{ of } 10 = 3`.
  Shown: 10, 30%, 3.
- L2: jug B turns into 4 strips, each 7 orange + 3 blue (evenly mixed = same in every strip). Row `70\% \text{ of } 40 = 28`.
  Shown: 40, 70%, 28.

## sol1-pour (5 lines)
- L0: chip "guess: pour 10 scoops = 1 L" (purple, a guess). Top strip of B lifts. Shown: 10, 1 L.
- L1: the lifted strip (7 orange, 3 blue) slides to jug A. Row `70\% \text{ of } 10 = 7`. Shown: 70%, 10, 7.
- L2: jug A = 2 strips; mix: tween cells so each strip ends 5 orange + 5 blue. Row `3 + 7 = 10` and counter
  "scoops: 20, juice: 10". Shown: 20, 3, 7, 10.
- L3: row `\dfrac{10}{20} = \dfrac{1}{2} = 50\%` ✓ green; the guess chip turns green "pour = 1 L". Shown: 10, 20, 50%, 1 L.
- L4: small side gauge for jug A: "less than 10 scoops → under 50%", "more → over 50%" (two arrows, no other numbers).
  Shown: 50%.

## sol1-back (6 lines)
- L0: jug B now 3 strips. Row `40 - 10 = 30` scoops. Shown: 40, 10, 30.
- L1: row `28 - 7 = 21` juice. Shown: 28, 7, 21.
- L2: one strip of jug A (5 orange + 5 blue) lifts and slides back into B. Label "evenly mixed, half juice: 5". Shown: 10, 5.
- L3: jug B = 4 strips: 3 × (7 + 3) and 1 × (5 + 5). Row `21 + 5 = 26`; counter "scoops: 40, juice: 26". Shown: 40, 21, 5, 26.
- L4: rows `\dfrac{26}{40} = \dfrac{13}{20}` (small "÷2" on top and bottom), then `\dfrac{13}{20} = \dfrac{65}{100}` ("×5").
  Shown: 26, 40, 13, 20, 65, 100.
- L5: answer badge "65% — choice D" at the END of L5 + chime; choice D lights green in the choices row. Shown: 65%, D.

## sol2, Solution 2: the balance (7 lines)
- L0: the seesaw appears: purple beam, pivot triangle with "?". Shown: nothing numeric.
- L1: demo: a box "3×" on the left, a box "1×" on the right; the pivot slides toward the big box, braces show the
  short side is one third of the long side. Shown: 3×, 1×, 1/3 (as a small label "one third the distance").
- L2: beam ticks 30, 50, 70. Boxes: "A: 1 L" at 30, "poured: ? L" at 70; pivot at 50. Braces "20" between 30–50 and
  50–70. Shown: 30, 50, 70, 20, 20.
- L3: the "? L" box becomes "1 L"; beam levels. Shown: 1 L.
- L4: new seesaw (ticks 50 and 70 only): "B: 3 L" at 70 with a note `4 - 1 = 3`, "back: 1 L" at 50. Shown: 4, 1, 3, 70, 50.
- L5: brace "20" across 50–70; then split the segment into 4 equal parts (3 tick marks, unlabelled) with "5" over each
  part; note `3 + 1 = 4`, `20 ÷ 4 = 5`. Shown: 50, 70, 20, 3, 1, 4, 5.
- L6: pivot slides to the first tick next to 70; brace "1 part = 5" on the 70 side (by the 3 L box) and "3 parts" on
  the 50 side (by the 1 L box); row `70 - 5 = 65` and the pivot tick gets label "65". Beam levels.
  Shown: 3 L, 1 L, 70, 50, 5, 65 ("1 part", "3 parts").
- L7: green "Same answer!" badge 65%; chip "pick it when two drinks mix and you know both percents".

## traps, Common traps (6 lines). One red card per wrong choice; the card shows its sum.
- L0: card E "70%": jug B's start (4 strips of 7 + 3) with a crossed-out return arrow "forgot the liter back". Shown: 70%, E.
- L1: card A "50%": arrow to jug A ("A, not B"). Shown: 50%, A.
- L2: card C "60%" (the intro's "60%?" tag returns). Road 1: the returning strip drawn as 3 orange + 7 blue (jug A's OLD mix),
  label "old 30%". Shown: 60%, C, 30%.
- L3: row `21 + 3 = 24`, row `\dfrac{24}{40} = 60\%`, both struck in red together; then a green note "A was 50% by then".
  Shown: 3, 21, 24, 40, 60%, 50%.
- L4: road 2: row `\dfrac{70 + 50}{2} = 60` struck in red (whole row). Beside it: a "3 L" box and a "1 L" box drawn the
  SAME size with a red "≠" (one liter treated like three). Shown: 70, 50, 60, 3 L, 1 L.
- L5: card B "55%": a number line with 50 and 60 and a "halfway?" arrow to 55, struck. Label "no pour makes 55%".
  Shown: 55%, B, 50, 60.

## variant, Your turn: a new pair of jugs (3 lines)
- New pair of off-scale jugs (blended color, no strips): "A: 1 L, 20%", "B: 5 L, 60%", arrow "? L until A is 40%", return
  arrow "same ? L". L0 shows A (1 L, 20%), L1 adds B (5 L, 60%) and the 40% target, L2 adds the return arrow and "B: ?%".
  Don't draw anything that shows 1 L poured.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant card visible.

## variant-answer, New jugs: the answer (6 lines)
- L0: mini seesaw ticks 20, 40, 60; braces "20" and "20"; "A: 1 L" at 20, "? L" at 60 → "1 L". Shown: 40, 20, 60, 1 L.
- L1: jug B as 5 strips, each 6 orange + 4 blue. Row `60\% \text{ of } 50 = 30`. Shown: 50, 60%, 30.
- L2: one strip (6 + 4) slides to A. Row `60\% \text{ of } 10 = 6`. Shown: 10, 60%, 6.
- L3: rows `50 - 10 = 40` scoops, `30 - 6 = 24` juice. Shown: 50, 10, 40, 30, 6, 24.
- L4: jug A (2 strips, each 4 orange + 6 blue; cell colors only, NO numerals for these counts, only the label "40%") sends one
  strip (4 + 6) back. Row `24 + 4 = 28`. Shown: 40%, 10, 4, 24, 28.
- L5: row `\dfrac{28}{50} = \dfrac{56}{100}` ("×2"), then badge "56%" at the END of L5 + chime. Shown: 28, 50, 56, 100, 56%.

## recap (3 lines)
- L0: card "Hidden pour? The target percent tells you its size." with the 30–50–70 seesaw icon. No new numbers.
- L1: card "Count the juice (scoops or liters), not the percents." with a small strip icon.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Bye for now!" />`.

## Thumb (`Thumb` export, `ThumbFrame`)
Chip "AMC 8 Practice". Hook at 96 px: **"Pour Back: 60%?"** with "60%?" in red. Figure: the two jugs big (A "30%",
B "70%", blended colors), a curved arrow B→A and one A→B, jug B with a large "?". Off-scale, no strips, no 65, no "1 L".

## meta.json (builder writes it; chapters from tts.py)
- title: `Pour It Back: Why 60% Is a Trap | AMC 8 Mixture Problem`
- description:
```
Pour from jug B into jug A until A is 50% juice, then pour the same amount back. What percent of jug B is juice now?
Free AMC 8 skill check: https://vantee.ai/math-coach

AMC 8 practice problem on percent mixtures, solved by counting scoops of juice and with a percent seesaw. (Level 5 of 5)
The pour amount is never given, so we find it first from the target percent.
Then we follow the juice itself through both pours, not the percents.

<chapter lines from tts.py>
```
- pinned_comment: `Jug A: 1 liter that is 30% juice. Jug B: 4 liters that is 70% juice. Pour from B into A until A is 50% juice, then pour the same amount back. What percent of jug B is juice now? Comment your answer before you watch the solution!`
- `question_id`: `amc_practice_amc8_mock_test_template:c2-046`, `created`: `2026-11-18`, `posts`: [].
