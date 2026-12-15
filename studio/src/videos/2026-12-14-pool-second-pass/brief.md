# Build brief: 2026-12-14-pool-second-pass

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-105` (difficulty 5, concept rate_and_speed).
Answer **80** (Choice D, index 3). Variant (60 m pool, first pass 25 m from Ann's end) answer **45**.
`narration.json` (46 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (keep visuals different):** `2026-12-01-ferries-pass-twice` and `2026-10-30-meet-twice` (+ `-zh`) are the
inverse problem (two pass spots given, find the length) and draw "three widths" as pieces lined up end to end.
`2026-11-18-pool-swimmers-meet` is a pool with Ana/Ben. So: no stacked "length bars" montage as the main visual here.
This video's signature visual is a **top-down pool lane with two swimmer tokens moving on a stopwatch** (Solution 1) and a
**distance-vs-time zigzag graph** (Solution 2). Names are the bank's (Ann and Bob).

Bank prompt (verbatim on the question card): "Ann and Bob start at opposite ends of a \(100\) m pool at the same time and
swim back and forth at steady speeds, turning instantly at each end. They first pass each other \(40\) m from Ann's end.
How many meters from Ann's end do they pass each other the second time?"
Choices (in this order): A 20, B 40, C 60, D 80, E 90.

Hook pattern: **real-world setup** (one story line, then the question): "At swim practice, Ann and Bob pass forty meters from
Ann's end. Where next?" No size claim, no method, no choice ruled out.

## Global rules
- **Letter collision:** tokens and labels always say "Ann" / "Bob" in full, never the initials A / B; the choice row and trap
  cards say "Choice A" / "Choice B".
- **TTS / captions:** "two and a half ticks" and "half a tick" are intentional; on screen they are `2\dfrac{1}{2}` and `1/2`.
  Check how `caption_digits` renders them in the captions.
- Full question card AND the choice row (A–E) on screen at question L1 ("Hi, I'm Vantee."), i.e. by ~5–8 s. Keep the pool
  figure visible above/beside it.
- Never show 80 as a result or a position mark (the D chip shows 80 from question L1), a ✓ on D, a second-pass marker, 120, 150, 300 or "2.5 ticks" before their lines. 80 first appears at
  sol1-meet L3 only as "100 − 20" (the result "= 80" lands on sol1-meet L4 with the reveal). The lead-in line (sol1-meet L3)
  must not show "80".
- Never show the variant's 45, 75, 180 or 15 before variant-answer. The variant and try2 cards show only the variant
  question (no choices).
- Shown == said: numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `1/2` or `\dfrac`, never `\tfrac`. No chained
  equations (write `100 − 40 = 60`, not `100 − 40 = 60 → …`).
- Answer reveals (sol1-meet L4, variant-answer L4): chime at the END of the line.
- Traps in error red `#ef4343`; the correct spot in success `#21c45d`. Ann = primary green `#0cc281`, Bob = violet `#7b61ff`
  everywhere (tokens, labels, distance numbers, graph lines).

## Shared visual: the pool lane
Top-down lane, light blue fill `#e6f6fb`, x from 260 to 1660 (1400 px), y 300–420, lane rope dashes along the middle. Left wall
= "Ann's end" (label under it, green), right wall = "Bob's end" (violet). Tokens: circles r=26, Ann green starting at the left
wall, Bob violet at the right wall. A "100 m" dimension line above the lane.

**Before the pause (intro → try1) the lane is OFF-scale:** the first-pass mark "40 m" sits at **32 %** of the lane
(x ≈ 708), not 40 %. (verify.py checks that the mark, twice the mark, the rest of the lane and a 40-m ruler are never nearest
80.) No second mark, no "?" at any particular spot before the pause; a "?" may float above the middle of the lane, unattached.
**From sol1 on, redraw the lane TO SCALE** (x = 260 + 14·meters): 40 m at x = 820, 50 m at 960, 80 m at 1380 (only from the
reveal), 100 m at 1660.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: off-scale lane, both tokens at their walls. On "pass forty meters" the tokens glide to the 32 % mark and a small
"40 m from Ann's end" bracket appears from the left wall to the mark. "Where next?" → the unattached "?" pops above the lane.
Numbers: 40.

### question, 6 lines
L1: lane shrinks to the top (y ≈ 160, scale 0.7); full prompt card + choice row A 20 / B 40 / C 60 / D 80 / E 90 below it.
L2–L5: highlight the phrase being read (100 m, back and forth / turning, 40 m, second time). L6: choices pulse one by one.

### asked, 2 lines
L1: chips "100 m pool", "speeds never change". L2: chips "1st pass: 40 m from Ann's end", "2nd pass from Ann's end = ?".

### try1 (pause, hold 5)
`<Countdown seconds={5}>`, question card stays visible.

### sol1-tick (chapter "Solution 1: tick by tick"), 3 lines
Lane now to scale, with a stopwatch icon top-right showing "ticks". L1: stopwatch appears at 0. L2: tokens replay to the
first pass (x = 820); green bracket "40" left of the meeting point, violet bracket "60" right of it; row `100 − 40 = 60`.
L3: stopwatch reads "1 tick"; a legend card: "1 tick: Ann 40 m, Bob 60 m".

