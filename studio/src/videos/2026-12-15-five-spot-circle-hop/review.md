# Review: 2026-12-15-five-spot-circle-hop (Opus, independent)

**Verdict: FIXES 5 MUST + 7 NICE.** Math is correct. I re-solved it blind: P1 = 7/23, P2 = 11/23, P3 = 10/23, answer 28/69 (B).
The lap method gives 28/81 + 16/81 · 7/23 = 28/69, and the variant gives 7/12. `verify.py` passes. Traps A and E check out with their
rule changed (A treats 3→1 as a loss, E treats it as a win), and C = P3, D = P2. Every trap story is true as spoken.
Chapters are 0:00 / 1:04 / 2:50 / 3:48 / 4:16 / 5:25, each ≥ 10 s, total 5:40. The intro is 6.3 s, and the question card + choices are up at 6.3 s.
Title is ≤ 60 chars, the description has "(Level 5 of 5)", pinned_comment is present, meta.json is valid, and nothing leaks before the pauses.

## MUST

1. **Hook + thumb wording (packaging, batch overlap).** The intro L1 hook "…Guess its chance of getting home first!" and thumb "Guess
   the Odds!" repeat the batch's "Guess…" opener, which is already used 10+ times in hooks.txt. "Guess the Odds!" also nearly repeats
   seven-vs-six-eight's "Guess Ann's Odds" and heads-tails' "Guess the Wait". Avoid "…or trap: which comes first?" too, because that
   is ant-on-prism's hook.
   - intro L1 → `"Desmond built a board game: one token, five spots, one trap."` (11 words, real-world setup; no size claim, no method,
     no choice ruled out). Re-voice it and re-key `captions` (`"Desmond built a board game: one token, 5 spots, one trap."`).
   - Intro pill "Guess first!" → `"Your answer?"` (same slot and style).
   - Thumb hook → **"Safe or Trapped?"** ("Safe" in green). It shares no word with the title, and "Safe"/"Trapped" appear nowhere in hooks.txt.
   - Append the corrected row to hooks.txt.

2. **Ghost arcs cut through spot disks, and the step labels look like spots** (question L3–L4, sol1-names L2, variant L2,
   variant-sol L5, Thumb). `arcG` runs from spot centre to spot centre with peak `R*(1.1+0.1d)`. As a result, the 0→1 arc and
   the 0→2 arc pass through spot 1's disk, and the 0→3 arc comes into 3 along the rim from spot 2. That arc reads as "slides 2→3",
   which is exactly what the brief forbids. In question L3, the step-size labels "1", "2", "3" are white circles with grey rings,
   identical to the spot disks, so the frame seems to have 8 spots.
   Fix in `arcG`:
   - raise the peak to `R*(1.25 + 0.15*d)`;
   - start/end the drawn path at the disk edge: trim t from both ends until the distance from the centre is > `SRAD(c)+6`;
   - for the arrowhead, use the tangent at the trimmed end.
   Question L3 labels → use the thumb's style: soft pills `+1`, `+2`, `+3` at the arc peak `Q`, pushed 40 px further out.
   Re-check question L4, where the `1/3` tags sit on the same points.

3. **sol1-names L2: P chips drift to the wrong spots.** `dd = lerp(70|78, -138, m)` pulls the chips inward. At the end of L2,
   P₂ sits beside spot 3 (touching P₃), and P₁ floats inside the ring below spot 1 (frames 2300, 2400).
   Fix: drop the lerp and keep `dist = k===1 ? 70 : 78` (outside, as in L1). The arc labels then need item 2's outward placement,
   so they don't collide with the chips. If space is short, fade the chips to 0.35 opacity while the arcs show, instead of moving them.

4. **sol1-solve L3 skips a step the voice skips** (SKILL: put the in-between row on screen). The video goes straight from three
   rows to `27 P₁ = 7 + 4 P₁`, so a kid can't see where 27, 7 and 4 come from.
   - Split L3 into two lines:
     - `"Now put both into P one's equation, and multiply both sides by twenty-seven."`
     - `"Twenty-seven P one equals four plus P one, plus three times one plus P one. That's seven plus four P one."`
   - Rows:
     - first, `P₁ = \bigl(\dfrac{4+P₁}{9} + \dfrac{1+P₁}{3}\bigr)/3` (y 380, size 56);
     - then `27 P₁ = (4 + P₁) + 3(1 + P₁)` on "plus three times";
     - then the existing `27 P₁ = 7 + 4 P₁` on "seven plus".
   - Drop the three old stacked rows on L3 start if they no longer fit.
   - Captions: `"Now put both into P₁'s equation, and multiply both sides by 27."` / `"27 P₁ = (4 + P₁) + 3(1 + P₁). That's 7 + 4 P₁."`

