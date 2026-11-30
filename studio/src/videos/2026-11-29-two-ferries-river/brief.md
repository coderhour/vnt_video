# Build brief: 2026-11-29-two-ferries-river

AMC 8-style explainer, question `amc_practice_amc8_arithmetic_template:c2-155` (difficulty 5, concept rates_and_speed).
Answer **6** (choice D, index 3). Variant (A crosses in 6 min, B in 12, opposite docks, first 40 min) answer **3**.
`narration.json` (49 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on (no `captions` overrides needed). Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twins (don't reuse their visuals 1:1):** `2026-11-18-pool-swimmers-meet` (opposite ends, loop + mirror twin, catch-ups
count) and `2026-11-29-two-lifts-pass` (same batch: same start, loop). This one is different: a **river** (blue band, docks
on the north/top and south/bottom banks), the dock-meeting exclusion is the twist, and Solution 2 is **"count river widths
together"** on a straight **widths number line** (odd marks 1, 3, 5, … glow), not a loop/stadium track.

Bank prompt (verbatim on the question card): "Ferry A crosses a river in \(20\) minutes and ferry B crosses it in \(30\)
minutes. Neither one ever waits, and each turns around at once at a dock. At time \(0\), A leaves the north dock and B
leaves the south dock. In the first \(170\) minutes, how many times do the ferries pass each other on the water? Two
ferries at the same dock at the same moment do not count."
Choices (in this order): 3, 4, 5, 6, 7.

Hook pattern: **real-world setup, second person** ("Ride ferry A all afternoon. How many times will you wave at ferry B
out on the water?"). No size claim, no choice ruled out, no method named. Not trap-first: the tempting 7 sits next to 6.

## LETTER COLLISION
The ferries are A and B, and the choices are normally lettered A–E. The narration never says "choice <letter>".
**Choice chips show values only, no letters** (no "(A) 3" beside "ferry A"). The reveal highlights the **6** chip by value.
Ferry A = primary `#0cc281` (green), ferry B = secondary `#7b61ff` (purple) everywhere: boats, zigzags, labels.

## Global rules
- The full question card AND the choice row (3, 4, 5, 6, 7) are on screen by ~8 s (by question L2 at the latest), even
  though the choices are read at L6.
- Never show 6 as the answer, a ✓ on the 6 chip, "7 − 1", any meeting time (12, 36, 60, …), "24 minutes", "widths
  together", "odd" or a zigzag graph before sol1-count L6. Nothing pre-pause hints that one meeting is at a dock.
- Never show the variant's answer 3, its "5 meetings", or its dock times 12 / 36 before variant-answer. The variant and
  try2 cards show only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
  The graph's time axis is labelled ONLY with values as they are said (see sol1-graph); meeting dots carry counters
  (1…7), not times, in Solution 1.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. Use `\dfrac` for "60 over 5", "170 over 12",
  "170 over 40". No "mod", no "≡".
- Answer reveals (sol1-count L6, sol2 L11, variant-answer L6): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Dock meetings get an amber/red "dock" tag
  (an X-ed dot), never a green one.

## Shared visual: the river
A horizontal blue water band (light `#dbeafe`-ish fill, soft wave lines), north bank on top with a dock labelled "North",
south bank at the bottom with a dock "South". Two small ferry icons (simple hull + cabin), A green, B purple, with letter
badges. Pre-pause the ferries sit AT their start docks (A at North, B at South); no distances, no times drawn on the river
(the bank has no SVG; there is no ruler to keep off-scale). Reuse it small (scale ~0.5, top-left) in the solution scenes.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the river, big, A at North dock, B at South. On "wave", a small hand/wave icon pops by A. A "?" bubble mid-river.
Numbers: none. The question card starts sliding in at the end of the line (it must be full by ~8 s).

### question, 7 lines
River shrinks to the left (~40% width); prompt card on the right, choice chips (values only) under it, all by L2.
- L1: highlight "20 minutes" next to A, "30 minutes" next to B; tags "20 min" / "30 min" on the river by the ferries.
  Numbers: 20, 30.
- L2: highlight "never waits… turns around at once"; small U-turn arrows at both docks.
- L3: highlight "time 0… north dock… south dock"; A pulses at North, B at South. Numbers: 0.
- L4: highlight "first 170 minutes" and "on the water". A clock chip "0 → 170 min". Numbers: 170.
- L5: highlight the dock rule; a mini picture of both ferries at one dock with a grey X. Numbers: 2 (two ferries).
- L6: choice chips pulse in order 3, 4, 5, 6, 7. Numbers: 3, 4, 5, 6, 7.
- L7: "Hi, I'm Vantee." — no new visual.

### asked, 2 lines
"What we know" panel: L1 row "Both shuttle nonstop, from opposite banks" with A/B arrows pointing at each other.
L2 row "Count passes ON THE WATER, time 0 to 170 min" (a dock with a grey X beside it). Numbers: 0, 170.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, the prompt card + chips still visible, calm.

### sol1-graph (chapter "Solution 1: draw the trips"), 4 lines
A position–time graph, x = minutes 0…170 (x0 = 180 px, 1 min = 9.5 px → 170 at x ≈ 1795), y = river: North at the top
(y = 220), South at the bottom (y = 760), drawn as a blue band so the graph reads as the river. Docks labelled "North" /
"South" at the left edge.
- L1: axes + band; label "time (min) →"; "North" top, "South" bottom; tick 0. Numbers: none new (0 only as tick, fine).
- L2: draw A's green zigzag progressively over the whole range (top at 0, bottom at 20, top at 40, … bottom at 140, top at
  160, then down to the middle-low at 170: 10/20 of the way, y = 490). Label ticks 20 and 40 only as they're said; then a
  "every 20 min" tag. Numbers: 20, 40.
- L3: draw B's purple zigzag (bottom at 0, top at 30, bottom at 60, top at 90, bottom at 120, top at 150, then down 20/30 of
  the way at 170: y = 580). Ticks 30, 60. Numbers: 30, 60.
