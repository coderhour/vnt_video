# Build brief: 2026-12-15-chairs-fill-at-random

AMC 10-style app-first explainer, question `amc_practice_amc10_counting_template:c5-127` (difficulty 5; the bank file is
"counting" but the concept is expected value / probability). Answer **26/9 = Choice D (index 3)**. Variant (8 chairs around a
round table, same rule) answer **52/15**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides that write every fraction as `a/b`. Line numbers
below are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on 1920×1080 (y down). Stage above y ≈ 860.

Near-twin (same topic only, NOT the same problem): `2026-11-30-four-couples-apart` (couples apart, inclusion-exclusion),
`2026-12-01-reseat-not-next-door` and `2026-12-01-chairs-beside-someone` (chair rows). Keep visuals different: no glued
blocks, no ×-counters, no chosen/empty pattern grids like those.

Bank prompt (verbatim on the question card): "Six chairs stand in a row. Kids come in one at a time. Each kid picks at random
an empty chair that is not next to a taken chair, as long as such a chair exists. When there is none left, no more kids sit.
What is the expected number of kids who sit?"
Choices (in this order, as `\dfrac`): A 37/15, B 5/2, C 8/3, D 26/9, E 349/105.

Hook pattern: **direct challenge to the viewer** (plain question): "Hazel's rule: nobody sits beside anybody. Could you
predict the average number seated?" Hazel is only a name for the room's rule (small label "Hazel's rule" over the chairs);
she is not in the question card. No size claim, no method named, no comparison.

## Scale
No lengths anywhere: the figure is a row of chairs, so there is no to-scale concern. Draw six identical chairs, evenly spaced.