5. **sol2 L6: 16/27 has no "where from".** The video never shows how the token reaches spot 3 in the first lap.
   - Replace L6 with two lines:
     - `"Spot three comes from a move of three, one then two, two then one, or one, one, one."`
     - `"That's nine, three, three and one over twenty-seven: sixteen over twenty-seven. Then it jumps with chance one over three."`
   - In the jump box, put the rows above "reach 3: 16/27" and move "reach 3" / "× 1/3" / "total" down to fit inside the box:
     - y 400: pills `+3` → `9/27`;
     - y 470: `+1 +2`, `+2 +1` → `3/27` each;
     - y 540: `+1 +1 +1` → `1/27`.
   - If the jump box is too narrow (460 px), widen it to 560 and shrink the trap box to match.
   - Captions:
     - `"Spot 3 comes from a move of 3, 1 then 2, 2 then 1, or 1, 1, 1."`
     - `"That's 9, 3, 3 and 1 over 27: 16/27. Then it jumps with chance 1/3."`

## NICE

6. **sol2 L4:** "3 paths of 3 turns" never names the paths. Add small pill rows `+1 +1 +3`, `+1 +2 +2`, `+2 +1 +2` (48 px) under the
   +2 +3 rows, and move the "3 paths…" row and the rows below it down 70 px. The box is 660 tall, so check that "total 28/81" stays inside.
7. **Near-twin wording (ant-on-prism).** Recap L1 "give every spot its own chance" echoes ant-on-prism's "give every corner its own
   chance of winning".
   - L1 → `"The big idea: name one chance for each spot, and watch for jumps that skip past both ends."`
   - Card line → `"One chance per spot"`.
   - Visuals are distinct from all three twins: no copied scenes.
8. **sol1-moves L2 / variant-sol L1:** the 2→0 hop passes over spots 3 AND 4, but only 4 gets the dashed "passed" ring.
   Add a `passed` fx on k=3 at the same frames.
9. **variant-sol L6:** the Confetti starts at `end` at (1500, 600), right on the 7/12 badge, so particles cross the digits
   (frame 9725). Render `<Confetti>` before `<Badge>` in the JSX so the particles go behind the badge.
10. **sol2 L7:** the P₁ = 7/23 chip at x ≈ 1175–1335 butts against the home box's left edge and covers spot 1's ring.
    Move the chip to `outPt(FIG_S2, 1, SRAD+110)` (right of spot 1, below the box top). Alternatively, end the dashed arrow at the chip's top, not at x 742.
11. **sol1-solve L5–L7:** the chips `P₃ = 10/23` and `P₂ = 11/23` overlap each other at the corner, and P₃ touches the choice row
    (y ≈ 700). Put P₃ at `dist` 60 toward the left (x ≥ 30) at y ≤ 640, and P₂ at y ≈ 600 right of spot 2.
12. **Everywhere, including the thumb:** the red "trap" tag overlaps spot 4's ring by about 15 px. Increase the tag `dist` for k=4 by 20.

## Fixed
1. done: intro L1 "Desmond built a board game: one token, five spots, one trap." (re-voiced, captions keyed), pill "Your answer?", thumb "Safe or Trapped?" (Safe green), row appended to hooks.txt. Chips moved right so the bigger arc clears them.
2. done: arcs are now circular arcs (peak R*(1.25+0.15d)), trimmed to the spot rims, arrowhead on the trimmed end; question L3 labels are "+1/+2/+3" pills pushed out (lo 84), L4 1/3 tags lo 70; QCard moved to x 860 / w 1020 so labels are not hidden.
3. done: sol1-names chips stay outside (dist 100/78, no lerp) and fade to 0.3 while the arcs show.
4. done: sol1-solve L3 split in two lines, new rows P1 = (...)/3, 27 P1 = (4+P1)+3(1+P1), 27 P1 = 7+4 P1; later line indexes and cues updated; verify.py covers them.
5. done: sol2 L6 split in two lines; jump box rows +3 -> 9/27, +1 +2 -> 3/27, +2 +1 -> 3/27, +1 +1 +1 -> 1/27, reach 3 16/27, x 1/3, total 16/81; boxes resized (home 605, jump 505); verify.py covers the routes.
6. done: three 3-turn path rows (+1 +1 +3, +1 +2 +2, +2 +1 +2) in the home box.
7. done: recap L1 reworded, card "One chance per spot".
8. done: dashed "passed" ring on spot 3 as well as 4 for the 2->0 hops (sol1-moves L2, variant-sol L1).
9. done: Confetti rendered before the Badge.
10. done: P1 = 7/23 chip moved below-right of spot 1 (clear of the ring and the home box), dashed arrow ends at the chip.
11. done: P3/P2 value chips side by side under spots 3 and 2 (y <= 600), clear of the choice row.
12. done: trap tag +20 px for spot 4 everywhere (Fig default, thumb dist 60).
Extra: Pause2 card moved right (x 860, w 500) so the 1/2 labels show; Pause2 figure shifted right so "trap" is not clipped.
