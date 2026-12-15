# Review: 2026-12-14-two-seat-rules (Opus, independent)

Verdict: **FIXES 2 MUST + 7 NICE**. Math is correct: re-solved blind, 144 by both methods (6+6+8+8+8 = 36, ×4; 2·5! − 4·4! = 240 − 96),
variant 2·6! − 4·5! = 1440 − 480 = 960. `verify.py`: all checks pass. Every trap story is true as spoken (192 = 240 − 24·2,
120 = 5!, 96 = both glued, 240 = no apart rule). No answer leak: 36 first shows on sol1-total L1, 144 and the ✓ on C on L4, 960 on
variant-answer L6, with chimes at line ends. Nothing numeric before the pause except the choice chips, and no chair numbers.
Packaging checks out: question card + choices at 6.9 s, intro 6.9 s, total 4:53, chapters all ≥ 10 s, title 52 chars, thumb
"Bo Says 240?" shares no word with the title, 240 (E) is the trap and not next to C, description has "(Level 5 of 5)", pinned_comment present.
Names: Ann/Bo/Cal/Dee come from the bank prompt (keep). Dagny/Remy/Pim are invented.

## Fixes

1. **MUST — sol1-total L2, second "× 2" chip (Composition.tsx l.593).** The chip for "Dagny and Remy can trade" sits over **Dee**
   (chair 5, `pc(4)`), so it reads "Dee × 2", and Cal–Dee orders were already counted in the 6s and 8s. Fix: replace it with a grey
   swap arc from chair 4 to chair 6 and put the chip above that arc:
   `<svg …><path d={`M ${pc(3)} ${CY - 6} Q ${pc(4)} ${CY - 150} ${pc(5)} ${CY - 6}`} stroke={GREY} strokeWidth={9} strokeDasharray="22 14" fill="none"/></svg>`
   (show it from `trade`), then `<Chip x={pc(4)} y={CY - 200} center start={x2b} color={GREY} size={52}>× 2</Chip>` (y = 50; the arc
   peaks near y 172, so they don't touch, and x 1210–1340 stays clear of the top-right badge). To match it, keep the Ann–Bo "× 2" green.
2. **MUST — Thumb tokens (Composition.tsx l.848–857).** The tokens are lettered **A, B, C, D**, the same letters as the answer choices,
   and the red ✗ arc lands on "C" and "D". In the feed that reads as "C ✗", and C is the right answer. Fix: drop the letters. Use
   `seats = [null, 'A', 'B', 'C', null, 'D']` only for color, and render text only on Bo's token: `{s === 'B' ? 'Bo' : ''}` at fontSize 48
   (it fits the 82 px circle). The hook names Bo, so the figure then ties to it.
3. **NICE — sol1-spots L2 timing.** The pair steps 1→5 on "touching / pairs / so / has", then on "**Watch it slide**" it jumps back to
   1–2, so the words announce a slide that already happened. Fix: set the scene `hold` to 1.6, start the hops at `wf(scene,1,'watch')`
   and add +10/+20/+30 frames for each one, return to spot 0 at watch+44, and keep the chip on "5 spots" from `five` (the 2nd "five") on.
4. **NICE — near-copied wording from `2026-11-18-six-kids-not-next`** (a template feel across the channel). asked L2 "Let's call the other two
   friends Dagny and Remy. They can sit anywhere." ≈ "Let's call the other two kids Eve and Fay. They can stand anywhere."; sol2-glue
   L2 "Now we line up five pieces: the block and four friends." ≈ "Now we line up five pieces: the block plus four kids."; sol2-both
   L2/L3 ≈ its "Two blocks plus Eve and Fay make four pieces…" / "Each block can flip. Twenty-four times two times two is ninety-six."
   Reword (same meaning and numbers): asked L2 → "The other two friends, Dagny and Remy, have no rules at all."; sol2-glue L2 →
   "That leaves five pieces to order: the block, Cal, Dee, Dagny and Remy."; sol2-both L3 → "Both blocks can turn around, so twenty-four
   times two times two is ninety-six bad seatings." Re-voice only these lines.
5. **NICE — names vs other hooks.** Remy (invented here) is the hook name of `2026-12-14-squares-miss-gray` ("Remy's little grid…").
   Rename Remy → **Tova** (not in hooks.txt) in asked L2, sol1-total L2, sol2-both L2 and every token (`ORDER`, `SEVEN`, `L5`, `L4`,
   intro, Asked, Glue2, Both2, Total1). Bo (bank, keep) also opens the hook of `2026-12-14-dice-sum-duel` ("Ann and Bo"), and
   `2026-11-17-kids-row-ann-ben-cal` has Ann/Ben/Cal in the same together/apart setup. Publish them at least a week apart.
   The hooks.txt row says "…two hundred forty seatings. Cal and Dee say he's wrong!", but the voiced intro is "…ways to sit. But Cal and Dee say he's wrong."; update the row.
6. **NICE — KaTeX operator spacing in every `EqSplit` row.** Each part is rendered alone, so a leading `\times`/`-`/`+`/`=` is set as
   unary and sits tight against its number ("4 ×3", "12 −6", "6 +6 +8", "36 ×4 =?", "240 −96 =?", "1440 −480 =?", "720 ×2"). Fix:
   prefix each operator part with an empty group, e.g. T`{}\times 3`, T`{}- 6`, T`{}+ 8`, T`{}= ?` (End1, Mid1, Total1, Glue2, Both2,
   Traps D row, VarAnswer).
7. **NICE — sol1-total L4 caption ≠ voice.** Caption "The answer: 144. That's choice C!", but the voice says "One hundred forty-four! That's choice C."
   Fix the caption map to "144! That's choice C." Same family: variant-answer L6's caption "Nine hundred sixty!" is in words while
   `caption_digits` is on everywhere else; make it "960!". sol1-middle L2's caption "Chair one sits alone" should read "Chair 1".
8. **NICE — variant-answer L1, "where from" for 720.** "Six pieces, seven hundred twenty orders" with no pieces shown. Under the row,
   add a muted label (48 px, `C.muted`) at y 235: "block, Cal, Dee, Dagny, Remy, Pim". It shows only words, so no new numbers. Same for L3 at
   y 465: "2 blocks, Dagny, Remy, Pim".
9. **NICE — sol2-glue L1 "one block" label** fades in at `blk+6` and out at L2's start, so it's visible for under 1 s (still faint at the
   line-end still). Extend `end` to `wf(scene, 1, 'five pieces')`.

Checked and fine: the ✦ sparkles in `asked` are a decorative glyph at 44 px, not text (leave them, or set fontSize 48 for uniformity).
sol1-end, sol1-middle and traps (the last tweaks) render cleanly: no overlaps, every row ends before x 1880, the stage stays above y 860, and the tally chips
(y 758) clear the "3 × 2 = 6 bad" row. Near-twin `2026-12-14-trio-no-neighbors` is a different problem (round table, no glue), with
no copied scenes beyond the standard pause lines.

## Fixed
1. done: sol1-total second "× 2" is now a grey chip over a dashed swap arc from chair 4 to 6 (Ann–Bo chip stays green).
2. done: Thumb tokens carry no letters except "Bo" on Bo's token (48 px).
3. done: sol1-spots hops now start on "watch" (+10/+20/+30, back at +44), scene hold 1.6.
4. done: reworded asked L2, sol2-glue L2, sol2-both L3 (re-voiced, voice check clean); cues in Asked/Glue2/Both2 re-keyed.
5. done: Remy -> Hollis (no similar name in hooks.txt; Tova was too close to Talia/Tobin/Tomas) in narration, Composition, verify.py, brief; hooks.txt row appended (voiced intro text). Bo/Ann-Ben-Cal publish-spacing note: kept for the publisher.
6. done: `{}` prefix on every operator part of every EqSplit (stills show normal spacing).
7. done: captions "144! That's choice C.", "960!", "Chair 1 sits alone... 4 and 5, and 5 and 6."
8. done: muted piece labels under the 720 and 120 rows; rows re-spaced so nothing overlaps.
9. done: "one block" label now lasts until "five pieces".
Also: "bad" label in Both2 moved right of "= 96"; ✦ sparkles 44 -> 48. New duration 296.0 s (4:56); chapters in meta.json updated.
