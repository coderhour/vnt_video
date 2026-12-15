# Review: 2026-12-15-random-arrow-loopers

Verdict: **FIXES 6 MUST + 5 NICE**. Math is correct: re-solved blind (P(1 loops) = 1/4 + 3/16 + 6/64 + 6/256 = 142/256,
4 × 142/256 = 71/32; loop count 4·1/4·1 + 6·1/16·2 + 8·1/64·3 + 6·1/256·4 = 71/32), verify.py passes, variant 17/9 is right,
and the A, B and E trap stories are true as spoken. No answer leak: 71/32 shows only as a choice chip before sol1-answer L3, and
17/9 first shows at variant-answer L5. Timing is fine: intro 7.0 s, card + choices by about 8.5 s, chapters 0:00/1:17/2:55/4:00/4:35/5:25
(all ≥ 10 s), 5:39 total. meta.json is valid, the title is 59 chars, the thumb shares no key word with the title, and the thumb reads at phone size.

1. **MUST — intro L1 (hook) + the "Your guess?" pill.** "Type your guess" repeats the batch's most common opener (hooks.txt: even-friend-party,
   one-reroll-twenty, five-spot-circle-hop, heads-tails-heads-wait, square-49-inside, pair-product-clues, parabola-square-corners,
   two-floor-rules, polynomial-doubling-rule, tetrahedron-corner-balls all ask for a "guess"). New line (11 words, no "guess", no leak):
   "Vince's four numbers point anywhere they like. How many find their way back?"
   Change the pill text from "Your guess?" to "How many get back?" and start it on "How".

2. **MUST — asked L1, copied from twin `2026-12-15-shuffle-six-times`.** Its asked L1 is "Draw an arrow from each number to where sigma sends it."
   Ours is "Draw an arrow from each number to where it's sent." New line: "Every number fires one arrow at its target. Aiming at itself is allowed too."
   Re-key the `wd(scene, 0, …)` cues in `Asked` (`'from'`, `'each'`, `'where'`, `'itself'`, `'counts'`) to words in the new line, e.g. `'Every'`, `'fires'`,
   `'target'`, `'itself'`, `'allowed'`.

3. **MUST — asked L1, the "counts!" tag is clipped.** It sits at y ≈ 836, under the caption box. `p3 = ap(cx, cy, s, S4, 2, 0, 150)` puts it below the
   self-loop. Move it beside the loop: `ap(cx, cy, s, S4, 2, 150, 60)` with `center={false}`, so the tag lands at about (620, 720), right of the loop
   and above y 860.

4. **MUST — sol1-walk L4, shown vs spoken.** The red "stuck" branch gets the label 1/4 (`lab` on the `k: 2, stuck` branch), but the line never says
   one over four. New line: "If it points to itself, chance one over four, one never comes home. With chance two over four, we reach a new number."
   Caption (digits): "If it points to itself, chance 1 over 4, 1 never comes home. With chance 2 over 4, we reach a new number." That is 2 lines;
   if it wraps to 3, split it after "home." into two lines.

5. **MUST — sol1-sum L3, an unexplained factor (kid jump).** "three over four, two over four, one over four, and one over four again": the third
   factor (one over four = only ONE unseen number is left, to go on to a new stone) is never explained. The tree's column 3 has no labels either,
   although the brief asks for stuck 2/4 and new 1/4. New L3: "Home in four steps: three over four, two over four, then one over four to the last
   new number, and one over four home." Add the labels on the column-3 branches as they are spoken: `\dfrac{1}{4}` on the `k: 3, new` branch at
   "last", and a red `\dfrac{2}{4}` on the `k: 3, stuck` branch at the same moment, with the caption-side note "only 1 number left unseen". If the
   2/4 is shown, it has to be said: add "two over four gets stuck" or drop the stuck label.