## Shared visual: the chair row
Six chair icons (simple seat + back, rounded, grey #cfd6dd outline on white), centered, each ~150 px wide, gap 40 px,
numbered 1–6 underneath (48 px). States:
- **taken**: a kid token sits on it (round head + body in primary `#0cc281`);
- **blocked**: chair greys out with a soft red `#ef4343` "×" badge on the seat (neighbor of a taken chair);
- **free**: normal, with a faint green glow when we're asking "where can the next kid go?".
Reuse it at scale 0.6 at the top of the stage (y ≈ 150) in every solution scene. Small rows (rows of 1–5 chairs, sol2) use
the same icon at scale 0.45. Round table (variant): 8 chairs on a circle, radius ~230 px, centered.
Never tween a kid sliding between chairs: kids appear (pop/fade) on a chair, one chair at a time.

## LETTER RULE
Choices are lettered A–E, so the expected value is NEVER written as E or E(n), and no other letter is used as a symbol.
In sol2 the on-screen label is words: "average for 4 chairs = 2", "row of 3 → 5/3".

## Global rules
- **Before the try1 pause:** never play a run to its end (no 1-3-5 or 2-5 final layouts), never show "2 or 3", "at most 3",
  "1/9", "8/9", 26/9 highlighted, or any ✓. The intro/question may show at most ONE kid sitting with its two neighbors
  blocked (as the rule demo), nothing more.
- Never show a ✓ on Choice D or 26/9 as a result before sol1-answer L2. "1/9" first appears at sol1-two L5.
- Never show 52/15 or "1 + 37/15" before variant-answer L3/L4 (52/15 only on variant-answer L4). The variant card and try2
  show only the variant question (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line. Every spoken result stays on screen ≥ 2 s.
- Math ≥ 48 px (`\dfrac`, never `\tfrac`), KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No
  chained equations (write `2 × 1/9 + 3 × 8/9` on one row and `= 26/9` on the next row).
- Answer reveals (sol1-answer L2, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct answer uses success `#21c45d`.
- Full question card AND the choice row must be on screen by ~8 s (question L1 start at the latest).

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the chair row big (scale 1) center stage, label "Hazel's rule" (pill, secondary `#7b61ff`) above it, and under the
row the rule "Never sit next to a taken chair" (40–48 px). One kid pops onto chair 3; chairs 2 and 4 get the blocked ×. A "?"
bubble over the row on "Could you predict…". Numbers on screen: 1–6 (chair numbers) only.

### question, 6 lines
Row slides up to y ≈ 170 (scale 0.6, the one demo kid stays). The full prompt card + choice row appear on L1 (by ~5–7 s).
- L1: highlight "Six chairs stand in a row". Numbers: 6.
- L2: highlight "one at a time" and "not next to a taken chair".
- L3: highlight "expected number of kids".
- L4: chips A 37/15, B 5/2, C 8/3 pulse as read (chips already on screen since L1).
- L5: chips D 26/9, E 349/105 pulse.
- L6 "Hi, I'm Vantee.": nothing new.

### asked, 1 line
Side note under the card: "expected = average over many, many runs" with a faint stack of 3 mini chair rows labelled "run 1,
run 2, run 3…" showing only "?" counts (no layouts filled in).

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, card + choice chips visible, calm.

### sol1-endings (chapter "Solution 1: Follow the first kid"), 3 lines
Chair row at top (scale 0.6) + a big row in the middle (scale 0.85) for demos.
- L1: brackets group the chairs into neighbor pairs (1,2) (3,4) (5,6), each pair labelled "≤ 1 kid"; then kids pop on chairs
  1, 3, 5 (one at a time) and chairs 2, 4, 6 get ×. Row label "at most 3 kids". Numbers: 1, 3.
- L2: clear; kids pop on 2, then 5; chairs 1, 3, 4, 6 get ×. Label "only 2 kids". Numbers: 2, 5.
- L3: clear; one kid on chair 1, blocked 2; chairs 3–6 glow free (still free!). Then a goal pill:
  "Find: chance of only 2 kids". Keep both labels from L1/L2 as small chips "3 kids" / "2 kids" at the right.

### sol1-first, 4 lines
A probability tree grows left→right: root "first kid" with 6 branches labelled 1/6 each (chairs 1–6).
- L1: the 6 branches appear, "1/6" on each. Numbers: 1/6.
- L2: branch "chair 1" lights; mini row shows kid on 1, × on 2, chairs 3–6 boxed as "row of 4". Show the 4 next-kid spots
  quickly one at a time (3, 4, 5, 6): after each, exactly one more kid fits (draw that kid; e.g. next on 3 leaves 5, 6
  free, and one kid fills one of them, blocking the other). Leaf "3 kids". Numbers: 4, 3.
- L3: branch "chair 3": kid on 3, × on 2 and 4; chair 1 boxed "1 chair", chairs 5–6 boxed "2 chairs"; one kid in each box.
  Leaf "3 kids". Numbers: 3, 3.
- L4: branches "chair 4" and "chair 6" get "3 kids" leaves with a mirror icon (⇄) linking 4↔3 and 6↔1. Numbers: 4, 3, 6, 1.

### sol1-two, 5 lines (hold 0.5)
- L1: branch "chair 2": kid on 2, × on 1 and 3; chairs 4, 5, 6 boxed "row of 3". Numbers: 2, 4, 5, 6.
- L2: next kid pops on 5; × on 4 and 6. Leaf in red-ish amber: "only 2 kids". Numbers: 5, 2.
- L3: sub-branches under chair 2: "chair 5 → 1/3 → 2 kids" and "chair 4 or 6 → 3 kids" (show a kid on 4, then one more
  fits on 6). Don't write 2/3 (not spoken). Numbers: 1/3.
- L4: branch "chair 5" mirrors chair 2 (⇄). Row: `chance of only 2 kids = 2/6 × 1/3`. Numbers: 5, 2/6, 1/3.
- L5: next row `= 1/9`, then `chance of 3 kids = 8/9`. Numbers: 1/9, 8/9.

### sol1-answer, 2 lines (hold 1.2)
- L1: row `2 × 1/9 + 3 × 8/9` (no result yet). Numbers: 2, 1/9, 3, 8/9.
- L2: next row `= 26/9`, green box; Choice D chip gets ✓ (success green). Chime at line end.

### sol2-idea (chapter "Solution 2: Build up from small rows"), 4 lines
- L1: a long row of ~10 small chairs, a "…" tree icon looking messy, then arrow to a small-to-big ladder "1, 2, 3, 4, 5, 6 chairs".
- L2: one kid drops into the long row; neighbors ×; the chairs left of the × and right of the × split into two boxed pieces
  "left piece" / "right piece" (they slide apart a little).
- L3: in the left piece, chairs glow evenly ("each free chair equally likely"), a "fresh row" tag on each piece.
- L4: word equation (no letters): "average for the row = 1 + average for left piece + average for right piece, averaged over
  the first chair". Numbers: 1.

### sol2-table, 7 lines (hold 0.8)
Build a table on the right: "chairs | average kids". Left side shows the small row being discussed.
- L1: rows "1 | 1", "2 | 1", "4 | 2" fill in (keep a blank row for 3 between 2 and 4). Numbers: 1, 2, 1, 4, 2.
- L2: 3-chair row: middle → 1 kid; end → 2 kids; `(1 + 2 + 2) ÷ 3` then next row `= 5/3`; table "3 | 5/3". Numbers: 1, 2, 5/3.
- L3: 5-chair row, five first-pick columns, each with its leftover value under it: 5/3, 1, 2, 1, 5/3. Numbers: those.
- L4: row `1 + (5/3 + 1 + 2 + 1 + 5/3) ÷ 5`, next row `= 1 + 22/15`, next row `= 37/15`; table "5 | 37/15". Numbers: 1, 37/15.
- L5: 6-chair row, first picks 1, 3, 4, 6 each show "2". Numbers: 3, 4, 2.
- L6: first picks 2 and 5 show "5/3". Numbers: 2, 5, 3, 5/3.
- L7: row `1 + (2 + 5/3 + 2 + 2 + 5/3 + 2) ÷ 6`, next row `= 1 + 17/9`, next row `= 26/9` (green); table "6 | 26/9". Numbers: 6, 26/9.

### traps (chapter "Common traps"), 6 lines
Choice chips row at top; each trap card in red on its line.
- L1: chip A: "37/15 = 5 chairs" (point at the table row 5). Numbers: 37/15, 5, 6.
- L2: chip B: `(2 + 3) ÷ 2 = 5/2` with "as if equally likely". Numbers: 5/2, 2, 3.
- L3: two bars: "3 kids: 8/9" much taller than "2 kids: 1/9", label "8 times". Numbers: 3, 8, 2.
- L4: chip C: what-if row `2 × 1/3 + 3 × 2/3` then `= 8/3` (red, "what you'd get if…"). Spoken: 8/3, 2, 1/3. (2/3 is
  the complement of the 1/3; it may show as the matching weight.)
- L5: the tree branch "chair 2 or 5 (2/6)" lights in front of the 1/3, red "missing!" tag. Numbers: 2, 5.
- L6: chip E: "349/105 = 7 chairs", "> 3", and a 6-chair row with 3 kids + "no room for a 4th". Numbers: 7, 3, 6, 4.

### variant (chapter "Your turn"), 1 line
Card: 8 chairs around a round table (circle of chair icons), rule repeated: "Same rule. Expected number of kids?" Numbers: 8.

### try2 (pause, hold 5)
Countdown 5 over the variant card.

### variant-answer, 4 lines (hold 1.0)
- L1: one kid pops on the top chair; its two neighbors ×.
- L2: the other 5 chairs "unroll" into a straight row (fade the circle, show the row of 5) labelled `37/15` (from the table).
  Numbers: 5, 37/15.
- L3: row `1 + 37/15` (no result). Numbers: 1.
- L4: next row `= 52/15`, green. Chime at line end.

### recap (chapter "Recap"), 2 lines (hold 1.5, keeps the chapter ≥ 10 s)
- L1: key-idea card: "A random choice splits the row into smaller rows → solve the small rows first", with the mini table.
- L2: `<SignOff start={at('recap', 1, 0.1)} text="Next time chairs fill up, watch the middle seat. Happy sitting!" />`

## Packaging
Title + thumb pairs (≤ 60 chars):
1. **Kids Grab Chairs, Never Side by Side | AMC 10 Expected Value** — thumb "Room for One More?" (PICKED)
2. Six Chairs, Filled at Random | AMC 10 Expected Value — thumb "Who Gets a Seat?"
3. 6 Chairs, No Two Kids Touching | AMC 10 Expected Value — thumb "How Many Sit?"
4. Hazel's Gap Rule: How Many Kids Sit? | AMC 10 Expected Value — thumb "Mind the Gap!"
5. Random Seats With Gaps: Average Kids? | AMC 10 Expected Value — thumb "Pick a Chair"
Pick 1 beat 2: "never side by side" states the rule a kid or parent searches for; "Room for One More?" shares no title word.

Thumb (SKILL §7, `lib/Thumb.tsx` ThumbFrame): chip "AMC 10 Practice", hook "Room for One More?" at 96 px, figure = the six-chair
row big, with TWO kids seated on chairs 2 and 4 (not a final layout: chair 6 still free, softly glowing) and × on 1, 3, 5;
a "?" over chair 6. No answer, no choices, no fractions.
