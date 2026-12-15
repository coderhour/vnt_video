# Review: 2026-12-14-notebook-os-apart (Opus, independent)

Verdict: FIXES 2 MUST + 6 NICE. Math correct (re-solved blind: 5! x C(6,3) = 120 x 20 = 2,400 = (B); check 56 - 36 = 20;
CANADA 3! x C(4,3) = 24; traps E 8!/3! = 6,720, A 120 x C(5,3) = 1,200, C 30 x 120 = 3,600, D 120 x 40 = 4,800 all true as spoken).
verify.py passes. Duration 5:10, intro 6.7 s, card + choices at 6.7 s, chapters match the timeline (each >= 10 s), title 58 chars,
thumb "No OO Allowed!" shares no key word with the title and leaks nothing, meta.json valid, pinned_comment present.

1. **MUST: sol2-spots L2, "336" shown but never spoken.** `8 × 7 × 6 = 336` and `336 ÷ 6 = 56` are on screen while the line says
   only "Eight times seven times six, divided by six, is fifty-six". New line text:
   "Eight times seven times six is three hundred thirty-six. Over six, that's fifty-six sets of spots."
   Re-voice it, then in Composition.tsx (line ~523) time the `= 336` part to `wf(scene, 1, 'thirty-six')` and the `336 \div 6 =` row
   to `wf(scene, 1, 'over')`; `56` stays on 'fifty-six'.
2. **MUST: variant-answer L4, the caption "24!" reads as 24 factorial.** The whole lesson is about 5 × 4 × 3 × 2 × 1, and the brief bans
   "!" factorial notation on screen. New line text: "Twenty-four ways!" (caption "24 ways!"). Nothing else changes (the badge and `= 24`
   still land on L4).
3. NICE: sol1-total L2, same factorial look: caption "2400! That's choice B." New text: "Two thousand four hundred ways. That's choice B."
   (sol2-good L3 "2400 again!" is fine, since "again" follows.)
4. NICE: sol1-gaps L3 end still: the O's land flush against N, T and K while the 200 px spacing stays, so the row reads
   "O N _ T O E _ B _ K O" with empty holes that look like extra gaps. When the O's land, slide all 8 tiles to an even row:
   tile k at x = 960 + (k − 3.5) × 125, y unchanged (same for the L4 "good row" before the O's lift out).
5. NICE: the answer chimes play after the reveal line (`<Chime start={end}>` = lineEnd of L2 in sol1-total, `endF` in variant-answer).
   The brief puts them at the end of the lead-in: sol1-total `<Chime start={lineEnd(scene, 0)} />`; variant-answer `<Chime start={lineEnd(scene, 2)} />`
   (just after "is…"). Keep the confetti and badge on the reveal.
6. NICE: hook wording is close to `2026-12-14-mode-ten-lists` ("…Can you count every list that fits?") from this batch. Replacement intro
   (12 words, no leak): "Elio scrambles NOTEBOOK, but his O's never touch. Up for the count?" and change the pill to "Up for it?".
7. NICE: near-twin girls-apart: sol1-gaps L2 "That's four gaps, plus one at each end: six gaps" repeats girls-apart's "four between the
   boys, plus one at each end. That's six gaps", and the numbered 8-spot strip with 3 picks matches its "Pick 3 spots out of 8".
   The bad-set subtraction route and the letter tiles are new, so this is fine as is; if you re-voice anyway:
   "Four gaps sit between the letters, and two more hide at the ends: six gaps." (keep the `4 + 2 = 6 gaps` row timed to 'four' / 'two' / 'six').
8. NICE: caption digits are mixed in two math lines: variant-answer L1 "3 times 2 times one is 6 ways" and sol2-bad L1 "spots one through 6".
   Make the caption read "3 times 2 times 1" / "spots 1 through 6" (caption-only override, if the pipeline has one).

## Fixed
1. done: sol2-spots L2 re-voiced (336 spoken); `= 336` on 'thirty-six', `336 ÷ 6` on 'over'.
2. done: variant-answer L4 "Twenty-four ways!" (caption "24 ways!").
3. done: sol1-total L2 "Two thousand four hundred ways. That's choice B."
4. done: sol1-gaps tiles slide to an even 8-tile row once the O's land (arrows fade), back to gap layout before the O's lift out.
5. done: chimes at lineEnd(sol1-total, 0) and lineEnd(variant-answer, 2).
6. done: intro "Elio scrambles NOTEBOOK, but his O's never touch. Up for the count?", pill "Up for it?".
7. skipped: review says fine as is.
8. done: narration.json `captions` overrides ("3 times 2 times 1 is 6 ways", "spots 1 through 6").