6. **MUST — sol1-sum L5, where does 64 come from? (kid jump).** The rows on screen are 3/16, 6/64 and 6/256. The one-step 1/4 isn't in this scene,
   and nothing shows 1/4 = 64/256, 3/16 = 48/256 or 6/64 = 24/256. The kid sees "64 + 48 + 24 + 6" appear from nowhere. Fix: above each term of
   the `EqSplit` at (1000, 490), add a small 48-px chip, each popping in with its term: `\dfrac14`, `\dfrac3{16}`, `\dfrac6{64}`, `\dfrac6{256}`.
   Move "out of 256:" to y 330 and the chips to y 400, and keep the sum at y 520. Reword L5 so the fractions are spoken:
   "Over two hundred fifty-six, one over four and the rest become sixty-four, forty-eight, twenty-four and six: one hundred forty-two."
   Or add one line before it: "First, put every chance over two hundred fifty-six." It must stay under 2 caption lines; split it if needed.

7. **NICE — question L2 is a lone fragment** ("In this AMC 10-style question,"). Merge it into L3: "In this AMC 10-style question, a function f sends
   each number from one to four to a random one of them." The caption is about 95 chars, 2 lines. Or keep two lines but end L2 with a full stop:
   "Here's an AMC 10-style question."

8. **NICE — traps L5 (choice D)** gives no "what you'd get if" story, only "one thirty-second too big". A true one: 9/4 = 1 + 3/4 + 3/8 + 1/8, which is
   what you'd get if you counted 8 four-number loops instead of 6. Possible line: "Choice D, nine over four, is what you'd get if you counted eight
   four-number loops, not six." Keep the 72/32 vs 71/32 row.

9. **NICE — the recap L1 row "1/4 → 3/16 → 6/64 → 6/256"** is shown but not said in the recap. The arrows also read like "equals". Replace it with the
   unlabelled mini tree icon from the brief, or drop the row.

10. **NICE — sol2 L6 example picture:** the 4→2 arrow crosses through the 1↔3 loop and reads as a tangle. Bend the 4→2 arrow below stone 3, or use the
    example 1↔2 swap, 3 self-loop, 4→3, so no arrow crosses a loop.

11. **NICE — variant scene:** the "?" above stone 1 (y ≈ 345 full) touches the bottom edge of the question card. Move the stone triangle down 40 px, or
    move the "?" to the right of each stone. Also, the card says "Now 3 numbers point at random" while the voice and try2 card say "…1, 2 and 3…".
    Use the same text on both cards.

Checked and fine: table rows in sol2 / variant-answer are tight but don't overlap; every digit is at least 48 px; nothing important sits below y 860
except item 3; the pause cards show the figure; the "one picture of 256" sample doesn't hint at the answer (3 loopers is not a choice).
Near-twin wording (shuffle-loops-44, ana-misses-her-hat): nothing else copied besides item 2.

## Fixed
1. done: hook now "Vince's four numbers point anywhere they like. How many find their way back?"; pill "How many get back?" starts on "how" (intro 6.1 s); hooks.txt row appended.
2. done: asked L1 reworded ("Every number fires one arrow at its target. Aiming at itself is allowed too."), cues re-keyed.
3. done: "counts!" tag moved beside the 3 self-loop (starts on "allowed").
4. done: walk L4 split into two lines, with "one over four" spoken and shown (stuck label on "over").
5. done: sum L3 reworded + new line "Then one over four brings us home."; 1/4 label on the column-3 new branch and the note "only 1 number left unseen"; stuck 2/4 label dropped (not shown, so not needed).
6. done: "Put every chance over 256" lines; 1/4, 3/16, 6/64, 6/256 chips above 64, 48, 24, 6, each popping in with its term.
7. done: question L2 is now "Here's an AMC 10-style question."
8. done: traps D "what you'd get if you counted eight four-number loops, not six" (+ on-screen label), then 72/32 vs 71/32 line; verify.py covers 9/4.
9. done: recap row dropped.
10. done: sol2 example is now 1<->2 swap, 3 self-loop, 4->3 (no crossing).
11. done: variant stones scaled 0.85, "?" moved right of each stone; both cards use the same text.
Voice check all match, name_check ok, words.json rebuilt, meta.json chapters re-copied (0:00/1:17/3:09/4:15/4:55/5:46, total 5:59.6), verify.py passes.
