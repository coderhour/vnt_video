# Builder brief: 2026-11-18-aardvark-letters

Question `amc_practice_amc8_counting_template:c1-251` (no bank figure). Answer **B = 840**. Variant (BANANA) answer **15**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines. Hook pattern: which is bigger / guess first.

Choices (letters fixed): A `420`, B `840`, C `1{,}120`, D `1{,}680`, E `3{,}360`.
Prompt on screen (bank text): "How many arrangements of the letters in the word AARDVARK have all three A's to the left of the K?"
(The voice paraphrases it as "put every A to the left of the K"; same meaning.)

## Global rules
- Never show 840 or "B" as the answer before `sol1-share` L4 (after the short pause). Never show 15 for BANANA before
  `variant-answer` L3. No counters that tick through choice values.
- **Letter tiles** (central object): 8 rounded square tiles in a row, big letters ≥ 64 px. Colors by letter:
  **A** = primary green `#0cc281` fill, white letter; **K** = purple `#7b61ff` fill, white letter; R, D, V = white tile,
  grey outline, dark `#333333` letter. Red `#ef4343` = trap only; success `#21c45d` for the answer badge.
- **Spots**: 8 empty dashed slots in a row (same size as tiles), used in Solution 2 and the variant check.
- No "!" factorial, no `C(n,k)`, no binomials on screen. Write products, e.g. `8\times7\times6\times5\times4\times3\times2\times1`,
  `\dfrac{8\times7\times6\times5}{4\times3\times2\times1}`. Fractions `\dfrac`, ≥ 48 px. Numbers with thousands commas
  (`40{,}320`, `3{,}360`, `1{,}680`). Stage above y ≈ 860.
- Shown == said: the numbers listed per line must be on screen during that line, nothing extra.
- Letter rows used below (all verified anagrams of AARDVARK in `verify.py` where it matters):
  word `A A R D V A R K`; trap example `R A D A A K V R` (K sixth, every A before it).

## intro (1 line, chapter "The question")
- L0 (frame 0): the tile row `A A R D V A R K` centered. Two question chips under it, side by side, with a big "?" between:
  left "K after every A" (tiles A A A … K mini), right "D before V" (mini D … V). No counts, no answer. Shown: no numbers.

## question (3 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card at top (bank text). The tile row stays; chip "8 letters". Shown: 8.
- L1: Mark-sweep "all three A's to the left of the K".
- L2: choices row A–E. Poster fallback: ~1 s into L2.

