# Review: 2026-12-15-polynomial-doubling-rule (Opus reviewer, 2026-12-15)

Verdict: FIXES 2 MUST + 5 NICE. Math is correct.

Checked: re-solved blind (f = 3(x-2)(x-4)(x-8), f(10) = 288; variant f = 5(x-2)(x-4), f(7) = 75; both rules verified by
expansion); verify.py ALL OK; trap stories match the bank's choice_notes (A, E), and B and C are worded as "means c is…" (fine).
No answer leak: the 288 box and the D check mark appear at the start of sol1-solve L6, at the same moment the voice says it; 75 at variant-answer L5.
Intro 7.1 s; the question card and choices are up at 7.1 s; duration 5:13; chapters 0:00 / 1:02 / 2:43 / 3:38 / 4:07 / 4:59, all ≥ 10 s.
Title is 56 chars; description, "(Level 5 of 5)", pinned_comment and JSON are OK. The thumb reads at phone size, shows no answer and shares no key word with the title.
Near-twin 2026-12-01-whole-outputs-x4: nothing copied (no difference tables; different narration, scenes and helpers).

1. **MUST: intro L1 (hook), narration.json + Composition `Intro`.** "Guess f of ten!" repeats the "Guess …!" opener used by 6
   other hooks in this batch (even-friend-party, one-reroll-twenty, square-49-inside, five-spot-circle-hop, pair-product-clues,
   heads-tails-heads-wait). New line (12 words):
   `"Wendell's only fact: f of three is fifteen. Enough for f of ten?"`
   In `Intro`: change `wf(scene, 0, 'guess')` to `wf(scene, 0, 'enough')`, change the chip text "Your guess?" to "Enough?", and change
   `wf(scene, 0, 'f of ten')` if the token split changes. Re-voice only intro L1, then update the hooks.txt row.
2. **MUST: traps L4–L5, Choice C card (`Traps`).** The row `f(3) = 5c = 12.5` at y=774 runs through the card's bottom border
   (the card ends at y=845). Move the C rows up: `c = \dfrac{5}{2}` from y=632 to y=606, and the `f(3) = 5c =` / `\cancel{12.5}`
   row from y=774 to y=752 (the same y as Choice B's row). Then re-check that the dfrac and the row don't touch. If they still crowd,
   raise the B and C cards to y=550 and make them 300 tall (bottom 850, still above the 860 line).
3. **NICE: sol2 L7, the row `f(10) = 15 · 96/5` (`Sol2`, y=440).** The `\dfrac{96}{5}` part is its own flex item. Its "96" rides up
   into the `(-5)` denominator of the row above, and the "·" sits on the baseline below the fraction bar. Make it ONE part:
   `[T\`f(10) = 15 \cdot \dfrac{96}{5}\`, w(6, 'fifteen')]`. Move this row to y=470 and the `f(10) = 288` row to y=610. "When to use it"
   (y=680) and its chip (y=745) stay where they are, and nothing overlaps.
4. **NICE: sol2 L6 wording.** "Now skip c" names the constant from Solution 1. In Solution 2 the constant is g. New line:
   `"The constant g cancels: f of ten over f of three is ninety-six over five."` The visual is unchanged, and the `wf` keys
   'f of ten over', 'f of three' and 'ninety-six' still match.
5. **NICE: results visible < 2 s (brief rule).**
   - sol1-roots: `f(2) = 0` shows for about 0.8 s before the L3 window replaces it. Add a small green `f(2) = 0` at x=1000, y=290 in the
     L3–L4 `Win` (start 0 in that window), and `f(4) = 0` at x=1000, y=290 in the L5–L6 window.
   - sol2 L2: `2·2·2 = 8` lands about 0.5 s before the window ends. Keep that row on screen at the start of the L3 window (x=1000, y=440),
     or end the L1–L2 `Win` at `at(scene, 2) + 45`.
6. **NICE: variant-answer L2, the "where from" for 2^d = 4.** New line:
   `"Top terms: two to the d equals four, so f is c times x minus two, times x minus four."`
   The caption is about 77 chars (2 lines). Show `2^d \cdot a = 4a` before `2^d = 4` only if it fits at y=470 (it does: the row ends near x=520).
7. **NICE: hooks.txt consistency.** The latest Wendell row gives the sign-off as "Rewrite a doubling rule at a few small numbers tonight…",
   but recap L2 still says "When an equation looks stuck, hunt for what makes it vanish. See you at the next one!". Make them agree.
   Either one is fine, since neither repeats another video's sign-off.

## Fixed
1. done: intro L1 now "Wendell's only fact: f of three is fifteen. Enough for f of ten?" (chip "Enough?", wf 'enough'); hooks.txt row appended with `>>` (sign-off = recap L2's actual one); intro 6.1 s.
2. done: Choice C card: c = 2.5 on one line (dfrac removed, it crowded the label), f(3) row at y=752; nothing touches the card border.
3. done: sol2 L7 is one part at y=470, f(10) = 288 at y=595, "When to use it" y=695, chip y=760.
4. done: sol2 L6 reworded ("The constant g cancels: ...").
5. done: small green f(2)=0 / f(4)=0 kept at x=1000,y=290 in the later windows; 2·2·2 = 8 kept on screen in the L3 window.
6. done already in narration (variant-answer L2 says "Two to the d equals four, so f is…"); the 2^d = 4 row is shown, 2^d·a skipped (not needed).
7. done: hooks.txt row now matches recap L2 sign-off.
