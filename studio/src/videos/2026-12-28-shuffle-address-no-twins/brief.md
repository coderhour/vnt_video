# Build brief: 2026-12-28-shuffle-address-no-twins

Question `amc_practice_amc10_counting_template:c1-168` (AMC 10, level 4, no bank figure). Answer **C = 660** (index 2). Variant (MATTRESS) answer **5,760**.
Parent: `2026-11-18-address-letters` (same word and rule, AMC 8 bank, other choices). Adapt its `Composition.tsx` + `parts.tsx` (copy both, change `SLUG`).
`narration.json` and `verify.py` are the contract. Lines are 0-indexed (L0 = first line of a scene). 53 lines. 1920x1080, stage above y ~ 860, maths >= 48 px,
badge "AMC 10-style · Level 4", both pauses `Countdown seconds={5}` with the question card visible, chime at the END of each reveal line.

Prompt (verbatim, on every question card): "How many distinct arrangements of the letters in the word ADDRESS have no two D's next to each other and no two S's next to each other?"
Choices: A `540`, B `600`, C `660`, D `780`, E `900`.

## What differs from the parent (leftovers to hunt)
- Prompt card text (the parent's says "the two D's apart and the two S's apart"). The mark sweeps "no two D's next to each other" and "no two S's next to each other"; the longer text needs one more line on narrow cards: check it doesn't run into the tiles.
- `CH` = 540, 600, 660, **780, 900** (no 1,260 choice). 1,260 is only the total.
- `traps` has 7 lines, not 6: **D is now 780 (new story), E is now 900** (the parent's D card). The parent's E card (1,260, "rule ignored") is gone.
- Variant is MATTRESS (T green, S purple), not COFFEE. `variant-answer` has 7 lines: the row and the reveal are split (L5, L6).
- Badge and chip AMC 10, sign-off "Keep exploring!", Thumb hook. All other scenes have the parent's exact lines.

## Global rules
- D = primary green `#0cc281`, S = violet `#7b61ff`, A R E = white tile, grey outline. Red = touching pairs and trap cards only. `#21c45d` = answer badge.
- Glue block = two equal tiles touching, outlined, with a clip over the seam; it moves and counts as ONE piece. Gaps = small down-arrows.
- No `!` factorial, no `C(n,k)`. Write the products. `\dfrac`, thousands commas (`5{,}040`). Shown == said.

## Not on screen too early
- 660 or a tick on C: not before sol1-overlap L6 (after the short pause). L5 ends at `+ 120 =`.
- 540, 600 and 780 only as choice chips until `traps`: never show `1{,}260 - 360 - 360` with a result in Solution 1, and no counters that tick past them.
- 900 not before sol2-gaps L5. In sol2-fix L3, `= 660` lands after the short pause.
- 5,760 not before variant-answer L6. L5 ends at `+ 720 =`.

## Scenes
Coordinates are top-left x, y. Word row: 7 tiles of 120, gap 16, x0 = 492, y = 215 (ADDRESS: D's are tiles 2 and 3, S's are tiles 6 and 7).

- **intro** L0 (from frame 0): mailbox plate with the row `A D D R E S S`, red brackets under DD and SS, shuffle arrows, "?". No numbers.
- **question** L0: prompt card (120, 150, width 1680), tile row under it, chip "7 tiles". L1: the mark sweep. L2: choices row A-E.
- **asked** L0: nothing new. L1: tiles regroup into piles with counters A x1, D x2, R x1, E x1, S x2, each on its word. L2: back to `A D D R E S S`, both brackets pulse, red cross, "fails".
- **try1**: pause card, prompt and choices visible.
- **sol1-total** L0: chip "count ALL, then take away the touching ones". L1: tiles get subscripts D1 D2 S1 S2; `7\times6\times5\times4\times3\times2\times1 = 5{,}040`.
  L2: D1/D2 swap, then S1/S2 swap, subscripts fade, "same word". L3: `\dfrac{5{,}040}{2\times2} = \dfrac{5{,}040}{4} = 1{,}260`, boxed "all arrangements", stays on the panel.
- **sol1-glue** L0: the D tiles slide together, clip on, red label "D's touch". L1: six pieces numbered 1-6: `[DD] A R E S S`.
  L2: `6\times5\times4\times3\times2\times1 = 720`, `\dfrac{720}{2} = 360`. L3: `A D D R E [SS]` with the D's loose, chip `360` "S's touch".
- **sol1-overlap** (two rings in a box labelled 1,260): L0: green ring "D's touch 360", violet ring "S's touch 360", overlap glows, row `1{,}260 - 360 - 360` with no result.
  L1: ADDRESS drops into the overlap, one "-" stamp from each ring. L2: `[DD] [SS] A R E`, five pieces. L3: `5\times4\times3\times2\times1 = 120` goes into the overlap.
  L4: "+" stamp, "taken away twice, add back once". L5: `1{,}260 - 360 - 360 + 120 =`. L6: `660`, badge **C · 660** (motion beat 1).
- **sol2-gaps** L0: the D tiles lift off, `A R E S S` lines up. L1: `\dfrac{5\times4\times3\times2\times1}{2} = \dfrac{120}{2} = 60`.
  L2: six down-arrows, the two end ones tinted, "6 gaps". L3: the D's drop into gap 1 (before A) and gap 4 (after E), giving `D A R E D S S`; row `6\times5`.
  L4: the same two gaps filled in the other order, "same word", `\dfrac{6\times5}{2} = 15`. L5: `60\times15 = 900`, "D's apart".
- **sol2-fix** L0: red bracket under SS in `D A R E D S S`, then `[SS] A R E`. L1: `4\times3\times2\times1 = 24`. L2: five arrows round the four pieces, `\dfrac{5\times4}{2} = 10`.
  L3: `24\times10 = 240`, `900 - 240 = 660` (after the pause). L4: tag "must stay apart? line up the others, then use the gaps".
- **traps** (red cards, 2 x 2: A top left, B top right, D bottom left, E bottom right; choice chip at each card's top left)
  - L0 card A: `1{,}260 - 360 - 360 = 540`. L1: small rings, two "-" stamps on the overlap, `+120`; strike the whole equation.
  - L2 card B: `360 + 360 - 120 = 600`, both rings shaded red, "some twins touch". L3: "BAD pile" on the shading, the outside glows green "good"; strike the whole row.
  - L4 card D: `1{,}260 - 360 - 360 + 120 + 120 = 780`, the two `+ 120` terms in red. It is the longest row: at 44 px it needs about 760 px, so put it on its own line under the chip, not beside it.
  - L5 card D: small rings, overlap with ONE green "+" kept and a second "+" crossed out; the overlap turns "good" with a red cross. Strike the whole equation, result included.
  - L6 card E: `D A R E D S S` with a red bracket under SS, "S's still touch?", with `60\times15 = 900` small as the gap count (drop the parent's `1{,}260 - 360 = 900`). Strike the chip and the row.
- **variant** L0: card "How many distinct arrangements of the letters in MATTRESS have no two T's next to each other and no two S's next to each other?"
  Tile row `M A T T R E S S`: 8 tiles of 110, gap 14, x0 = 471, y = 470. **try2**: pause card, variant card visible.
- **variant-answer** (rings box at 1000, 160, 760 x 560; tiles and rows left of x = 980: 8 tiles of 84, step 94, from x = 110, y = 200)
  - L0: chip "8 tiles", counters x2 under TT and SS only.
  - L1: `\dfrac{8\times7\times6\times5\times4\times3\times2\times1}{2\times2} = 10{,}080` at 48 px, boxed; it becomes the ring box's label. Don't show 40,320 (not said).
  - L2: `[TT] M A R E S S`, seven pieces; `7\times6\times5\times4\times3\times2\times1 = 5{,}040`.
  - L3: `\dfrac{5{,}040}{2} = 2{,}520` "T's touch"; then `[SS] M A T T R E`, `2{,}520` "S's touch". Both go into the rings.
  - L4: `[TT] [SS] M A R E`; `6\times5\times4\times3\times2\times1 = 720` into the overlap.
  - L5: `10{,}080 - 2{,}520 - 2{,}520 + 720 =`. L6: `5{,}760` after the pause, green badge (motion beat 2).
- **recap** L0: card "Keep twins apart: count everything, glue each pair, fix the overlap." with `A [DD] R E [SS]`. L1: rings, overlap "taken away twice, add back once". No digits.
  L2: `<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Traps in one line each
A 540: overlap never added back · B 600: the bad pile (some twins touch) · D 780: overlap added back twice · E 900: only the D's kept apart.

## Thumb
Chip "AMC 10 Practice", hook **"Split the Pairs"** ("Pairs" red; no key word shared with the title). Figure: the parent's Thumb drawing (ADDRESS on the mailbox plate, red brackets
under DD and SS, two shuffle arrows, "?"). No choice value, no rings, no 1,260.

## As built
Reveals are keyed to `words.json` (`wf`, `lineEnd` helpers in `Composition.tsx`). Traps D = `540 + 120 + 120 = 780` with ADDRESS counted as good; E = the parent's gap card (900).
MATTRESS answer uses `\cdots` in the long products (8 x 7 x ... x 1) and two result rows beside the rings (10,080 - 2,520 - 2,520 / + 720 = 5,760).
Question cards bumped to 44-52 px on `asked` / `try1`; Thumb hook "Two Pairs, One Rule".

Review: trap strikes are on the choice chips (the equations are true); E shows `60 x 15 = 900`; tags are 48 px; the D count stays on screen while the S count is said.
