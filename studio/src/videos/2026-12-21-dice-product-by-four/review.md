# Review: 2026-12-21-dice-product-by-four

Verdict: **FIXES 5 MUST + 5 NICE**. Math is correct.

- Math checked blind: bad rolls = 27 with no ×2, plus 3·2·9 = 54 with exactly one ×2, so 81/216 = 3/8 and the answer is 5/8 (B).
  Sol 2: P(2+ even) = 1/2, then 3/8 · 1/3 = 1/8, total 5/8. Variant: 9 + 12 = 21, 15/36 = 5/12. `verify.py` passes.
- Every trap story is true as spoken. E: 1 − 1/8. A: P(2+ even) = 1/2. D: if 6 counts as two ×2, bad = 27 + 27 = 54/216, so 3/4.
  C: 1/2 + 1/6 = 2/3.
- Packaging passes. Intro is 6.3 s. The question card and choices are up at 6.3 s. Title is 57 chars, hook first, ends
  "| AMC 8 Probability". The thumb has no answer. Chapters match the timeline and each is ≥ 10 s. The description has
  "(Level 5 of 5)". `pinned_comment` is present. meta.json is valid. Duration is 5:09.
- Twin check (`2026-12-14-odd-sum-even-product`): only the shared template lines are the same (greeting, pause line, "When would
  you pick this one?"). The bins and tally bar are new visuals.

## Fix list

1. **MUST, sol1-answer L1: the spoken result 216 is on screen for only about 0.6 s.** In `Answer`, the `EqSplit` `= 216` part
   starts at `wd(scene,0,'sixteen')` (frame 159). Whisper put all of "two hundred sixteen" on frame 159, but the speech segment
   starts at 135. `end={L1}` (frame 178) then removes the row. Frame 3678 shows it, and the line-end still does not.
   Fix: start `= 216` at `wd(scene, 0, 'two', 2)` minus 24 (≈ frame 135, the segment start). Keep the `6×6×6 = 216` row visible
   through L2 as a small row at y ≈ 560, size 64. Concretely, set `end={L2}`, and from `L1` on, move it to `y={560}` with size 64.
   The `81/216 = 3/8` row stays at y 310.
2. **MUST, sol2 L7: the payoff "= 5/8" of Solution 2 is visible only about 1 s.** It starts at 'five' (frame 1238) and is
   removed at `end={L8}` (1269). Frame 5452 shows the bare "When to use it" title.
   Fix: in `Sol2`, give both L7 `EqSplit`s `end={L8 + 60}`. Delay the L8 `Label` "When to use it" to `start={L8 + 60}`. The chips
   already start at 'big' and 'small', which come later.
3. **MUST, sol2 L2: numbers appear before they are spoken, and the 8 patterns never get a "where from".** At L2 the tally bar
   shows cells 0, 1, 1, 1, 3 and "even dice in each of the 8 patterns", but only "two" is said. "Eight" is first spoken in L5,
   and nothing says why there are 8 equally likely patterns.
   Fix (narration + TTS for sol2 L2): "Each die is odd or even: eight equally likely patterns. Two or more even dice always win."
   Then time the `Bar` start to 'odd' and the "8 patterns" label to 'eight' in the new L2. Keep `glowAt` on the second 'two'.
   L5 can stay as it is ("three of the eight … patterns" is now backed up).
4. **MUST, traps L5 (card C): the sum is built before it is said.** The `1/2` part starts at 'added' (+104) and `= 2/3` starts
   at 'for' (+156). But "to one over two" is spoken only at +194 to +208, so the whole equation is up about 3 s early.
   Fix: in the C-card `EqSplit`, set the part starts to `\dfrac{1}{2}` at `wd(scene,4,'one',1)`, `+ \dfrac{1}{6}` at
   `wd(scene,4,'six')` (unchanged), and `= \dfrac{2}{3}` at `wd(scene,4,'two',1) + 6`. The "1/6 = a four shows up" tag stays at
   'rolling'.
5. **MUST, traps L3 caption: "1 4 is enough!"** caption_digits turned "One four" into "1 4", which reads as fourteen.
   Fix: override this line's caption to "Choice A, 1 over 2, is what you'd get if you required 2 even dice. One 4 is enough!"
   Use the tts.py caption override, or re-caption after the timeline step.
6. **NICE, captions: mixed "one over 2" / "one to 6" style.** This shows up in question L4, asked L1, sol2 L4/L7, traps L3/L5/L6
   and recap L2, while "7 over 8" / "5 over 8" elsewhere use digits.
   Fix: caption "1 over 2", "1 to 6", "1 over 3", "1 over 6", "1 over 8" consistently. Do not touch the "take them away from one" lines.
7. **NICE, traps L1: the `1/8` in `1 − 1/8` is shown but never said.** A kid also has to recall that all-odd is 27/216 = 1/8.
   Fix: change the narration to "Now the traps. Choice E, seven over eight, only takes away the all-odd rolls: one over eight."
   Then start `\dfrac{1}{8}` at the second 'one'.
8. **NICE, traps L3 (card A): the red tag "needs two even dice?" is gone before the card's end.** It disappears at "One four",
   so the end state shows no reason for the wrong choice.
   Fix: keep it (`end` = INF) and move the green "one 4 is enough" label to y = 262. It already sits there, so the only change is
   dropping the `end` prop on the red label and moving the red label to y = 110, x = 200 (right of the head chip).
9. **NICE, sol1-bad L5: the "×3" counter chip is violet, the same colour and shape as the ×2 factor chips.** It can read as "a
   factor of 3".
   Fix: draw it in amber (`AMB`) or grey with the text "3 spots".
10. **NICE, variant-answer L3: "= 12" lives only about 1 s.** It starts at 'twelve' (+269) and the `Win` ends at L4 (+300).
    12 does come back in `9 + 12 = 21` at once, but the "which die / 2 or 6 / odd partner" product row vanishes.
    Fix: hold the L1–L3 `Win` to `L4 + 30`, or start the L4 rows at `wd(scene,3,'nine')`. They already do, so only extend the `Win`.

Not an issue: the hook "Seven over eight feels right…" names E, which is not next to B. It is distinct in hooks.txt. The thumb
"A Multiple of 4?" shares no key word with the title, reads at phone size and has no answer. The pause cards hold the question
card plus choices (try1) and the variant card (try2). No text sits below 48 px or over y ≈ 860 on the stage. No overlaps were seen.

## Fixed
1. done: `= 216` starts at the speech segment start (word 'two' minus 24); a small 6x6x6 = 216 row (size 64, y 620) holds through L2.
2. done: both L7 EqSplits end at L8 + 60; "When to use it" starts at L8 + 60.
3. done: sol2 L2 reworded ("Each die is odd or even: eight equally likely patterns. Two or more even dice always win."), Bar starts at 'odd', "8 patterns" label at 'eight'.
4. done: C-card equation follows the speech (1/6 at 'six', + 1/2 at 'one' #2, = 2/3 at 'two' #2 + 6; reordered to 1/6 + 1/2 so it matches the spoken order).
5. done: caption override "One 4 is enough!" (narration.json `captions`).
6. done: "1 over 2 / 1 to 6 / 1 over 3 / 1 over 6 / 1 over 8" captions via `captions` overrides.
7. done: traps L1 reworded ("...only takes away the all-odd rolls: one over eight."), 1/8 starts at 'one'.
8. done: red tag kept (no end), moved to x 200, y 86.
9. done: "x3" chip replaced by an amber "3 spots" chip.
10. done: variant-answer L1-L3 Win held to L4 + 30.
Voice: tts check passed, name_check ok, words.json rewritten, meta.json chapter times updated (3:13, 3:56, 4:52). Whole video stills read; no FAILED.
