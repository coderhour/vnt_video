# Builder brief: 2026-11-16-rounded-41-percent

Question `amc_practice_amc8_arithmetic_template:c1-246` (AMC 8-style, difficulty 5, no bank figure).
Prompt: "In a class, the percent of students who walk to school is 41% when rounded to the nearest whole percent. What is the
smallest possible number of students in the class?" Answer **B = 17** (7 walkers, 7/17 ≈ 41.18%).
Variant (39% instead of 41%) answer **18** (7 walkers, 7/18 ≈ 38.89%).
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Table lines L3, L5, L7 say "That" / the fraction: the row's fraction must be on screen as the line starts.
Line numbers are 0-indexed within each scene (L0 = first line). 58 lines. Hook pattern: real-world setup.

Choices (letters fixed): A 12, B 17, C 22, D 29, E 100.

## Global rules
- **No unspoken decimals.** Show fractions as `\dfrac{k}{n}` and percents only as the rounded whole number the voice says,
  written `\dfrac{5}{12} \approx 42\%` (use `=` only when exact: `\dfrac{1}{2} = 50\%`, `\dfrac{2}{5} = 40\%`). The only decimals on
  screen are the ones spoken: `40.5\%`, `41.5\%`, `2.5`, `7.5`, `12.5`, `17.5`, `38.5\%`, `39.5\%`.
- Never show 17 (as the class size/answer) before `table` L7, and never show the answer badge before `smallest` L3. Never show 18 before
  `variant-answer` L5. Note 12, 22, 29, 100 are choices: 12 first appears as a class size at `table` L5 (fine), 22 / 29 only in `traps`.
- No sweeping readout / slider that passes through choice values.
- Colors: **walkers = green `#0cc281`** (person icons / dots / the `k` numbers), **non-walkers = soft grey**, the **41% window
  = purple `#7b61ff`** band. Error red `#ef4343` for "rounds wrong" ✗, success `#21c45d` for ✓.
- Stage above y ≈ 860, maths ≥ 48 px (use `\dfrac`), one idea per KaTeX row, rows end before x ≈ 1880. Captions ≤ 2 lines.
- TTS notes: "forty and a half" / "forty-one and a half" may transcribe as 40.5 / 41.5 (on-screen form). "Bull's-eye" may be
  heard as "bullseye" — reword to "Right in the window!" if it flags.

## Shared visuals
1. **Class strip** (intro/question/asked): a row/grid of simple student icons (circle head + rounded body), about 2 rows of 10,
   with the right end fading out and a "?" badge ("how many?") — the count must not read as a specific number (so not 17 or 12);
   some icons green (walkers), the rest grey, with a small shoe/footprint icon on the green ones is nice but optional.
2. **Percent window number line** (Solution 1, traps, variant): horizontal line from 38% to 46% (≈ 1500 px wide, ~180 px per
   percent), ticks at every whole percent labelled `38\%` … `46\%` (≥ 48 px). A right-pointing arrow stub at the right end labelled
   "50%" for off-scale values. The window is a purple band from 40.5 to 41.5 with a SOLID dot at 40.5 (in) and a HOLLOW dot at 41.5
   (out). Tested fractions drop onto it as small dots at their true position (exact values below), red if outside the band,
   green inside. Values: 1/2 = 50 (off-scale arrow), 3/7 = 42.857, 4/9 = 44.444, 5/12 = 41.667, 6/14 = 42.857 (same spot as 3/7:
   stack it slightly above), 7/17 = 41.176, 7/16 = 43.75, 9/22 = 40.909, 12/29 = 41.379. Only labels: the fraction, never the decimal.
3. **Walker table** (Solution 1): columns `walkers` | `class under` | `class` | `fraction` | `rounds to`. Rows fill one per line
   (see `table`). Fits on the left/top; number line below or to the right — check it all fits above y ≈ 860 with 7 rows
   (row height ≈ 78 px; or scroll the oldest rows up/compress them).

## intro (1 line, 14 words, ≤ 8 s) — chapter "The question" at 0:00
- Frame 0: the class strip + a clipboard/survey card "Walk to school: 41%" (big). Title chip "AMC 8-style".
- L0: on "But that percent was rounded", a stamp/tag "rounded!" pops onto the 41% (with a small "≈"), purple.

## question (3 lines) — poster fallback ≈ 1 s into L2 (prompt + choices up)
- L0: the FULL prompt card and the choices row (A 12, B 17, C 22, D 29, E 100) appear at the start of L0 (full question by ~8 s).
  Class strip stays (smaller, left). Mark-sweep "41%".
- L1: Mark-sweep "when rounded to the nearest whole percent".
- L2: Mark-sweep "smallest possible number of students"; choices row pulses once.

## asked (3 lines)
- L0: name line. No new visual.
- L1: on the survey card, "41%" becomes "≈ 41%"; small chip "real percent: close to 41%".
- L2: goal card: `\dfrac{\text{walkers}}{\text{students}} \to 41\%` plus "smallest class?" badge.

