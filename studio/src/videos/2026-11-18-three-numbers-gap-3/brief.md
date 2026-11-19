# Builder brief: 2026-11-18-three-numbers-gap-3

Question `amc_practice_amc8_counting_template:c1-700` (no bank figure). Answer **B = 165**. Variant answer **126**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines.

Choices (letters fixed): A 120, B 165, C 220, D 286, E 455.
Prompt on screen: "How many ways can you choose \(3\) of the numbers \(1\) to \(15\) so that any two chosen numbers differ by at least \(3\)?"

Hook pattern: which is bigger / guess first. The intro compares two lists ("spread-out trios up to 15" vs "any trio up to 11");
the payoff is in `back` L6: it's a tie. Never hint at the tie (no "=" sign between the two cards, no equal-length bars) before `back` L6.

## Global rules
- Never show 165 before `table` L6 (on the word "one hundred sixty-five"). The sum cell stays "?" until then.
  Never show 126 (or 3024 / 24 as a result) before `variant-answer` L2. Don't show 120, 220, 286, 455 anywhere outside the
  question/choices row and their own trap card.
- **Number line** (central object): 15 rounded tiles 1…15 in one row (number ≥ 52 px inside; tiles ~100 px wide fit 1880 px).
  Unpicked = white with grey outline; **picked = primary green `#0cc281` fill, white number**. A too-close pair = red
  `#ef4343` link bar between the two tiles + small ✗, with the difference written on the bar (e.g. "2").
  Small / middle / big picks get small labels under the tile: "small", "middle", "big" (Nunito, ≥ 36 px is fine for words).
  Gaps between picks: purple `#7b61ff` brace above the row with the difference ("3", "6").
- Pure counting: no figure needs to be off-scale. But don't let any animation sweep a running counter through 120/165/220/286/455.
- Stage above y ≈ 860. Maths ≥ 48 px; `\dfrac` for every fraction. No "!", no "C(n,k)", no binomial notation, no Σ:
  write products, e.g. `\dfrac{11\times10\times9}{3\times2\times1}`.
- Red = trap / not allowed, green = correct / picked, purple = the squeeze (shift arrows, gap braces).

## intro (1 line, chapter "The question")
- L0, figure from frame 0: two cards side by side.
  Left card "1 to 15, any two at least 3 apart": a mini number line 1…15 with {1, 4, 7}, then {3, 8, 15}, then {2, 6, 12} picked in turn
  (deterministic, one every ~1 s). Right card "1 to 11, any 3": mini line 1…11 with {1, 2, 3}, then {4, 5, 9}, then {6, 10, 11}.
  A big "?" between them with "which list is longer?". Shown numbers: 1…15, 1…11, 3.
  Check: {3,8,15} diffs 5,7; {2,6,12} diffs 4,6. All valid.

## question (2 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card. Mark-sweep "\(3\) of the numbers \(1\) to \(15\)". Number line 1…15 under it.
- L1: Mark-sweep "differ by at least \(3\)". Choices row A–E: 120, 165, 220, 286, 455 (appears on "Here are the choices").
  Poster fallback: ~1 s into L1.

## asked (3 lines)
- L0: name line (shared clip). Keep the question card visible, shrunk to the top.
- L1: number line: 1, 5, 9 picked → chip `{1, 5, 9}`; then chip `{9, 5, 1}` with "= same pick" (no new tiles change).
- L2: tiles 1, 4, 7 picked → green check "works" (no gap numbers on screen). Then 1, 3, 9 picked: red link bar 1–3
  labelled "2" + ✗ "only 2 apart" on the words "only two apart". Shown numbers: 1, 4, 7, 3, 9, 2.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## middle — Solution 1: pick the middle first (5 lines)
- L0: tag "pick the middle first". Number line; three empty labels "small · middle · big".
- L1: tile 7 picked purple-outlined as "middle". `7 - 3 = 4`; tiles 5, 6 greyed with red tint ("too close").
- L2: tiles 1–4 glow green as small options; badge "4 choices".
- L3: `7 + 3 = 10`; tiles 8, 9 greyed; tiles 10–15 glow green as big options; badge "6 choices" (label the six tiles 10…15
  with a small count 1–6 under them: this is the fence-post check used in traps L1).
- L4: `4 \times 6 = 24`, chip "middle 7: 24 trios".

## table (7 lines). Key visual: a table "middle | small choices | big choices | trios", rows for middle 4…12.
- L0: on the number line, middle slides (step tile to tile, no tween through tiles) to 4 with tile 1 as the only small option,
  then to 12 with tile 15 as the only big option. Note "middle: 4 to 12". Shown: 4, 1, 12, 15.
- L1: table row "middle 4 | 1 | 9 | `1\times9`", with tiles 7…15 glowing for the big side. Shown: 4, 1, 9, 7, 15.
- L2: "middle ↓ one step" arrow; "+1" green arrow on the small column, "−1" red arrow on the big column. No new numbers.
- L3: the rows middle 5 … 12 fill downward one per beat as products only (no results yet): `2\times8, 3\times7, 4\times6,
  5\times5, 6\times4, 7\times3, 8\times2, 9\times1`. Shown: 1×9 … 9×1 (voice: "one times nine, two times eight, and so on, down to nine times one").
