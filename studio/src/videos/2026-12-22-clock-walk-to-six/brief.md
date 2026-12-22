# Builder brief: 2026-12-22-clock-walk-to-six

Question `amc_practice_amc10_counting_template:c5-097` (AMC 10, level 4). Answer **36 (choice D)**. Variant answer **27**.
Hook pattern: trap-first (assigned). Sign-off: "You have got this!" (`SignOff text="You have got this!"`).
`verify.py` asserts everything below (exact linear solve, exact distribution, ladder prices, square-score identity, variant, seeded Monte Carlo).
Title: "Random Walk on a Clock: Expected Moves? | AMC 10 Probability". **Thumb hook: "Think It's 6?"** (the 6 in red).
Title pairs considered: (1) chosen + "Think It's 6?"; (2) "...How Long to 6?" + "Just Six Moves?" (shares "6"); (3) "Think It's 6 Moves? A Clock Random Walk" + "Fastest ≠ Average" (trap burned in title, weaker thumb); (4) "12 to 6 at Random: How Many Moves?" + "Not 6!"; (5) "Expected Moves From 12 to 6?" + "Random Steps". (1) wins: title carries the search words "random walk / clock / expected", the thumb carries the trap with no shared word.

## Shared figure: the clock
- Clock circle centre (480, 440), radius 300 (left half of the stage; keep everything above y ≈ 860). Numbers 1..12 as dots + labels (≥ 52 px)
  at screen position x = 480 + 300·sin(30k°), y = 440 − 300·cos(30k°): 12 at top (480,140), 3 at right (780,440), 6 at bottom (480,740), 9 at left (180,440).
  Labels just outside the ring (radius 350). Number 6 = target: green ring `#21c45d` around it the whole video. Number 12 = start: the token
  (purple `#7b61ff` filled disc, r≈26) sits on it.
- Token moves: always hop dot-to-dot along the ring (never a smooth slide through non-dots; a short arc hop is fine). Seed any random demo walk (seeded, deterministic).
- The two neighbour arrows from the token: two small curved arrows labelled "½" each.

## Scenes
**intro** (≤ 8 s, figure on screen from frame 0): clock with token on 12 and green ring on 6. L0: a big red `6` chip ("6 moves?") with a red strike on "It's wrong" (end of L0). L1: draw the two straight 6-hop paths (12→1→…→6 clockwise and 12→11→…→6) faintly, label "fastest trip"; then a wiggly seeded random walk ghost-trail labelled "average trip = ?". Never show 36.

**question**: full question card on the right (x 1000–1880) by ~8 s, clock stays left. L1: neighbour arrows with "½" from the 12. L2: highlight "expected" and "first reaches 6". L3: choice row A 6 · B 12 · C 24 · D 36 · E 72 (KaTeX ≥ 48 px). L4 "Hi, I'm Vantee." no extra visual.

**asked**: L0: token does ~6 seeded random hops (back and forth visible), a move counter ticks (stop well below 36, e.g. at 7; never pass through 36 or any choice value 12/24/72 — keep the demo ≤ 10 moves and do not stop on 6 or 12 either; stop at 7 or 9). L1: goal pill "average # of moves until first at 6". L2: "expected = long-run average".

**try1**: pause card, `hold: 5`, `<Countdown seconds={5}>`, question + choices visible.

**sol1-fold** (chapter "Solution 1: price each rung"):
- L1: colour pairs: 5 & 7 tagged "1", 4 & 8 tagged "2" (same colour per pair).
- L2: all pairs tagged with distance: 6→0, 5/7→1, 4/8→2, 3/9→3, 2/10→4, 1/11→5, 12→6.
- L3: the clock folds into a vertical **ladder** on the right: rungs at x 1250–1650, rung d at y = 800 − 105·d (d=0 at y 800, d=6 at y 170). Each rung labelled "distance d" and its clock numbers ("5, 7" etc.). Bottom rung (0) green = "6".
- L4: the token drops onto the top rung (distance 6, label "12").

