# Review: 2026-12-15-shuffle-loops-44 (Opus, independent)

**Math: correct.** Re-solved blind: old spot p goes to spot 2p (p ≤ 22) or 2p − 45 (p ≥ 23), i.e. p ↦ 2p mod 45. gcd classes
1/3/5/9/15 hold 24/8/6/4/2 spots, with order of 2 = 12/4/6/4/2, so 2+2+1+1+1 = **7 (C)**. Every traced loop checked by hand
(1…23, 3…24, 5…25, 7…26, 9…27, 15⇄30, 21…33); the sum 12+4+6+12+4+2+4 = 44. Variant p ↦ 2p mod 21: 12/6/2 spots → 2+2+1 = **5**.
verify.py: OK. Trap stories A/B/D/E match the bank's choice_notes and are true as spoken. The order of 12 is right.

Packaging OK: intro 7.3 s; the card and choices are up by ~8 s; title 59 chars; chapters 0:00/1:13/3:13/4:15/4:54/5:21/5:54 all
match timeline.json and each is ≥ 10 s (recap 12 s); duration 6:07; pinned_comment present; meta.json is valid. Basil and the hook
wording are unique in hooks.txt. Nothing leaks before the pauses (the C chip pulses only like the others; no 21 or 5 before
variant-answer).

Builder questions:
- **44-ring labels at ~21 px:** acceptable *as labels*, because every spot spoken in sol1-trace is also in the ≥ 48 px trace row.
  The one exception is trap B (item 4).
- **Rule card in the ring's centre:** fine. It is opaque, reads at 48 px and sits clear of every disc.

## Fixes

1. **MUST: sol1-rule L3 (shown ≠ said, and no reason for 45).** The screen shows `2 × 23 = 46`, but the voice only says
   "That's forty-six minus forty-five", so a kid never hears where 46 comes from. Split L3 into two lines and re-voice them:
   - L3: "Double twenty-three is forty-six, and forty-six minus forty-five is one."
   - L3b: "So a bottom card in spot p lands in spot two p minus forty-five."
   Keep the `2 × 23 = 46` row on "Double twenty-three", `46 − 45 = 1` on the second "forty-six", and the `top: p → 2p` /
   `bottom: p → 2p − 45` rows on L3b. Shift the L4 cues.
2. **MUST: sol2 L4 and L5 ("loop of one", "loop of three").** Every earlier line used "a loop of N" to mean N spots ("a loop
   of four", "a tiny loop of two"). Here "the loop of one has twelve spots" sounds like a one-spot loop. Reword:
   - L4: "Twenty-four spots share no factor with forty-five. The loop through spot one has twelve spots, so that's two loops."
     If that caption wraps to 3 lines, split it after "forty-five."
   - L5: "Eight spots share just a three. The loop through spot three has four spots, so that's two loops."
3. **MUST: variant-answer L1 (where does 21 come from?).** For 44 cards, 45 was earned from 2 × 23 − 45 = 1. Here 21 just
   appears. Replace L1 with two lines:
   - L1: "Old card eleven lands in spot one. Twenty-two minus twenty-one is one."
   - L1b: "So each spot doubles, then takes the remainder by twenty-one. That's three times seven."
   On screen, put rows `2 × 11 = 22` and `22 − 21 = 1` (KaTeX 56 px) at x 1000, y ≈ 230/300 on L1. Move the
   "double, then remainder ÷ 21" title and `21 = 3 × 7` to L1b. The rows below already start at y ≈ 350; push them down
   ~70 px or drop the two calc rows when L2 starts.
4. **MUST: traps L2 (B card): spoken "fifteen and thirty" appear only as ~21 px ring labels.** Add a KaTeX `15 \rightleftarrows 30`
   (or "15 ⇄ 30") at 64 px in the card, right under "swaps count!" (full-scale left ≈ 900, top ≈ 420). Show it on "fifteen", in loop colour LCOL[5].
5. **NICE: asked, the "start" label.** The bottom→start arrow runs straight through the word "start" (label at (cx, cy − 150),
   on the arrow's path). Move it to the left of the top dot: Label `x={cx - 120}` at the top dot's y (≈ 240), or above the
   dot (top dot y − 70).
6. **NICE: variant-answer L5, the "5 loops" pill.** It is placed at `left: 520` (translateX −50%) but the ring centre is
   x 560, so it grazes disc 16 on the left. Set `left: 560`.
7. **NICE: sol2 L4–L6, the "where from" of 24/8/6/4/2.** The counts are true but new to a kid. Next to each count, show
   small dots in the sol1 loop colours of that group (24: blue + violet; 8: orange + lime; 6: pink; 4: teal; 2: red), so the
   kid sees "the two loops of twelve we traced". No new numbers.
8. **NICE: sol1-trace L5–L9, the ring mesh.** By L9, 44 chords make a dense tangle (SKILL §6 trap). When each new loop starts,
   fade the finished loops' chords to opacity 0.3 (keep their discs coloured).
9. **NICE: thumb hook "Count The Circles?" shares the root "Count" with the title's "Counting".** Swap it for
   "Round And Round?" (3 words, no title word).

## Fixed
1. done: sol1-rule L3 split into two re-voiced lines (46 and 45 now explained); cues re-keyed, rule card moved to L4.
2. done: sol2 L4/L5 reworded to "the loop through spot one/three".
3. done: variant-answer L1 split ("Old card eleven lands in spot one..." + "So each spot doubles..."), 2 x 11 = 22 and 22 - 21 = 1 rows on L1, title and 21 = 3 x 7 on L1b.
4. done: 15 ⇄ 30 at 64 px under "swaps count!" (trap B), shown on "fifteen".
5. done: "start" label moved above the top dot.
6. done: "5 loops" pill is clear of the discs (ring centre is actually x 520, so kept left 520 and shrank the pill to 84 px instead).
7. done: group dots in sol1 loop colours next to each count in sol2.
8. done: finished loops' chords fade to 0.3 opacity when the next loop starts (Ring `fadeAt`).
9. done: thumb hook now "Round And Round?" (hooks.txt row appended).
