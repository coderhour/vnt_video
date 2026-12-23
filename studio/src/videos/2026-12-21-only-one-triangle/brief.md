# Build brief: 2026-12-21-only-one-triangle

AMC 8-style explainer, question `amc_practice_amc8_geometry_template:c1-580` (difficulty 5). Answer **4** (choice C,
index 2): perimeters 3, 5, 6, 8. Variant (all three sides different, perimeters 1 to 12) answer **3** (perimeters 9, 11, 12).
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Bank prompt (verbatim on the question card): "For how many whole numbers \(n\) from \(1\) to \(20\) is there exactly one
triangle with whole-number side lengths and perimeter \(n\)? (Triangles with the same three side lengths count as one.)"
Choices (in this order): A 2, B 3, C 4, D 5, E 6.

Hook pattern: **surprise claim** ("Jules's seven-inch loop makes two whole-inch triangles. Add an inch, and it makes
fewer!"). A longer loop giving fewer triangles sounds wrong and is true (verify.py: 7 → 2, 8 → 1). It rules out no choice,
makes no size claim and names no method.

**Near-twins (keep visuals different, space them apart when publishing):** `2026-10-30-perimeter-24-triangles` (count the
triangles of ONE perimeter, listing by longest side + gap trick), `2026-11-18-isosceles-perimeter-20` (its title/hook says
"Only ONE triangle"), `2026-12-21-perimeter-thirty-obtuse` (same batch). So: no "gap" visual, no big "longest side"
table like perimeter-24. Our centrepiece is the **perimeter strip 1–20** (a row of 20 cells that fill with a triangle count)
and the **ladder** (add one to every side, +3 arcs along the strip).

No bank figure. Triangles here are drawn to scale with their true side lengths (unit = 40–55 px) — that is the point
(flat 1,1,2 must look flat). There is no measurement to guess, so no off-scale concern, BUT before the pause nothing
on screen may be the number 4 other than the choice chip: no side of 4, no "4 triangles", not exactly four items in a row.
The pre-pause triangles are 1,3,3 / 2,2,3 / 2,3,3 only (verify.py asserts no 4).

## Global rules
- Never show 4 as a result, a ✓ on the C chip, or a tally of qualifying perimeters before sol1-reveal L2. The strip may
  mark cells 3, 5, 6, 8 with a green "1" as each is found, but **no running counter** of how many cells are green.
- Never show the variant's answer 3 or its list 9/11/12 before variant-answer; variant and try2 show only the variant
  question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s. Numbers ≥ 48 px, KaTeX ≥ 56 px, use `1/2` or `\dfrac` (never `\tfrac`).
- No chained equations (`1+1=2<3` is two rows: `1 + 1 = 2` and a "not more than 2" tag).
- Answer reveals (sol1-reveal L2, variant-answer L5): chime at the END of the line, strong motion beat.
- Trap cards use error red `#ef4343`; correct count success `#21c45d`; flat "triangles" drawn as a red straight segment.
- Say/show "a perimeter of four" fully: a "P = 4" cell is fine, never a bare "4" that could read as the answer.

## Shared visuals
- **Perimeter strip:** 20 rounded cells labelled 1…20 across the top (x 120–1800, y ≈ 140, cell ~76 px). Under each cell a
  small count badge appears when that perimeter is settled: grey "0", green "1", purple "2+" (for 7, 9, 10, 11, ladder).
- **Triangle drawer:** `Tri(a,b,c)` drawn from its true sides (law of cosines), base = longest side, labels on each side
  in Nunito ≥ 48 px. Flat case (a+b=c) = a red segment with the two short pieces folded onto it.
- **String loop (intro + sign-off):** a closed loop with whole-inch tick marks (7 or 8 ticks) that morphs into triangles.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a string loop with 7 ticks, label "7 inches", name tag "Jules". On "two whole-inch triangles" it snaps into
1,3,3 then 2,2,3 (both stay side by side, purple "2"). On "Add an inch" an 8th tick is added; it snaps into 2,3,3 only,
with a big "fewer?!" pop. Numbers: 7, 1, 3, 3, 2, 2, 3, 8. No 4 anywhere.

### question, 4 lines
Full prompt card + the five choice chips (A 2 … E 6) appear at the START of L1 ("Hi, I'm Vantee."), so the whole question
and choice row are on screen by ~8 s. Intro triangles shrink to a corner.
- L2: highlight "from 1 to 20" and "perimeter n"; the perimeter strip 1–20 fades in above the card. Numbers: 1, 20.
- L3: highlight "exactly one triangle" and "whole-number side lengths".
- L4: chips pulse one by one as said: 2, 3, 4, 5, 6.

### asked, 2 lines
- L1: three badge examples next to the strip: "0 → no", "1 → ✓", "2 → no" (generic, no perimeter attached). Numbers: 0, 2.
- L2: Tri(2,2,3) and its rotated copy labelled 3,2,2, with "=" between them. Numbers: 2, 2, 3.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>` over the question card + chips, calm.

### sol1-rule (chapter "Solution 1: list, then climb the ladder"), 3 lines
- L1: rule card "short + short > longest" with two short sticks swinging up to meet over a long stick.
- L2: sticks 1, 1, 2: they meet only lying flat → red segment, tag "tie = flat". Numbers: 1, 1, 2.
- L3: rule row "longest < 1/2 × perimeter". No new numbers.

### sol1-list, 8 lines
Strip at top; under it a work area where each perimeter's triangles are drawn as it's said, then its badge drops into the
strip cell. Clear the work area per line.
- L1: cells 1 and 2 get grey "0"; Tri(1,1,1) → cell 3 green "1". Numbers: 1, 2, 3, 1, 1, 1.
- L2: red flat 1,1,2 → cell 4 grey "0". Numbers: (perimeter of) 4, 1, 1, 2.
- L3: Tri(1,2,2); red flat-fail 1,1,3 (short sides can't reach) → cell 5 green "1". Numbers: 5, 1, 2, 2, 1, 1, 3.
- L4: row "longest < 3"; Tri(2,2,2) → cell 6 green "1". Numbers: 6, 3, 2, 2, 2.
- L5: row "longest = 3"; Tri(1,3,3), Tri(2,2,3) → cell 7 purple "2". Numbers: 7, 3, 1, 3, 3, 2, 2, 3.
- L6: Tri(2,3,3) → cell 8 green "1". Numbers: 8, 3, 2, 3, 3.
- L7: two small triangles each for 9 (1,4,4 / 2,3,4) and 10 (2,4,4 / 3,3,4) → cells 9, 10 purple "2+".
- L8: 1,5,5 / 3,4,4 → cell 11 purple "2+". Tag "at least two" (9 really has 3, 11 has 4: say "2+", never "2").

### sol1-ladder, 6 lines (the aha: strongest visual of the video)
- L1: Tri(1,3,3) center; "+1" bubbles appear on each side.
- L2: it grows into Tri(2,4,4); row `perimeter: +1 +1 +1 = +3`. Numbers: 1, 3, 3, 2, 4, 4, 3 (don't show 7 or 10 here:
  they aren't said on this line).
- L3: two rows: "short sides: +1 +1 = +2", "longest: +1". Tag "still closes". Numbers: 2, 1.
- L4: on the strip, a "+3" hop arc from 7 to 10 with the note "at least as many". No new numbers.
- L5: hop arcs 7→10→13→16→19, then 9→12→15→18; each landed cell turns purple "2+" as it's said.
- L6: hops 11→14→17→20; then all cells 9–20 glow purple; label "every perimeter past 8: 2+".

### sol1-reveal, 2 lines
- L1: cells 3, 5, 6, 8 pulse green (the only green cells). Numbers: 3, 5, 6, 8. Don't show a count.
- L2: big "4" badge, C chip turns green with ✓ (chime at line end). Numbers: 4.

### sol2 (chapter "Solution 2: two recipes"), 5 lines
Two recipe cards side by side, "Recipe 1" (teal `#0cc281`) / "Recipe 2" (purple `#7b61ff`).
- L1: odd card "15": Tri(1,7,7) in teal; one unit block slides from a 7 to the 1 → Tri(2,6,7) in purple.
  Numbers: 15, 1, 7, 7, 2, 6, 7.
- L2: even card "16": Tri(2,7,7) → move a unit → Tri(3,6,7). Numbers: 16, 2, 7, 7, 3, 6, 7.
- L3: on the strip, cells 7 and 9–20 get a teal+purple double tick. Numbers: 7, 9.
- L4: card "8": 2,3,3 (teal) and 3,2,3 (purple) slide on top of each other and merge into one (collide flash). Then a
  small card "5": 1,2,2 and 2,1,2 merge too. Numbers: 8, 2, 3, 3, 3, 2, 3, 5.
- L5: "When to use it" pill: "a list that could go on forever". No numbers.

### traps (chapter "Common traps"), 6 lines
One red trap card per wrong choice, headed by its chip.
- L1–L2 (D 5): flat 1,1,2 drawn as a "triangle" with a red ✗; row `1 + 1 = 2` and tag "a tie, not more" (no strike on the
  true sum). Numbers L1: 5, 1, 1, 2, 4. L2: 1, 1, 2, 4.
- L3–L4 (B 3): "flat counts" card. L4: cell 4 flips to green; cells 6 and 8 each gain a red flat segment (1,2,3 at 6;
  2,2,4 at 8) and turn purple "2". Numbers L3: 3. L4: 4, 6, 1, 2, 3, 8, 2, 2, 4.
- L5 (A 2): Tri(1,1,1) and Tri(2,2,2) greyed out ("skipped"), cells 3 and 6 drop out. Numbers: 2, 1, 1, 1, 2, 2, 2.
- L6 (E 6): strip with cells 9–20 purple "2+". Numbers: 6, 8, 2.
(verify.py checks every story: flat-allowed gives perimeters 3, 4, 5; skipping equilateral gives 5, 8.)

### variant (chapter "Your turn: all sides different"), 2 lines
Card: "All three sides different. Perimeters 1 to 12: how many have exactly one such triangle?" and a 12-cell strip.
Numbers: 1, 12. No choices.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "All sides different: the answer"), 5 lines
- L1: cells 1–8 grey "0"; row "longest ≤ 3"; red flat 1,2,3. Numbers: 8, 3, 1, 2, 3.
- L2: Tri(2,3,4) → cell 9 green; row `2 + 3 + 4 = 9` → cell 10 grey "0". Numbers: 9, 2, 3, 4, 10.
- L3: Tri(2,4,5) → cell 11 green; Tri(3,4,5) with a right-angle mark → cell 12 green. Numbers: 11, 2, 4, 5, 12, 3, 4, 5.
- L4: cells 9, 11, 12 pulse (no count). Numbers: 9, 11, 12.
- L5: big "3" badge, chime at line end. Numbers: 3.

