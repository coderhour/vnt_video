# Review: 2026-12-01-raise-then-sale

Verdict: **FIXES 4 MUST + 6 NICE**. The maths is correct.

Math check: I re-solved it without looking at the solution. Final jacket price = 40 + 2p/5, so 5 | p. Final shirt price = 28 + 7p/25, so 25 | p.
That leaves p = 25, 50, 75, 100, so the answer is **4** (B). Variant: final coat = 45 + 9p/20 and final hat = 30 + 3p/10, so p must be a multiple of 20, giving **5**.
`verify.py` passes. Every trap story is true as spoken: 5% gives $29.40, 20% gives $33.60, checking right after the raise
needs a multiple of 20 (5 values), and 25 is the step size. sol2 is right too: 35(100+p)/125 = 7(100+p)/25.

Leak check: nothing leaks. The builder flagged some early reveals. The `p/100` fractions come in at "over"+8, about at the word "one" of "one hundred". The `+25%` chip comes in at "percent",
after "twenty-five" has been said. The `$35` box shows the shirt's known starting price, not a result. The `$35 ✓` lands on "thirty-five". All of these
are a few frames early at most, none of them is an answer, and none needs a fix. Before the pause the screen shows no fractions, no 25 and no 4. The ✓ on B and the
big 4 appear only on "Four!", and the 5 only on "Five!".

Packaging: the intro is 6.2 s and the question card + choices are up at 6.2 s. The title is 57 chars and ends "| AMC 8 Percent Problem". The thumb "No Cents
Allowed!" shares no word with the title and reads at phone size. The description has "(Level 5 of 5)" and 7 chapters, all ≥ 19 s. The pinned comment is present. Length 5:34.

## Fixes

1. **MUST: intro hook wording copies `zeros-ones-792`.** That video's hook is "Nico says twelve digits. It's tempting, but it's wrong."
   This one is "Clara says twenty different raises work here. Tempting, but it's wrong!". The template is the same.
   New line: **"Clara counted twenty raises that keep both prices whole. Can you spot her mistake?"**
   This makes no size claim and doesn't name the method. Update the intro bubble timing (`wf(scene,0,'twenty')`; `'wrong'` → `'mistake'`) and the hooks.txt row.
   Re-run tts `--check` and copy the new chapter times into meta.json.

2. **MUST: recap L3 sign-off nearly matches `up-down-one-dollar` (same batch, also percent).** That one says "Next time you see a sale sign,
   square the percent…"; this one says "Next time you spot a sale sign, try taking the discount first…". New line:
   **"When a price changes twice, try the discount first. Enjoy the bargains!"**. Keep `SignOff text="Enjoy the bargains!"`.

3. **MUST: traps L6 ("25 … the step, not the count") is out of sync.** The strip dots are keyed to `'counting'` (+0..18 f), and the three amber
   "25" gap brackets to `'counting'`+24..36. So the 100-dot and the brackets only finish around frame 204 of a 209-frame window, and the card dims
   (`dim={L6}`) right after. The one visual that explains "step vs count" is on screen for under half a second.
   Fix: dots `at: w(s3,5,'step',0,i*6)` (word at f76), brackets `w(s3,5,'twenty-five',0,i*8,1)` (second "twenty-five", f110).

4. **MUST: correct raises are drawn in trap red.** In the 25 card the strip lights 25, 50, 75, 100 all `RED`, and in the 2 card 50 and 100
   are `RED`. All of these raises WORK, so a kid reads red as "these fail".
   Fix: in the 25 card use `color: AMB` for the four dots (they match the amber step brackets). In the 2 card make 50 and 100 `MET` (grey: "the ones you
   tried") or `OK`, and keep 25 and 75 green. Better still, put a small green "also work!" label (48 px) over 25/75 at `'twenty-five'`.

5. NICE: in sol1-shirt L3, the `25 \mid p` row (x 800, y 495) sits directly under the `25` denominator of 7p/25 and reads as a stacked "25 / 25 | p".
   The "|" notation is also unexplained for AMC 8 kids. Replace it with a Label "25 divides p" (52 px, `SH`) at x 1000, y 510, on the same
   row as "7 and 25 share no factor" but to its right with ≥ 40 px gap. Or drop it: the "p = multiple of 25" pill already says it.

6. NICE: in sol1-swap L1, the swapped chain shows `$50 → −20%   +p% → $?` with **no arrow between −20% and +p%** (a gap of about 120 px). Add the
   missing `→` (MET) between the two stickers in `SwapChain` after the swap.

7. NICE: in traps L5 the green 25 dot sits on top of the red 20 dot (about 30 px apart on the 600 px strip), and its "25" label is crammed between
   the $33.60 row and the strip. Widen that strip (`x1 = CX + 760`) or move the "25" label below the axis (`above: false`) and put
   "left out!" to the right of the 100 label instead of over the strip.

8. NICE: sol2 caption L2 wraps inside the expression ("(100 + / p)/100"). Change the caption to "The raise multiplies by (100+p)/100.
   The sale multiplies by 4/5." (no spaces, so it doesn't break mid-expression), or join the parts with a non-breaking space (` `).

9. NICE: sol2 L4 → L5 has a small kid jump. "125 needs three" fives, but the line never says where the other two come from. Optional reword of L4's second
   sentence: "Thirty-five brings only one five, but one hundred twenty-five needs three. So one hundred plus p must bring the other two."
   Then L5 can start "That means one hundred plus p is a multiple of twenty-five: …".

10. NICE (publishing / batch overlap): `up-down-one-dollar` has the **same answer pattern**: 4 = choice B, and the variant answer 5, with
    "Four!"/"Five!". It is also a price-tag "+p% → ? → −p%" chain, like this video's sol1/asked chain, and `stacked-store-discounts` also opens on
    a price tag with sale stickers. The visuals are different enough (clothing tags, 1–100 strip), but don't publish these three back to back.
    Space them at least a few days apart.
    The "changes stack up" wording in sol2 L6 also echoes stacked-store-discounts' "two sales stack up" sign-off. Optional: "When several changes
    pile on, merge them into one fraction first."

Small things that need no fix: the hat icon reads more like a stamp than a hat. In variant-answer L1, "= 30" lands on "thirty", which is fine.

## Fixed
1. done: intro hook reworded ("Clara counted twenty raises that keep both prices whole. Can you spot her mistake?"), cues moved to 'both'/'mistake', hooks.txt updated.
2. done: recap sign-off "When a price changes twice, try the discount first. Enjoy the bargains!"
3. done: traps 25 card dots keyed to 'step', brackets to second 'twenty-five'.
4. done: 25 card dots amber; 2 card 50/100 grey (MET), 25/75 green with "also work!" label.
5. done: "25 divides p" label replaces the `25 | p` row.
6. done: arrow added between the swapped stickers.
7. done: traps 5 strip widened (x 70-830), 25 label above with "left out!" beside it.
8. done: sol2 caption uses a non-breaking space (no mid-expression wrap).
9. skipped: the longer L3/L4 reword made a 3-line caption; kept the original lines.
10. partly: sol2 L5 and chip reworded to "When several changes pile on..."; publish spacing is a note for the publisher.
