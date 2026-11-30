# Review: 2026-11-29-consecutive-digits-by-36

Verdict: **FIXES: 3 MUST + 6 NICE**. Math is correct.

Math: I re-solved it blind. Runs 0123–6789 have sums 4n + 6 = 6…30, and the only multiple of 9 among them is 18 (n = 3, digits
3456). The endings divisible by 4 are 36, 56 and 64, each with 2 orders in front, so 6 (D). Variant: 3456 again, ends in 4 or 6,
3! = 6 front orders, so 12. `verify.py` passes. All four trap stories are true as spoken: E is 4! = 24; B is 3 endings with no × 2; C
uses smaller-digit-first endings 34, 35, 36, 45, 46, 56, of which 36 and 56 pass, and 2 × 2 = 4; A ends in 36 only, and
3456 = 36 × 96.
No answer leaks: the ✓ on D comes only on "Six!", 3456 first wins in sums L3, the variant shows no hints before its pause, and
there's no figure, so nothing can be off-scale. Duration is 6:10. The chapters are 57 s, 126 s, 53 s, 62 s, 20 s, 30 s and 23 s,
all 10 s or more. The title is 59 characters, starts with the hook, ends "| AMC 8 Divisibility" and doesn't give the answer. The
thumb ("4 Digits in a Row" + the 5678 tiles) shares no word with the title, reads well at phone size and doesn't show the answer.
`pinned_comment` is there and the description has "(Level 5 of 5)". Copy check against `2026-11-19-2a3b4c-by-9` and
`2026-11-18-digits-112233-by-88`: the only shared phrases are the stock template ones ("Comment your answer, then pause…",
"When would you pick this one?", "…is what you'd get if…", "three times two times one"). Nothing was copied.

## Fixes

1. **MUST: question scene, choice row comes in late.** `ChoiceRow` in `Question` has `start={at(scene, 1)}`, so it appears at
   9.2 s. The brief and SKILL want the card and the choices up by about 8 s. Change it to `start={20}`: the scene starts at 6.73 s,
   so the choices land at about 7.4 s, right after the card. The pulses on L4 still mark each value as it's spoken.

2. **MUST: asked + try1, question text and choices are below 48 px.** In `Asked`, `QCard sz={40}` and `ChoiceRow size={40}`. In
   `Pause` (try1), they're `sz={46}` and `size={46}`. The digits 5, 6, 7, 8 and 36 and the choice values are all under 48 px.
   - `Asked`: set `<QCard w={1800} sz={48} y={100} />`. Remove that scene's `ChoiceRow`: the scene doesn't use the choices, and
     removing it frees the room. Then move the parts below it: "Consecutive…" chip to y=380, the 2345 `DTiles` to y=490 at
     `scale={0.55}`, "Any run…" chip to y=620 and "Goal…" chip to y=730. The last one ends about y=815, still above 860.
   - `Pause` (try1): set `<QCard w={1240} sz={48} y={150} />` and `<ChoiceRow y={500} size={52} />`. Leave the countdown where it is.

3. **MUST: sol1-endings, the "÷ 4" header card runs under the chapter pill.** `Card x={440} y={92} w={1400} h={100}`: its left end
   (x 440–620) is hidden under the chapter pill "Solution 1: test 9, then test 4" (which runs to about x 620), and its top edge
   touches the "AMC 8-style · Level 5" badge. You can see it in the endings stills, L1–L7. Change it to
   `<Card x={660} y={118} w={1200} h={96} …/>` and the label to `<Label x={1260} y={132} size={52} …>`. The label text is about
   1000 px wide, so it fits. The grid starts at y=230 and the top strip is at x ≤ 375, so neither clashes.

4. **NICE: sol2 L2, the step to 18 is a jump.** "So the multiple of nine must be eighteen" doesn't say why: 9 and 27 are odd, and
   36 is over 30. Reword (no new numbers to show): "That sum runs from six to thirty, and it's always even. The only even multiple
   of nine in there is eighteen." The caption is about 95 characters, so it stays on 2 lines. Re-voice this one line.

5. **NICE: traps L4, "in front" means two things.** In sol1-count, "in front" meant the first two digits of the number. Here
   "only try the smaller digit in front" means the tens digit of the ending is the smaller one. A kid can mix these up. Reword to
   "Choice C, four, misses the ending sixty-four. That happens if you only try endings with the smaller digit first." Change the
   label to `tried only: smaller digit first`. Re-voice.

6. **NICE: sol2 L4–L6, chips 36 and 56 touch.** `Chip` y=290 / 410 / 530 at size 70 leaves no gap (the pop overshoot makes them
   overlap briefly). Use y=280 / 410 / 540.

7. **NICE: some labels are under 48 px.** In sol1-endings, "4 choices" and "3 choices" are `size={46}`: use 48. In sol1-count L3,
   the 4536 / 5436 chips are `size={46}`: use 50, at y=290 / 382. The equation tags `36 = 4 × 9` and the others are `Tex size={52}`,
   but KaTeX rows should be at least 56: use 56. The word "even:" in the `EqSplit` rows (sol2 L4, variant-answer L2) renders at
   size × 0.78 ≈ 47 px: give those `EqSplit`s `size={64}`.

8. **NICE: meta.json description.** "Then try the variant: the same digits, divisible by 18." reads as if the digits are again
   5, 6, 7, 8. Change it to "Then try the variant: the same rules, divisible by 18."

9. **NICE: sol1-split, the `36 =` spacing is uneven.** The `EqSplit` part `36 =` puts a wide gap before "=" and none after it
   ("36 =4 × 9"), and the same happens in recap L1, variant-answer L1 and traps L7. Split it as `[T\`36\`], [T\`= 4\`], [T\`\times 9\`]`
   (each split at its spoken word), or add `\;` after the "=" (written `\\;` if it's inside a non-raw string).

## Fixed
1. done: question ChoiceRow `start={20}`.
2. done: asked QCard sz 48, ChoiceRow removed, chips moved; try1 QCard 48 / ChoiceRow 52.
3. done: sol1-endings header card/label moved to x 660 / 1260.
4. done: sol2 L2 reworded and re-voiced; the 18 mark cue re-keyed.
5. done: traps L4 reworded and re-voiced; label now "tried only: smaller digit first".
6. done: chips at y 280 / 410 / 540.
7. done: labels 48, chips 50, Tex tags 56, EqSplit even rows size 64.
8. done: meta description "the same rules".
9. done: `36 =` etc. split as `36` / `= 4` / `× 9` (also 18, 3456); chapter times in the description updated (4:58, 5:47).
