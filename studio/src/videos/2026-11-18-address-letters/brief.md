# Builder brief: 2026-11-18-address-letters

Question `amc_practice_amc8_counting_template:c1-260` (no bank figure). Answer **C = 660**. Variant (COFFEE) answer **84**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 51 lines. Hook pattern: real-world setup (mailbox letter tiles).

Choices (letters fixed): A `540`, B `600`, C `660`, D `900`, E `1{,}260`.
Prompt on screen (bank text): "How many arrangements of the letters in the word ADDRESS have the two D's apart and the two S's apart?"
(The voice says "the two D tiles apart, and the two S tiles apart"; same meaning.)

## How this differs from 2026-11-18-aardvark-letters (keep it looking different)
That video used a "which wins?" hook, a 1/4 share argument and dashed "spots". This one is about letters that must NOT touch:
a mailbox setting, a **glue** visual (two tiles snap into one block with a hinge/clip), a **two-ring overlap picture** for
the add-back, and **gap arrows** (little down-arrows between tiles) in Solution 2. Don't reuse AARDVARK's race rows or
dashed spots.

## Global rules
- Never show 660 or "C" as the answer before `sol1-overlap` L6 (after the short pause). Never show 84 for COFFEE before
  `variant-answer` L5. No counters that tick through choice values (540, 600, 900 must not flash by before the traps;
  900 first appears in `sol2-gaps` L5, which is fine because it's said there).
- **Letter tiles** (central object): wooden/house-number style rounded square tiles, letters >= 64 px.
  **D** = primary green `#0cc281` fill, white letter; **S** = purple `#7b61ff` fill, white letter; A, R, E = white tile,
  grey outline, `#333333` letter. Variant: **F** green, **E** purple, C/O white. Red `#ef4343` = touching/bad pairs and
  trap cards only; success `#21c45d` for the answer badge.
- **Glue block**: two same-letter tiles slide together and a small clip/band appears across the seam; the pair then moves
  as ONE piece (count it as one).
- **Gaps**: small downward arrows (or caret slots) between tiles and at both ends.
- No "!" factorial, no `C(n,k)`, no binomials on screen. Write products, e.g. `7\times6\times5\times4\times3\times2\times1`,
  `\dfrac{6\times5}{2}`. Fractions `\dfrac`, >= 48 px. Thousands commas (`5{,}040`, `1{,}260`). Stage above y ≈ 860.
- Shown == said: numbers listed per line must be on screen during that line, nothing extra.
- No figure here can be "measured" for the answer, so no off-scale concern; just never show a full list that could be counted.

## intro (1 line, chapter "The question")
- L0 (frame 0): a simple mailbox/house-door front with the tile row `A D D R E S S` on it. The DD and SS pairs get red
  "touching" brackets underneath; a "?" and a shuffle-arrow icon. Shown: no numbers (the word "Seven" is said: show a small
  chip "7 tiles").

## question (3 lines) — full prompt + choices on screen by ~8 s
- L0: prompt card at top (bank text). Tile row stays (shrinks). Shown: 7 (chip).
- L1: Mark-sweep "the two D's apart and the two S's apart". No numbers (the "two"s are in the prompt text).
- L2: choices row A–E. Poster fallback: ~1 s into L2.

## asked (3 lines)
- L0: name line (shared clip). Nothing new.
- L1: tiles regroup into piles with counters: A ×1, D ×2, R ×1, E ×1, S ×2. Shown: 1, 2 (counters).
- L2: back to `A D D R E S S`; red brackets pulse under DD and SS, red ✗ on the word: "fails". No numbers.

## try1 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, prompt + choices visible.

## sol1-total, chapter "Solution 1: take away the touching ones" (4 lines). Right panel: equation rows; left: tiles.
- L0: title chip "count ALL, then take away the touching ones". No numbers.
- L1: tiles with tiny subscripts D₁ D₂ S₁ S₂ (pretend-different); row `7\times6\times5\times4\times3\times2\times1 = 5{,}040`.
  Shown: 7…1, 5,040.
- L2: D₁/D₂ swap places, then S₁/S₂ swap; subscripts fade; "same word" check. No numbers.
- L3: row `\dfrac{5{,}040}{2\times2} = \dfrac{5{,}040}{4} = 1{,}260` "all arrangements" (boxed, keep it on the panel).
  Shown: 2, 2, 4, 5,040, 1,260.

## sol1-glue (4 lines). Key visual: glue block.
- L0: the two D tiles slide together and clip into one green DD block; red label "D's touch". No numbers.
- L1: six pieces in a row, numbered under them 1–6: `[DD] A R E S S`. Shown: 6.
- L2: row `6\times5\times4\times3\times2\times1 = 720`, then `\dfrac{720}{2} = 360` "D's touch". Shown: 6…1, 720, 2, 360.
- L3: same for S: `[SS]` purple block with D, D loose (`A D D R E [SS]`), chip `360` "S's touch". Shown: 360.

## sol1-overlap (7 lines). Key visual: two overlapping rings (Venn) inside the 1,260 box.
- L0: two rings appear inside a rectangle labelled `1{,}260`: green ring "D's touch 360", purple ring "S's touch 360";
  the overlap glows. Row `1{,}260 - 360 - 360` (no result yet). Shown: 360, 360 (1,260 from the box).
- L1: the tile word `ADDRESS` drops into the overlap; two red "−" stamps hit it (one from each ring). No new numbers.
- L2: both blocks glued: five pieces `[DD] [SS] A R E`. Shown: 5 (count chip).
- L3: row `5\times4\times3\times2\times1 = 120` placed in the overlap. Shown: 5, 4, 3, 2, 1, 120.
- L4: green "+" stamp on the overlap, chip "taken away twice → add back once" (words, no digits). No numbers.
- L5: full row `1{,}260 - 360 - 360 + 120` (no result yet). Shown: 1,260, 360, 360, 120.
- L6: `= 660` lands after the short pause; answer badge **C · 660**, chime at the END. Strong motion beat #1. Shown: 660.

## sol2-gaps, chapter "Solution 2: drop the D tiles into gaps" (6 lines).
- L0: two D tiles lift off to the side; the other five line up `A R E S S`. Shown: 5 (chip "5 tiles").
- L1: row `\dfrac{5\times4\times3\times2\times1}{2} = \dfrac{120}{2} = 60`. Shown: 5…1, 120, 2, 60.
- L2: six down-arrows appear one by one: `^ A ^ R ^ E ^ S ^ S ^`, the two end ones tinted, label "6 gaps" and "4 in between".
  Shown: 6, 4.
- L3: the first D drops into a gap (chip "6 choices"), the second into a different gap (chip "5 choices"), e.g.
  `D A R E D S S`; row `6\times5`. Shown: 6, 5.
- L4: show the same two gaps filled in the other order (D₁/D₂ swapped) with "=" between: same word; row becomes
  `\dfrac{6\times5}{2} = 15`. Shown: 2, 15 (6, 5 kept).
- L5: row `60\times15 = 900`, green check "D's apart". Shown: 60, 15, 900.

## sol2-fix (5 lines).
- L0: the example `D A R E D S S` (S's still touch) gets a red bracket under SS; SS clips into a purple block; four pieces
  `[SS] A R E`. No numbers.
- L1: row `4\times3\times2\times1 = 24`. Shown: 4, 3, 2, 1, 24.
- L2: five down-arrows around `[SS] A R E`; row `\dfrac{5\times4}{2} = 10`. Shown: 5, 4, 2, 10.
- L3: row `24\times10 = 240`, then `900 - 240 = 660` (660 after the short pause), small check "same as Solution 1", chime at END.
  Shown: 24, 10, 240, 900, 660.
- L4: tag "must stay apart? line up the others, then use the gaps". No numbers.

## traps (6 lines). Red trap cards, one per wrong choice, choice chip at the card's left.
- L0: card A `540`: `1{,}260 - 360 - 360 = 540`. Shown: 540, 1,260, 360, 360.
- L1: mini Venn: overlap with two "−" stamps, `+120` appears; strike the WHOLE card A equation (including `= 540`). Shown: 120.
- L2: card B `600`: Venn with BOTH rings shaded red (the union), `360 + 360 - 120 = 600` "some twins touch".
  Shown: 600, 360, 360, 120.
- L3: label "BAD pile" on the shaded union; the white outside region glows green "good"; strike the whole `= 600` row
  (equation and result together). No new numbers (don't show 1,260 − 600 here; it isn't said).
- L4: card D `900`: the gap picture from Solution 2 with "S's still touch?" red bracket; `900` struck through (whole label).
  Shown: 900.
- L5: card E `1{,}260`: "every arrangement, rule ignored", whole card struck. Shown: 1,260.

## variant (1 line, chapter "Your turn: COFFEE")
- L0: new card "How many arrangements of the letters in COFFEE keep the two F's apart and the two E's apart?"
  Tile row `C O F F E E` (F green, E purple, C/O white), maybe on a café sign. No numbers (the "two"s are in the text).

## try2 (pause, hold 5): PauseCard, `<Countdown seconds={5}>`, variant card visible.

## variant-answer (6 lines, chapter "COFFEE: the answer"). Same panel layout as Solution 1.
- L0: piles C ×1, O ×1, F ×2, E ×2; chip "6 tiles". Shown: 6, 1, 2.
- L1: `\dfrac{6\times5\times4\times3\times2\times1}{2\times2} = 180` (boxed). No 720 (not said). Shown: 6…1, 2, 2, 180.
- L2: FF glued; five pieces `[FF] C O E E`; `5\times4\times3\times2\times1 = 120`. Shown: 5…1, 120.
- L3: `\dfrac{120}{2} = 60` "F's touch"; then `[EE]` block, chip `60` "E's touch". Two rings with 60, 60. Shown: 2, 60, 60 (120 kept).
- L4: both glued `[FF] [EE] C O`; `4\times3\times2\times1 = 24` in the overlap. Shown: 4, 3, 2, 1, 24.
- L5: `180 - 60 - 60 + 24 = 84` (84 after the short pause), green badge **84**, chime at END. Shown: 180, 60, 60, 24, 84.

## recap (3 lines, chapter "Recap")
- L0: card "Keep twins apart: count everything, then glue each pair to count the bad ones." Tile row ADDRESS with glue clips.
- L1: Venn: overlap "taken away twice → add back once". No digits (words "twice"/"once").
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep shuffling!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame, 1280×720)
- Chip "AMC 8 Practice". Hook at 96 px: **"Keep the Twins Apart?"** (the word "Twins" can be in red).
- Figure: big tile row `A D D R E S S` (D green, S purple) on a mailbox plate, red "touching" brackets under DD and SS,
  shuffle arrows. Never 660, any choice value, a Venn count or a caption.

## meta.json text (step 7 format)
- **title** (54 chars): `Shuffle ADDRESS, Keep the Twins Apart | AMC 8 Counting`
- **description**:
  ```
  Shuffle the letters of ADDRESS. How many arrangements keep the two D's apart and the two S's apart?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on arranging letters with repeats so twin letters never touch, solved by gluing pairs with inclusion-exclusion, then with the gap method. (Level 5 of 5)
  Vantee solves it two ways, explains every wrong choice, and gives you a COFFEE variant to try.

  <chapter lines from tts.py>
  ```
- **pinned_comment**: `How many arrangements of the letters in the word ADDRESS have the two D's apart and the two S's apart? Comment your answer before you watch the solution!`
