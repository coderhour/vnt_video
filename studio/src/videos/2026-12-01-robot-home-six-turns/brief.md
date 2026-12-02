# Builder brief: 2026-12-01-robot-home-six-turns
Question amc_practice_amc10_algebra_template:c2-032. f(x) = 2x on [0, 1/2], 2 − 2x on [1/2, 1]. Count x in [0,1] with
f⁶(x) = x but f(x), f(f(x)), f³(x) ≠ x. Answer **54 (B)**. Variant (10 turns, not 1, 2 or 5): **990**. 59 lines.
Hook pattern: real-world setup (robot on a 1 m track, doubles its distance from the start each turn, bounces off the far wall —
this IS the map: past 1 it folds back, 2 − 2x). Sign-off: `SignOff text="Keep that pencil moving!"`.
Duplicate note: `2026-11-30-tent-map-three-folds` uses the same map (taffy hook, crossings with y = x/2). Our key idea is different
(inclusion-exclusion over shorter returns), so it's not a duplicate, but keep visuals distinct: robot/track + Venn + loop bins, not taffy.
Thumb hook: **"Home in 6 Turns?"** (title: "Think It's 52? Fix the Double Count | AMC 10 Functions"; no shared key word).

Line numbers: L0 = first line of the scene.
Notation on screen: write the long form once in the question card, `f(f(f(f(f(f(x))))))=x`; afterwards use `f^{6}(x)` ONLY with a
small legend "f⁶ = f applied 6 times (not a power)" the first time it appears (sol1-graph L8). Elsewhere prefer words "6 turns".