### sol1-walls, 5 lines
Animate the tokens with the stopwatch (Ann 40 m/tick, Bob 60 m/tick; positions from verify.py `pos()`).
L1: Bob reaches the left wall (at 5/3 tick, no number shown), bounces (small turn arrow). L2: Ann reaches the right wall;
row `100 ÷ 40 = 2\dfrac{1}{2}` ticks (never "2.5"). Freeze the stopwatch at 2½. L3: row `2\dfrac{1}{2} × 60 = 150` (violet). L4: Bob's path drawn as a violet line to the left
wall then back out; split label "100" + "50"; Bob's token sits at 50 m (x = 960), bracket "50 m from Ann's end".
L5: "No pass yet" chip; Bob is left of Ann the whole time (show both trails, no crossing); then two arrows pointing at each
other, gap bracket "50 m".

### sol1-meet, 4 lines
L1: row `40 + 60 = 100 m per tick` and `50 ÷ 100 = 1/2 tick` (two rows). L2: Ann swims back 20 m from the right wall,
bracket "20" from the wall. L3: row `100 − 20` (no "= 80" yet). L4: the tokens touch at x = 1380, burst + "80 m" label in
success green, D chip ticks ✓, row completes `= 80`. Chime at line end.

### sol2 (chapter "Solution 2: share the distance"), 8 lines
**Different picture from the ferries video:** a distance-vs-time graph (x = time in ticks 0–3, y = position 0–100 m,
Ann's end at the bottom). Ann = green zigzag, Bob = violet zigzag; crossings marked as dots.
L1: graph axes draw in. L2: row `40 : 60 = 2 : 3`. L3: both lines draw to the first crossing (t = 1, y = 40), a bar under the
graph: "together: 1 length". L4: lines continue to t = 3 (each bounces off a wall once). L5: the two return pieces (Ann's last
20, Bob's last 80) glow; bar grows to "together: 3 lengths = 300 m". L6: a 300 bar cut into 5 blocks of 60, 2 green + 3
violet; row `2 × 60 = 120`. L7: Ann's line labelled "100 up + 20 down", second crossing dot at y = 80 ✓. L8: chip
"Messy steps? Add the lengths."

### traps (chapter "Common traps"), 6 lines
Small to-scale lane at top with the true spot at 80 (green) as reference. Trap cards in red.
L1 (A 20): bracket of 20 from the FAR wall to the 80 spot, label "from the far end". L2 (B 40): the first-pass marker at 40,
label "1st pass". L3 (C 60): bracket "60" from Bob's wall to the first-pass mark, label "what you'd get measuring from Bob's
end". L4 (E 90): row `Ann: 100 + 10 = 110`. L5: row `Bob: 100 + 90 = 190`, then `110 : 190 ≠ 2 : 3` with ✗. L6: habit chip
"Which end is it measured from?".

### variant (chapter "Your turn: a new pool"), 2 lines
New to-scale lane, "60 m" dimension; first-pass mark at 25 m with bracket "25 m from Ann's end"; "?" above. No choices.

### try2 (pause, hold 5)
`<Countdown seconds={5}>`, variant card visible.

### variant-answer, 4 lines
L1: row `3 × 60 = 180`. L2: rows `total ×3 → each share ×3` and `3 × 25 = 75`. L3: Ann's path: 60 to the far wall, 15 back; row `60 − 15` (no result).
L4: "45 m" mark in green, row completes `= 45`. Chime at line end.

### recap (chapter "Recap"), 3 lines
L1: card "Add both swims → split by speed ratio". L2: card "Trace wall by wall". L3: `<SignOff start={at(scene, 2, 0.1)}
text="See you in the pool!" />` (sign-off line: "Next time you swim laps, picture where you'd pass a friend. See you in the pool!").

## Thumb (SKILL §7)
Hook text: **"Spot #2 = ?"** (shares no key word with the title). Figure: the pool lane (off-scale, as pre-pause), Ann
green / Bob violet tokens, the "40 m" first-pass mark, a big "?" above the lane (not attached to any position). "AMC 8
Practice" marker. No 80 anywhere.

## Title pairs (picked #1)
1. "Swimmers Pass Twice in a 100 m Pool: Where? | AMC 8 Rates" / "Spot #2 = ?"  ← picked
2. "Pool Swimmers Pass at 40 m. And the 2nd Time? | AMC 8 Rates" / "Where Do They Cross?"
3. "Ann and Bob Pass at 40 m. Then Where? | AMC 8 Rates" / "Back and Forth…"
4. "100 m Pool, First Pass at 40 m: Second? | AMC 8 Rates" / "Swim Again!"
5. "Two Swimmers, One 100 m Pool: The 2nd Pass | AMC 8 Rates" / "Crossing #2?"
#1 beats #2: "Pass Twice" + "Pool" matches searches ("swimmers pass each other twice pool") and avoids the ferries title's
"Pass at 400 m, Then…" shape.