## asked (4 lines)
- L0: name line (shared clip). Nothing new.
- L1: tiles regroup into piles with counters: A ×3, R ×2, D ×1, V ×1, K ×1. Shown: 3, 2 (and the 1's).
- L2: rule chip "every A … before … K" with an arrow; the R/D/V tiles wiggle "anywhere". No numbers.
- L3: back to the word `A A R D V A R K`; green check; the K tile glows "last". No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-total, Solution 1: count all, then share (7 lines). Key visual: equation rows on a right panel, tiles left.
- L0: title chip "count ALL, then keep a share". No numbers.
- L1: 8 tiles in different colors with tiny subscripts A₁ A₂ A₃ R₁ R₂ (pretend-different); spots fill: "8", "7", "6" choices
  under spots 1–3. Shown: 8, 7, 6.
- L2: row `8\times7\times6\times5\times4\times3\times2\times1 = 40{,}320`. Shown: those factors, 40,320.
- L3: three A tiles swap places (A₁A₂A₃ → A₃A₁A₂), subscripts fade: the word looks the same. No numbers.
- L4: row `3\times2\times1 = 6` "orders of the A's", `\div 6`. Shown: 3, 2, 1, 6.
- L5: two R tiles swap; row `2\times1 = 2` "orders of the R's", `\div 2`. Shown: 2.
- L6: row `6\times2 = 12`, then `\dfrac{40{,}320}{12} = 3{,}360` "all arrangements" (boxed, keep it). Shown: 6, 2, 12, 40,320, 3,360.

## sol1-share (7 lines). Key visual: only the A/K tiles stay bright; R, D, V dim to grey.
- L0: example arrangement, e.g. `R A K D A V A R`: dim R/D/V; the 4 A/K spots get small labels "1st 2nd 3rd 4th" (of the four).
  Shown: 3 (A's), 4.
- L1: four mini rows of just the four A/K tiles: `K A A A`, `A K A A`, `A A K A`, `A A A K`. Shown: the four case labels
  (first, second, third, fourth).
- L2: swap arrow between the K and an A, moving a row from case 1 to case 4 and back; "=" signs between the four cases
  ("same size"). No numbers beyond the case labels.
- L3: case `A A A K` highlighted green, others fade; chip `\dfrac{1}{4}` "one case out of four". Shown: 1, 4.
- L4: row `\dfrac{3{,}360}{4} = 840` (840 appears after the short pause); answer badge **B · 840**, chime at the END
  of the line. Strong motion beat #1.
- L5: hook callback: the intro's "D before V" chip returns; mini rows `D … V` and `V … D` with a swap arrow; `\dfrac{1}{2}`.
  Shown: 1, 2.
- L6: `\dfrac{3{,}360}{2} = 1{,}680` next to `840`; the intro "?" resolves into ">" pointing to D before V, label "twice".
  Shown: 3,360, 1,680, 2 (twice), 840 (kept).

## sol2-spots, Solution 2: pick the spots (5 lines). Key visual: 8 dashed spots.
- L0: 8 empty dashed spots appear left to right. Shown: 8.
- L1: 4 spots get a green outline (deterministic example: spots 2, 3, 5, 8). Shown: 4, 3.
- L2: those 4 spots fill in reading order: A, A, A, K (the K lands in the rightmost chosen spot). Green check "only 1 way".
  Shown: 1 (in the chip).
- L3: four picks one by one with counts under them: 8, 7, 6, 5; row `8\times7\times6\times5`. Shown: 8, 7, 6, 5.
- L4: the same 4 spots picked in a few different orders (show 2–3 orderings, then "…"), row
  `\dfrac{8\times7\times6\times5}{4\times3\times2\times1} = 70` "ways to choose 4 spots". Shown: those + 70.

## sol2-fill (4 lines)
- L0: the other 4 spots (1, 4, 6, 7 in the example) get R, R, D, V tiles; row `4\times3\times2\times1 = 24`. Shown: 4, 3, 2, 1, 24.
- L1: two R tiles swap; `\dfrac{24}{2} = 12`. Shown: 2, 12.
- L2: `70 \times 12 = 840` (840 after the short pause), small green check "same as Solution 1", chime at END.
- L3: tag "letters in a set order? choose their spots first". No numbers.

## traps (7 lines). Red trap cards, one per wrong choice, the choice chip at the card's left.
- L0: card A `420`: tile row with the K locked (red lock icon) in spot 8, other 7 spots blank. Shown: 420.
- L1: `\dfrac{7\times6\times5\times4\times3\times2\times1}{6\times2} = 420` (no 5,040 or 12 on screen: not said). Shown: 7…1, 6, 2, 420.
- L2: example row `R A D A A K V R` with the K in spot 6 (label "6th") and green check; strike the WHOLE "K last only = 420"
  line on card A (equation and result together). Shown: 6th.
- L3: card C `1{,}120`: three tiles racing (K + 2 A's), `\dfrac{3{,}360}{3} = 1{,}120`, label "a third". Shown: 1,120, 3,360, 3.
- L4: card D `1{,}680`: two-tile race (K vs one A), like the D/V mini rows; `\dfrac{3{,}360}{2} = 1{,}680`. Shown: 1,680, 3,360, 2.
- L5: four-tile race `A A A K` returns: "4 letters in the race → `\dfrac{1}{4}`". Strike the whole C and D equations
  (results included). Shown: 3, 4, 1.
- L6: card E `3{,}360`: "every arrangement, rule ignored"; strike the whole card line. Shown: 3,360.

## variant (1 line, chapter "Your turn: BANANA")
- L0: new card "How many arrangements of the letters in BANANA put every A to the left of the B?" Tile row
  `B A N A N A` (A green, B purple, N white). No other numbers.

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (6 lines, chapter "BANANA: the answer")
- L0: piles: A ×3, N ×2, B ×1; chip "6 letters". Shown: 6, 3, 2, 1.
- L1: `6\times5\times4\times3\times2\times1 = 720`, then `\dfrac{720}{6\times2} = 60`. Shown: 6…1, 720, 6, 2, 60.
- L2: four mini rows `B A A A`, `A B A A`, `A A B A`, `A A A B`; the last one green, `\dfrac{1}{4}`. Shown: 4, 1.
- L3: `\dfrac{60}{4} = 15` (15 after the short pause), green badge **15**, chime at END.
- L4: 6 dashed spots, 4 picked; `\dfrac{6\times5\times4\times3}{4\times3\times2\times1} = 15`. Shown: those + 15.
- L5: the 2 remaining spots fill N, N; chip "1 way"; check "15 again". Shown: 2, 1, 15.

## recap (3 lines, chapter "Recap")
- L0: card "Count every arrangement (divide out repeats), then keep the share that fits the rule." Tile row AARDVARK.
- L1: `A A A K` race graphic with "last of 4 → `\dfrac{1}{4}`". Shown: 3 (three A's), 4, 1.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Try BANANA again without me!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"K After Every A?"**.
- Figure: big tile row `A A R D V A R K` (A green, K purple), with a curved purple arrow from the A tiles to the K and a big
  "?" above the K. Never 840, 1/4 or any choice value; no captions, no choice row.

## meta.json text (step 7 format)
- **title** (54 chars): `K After Every A? The AARDVARK Puzzle | AMC 8 Counting`
- **description**:
  ```
  Shuffle the letters of AARDVARK. How many arrangements put every A to the left of the K?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on arranging letters with repeats, solved by counting all arrangements and keeping a share, then by choosing spots. (Level 5 of 5)
  Vantee solves it two ways, walks through every wrong choice, and gives you a BANANA variant to try.
  Plus: which happens more, K after every A or D before V?

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `How many arrangements of the letters in the word AARDVARK have all three A's to the left of the K? Comment your answer before you watch the solution!`