- L4: pulse the meeting points lightly (no dots yet). No numbers.

Meeting points (verify.py): t = 12 (y at 3/5 from North), 36 (1/5), 60 (South dock, both lines touch y = 760), 84 (1/5),
108 (3/5), 132 (3/5), 156 (1/5). The 60 point is a V-touch at the bottom, not a crossing.

### sol1-count, 6 lines
- L1: dot 1 at t = 12 with arrows: A ↓ (south), B ↑ (north), "face to face" tag. Numbers: none (dot shows counter "1").
- L2: dots step in one at a time with counters 1…7 (one per spoken number, left to right), and the 170 end line dashed.
  Numbers: 170, 1–7.
- L3: zoom/ring on dot 3; tick 60 highlighted; both lines touch the bottom edge. Numbers: 3, 60.
- L4: dot 3 turns into an X-ed amber "dock" marker; the other six dots turn green. Numbers: 6.
- L5: hold the six green dots.
- L6: big "6" (green) + the 6 chip in the choice row gets a ✓ (strong motion beat). Chime at line end. Numbers: 6.

### sol2 (chapter "Solution 2: count river widths"), 11 lines
A horizontal **widths number line** 0…15 (x 160 → 1760, 1 width ≈ 107 px), labelled "river widths, together".
- L1: number line appears, header "count widths, not minutes". No numbers.
- L2: rows `A: 60 ÷ 20 = 3 crossings`, `B: 60 ÷ 30 = 2 crossings`, `3 + 2 = 5 widths per 60 min`. Numbers: 60, 3, 2, 5.
- L3: row `\dfrac{60}{5} = 12 minutes per width`; mark 1 on the line with "minute 12". Numbers: 60, 5, 12.
- L4: mini river: the two ferries pass, ride out to opposite docks, turn, come back: an arc "+2 widths" from 1 to 3 on the line.
  Numbers: 2.
