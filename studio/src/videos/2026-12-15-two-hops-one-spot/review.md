# Review: 2026-12-15-two-hops-one-spot (Opus, independent)

Math: re-solved blind. f(f(x)) = c forces f(c) = c and every output pointing at c. Per hub: 1 + 3·2 + 3 = 10, so 4 × 10 = 40 and
40/256 = 5/32 (C). Variant: 3 × 3 = 9 and 9/27 = 1/3. Route 2: 4 + 12·3 = 40. verify.py passes. Trap A (16), B (32) and E (64 = the
functions with f(f(f(x))) constant, 16 trees per hub) are true. Trap D is not true as spoken (item 2).
Packaging: title 60 chars, hook first, ends "| AMC 10 Probability", no answer; thumb "Two Hops, One Spot?" shares no word with the title,
reads at phone size, shows only the non-example and no answer. Description, chapters (0:59 / 2:28 / 3:21 / 4:10 / 4:42, all ≥ 10 s) and
"(Level 5 of 5)" are correct, pinned_comment is present, duration is 4:56, intro is 6.4 s, and the card and chips are up at 6.4 s.
Hook "Ruth … Put a fraction on her odds now!": Ruth is unique in hooks.txt (the old Clio row is this video), and no other hook uses the wording.
Hub: never labelled with a letter (only "1" plus the word "hub"). Pre-pause: only the non-example appears; no leak found.

## Fixes

1. **MUST: sol1-rings L2 ("Call the spot where every two-step trip ends the hub.", frames 1973–2087): the stage is blank for about 3.3 s.**
   The L1 square fades out at L(1)+6, and the hub, its chip and its label all wait for the LAST word ("hub", +100 of 114 frames). The
   "hub" word label only arrives after the line ends. Fix in `SolRings`: `const hubAt = wf(scene, 1, 'spot');` (the hub star pops at
   "spot"); the chip "every two-step trip ends here" `start={wf(scene, 1, 'every')}`; `<HubLabel start={wf(scene, 1, 'hub')} …>`.
   Also drop `end={L(4)}` on HubLabel so the word "hub" stays on the hub for L5–L7. Today it vanishes once the rings appear, and the
   ring picture shows only an unlabelled star.

2. **MUST: traps L6 (Choice D): the trap story is not true as spoken.** If you follow route 2 but skip the "− 1", you get
   12 × 4 = 48 and then the "+ 4" one-output functions, which makes 52, not 48. Re-voice L6 as:
   "That's what you'd get if you skipped route two's minus one and forgot the four: twelve times four."
   Card: keep `12 × 4`, change the red tag to "skipped the − 1 and the + 4".
   (Optional, simpler for kids: "That's twelve pairs times four, forgetting both the minus one and the four one-output functions.")

3. **MUST: sol1-list L8: the "Answer: C" chip (x 1500, y 600) covers the "32" of the green 5/32** (Eq at y 410, size 80, whose
   denominator reaches about y 620). Move the chip to `y={665}` (bottom about 740, clear of the choice row, which ends at x ≈ 1260).

4. **NICE: sol1-list L6–L8: "10 per hub" (y 650, 52 px) touches the top of the choice row (ChoiceRow y 705).** Move the ChoiceRow to
   `y={735}` (chip bottom about 835, still above 860), or the label to `y={625}` after lifting the "10" labels to `y={545}`.

5. **NICE: sol2 L1: the sample function (1↺, 2→3, 3→1, 4→1) has outputs {1, 3}, but the tray shows only the hub during L1.**
   The "3" and the `outputs = {1, 3}` row start at `outAt + 10` (outAt = the last word, "outputs"), so they arrive after the line
   ends. Set `outAt = wf(scene, 0, 'set')` so both outputs drop in while "set of outputs" is said.

6. **NICE: traps L8 (Choice E): the chain 2 → 3 → 4 → 1 ends on a hub that has no self-loop, and the 4→1 arrow lands on the last spoken
   word, so it shows for less than 2 s.** Add `{ a: '1', b: '1', start: w1(7, 'to', 0, 0, 2), color: GRN }` to the arrows, and keep the
   picture through the scene hold (it already does). Optional clearer wording (re-voice): "That's what you'd get if three-step trips
   had to meet, like two to three to four to one."

7. **NICE: traps L4 (Choice B) wording "if case three never chose ring one" is hard to parse.** Re-voice:
   "That's what you'd get if case three forgot to pick the ring one number: one plus six plus one, times four." Change the tag to
   "case 3: forgot to pick ring 1".

8. **NICE: near-twin wording (2026-12-01-arrows-to-homes).** sol1-rings L7 "And every picture like this works: two steps always reach
   the hub, and the hub stays put." copies arrows-to-homes sol1-key L7 ("And every picture like that works. One step reaches a home,
   and the next step stays put."). Re-voice as: "Check any picture like this: two hops reach the hub, then it loops in place."
   (The visuals have no homes, teams or captains, so they are fine.)

9. **NICE: sol1-list L3 (case 2): six pictures hard-cut in about 7 s (about 1.1 s each, with arrows drawing for the first 0.5 s).** Too fast
   to read. Show the 3 ring-2 choices for 1.5 s each, then flip the target (2 ways) on the last one, or leave the earlier pictures as
   faint ghosts. The narration timing doesn't change.

10. **NICE: recap L2 SignOff text runs to x ≈ 1904 (past 1880).** Pass a narrower width or a shorter line to `SignOff` if the
    component allows it (shared component; check the other videos before changing it).

## Fixed
1. done (hub star at "spot", chip at "every", HubLabel at "hub" and kept through L7)
2. done (L6 re-voiced "skipped the minus one from the second method and forgot the four: twelve times four", tag "skipped the − 1 and the + 4", verify.py asserts 12×4+4=52≠48)
3. done (Answer chip y 665)
4. done (ChoiceRow y 735)
5. done (outAt at "set")
6. done (4→1 hub self-loop arrow added; wording unchanged)
7. done (re-voiced, tag changed)
8. done (L7 "Check any picture like this: two hops reach the hub, then it loops in place.")
9. skipped (not cheap; timing-only polish)
10. skipped (shared SignOff component)
