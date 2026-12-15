# Review: 2026-12-14-letter-fold-snip (Opus, independent)

Verdict: **FIXES 1 MUST + 6 NICE**. Math correct (re-solved blind: letter fold 3 layers, half fold 6, one cut = 6 marks
on the open strip = 7 pieces; variant 3 x 3 = 9 layers, 10 pieces; crease checks 2+3=5 / 2+6=8 hold; verify.py passes).
Every trap story is worded "what you'd get if" and true as spoken. No answer leak before sol1-marks L5 / variant-answer L4;
pre-pause figures are a solid packet and a strip with only the two thirds lines. Packaging OK: card + choices up at 6.4 s,
intro 6.4 s, title 57 chars ending "| AMC 8 Paper Folding", thumb hook shares no word with the title, description has
"(Level 5 of 5)" and 6 chapters (all >= 19 s), pinned_comment present, duration 4:37.

1. **MUST** sol1-marks L5–L6 (the answer beat), `Marks` in Composition.tsx: `<Base />` stays drawn under `<Pieces>` after
   they separate. Its outline shows in every gap and its end edges (x 210 / 1710) cut through each shifted end piece, so
   each amber end piece reads as TWO boxes (checked at full zoom on the L6 still): a kid can count 9 pieces while the voice
   says 7 and "two short end pieces". Fix: give Base an end, e.g. render `{f < L5 + 4 && <Base />}` (or fade it out
   over L5 → L5 + 8) inside the `StripView`, so only the 7 separated pieces remain.
2. **NICE** sol1-marks L2 (and sol2 L4, variant-answer L2 panels): `Panel` tints with `TINT[i % 3]`
   (teal, violet, amber, teal, violet, amber), but the side view just coloured the THIRDS teal | violet | amber (the
   sol1-marks L1 unfold line shows exactly that). On the open strip each third holds two sixths, so the colours contradict
   the stack. Fix: `TINT[Math.floor(i * 3 / n)]` (sixths: teal, teal, violet, violet, amber, amber; ninths: 3 each).
3. **NICE** Thumb: the packet shows 6 distinctly coloured layers, i.e. the key step of solution 1 (and choice B's number)
   is countable in the feed. Fix: draw 3 plain paper-coloured layer edges (fill `#fffaf0`, stroke `#333`, no thirds colours)
   so it reads as "a folded stack" without a countable 6.
4. **NICE** near-twin wording (brief item 6): traps L9 "Here's the habit: count the layers, then count the pieces on the
   OPEN strip." is almost word for word confetti-strip-cuts' habit line, and sol1-marks L3 "count pieces like cutting a
   ribbon. One cut makes two pieces." repeats fold-and-snip. Fix: traps L9 → "Here's the habit: stack the layers, then
   open the strip before you count." (habit card row 2 → "2. Open the strip, then count"); sol1-marks L3 → "Think of a
   snipped ribbon. One snip leaves two pieces." (row `1 cut → 2 pieces` unchanged; retime `wf(scene, 2, 'one cut')` →
   'one snip', 'two pieces' stays). Re-run tts.py --check and re-copy chapter times into meta.json.
5. **NICE** sol2 L4 says "six equal parts" but no 6 appears (only tints). Fix: show the panel numbers 1–6 above the strip
   as in sol1-marks L2 (`PNum` with `start={lit(i) + 4}`, `end={L(4)}`), y 398 is free in this scene.
6. **NICE** variant-answer L4: the `Confetti` burst sits on top of the green "10" badge for most of the 19-frame line,
   so the reveal digits are speckled (see the L4 still). Fix: anchor the confetti behind the badge (render it before the
   badge) or offset its origin ~160 px left of the badge.
7. **NICE** traps L5–L6 card "D · 8 = 6 +2": the `+ 2` part has no space before the 2 and sits tighter than "= 6".
   Fix: keep the two parts (the 2 must still wait for "two") and give the "+ 2" part a leading `\,` (cosmetic).

## Fixed
1. done: Base removed after L5+4 so only 7 separated pieces remain.
2. done: Panel tint by thirds (`Math.floor(i*3/n)`).
3. done: Thumb packet = 3 plain paper layers.
4. done: traps L9 and sol1-marks L3 reworded (habit card rows too; 'one snip' cue); tts check + name_check + words.json ok; chapters 1:47 / 2:32 / 3:26 re-copied.
5. done: PNum 1-6 over the strip in sol2.
6. done: Confetti rendered behind the badge.
7. done: `{}+ 2` spacing in the D card.