## Recurring figures (coordinates)
- **Track**: horizontal bar from (200, 300) to (1000, 300) = 0 to 1 m, ticks "0", "1/2", "1"; a thick wall at x = 1000. Robot = small
  rounded square (primary #0cc281) with eyes. One turn = robot hops to 2·(distance); if past 1000 it overshoots, a dashed ghost goes
  past the wall and reflects back (show the bounce, so 2 − 2x reads as "fold back").
- **Graph panel** (maths plane, y up): unit square, origin (160, 800), 640 px per unit → px = 160 + 640x, py = 800 − 640y
  (top-right corner (800, 160)). Axis ticks 0, 1/2, 1 at ≥ 48 px. Diagonal y = x dashed, secondary #7b61ff. Zigzag in primary.
  Equations / counters on a right panel x ≥ 900. Keep everything above y ≈ 860.
- Exact crossing points (from verify.py) — put dots exactly on y = x:
  f: 0, 2/3. f²: 0, 2/5, 2/3, 4/5. f³: 0, 2/9, 2/7, 4/9, 4/7, 2/3, 6/7, 8/9.
  f⁶: 64 pieces (10 px wide each) — draw as a dense comb; do NOT try to label its crossings, just a counter.
  The diagonal never passes through a zigzag corner except (0,0) (verified), so dots never sit on a corner.

## intro (2 lines, figure from frame 0)
- L0: track + robot at 0.3: hop to 0.6, then hop to "1.2" ghost past the wall → bounce back to 0.8. Labels "×2" and "bounce".
- L1: a "home" flag at the robot's start; counter chips "turn 1 … turn 6" with a check on 6 and "not sooner" on 1–3.

## question (6 lines) — full card by ~8 s
- L0–L1: card: `f(x)=2x` for `0\le x\le\tfrac12` (use \dfrac at ≥48 px), `f(x)=2-2x` for `\tfrac12\le x\le1`; tent graph appears small beside it.
- L2: `f(f(f(f(f(f(x))))))=x` ; L3: `f(x)\ne x,\ f(f(x))\ne x,\ f(f(f(x)))\ne x` (NOT in red). L4: Choices A 52, B 54, C 56, D 60, E 62. L5 name line.

## asked (3 lines)
- L0: map `2x` → "doubling" label, `2-2x` → "bounce / fold back" (link to track). L1: Mark-sweep the f⁶ row, tag "home after 6".
- L2: Mark-sweep the ≠ row, tag "not home after 1, 2, 3". Example of "too soon": the 3-loop 2/7 → 4/7 → 6/7 → 2/7 on the track (red X: rejected).

## try1 pause — Countdown 5, question card visible.

## sol1-graph (10 lines)
- L0: graph panel + dashed y = x. L1: one crossing dot with arrow "output = input → home".
- L2: tent f (points (0,0), (1/2,1), (1,0)); two pieces coloured A/B.
- L3: f∘f: highlight piece over [0,1/2]; a vertical slider on x from 0 to 1/2 with f(x) readout sweeping 0 → 1 (right panel).
- L4: draw f(f(x)): zigzag (0,0),(1/4,1),(1/2,0),(3/4,1),(1,0) — each old piece becomes a full tent. Counter "4 pieces".
- L5: counter steps 2 → 4 → 8 → 16 → 32 → 64 in sync with the words; graph morphs f³ (8 pieces, corners at k/8) then jump to the 64 comb.
- L6: zoom-in on one rising piece of f³ over [1/4, 3/8], from (1/4, 0) to (3/8, 1); its dot is x = 2/7, with the diagonal: one end below,
  one end above → one dot. Show the 8 dots on f³ at the exact values above.
- L7: corners highlighted: all at height 0 or 1 (small ring on corners; only (0,0) touches the diagonal).
- L8: back on the 64 comb, big counter "f⁶(x) = x : 64" + the notation legend.
- L9: table on right panel: 6 turns → 64, 3 turns → 8, 2 turns → 4, 1 turn → 2 (each row with `2^n` faint).

## sol1-overlap (9 lines) — Venn diagram (centre stage, x 300–1300)
- Big rounded rectangle "home after 6: 64". Inside, two overlapping circles: left "home after 3: 8" (centre (620, 470), r 190),
  right "home after 2: 4" (centre (900, 470), r 150). Overlap lens = "home after 1: 2". Circle sizes are not to scale — label counts.
- L1: the "1 turn: 2" chip flies into the lens of the "home after 2: 4" circle (it's inside the 4). L2: both circles drop inside the 64 box.
- L3: row `64 - 8 - 4`; both circles flash red as removed. L4: overlap lens glows (secondary). 
- L5: mini timeline: home at turn 2 → turn 3 starts like turn 1 → home at 1 (arrow "3 − 2 = 1").
- L6: lens shows "−2 twice" then "+2" in green. L7: row `64 - 8 - 4 + 2`. L8: Answer badge **54 (B)**, chime at END of line.
- Never show 54 on screen before L8 (no live "outside" counter).

## sol2 (11 lines) — four bins labelled "first home after k turns": k = 1, 2, 3, 6
- L1–L2: track with a loop: a robot circling a k-step loop, tally "k, 2k, 3k…". L3: "k divides 6" → bins 1, 2, 3, 6 (k = 4, 5 greyed out).
- L4: bin 1: dots `0`, `\tfrac23`. L5: bin 2: `4-2=2`, loop `\tfrac25 \leftrightarrow \tfrac45`.
- L6: bin 3: `8-2=6`, two 3-loops: `\tfrac29\to\tfrac49\to\tfrac89\to\tfrac29` and `\tfrac27\to\tfrac47\to\tfrac67\to\tfrac27`.
- L7: bin 6: `64-2-2-6` ; L8: = 54 (Check, chime at end).
- L9: one example 6-loop as a ring: 2/63 → 4/63 → 8/63 → 16/63 → 32/63 → 62/63 → back; text `54 = 9 \times 6`.
- L10: Pill "Pick this when: many shorter loops".

## traps (6 lines) — red cards, one per wrong choice
- A 52: `64-8-4=52` with the Venn lens shaded twice ("removed twice") → strike. L1: lens shows "−2 −2" vs correct "+2".
- C 56: `64-8=56` (the 2-circle left in: 2 spots like 2/5 still counted) → strike.
- D 60: `64-4=60` (3-circle left in) → strike. E 62: `64-2=62` (only the lens removed) → strike.
- L5: all four cards dim; caption only.

## variant (2 lines) + try2 pause
- Card: "Same robot. Home after 10 turns, but NOT after 1, 2 or 5 turns. How many starts?" (`f^{10}(x)=x`; `f(x),\,f^{2}(x),\,f^{5}(x)\ne x`). Countdown 5.

## variant-answer (5 lines)
- L0: `2^{10}=1024`. L1: chips "5 turns: 32", "2 turns: 4". L2: Venn with circles 32 and 4, lens "1 turn: 2", note "5 − 2 − 2 = 1".
- L3: row `1024-32-4+2`. L4: Answer badge **990**, `990 = 99 \times 10`, chime at END.

## recap (3 lines)
- L0: key-idea card: small zigzag + diagonal "N full-height pieces → N crossings". L1: mini Venn "− early returns, + overlap".
- L2: SignOff "Keep that pencil moving!".

## Thumb (ThumbFrame, chip "AMC 10 Practice")
- Hook (96 px, 4 words): **"Home in 6 Turns?"** — "6" in primary.
- Figure: robot on the track with a curved bounce arrow off the wall (left/top), and the f³ zigzag (8 pieces) with the dashed y = x
  and its 8 crossing dots (right). No answer, no 52/54, no choices.