## try1 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, prompt + choices visible.

## window — Solution 1: walker by walker (4 lines)
- L0: number line draws in (38%–46%), "41%" tick highlighted.
- L1: purple band grows outward from 41 to `40.5\%` and `41.5\%` (labels above the band ends).
- L2: on "Forty and a half rounds up, so it's in": solid dot at 40.5 + green "in" ✓. On "Forty-one and a half … forty-two":
  hollow dot at 41.5 + small arrow to 42 + red "out". Show the window row `40.5\% \le \text{percent} < 41.5\%` under the line.
- L3: band pulses; a "1% wide" dimension bracket under the band. Chip: "find `\dfrac{k}{n}` in here".

## landmark (5 lines)
- Keep the number line small at the bottom; work on the right panel rows.
- L0: row `\dfrac{2}{5} = 40\%`; on the number line, a grey tick-dot at 40 labelled `\dfrac{2}{5}`. A mini picture: 5 icons, 2 green.
- L1: row `5 = 2.5 \times 2` and the general row `\text{class} = 2.5 \times \text{walkers}` (at exactly 40%).
- L2: row `\text{more than } 40\% \Rightarrow \text{class} < 2.5 \times \text{walkers}` (MORE ↑ / SMALLER ↓ arrows, green/red).
- L3: mini demo with 2 green walkers: `\dfrac{2}{3}`, `\dfrac{2}{4}`, `\dfrac{2}{5}` shown left to right with a "bigger class →
  smaller percent" arrow (no percent numbers on these — none are spoken). Then chip "test the biggest class under 2.5 × walkers".
- L4: chip "rounds too high? smaller classes are higher still → next row".

## table (8 lines) — the walker table + number line; each row fills on its line, its dot drops onto the number line
| line | walkers | class under | class | fraction | rounds to | mark |
|---|---|---|---|---|---|---|
| L0 | `0` | — | — | — | `0\%` | ✗ (grey, small, "start at 1") |
| L1 | `1` | `< 2.5` | `2` | `\dfrac{1}{2}` | `= 50\%` | ✗ (off-scale arrow) |
| L2 | `2` | `< 5` | `4` | `\dfrac{2}{4}` | `= 50\%` | ✗ |
| L3 | `3` | `< 7.5` | `7` | `\dfrac{3}{7}` | `\approx 43\%` | ✗ |
| L4 | `4` | `< 10` | `9` | `\dfrac{4}{9}` | `\approx 44\%` | ✗ |
| L5 | `5` | `< 12.5` | `12` | `\dfrac{5}{12}` | `\approx 42\%` | ✗ + "so close!" (dot lands just right of the band) |
| L6 | `6` | `< 15` | `14` | `\dfrac{6}{14}` | `\approx 43\%` | ✗ |
| L7 | `7` | `< 17.5` | `17` | `\dfrac{7}{17}` | `\approx 41\%` | ✓ green, dot lands INSIDE the band (small beat) |
- The "class under" value is 2.5 × walkers (show it as `2.5 \times 3 = 7.5` briefly if space, then the short form).

## smallest (4 lines)
- L0: chip "class ≤ 16 with ≥ 7 walkers?".
- L1: row `\dfrac{7}{16} \approx 44\%` ✗ with its dot on the number line (43.75, red), plus "more walkers / fewer students → higher" arrow.
- L2: rows 1–6 of the table flash red together with the label "≤ 6 walkers: all ✗".
- L3: `Answer` reveal "17 students" (chime at END of the line) + choice row with B highlighted. Keep `\dfrac{7}{17} \approx 41\%`.

## mix — Solution 2: mix two groups (9 lines). Key visual: two groups of icons that merge.
- Left group card, right group card, merged card in the middle; each card shows icons (green walkers, grey others) + fraction +
  rounded percent; the number line (smaller) at the bottom shows the purple band and a dot for each card.
  Since the number line only goes to 46%, the 50% group uses the off-scale arrow; 40% sits at its tick.
- L0: two empty group cards slide in.
- L1: group 1: 5 icons, 2 green, `\dfrac{2}{5} = 40\%` "too low" (blue/grey tag, dot at 40, left of the band).
- L2: group 2: 2 icons, 1 green, `\dfrac{1}{2} = 50\%` "too high" (red tag).
- L3: icons of both cards fly into the middle card: 7 icons, 3 green. Row `\dfrac{2+1}{5+2} = \dfrac{3}{7}`.
- L4: "always between" bracket from 40 to 50 on the line; dot for `\dfrac{3}{7} \approx 43\%` (red, right of the band).
- L5: group 2 card is replaced by the `\dfrac{3}{7}` card (high side). Merge: `\dfrac{2+3}{5+7} = \dfrac{5}{12}` (12 icons, 5 green).
- L6: `\dfrac{5}{12} \approx 42\%` ✗ (dot just right of band); it replaces the high card. Then show the next merge setup:
  `\dfrac{2}{5}` + `\dfrac{5}{12}`.