**sol1-price**: price tags appear at the right end of each rung gap (between rung d and d−1), x ≈ 1700.
- L0: an empty price tag "P₆, P₅, …" style placeholder: show "price = avg moves to go 1 rung lower".
- L1: from the top rung two arrows BOTH point down to rung 5 (clock: 12's neighbours 11 and 1 are both distance 5). Tag on gap 6→5: **1**.
- L2: on rung 5: one arrow down (½, green), one arrow up (½, red "slip").
- L3: the slip path: up to rung 6 (cost "1"), then back to rung 5 and "pay P again".
- L4: equation row (right panel or above ladder, must not overlap): `P = 1 + \tfrac12\,(1 + P)` — use \dfrac, ≥ 48 px.
- L5: rows `2P = 2 + 1 + P` → `2P = 3 + P` → `P = 3`. Tag on gap 5→4: **3**. (Show the in-between row `2P = 2 + 1 + P` — the voice says "double both sides: two P equals three plus P"; on screen show `2P = 3 + P` on the word and `P=3` after; the `2+1` row may flash first.)

**sol1-pattern**:
- L1: general rung d: slip arrow up to rung d+1 labelled "price above", then "this price again".
- L2: rule chip: `P_d = 1 + \dfrac12\,(P_{d+1} + P_d)` → `P_d = P_{d+1} + 2` ("+2 per rung down").
- L3: tags fill top-down one per number word: 1, 3, 5, 7, 9, 11 (gaps 6→5 … 1→0).
- L4: token slides rung-by-rung down (step rung to rung), each tag pulses as it is paid.
- L5: sum row `1+3+5+7+9+11 = 36` (36 appears only at the end of this line, the "thirty-six" word).
- L6: **aha visual**: the odd numbers as L-shaped layers of unit squares (1, 3, 5, 7, 9, 11 cells) nesting into a 6×6 square, each layer coloured to match its rung tag. Label "6 × 6".
- L7: answer reveal: `36` badge, choice D highlighted green, Confetti optional, chime at END of the line.

**sol2** (chapter "Solution 2: the square score"):
- Unroll view: a horizontal number line for X from −6 to 6 (x 1000–1840, y ≈ 300), 0 under "12"; ends −6 and +6 both labelled "6" (green) — show the clock beside it with X tied to the token (clockwise = +1).
- L1: token hops show "+1" / "−1".
- L2: highlight both ends ±6 = "reaches 6". (Positions with |X| ≤ 5 are distinct numbers on the clock; ±6 are both the 6.)
- L3: score box "score = X²", value 0.
- L4: two branches from x: `(x+1)^2` and `(x-1)^2`.
- L5: `\dfrac{(x+1)^2+(x-1)^2}{2} = x^2 + 1` — show the expansion row `\dfrac{2x^2+2}{2}` before `= x^2+1`. Chip "+1 per move (on average)".
- L6: at both ends: `6^2 = 36` and `(-6)^2 = 36` → "always 36 at the end".
- L7: row: "start 0 → end 36, +1 per move ⇒ 36 moves on average".
- L8: chip "same distance both ways round" (clock with both 6-step arcs equal).

**traps** (chapter "Common traps"), trap cards in red `#ef4343`, each with the number and its sum:
- L0–L1: A **6**: the two straight paths; `P(\text{6 moves}) = \dfrac{2}{64}` (= 1/32 may be shown). Card "fewest, not average".
- L2: B **12**: ladder with every tag 2: `2+2+2+2+2+2 = 12` (red).
- L3: C **24**: every tag 4: `4+4+4+4+4+4 = 24` (red).
- L4: real tags 1,3,5,7,9,11 next to them (green), the bottom (near-6) ones glowing: "slips near 6 cost more".
- L5: E **72**: `36 \times 2 = 72` (red), two arrows (both directions).
- L6: ladder with both clock numbers on each rung (e.g. "5, 7") = both directions already inside.

**variant-q** (chapter "Your turn: reach the three"): same clock, green ring moves from 6 to **3** (6 back to normal); token on 12. Question card "Expected moves until it first reaches 3?" Never show 27 before variant-a L4.
**try2**: pause card `hold: 5`, `<Countdown seconds={5}>`.
**variant-a**:
- L0: arcs 12→3 (3 steps, clockwise) and 12→9→…→3 (9 steps) labelled 3 and 9.
- L1: new ladder around 3: rung 0 = "3", rung 1 = "2, 4", rung 2 = "1, 5", rung 3 = "12, 6", rung 4 = "11, 7", rung 5 = "10, 8", rung 6 = "9". Token on rung 3.
- L2: tags 1,3,5,7,9,11 same as before.
- L3: bottom three gaps highlighted: 7, 9, 11.
- L4: `7 + 9 + 11 = 27` reveal (chime at end).
- L5: `3 \times 9 = 27` and, faint, the main `6 \times 6 = 36`.

**recap** (chapter "Recap"): L1 key idea card "Track the distance to the goal. Price one step at a time." L2 small ladder with rising tags 1→11 toward the goal. L3 `<SignOff start={at('recap', 3, 0.1)} text="You have got this!" />`.

## Global rules
- Never show 36 (or the choice D highlight) before sol1-pattern L5; never show 27 before variant-a L4.
- Demo walks (intro, asked) are seeded and short: the move counter never shows 12, 24, 36 or 72.
- Clock is a circle with 12 equally spaced dots; 6 directly below 12 (no misleading skew).
- Chapters: The question 0:00, Solution 1: price each rung, Solution 2: the square score, Common traps, Your turn: reach the three, Recap (each ≥ 10 s).
- Description has a "CHAPTERS" placeholder line: replace it with the chapter lines from tts.py.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook "Think It's **6**?" (96 px, the 6 in red `#ef4343`). Figure: the clock big on the right (radius ~260), purple token on 12, green ring on 6, a seeded wiggly dashed trail looping around the ring between them, and a "?" moves counter. No 36, no choices, no captions.