- L4: results column fills: 9, 16, 21, 24, 25, 24, 21, 16, 9 (25 in the middle row highlighted).
- L5: bracket over rows 4–7: `9+16+21+24 = 70`; bracket over rows 9–12: `24+21+16+9 = 70`.
- L6: `70 + 70 + 25 = 165`. "= 165" and the answer badge **B · 165** appear on the word "one hundred sixty-five" (after the
  pause); chime at the END of the line. Strong motion beat #1.

## squeeze — Solution 2: squeeze the gaps (6 lines). Key visual: two number lines stacked: top 1…15, bottom 1…11.
- L0: tag "squeeze the gaps". Top line with 1, 4, 7 picked, gap braces "3", "3".
- L1: purple shift arrows under the picks: small "−0", middle "−2", big "−4".
- L2: picks drop to the bottom line: 1 → 1, 4 → 2, 7 → 3. Chip `(1, 4, 7) \to (1, 2, 3)`. Text "spread-out → plain picks".
- L3: gap braces: top "at least 3" each, bottom "at least 1" each, with `3 - 2 = 1` on each brace.
- L4: tile 15 on the top line with "big: at most 15" → `15 - 4 = 11`, tile 11 on the bottom line highlighted, "big: at most 11".
- L5: bottom line 1…11 labelled "any 3 different numbers, 1 to 11".

## back (8 lines)
- L0: reverse arrows "+0, +2, +4" from bottom to top: (2, 5, 11) on the bottom → (2, 7, 15) on top (`5+2=7`, `11+4=15`).
- L1: note "each gap +2: at least 1 → at least 3" with "+2" on both gap braces of (2, 7, 15). No gap sizes shown.
- L2: card "trios from 1 to 11". Three slots "1st, 2nd, 3rd" filled with 11, 10, 9.
- L3: `11 \times 10 \times 9 = 990`. Note "each trio counted once per order".
- L4: all six orders of {1, 2, 3} listed (123, 132, 213, 231, 312, 321) with `3\times2\times1 = 6`.
- L5: `\dfrac{990}{6} = 165`, "= 165" on the word (after the pause); green check "165 again". Small chime at the END.
- L6: the two intro cards come back with "165" under each and a big "=" (the tie reveal, first time it's shown).
  Shown: 165, 165.
- L7: tag "use it when: big range, or more than 3 picks".

## traps (6 lines, chapter "Common traps"). One red-bordered card per wrong choice.
- L0–L2 card A **120**:
  - L0: mini number line 10…15 under "big choices for middle 7".
  - L1: `15 - 10 = 5` struck in red (strike the 5 too, so no false equation stays), then the six tiles 10…15 counted 1–6: "6".
  - L2: the solution-1 table returns small and faded; its big-choices column gets a red "−1" on every row (label "same slip,
    every row") and the trios total shows `= 120`. Don't show the slipped products. Shown: 120 (verify.py has the rows).
- L3 card C **220**: number line with a middle tile; brace on the left "3 apart" (green), brace on the right "only 2 apart"
  (red ✗ on the "2"). Shown: 220, 3, 2 only (verify.py has the rows).
- L4 card D **286**: tiles 2 and 4 picked with a red link bar "2 apart" and a label "wrongly allowed". Shown: 286, 2, 4 only.
- L5 card E **455**: `\dfrac{15\times14\times13}{6} = 455`, "no gap rule". Shown: 15, 14, 13, 6, 455.

## variant (2 lines, chapter "Your turn: four numbers")
- L0: number line 1…15 with FOUR empty pick slots; "choose 4".
- L1: "any two at least 3 apart"; example (1, 4, 7, 10) picked with braces "3, 3, 3". No 126, no 9.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, the variant prompt visible.

## variant-answer (5 lines, chapter "Four numbers: the answer")
- L0: shift arrows "−0, −2, −4, −6" under four picks; (1, 4, 7, 10) → (1, 2, 3, 4) on a bottom line.
- L1: `15 - 6 = 9`; bottom line 1…9, "any 4 different numbers, 1 to 9".
- L2: `9 \times 8 \times 7 \times 6 = 3024`.
- L3: `4 \times 3 \times 2 \times 1 = 24`, "orders of each group".
- L4: `\dfrac{3024}{24} = 126`; "= 126" on the word "one hundred twenty-six" (after the pause); answer badge **126**,
  chime at the END of the line. Strong beat #2.

## recap (3 lines, chapter "Recap")
- L0: rule card: "picks at least 3 apart → take off 0, 2, 4, …" with the 1-4-7 → 1-2-3 mini squeeze.
- L1: "→ plain picks from a smaller range, no rule left".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Go squeeze some gaps!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Which list is longer?"**.
- Figure: two big number lines (1…15 with 1, 4, 7 picked green and purple "3" gap braces; below, 1…11 with 1, 2, 3 picked),
  a big "?" between them. Never 165, no "=", no choices, no captions.

## meta.json (write per SKILL step 7; add chapter lines from tts.py)
- title (59 chars): `Spread-Out Trios vs Any Trio: Which Wins? | AMC 8 Counting`
- description:
  ```
  How many ways can you pick 3 numbers from 1 to 15 so that every two are at least 3 apart?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting choices with a minimum gap, solved by fixing the middle number and by squeezing out the gaps. (Level 5 of 5)
  First count the trios by their middle number, then shift the numbers down to turn spread-out picks into plain picks.
  Then try the twist: four numbers instead of three.

  <chapter lines from tts.py>
  ```
- pinned_comment: `How many ways can you choose 3 of the numbers 1 to 15 so that any two chosen numbers differ by at least 3? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_counting_template:c1-700`, posts `[]`.
