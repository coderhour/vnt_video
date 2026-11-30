# Review: 2026-11-29-confetti-strip-cuts (independent, fresh context)

**Verdict: FIXES (2 MUST + 7 NICE).** The math is right. Re-solved blind: 3 folds give 8 layers. k cuts make 8k marks, all distinct and
none on a crease, so they give 8k + 1 pieces. 8·7 + 1 = 57 < 60 and 8·8 + 1 = 65 ≥ 60, so the answer is **8 (B)**. Variant: 16 layers,
16·4 + 1 = 65 < 81 and 16·5 + 1 = 81, so **5**. Without the +1 you would get 6 (16·5 = 80 < 81). `verify.py` passes. Every trap story
is true as spoken: A 60 ÷ 8 = 7 r 4 and 7 cuts give 57; C (7 per cut) gives 57 at 8 cuts and 64 at 9; D (6 layers) gives 55 at 9
and 61 at 10; E (4 layers) gives 57 at 14 and 61 at 15, so 15 is that story's minimum.

**Requested check, cut counter shows "?" until the reveal: PASS.** In sol1-many, the 8th "cuts" cell renders `?` from L4 "one more"
(`cuts[7] = '?'`) and switches to `8` only at `reveal = at(scene, 5)`, which is the start of "Eight! Choice B." B's ✓ waits for
"choice", and the chime sits at the line end. "marks: 16" is the only other counter and never shows 8 as a cut count. In variant-answer, the
`?` box turns into 5 only at L5, and the "5 cuts" chip also starts there. Before the pause there is no 8, no layer lines on the packet
(solid block + bevel), only 2 sample cut lines, and no 57/65. Packaging is OK: intro 7.7 s, card and choices are on at 7.7 s, title
is 59 chars, every chapter is ≥ 10 s, "(Level 5 of 5)" and pinned_comment are present, the length is 5:23, and the thumb shows no answer and shares
no word with the title.

## Fix list

1. **MUST: sol1-many L3 + variant-answer L2: chained false equation.** The rows render as `8 × 7 = 56 + 1 = 57` and
   `16 × 4 = 64 + 1 = 65`, which literally claim 8 × 7 = 57 and 16 × 4 = 65. Keep the same word timing but break the chain.
   In `Many`, change the first `EqSplit` (y 478) to the parts `['8 \\times 7', 'eight']`,
   `['=\\,56', 'fifty-six']`, `['\\Rightarrow\\; 56 + 1', 'plus']`, `['=\\,57', 'fifty-seven']`. In `VarAnswer` (y 270), do the same:
   `['16 \\times 4', 'sixteen']`, `['=\\,64', 'sixty-four']`, `['\\Rightarrow\\; 64 + 1', 'plus']`, `['=\\,65', 'sixty-five']`. Check that both
   rows end before x ≈ 1880. They are short, so they will.

2. **MUST: variant-answer L6: "6" shows 1.6 s before it is said, and the strike misses it.** `Eq` "without +1 → 6" starts at
   `wf(scene, 5, 'plus')` (word frame 13). "six" is at frame 61. The `Strike` (w 330 from x 296) covers only "without +1", so "→ 6" is
   left standing unstruck. Fix: make it an `EqSplit` at x 300, y 730, color `C.muted`, with parts `['\\text{without } {+}1', wf(scene, 5, 'plus')]`
   and `['\\to 6', wf(scene, 5, 'six')]`. Then widen the strike to cover the whole row: `<Strike x={296} y={766} w={470} start={wf(scene, 5, 'six', 0, 8)} />`.

3. **NICE: sol1-many L1: "marks: 16" is reached about 2.4 s before "sixteen".** The teal marks pop from `wf(scene, 0, 'new spots')` (44) and the
   counter hits 16 at frame ≈ 79, while "sixteen" is at 151. Start them at the voice's "eight more marks":
   `const t2 = wf(scene, 0, 'eight')`. With 5-frame steps the counter then lands on 16 at ≈ 141, just before "sixteen". The "marks: 16" label `start`
   uses the same `t2`.

4. **NICE: near-twin wording with `2026-11-29-fold-and-snip` (same batch).** Its sol1 lines are "First, let's count the layers. Each
   fold doubles them." and "So each cut slices sixteen layers at once." Ours, sol1-layers L1/L3: "First, how thick is the stack? Each
   fold doubles the layers." and "So every cut slices through eight layers at once." L3 is nearly a copy. Re-voice L3 only:
   **"So one snip goes through all eight layers together."** (8 is still on screen as the "8 layers per cut" chip; the cut trigger is
   `wf(scene, 2, 'snip')`, and the chip trigger stays `'eight'`). Optionally make L1 "Welcome back! Let's look at the stack from the side. Each fold doubles the layers." (the side-view label already says this).