### recap (chapter "Recap"), 2 lines
- L1: card "Longest side < half the perimeter. A flat tie never counts." Numbers: none beyond the word "half".
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Tie a loop of string tonight and test a few perimeters yourself. Happy tinkering!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Bigger Loop, Fewer?"**. Figure: the string loop "7" with two triangles (1,3,3 and
2,2,3) beside a loop "8" with a single "?" triangle outline. Never 4, no choice row, no 3/5/6/8 list.

## Titles (5 title + thumb pairs)
1. `Perimeters 1 to 20: Exactly One Triangle? | AMC 8 Geometry` (58) + "Bigger Loop, Fewer?" ← picked
2. `Longer Loop, Fewer Triangles? | AMC 8 Geometry` (46) + "Perimeter 1 to 20?"
3. `Exactly One Triangle: Which Perimeters? | AMC 8 Geometry` (56) + "7 Makes Two. 8?"
4. `Perimeter 7 Makes 2 Triangles. 8 Makes Fewer? | AMC 8 Geometry` (62, too long)
5. `Whole-Number Sides, Perimeter Up to 20 | AMC 8 Geometry` (56) + "Just One Shape?"
Pick 1: it carries the search words (perimeter, triangle, AMC 8) and states the whole puzzle; the thumb adds the surprise.
Runner-up 2 is more clicky but hides what's asked.

## meta.json
Written: `videos/2026-12-21-only-one-triangle/meta.json` (title 1, description, pinned_comment, `"mp4": "pending"`).