- L5: odd marks 1, 3, 5 glow green, "…and so on"; row `2 × 12 = 24 minutes` between passes. Numbers: 1, 3, 5, 24.
- L6: row `\dfrac{170}{12} ≈ 14.2` written as "just over 14": a red end line at 14⅙ on the number line. Numbers: 170, 12, 14.
- L7: odd marks 1, 3, 5, 7, 9, 11, 13 glow green one per spoken number; counter "7 meetings". Numbers: 1…13 odd, 7.
- L8: the 5 mark turns amber with rows `A: 3 crossings → South`, `B: 2 crossings → South` and a dock icon. Numbers: 5, 60, 3, 2.
- L9: row "A gains 1 width per hour, starts 1 width back → first catch at minute 60 (the dock)". Numbers: 1, 60.
- L10: row `7 − 1 = ?`. Numbers: 7, 1 (the "1" = that dock meeting).
- L11: `7 − 1 = 6` (6 green) on "Six again!", chime right after those words; then a "When to use it" pill: "the trip is
  too long to draw". Numbers: 6.

### traps (chapter "Common traps"), 5 lines
One red trap card per wrong choice, headed by its value (no letters). Voiced card full opacity, others dimmed.
- L1 (7): mini graph with all 7 dots; dot 3 tagged "South dock" with an X. Numbers: 7, 60.
- L2 (5): row `170 ÷ 30 → 5 full crossings of B` (rows: 5 × 30 = 150 shown only as "5 full crossings"). Numbers: 5, 170.
- L3 (4): row `\dfrac{170}{40} = 4, 10 left over` labelled "one pass per round trip of A?". Numbers: 4, 170, 40, 10.
- L4: strike the 5 and 4 rows (they're trap guesses, so the strike is right); green row "passes every 24 min = every 2 widths
  together". Numbers: 24, 2.
- L5 (3): mini graph: only the passes while A heads south (t = 12, 84, 132) lit; the other three lit after in grey-green with a
  "½" tag. Numbers: 3.

### variant (chapter "Your turn: a variant"), 2 lines
Variant card with a fresh river: A "6 min", B "12 min", opposite docks. L1 numbers: 6, 12. L2: "first 40 minutes · passes on the
water?" Numbers: 40. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Variant: the answer"), 6 lines
Widths number line 0…10.
- L1: rows `A: 12 ÷ 6 = 2`, `B: 12 ÷ 12 = 1`, `2 + 1 = 3 widths per 12 min`, `12 ÷ 3 = 4 min per width`. Numbers: 12, 3, 4
  (2 and 1 said as "twice / once"; show 2, 1).
- L2: end line at 10; odd marks 1, 3, 5, 7, 9 glow one by one; counter "5 meetings". Numbers: 40, 10, 1, 3, 5, 7, 9, 5.
- L3: the 3 mark turns amber: "minute 12: A 2 crossings, B 1 → both North". Numbers: 3, 12.
- L4: the 9 mark turns amber: "minute 36: A 6, B 3 → North again". Numbers: 9, 36, 6, 3.
- L5: row `5 − 2 = ?`. Numbers: 5, 2.
- L6: `5 − 2 = 3` green badge "3 passes", chime at line end. Numbers: 3.

### recap (chapter "Recap"), 3 lines
- L1: card "From opposite docks: face-to-face passes at 1, 3, 5, … widths together". Numbers: 1, 3, 5.
- L2: card "Then check each meeting: a dock? a catch from behind?" (text only).
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Bon voyage!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Wave Mid-River?"** (no title words). Figure: the river band big, A (green) and B
(purple) ferries heading toward each other mid-river with a "?" between them, docks on both banks. Tags "20 min" / "30 min"
by the ferries. Never 6, no graph, no meeting times, no choice row.

## Title + thumb-hook candidates
1. **Ferry A Meets Ferry B: How Many Times? | AMC 8 Rate Problem** (59) + "Wave Mid-River?" ← picked
2. How Many Times Do Two Ferries Pass? | AMC 8 Rate Problem (56) + "Dock Doesn't Count!"
3. Two Ferries, One River: Count the Passes | AMC 8 Rate Problem (61, too long)
4. 170 Minutes of Ferries: How Many Passes? | AMC 8 Rate Problem (61, too long)
5. Ferries Cross Nonstop: When Do They Pass? | AMC 8 Rate Problem (62, too long)
#1 beats #2: names both ferries from the problem and fits 60; #2 reads too close to this batch's "How Often Do Two Lifts
Pass?". Query test: "AMC 8 ferry problem", "two ferries cross a river how many times meet", "AMC 8 rate problem" → ferry,
river, rate, AMC 8 are in the title / first description lines.