5. **NICE: chapter names duplicate `2026-11-18-strip-folded-thrice`.** Both videos use "Your turn: four folds" / "Four folds: the
   answer". Rename ours to **"Your turn: 81 pieces"** / **"81 pieces: the answer"**. Edit the `chapter` fields in narration.json and the
   two description chapter lines in meta.json. The chapter pill on screen comes from the timeline, so re-run tts.py's timeline/chapter step
   (no audio change). The hook (Kofi, "how few cuts") is distinct from fold-and-snip's "Sam snips … How many pieces?" and from
   straw-two-snips. The thumb's "Snips?" also echoes straw-two-snips' thumb "Two Snips. Odds?"; if both go out the same week,
   consider the thumb hook "How Many Cuts?" (no: "Cuts" is in the title) or "Snip Count?". Low priority.

6. **NICE: traps: numbers shown but not said.** In L2, `57 < 60` (60 is not spoken in L2) appears at "pieces". Either drop the `57 < 60` part
   (the row "7 cuts → 57 pieces" plus the strike carries it), or leave it, since 60 is the known target. In L6, "doubling: 2 → 4 → 8" (no number
   spoken). Acceptable as a recall of sol1, but if you touch the line, consider "But each fold doubles: two, four, eight." Also, in
   intro, the "≥ 60 pieces?" chip starts at "at least" (word 16), half a second before "sixty" (32). Use `wf(scene, 0, 'sixty')`.

7. **NICE: question / variant cards: highlighted spans render thinner before they highlight.** `Mark` uses `fontWeight: 600` while
   off and the card text is 700, so "smallest number of cuts" / "at least 60 pieces" (and "at least 81 pieces") look visibly lighter in
   question L1–L3 and variant L1. Fix locally without touching lib: pass the spans through `mk` only when `on < INF`, and wrap them in
   `<span style={{fontWeight: 700}}>` until `f >= on`. Or simply give the QCard/VCard `fontWeight: 600`, so the change on highlight is
   600 → 800 everywhere.

8. **NICE: sol1-onecut L1–L2: where the 8 marks come from isn't shown.** The packet is cut at x 230, then it unfolds with no marks,
   and 90 frames into L2 the 8 marks pop left to right. A kid doesn't see why the marks sit in mirror pairs ("each in its own spot").
   Draw the cut-1 mark on the folding strip so it travels with the paper while it unfolds. In `FoldStrip`, accept a `cutAt` (packet x = 70) and
   draw a purple line on each slice whose source position u satisfies the tent-map preimage (u mod 400 ∈ {70, 330}). The mark positions then
   open out to CUT1 as it unfolds, and the L2 pops become a highlight pulse instead of an appearance. If that is too much, at least let the
   marks pop in mirror pairs around each crease (order 230/490, 630/890, …) rather than strictly left to right.

9. **NICE: thumb: the scissors' handle rings are clipped at the top of the figure.** The `Scissors` at y 150, s 1.5 puts the rings at
   y ≈ 0 ± 40 in the 660×560 viewBox. Move them to `y={205}` and start the dashed line at `y1={250}`. Also, the variant-answer `?`/`5`
   box (x 300, y 590) has no label saying it counts cuts. Add `<Label x={355} y={538} start={wf(scene, 2, 'one more')} size={48} color={C.muted}>cuts</Label>`.

Not issues (checked): no off-scale ruler (nothing labelled with a length; the bars in sol1-many and variant-answer only show the
target line). Traps band E ends at y 830, above the captions. All captions are ≤ 2 lines, there is no text under 48 px, and the sol2 blocks are to scale
(25 px per piece). The "8 layers" chip from sol1-layers on is allowed by the brief and is not a leak.

## Fixed
1. MUST chained equations: done (`56 + 1` and `64 + 1` now start with a `\Rightarrow`).
2. MUST variant-answer L6: done ("→ 6" on the word "six", whole row struck).
3. NICE marks timing: done (`t2` = 'eight').
4. NICE twin wording: done (sol1-layers L3 "So one snip goes through all eight layers together."; cut trigger 'snip'). L1 left as is.
5. NICE chapter names: done ("Your turn: 81 pieces" / "81 pieces: the answer", narration + meta).
6. NICE: intro chip now at 'sixty'; 57 < 60 and "doubling" recall left as is.
7. NICE card weight: done (CARD fontWeight 600).
8. NICE onecut mirror marks: skipped (not cheap).
9. NICE thumb scissors moved down, "cuts" label added: done.
Also re-rolled three lines whose check flaked (Choice C "you would get", "Here's the habit:", "Fifteen cuts give", "unfolded strip"); intro line shows BLOCKED in the check model only.