- L7: merge `\dfrac{2+5}{5+12} = \dfrac{7}{17}` (17 icons, 7 green), `\approx 41\%` ✓, dot lands inside the band.
- L8: chip "pick it when: you want a working class fast" + small "proof it's smallest: the table" tag.

## traps — Common traps (6 lines). Trap cards with red border + ✗ (or amber "works, but…" for C/D).
- L0: card A `12`: `\dfrac{5}{12} \approx 42\%` ✗ "near miss"; its dot just right of the band on a mini number line.
- L1: card C `22`: row `41\% \text{ of } 22 \approx 9` walkers.
- L2: `\dfrac{9}{22} \approx 41\%`, dot inside the band (left part); amber "works, but not the smallest" + `17 < 22`.
- L3: card D `29`: row `41\% \text{ of } 29 \approx 12` walkers, `\dfrac{12}{29}` dot inside the band (no percent label: it isn't spoken), amber "same trap" + `17 < 29`.
- L4: card E `100`: `\dfrac{41}{100} = 41\%` "exact" — strike "exact" in red.
- L5: habit banner: "Rounded percent → write the window first: 40.5% ≤ … < 41.5%".

## variant — Your turn: thirty-nine percent (2 lines)
- L0: survey card again, now "Walk to school: 39%" with the "rounded!" tag.
- L1: question card "Smallest possible number of students?" + "?" badge.

## try2 (pause, hold 5): PauseCard `<Countdown seconds={5}>`, the variant card visible.

## variant-answer — Thirty-nine percent: the answer (8 lines)
- Number line re-centered 32%–42% (same style), window band 38.5–39.5 (solid dot at 38.5, hollow at 39.5).
- L0: band appears with labels `38.5\%`, `39.5\%`; the `40\%` tick (= `\dfrac{2}{5}`) highlighted to the RIGHT of the band.
- L1: row `\text{less than } 40\% \Rightarrow \text{class} > 2.5 \times \text{walkers}`; chip "test the smallest class above".
- L2–L5: compact variant table (walkers | class above | class | fraction | rounds to), rows filled on their spoken words:
  - L2: `1`, `> 2.5`, `3`, `\dfrac{1}{3} \approx 33\%` ✗; `2`, `> 5`, `6`, `\dfrac{2}{6} \approx 33\%` ✗
  - L3: `3`, `> 7.5`, `8`, `\dfrac{3}{8} \approx 38\%` ✗; `4`, `> 10`, `11`, `\dfrac{4}{11} \approx 36\%` ✗
  - L4: `5`, `> 12.5`, `13`, `\dfrac{5}{13} \approx 38\%` ✗; `6`, `> 15`, `16`, `\dfrac{6}{16} \approx 38\%` ✗; chip "bigger class → lower".
  - L5: `7`, `> 17.5`, `18`, `\dfrac{7}{18} \approx 39\%` ✓ (dot inside band).
  Dots: 1/3 = 33.33, 3/8 = 37.5, 4/11 = 36.36, 5/13 = 38.46, 6/16 = 37.5, 7/18 = 38.89.
- L6: row `\dfrac{7}{17} > 41\%` ✗ (dot off the right of the band, near 41.2) with "≤ 17 students, 7 walkers?".
- L7: answer reveal "18 students" (chime at END of line).

## recap (3 lines)
- L0: big card: "A rounded percent is a window, not one exact number." with the 41% purple band mini graphic.
- L1: steps: "1. write the window → 2. hunt for the smallest class whose fraction lands inside".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy rounding!" />`.

## Thumb (export `Thumb` via `lib/Thumb.tsx` `ThumbFrame`)
- Chip "AMC 8 Practice". Hook (96 px): **"Rounded to 41%?"** with a second line in red **"How small?"** (alt single hook:
  "How Small Is the Class?").
- Figure: the survey card "41%" big with the purple "rounded!" stamp, and the class strip of icons fading out with a big "?".
  Optionally the purple window band 40.5–41.5 under it. Never 17, 7, 7/17 or the answer; no choices, no captions.
  The icon count must not suggest 17 (fade the right end).

## meta.json (step 7)
- **title** (68 chars): `AMC 8 Practice: Rounded Percents and the Smallest Class — How Small?`
- **description** line 1: `AMC 8 practice problem on rounded percents: find the smallest class size that fits, using a percent window, a walker-by-walker table and mixing fractions. (Level 5 of 5)`
  then:
  ```
  41% of a class walks to school, rounded to the nearest whole percent. How few students could the class have?
  Vantee turns the rounded percent into a window, tests walker counts one by one, and shows a quick fraction-mixing trick.
  Then try a variant on your own!

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `In a class, the percent of students who walk to school is 41% when rounded to the nearest whole percent. What is the smallest possible number of students in the class? Comment your answer before you watch the solution!`
- `"question_id": "amc_practice_amc8_arithmetic_template:c1-246"`, `"created": "2026-11-16"`, `"posts": []`.
