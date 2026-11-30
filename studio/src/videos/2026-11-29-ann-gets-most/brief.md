# Build brief: 2026-11-29-ann-gets-most

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-618` (difficulty 5). Answer **63** (second
choice, index 1, "Choice B"). Variant (same four kids, 8 candies, Ann more than each other) answer **35**.
`narration.json` (50 lines, at the limit: don't add lines) and `verify.py` are the contract: don't change maths or meaning
(reword only for TTS, and list every reworded line). `caption_digits` is on. Line numbers below are 1-based within each
scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No figure.** The bank has no SVG. Counting video: visuals are four kid cards, candy dots, a case table built line by
line, and pattern rows. No lengths or areas, so there is no off-scale concern. **But** before the pause (intro, question,
asked, try1) the candies are ONE pile of 10 in the middle and the four kid cards are EMPTY: never draw a split (any split
on screen hints that Ann needs at least 4, or the case structure).

Bank prompt (verbatim on the question card): "Ann, Ben, Cy and Dee share \(10\) identical candies. A kid may get none. In
how many ways can they share the candies so that Ann gets more than each of the other three?"
Choices (in this order, lettered A–E): 48, 63, 66, 72, 286.

Hook pattern: **real-world setup** ("Ten candies, four kids, and Ann wants more than anyone else. How many ways?"). No size
claim, no choice ruled out, no method named.

## INITIALS COLLISION (hard rule)
Ann / Ben / Cy / Dee start with A / B / C / D, same as the choice letters. Never abbreviate the kids to initials anywhere
(table headers, chips, cards, equations): always the full name, or the name under a small kid icon. Choice letters appear
only on the choice row.

## Shared visual: the kid cards
Four cards in a row, each a rounded card with a simple kid icon and the full name: **Ann** (highlighted, primary
`#0cc281` border and a small crown icon) then Ben, Cy, Dee (neutral grey border). Candy = round dots in warm colours
(~28 px). Reuse the row scaled ~0.55 at the top of the stage (y ≈ 130) in every solution scene; each card shows its
current amount as a big number (≥ 48 px) when a split is being discussed.

## TTS notes
- "Cy" must sound like "sigh". If `--check` hears "see"/"C", write "Cy" → keep, and if it persists, reword minimally
  (list the change). Never start a line with a bare letter.
- Pattern lists ("Three, three, zero. Three, two, one.") must keep every number; if a number drops, give it a noun
  ("the pattern three, three, zero").

## Global rules
- Never show 63, a ✓ on the 63 chip, or the case-total row before sol1-total L2. The per-case counts appear only on the
  line that says them (10 for Ann = 4 first in sol1-four L4; 18 for Ann = 5 in sol1-five L2).
- Never show the variant's answer 35, or its case counts 3 / 12, before variant-answer. The variant and try2 cards show
  only the variant question (no choices).
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row.
- No Σ, no binomials, no "stars and bars" label. Write "+", "−", "×" and words.
- Answer reveals (sol1-total L2, variant-answer L6): chime at the END of the line, strong motion beat (shotcraft card).
- Trap cards use error red `#ef4343`; correct counts use success `#21c45d`; ties are marked with an amber `=` badge.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the four kid cards (scale 1, y ≈ 560) and a pile of 10 candies above them, center (y ≈ 280). Ann's crown pulses
once with a "?" over it. Numbers on screen: 10, 4 (as "10 candies", "4 kids" labels). No split.

### question, 4 lines
Kid row slides down/scales to 0.6; the full prompt card appears at L1 start ("Hi, I'm Vantee.", ~4 s) **together with the
choice row** (A 48, B 63, C 66, D 72, E 286), so the full question and choices are on screen by ~5–8 s.
- L2: highlight "Ann, Ben, Cy and Dee" and "10 identical candies".
- L3: highlight "A kid may get none" and "more than each of the other three".
- L4: each choice chip pulses as it's said: 48, 63, 66, 72, 286.

### asked, 2 lines
Right panel "What we know".
- L1: row "Identical candies: only the AMOUNTS matter" (no example split). No numbers.
- L2: three rows "Ann > Ben", "Ann > Cy", "Ann > Dee", then an amber tag "a tie with Ann doesn't count". No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible, calm.

### sol1-ann (chapter "Solution 1: one case for each amount Ann gets"), 3 lines
Kid row at top.
- L1: an empty case table appears on the left: header "Ann gets" | "ways". No numbers.
- L2: kid cards show Ann 3, Ben 2, Cy 2, Dee 2 (max fill); row `3 + 2 + 2 + 2 = 9` with a red tag "9 < 10, not enough".
  Numbers: 3, 2, 9.
- L3: the table's "Ann gets" column fills 4, 5, 6, 7, 8, 9, 10 (one per number spoken); a small note "fewer than 3: even
  worse". Numbers: 3, 4–10.

### sol1-share, 3 lines
Mini-panel on the right: "Ben, Cy, Dee share what's left".
- L1: "3 left" chip; Ben's card cycles 0, 1, 2, 3. Numbers: 3, 0, 1, 2.
- L2: rows "Ben 0 → Cy & Dee split 3: 4 ways", then "Ben 1: 3", "Ben 2: 2", "Ben 3: 1" stepping in, then
  `4 + 3 + 2 + 1 = 10`. Numbers: 0, 3, 4, 2, 1, 10.
- L3: a lookup strip "left: 0 1 2 3 4 5 6" over "ways: 1 3 6 10 15 21 28", filling left to right. Keep this strip
  visible (small, bottom-right) through sol1-four. Numbers: 0, 6, 1, 3, 6, 10, 15, 21, 28.

### sol1-big, 3 lines
- L1: table rows 10, 9, 8, 7 light up with "left" chips 0, 1, 2, 3. Numbers: 10, 9, 8, 7, 0, 1, 2, 3.
- L2: their "ways" cells fill 1, 3, 6, 10 (green), each pulled from the lookup strip. Numbers: 1, 3, 6, 10.
- L3: row 6: "left 4", tag "nobody reaches 6", ways 15. Numbers: 6, 4, 15.

### sol1-five, 2 lines
- L1: row 5: "left 5", ways 21 (grey, provisional). Then the kid row shows Ann 5, Ben 5, Cy 0, Dee 0 with an amber
  `=` badge between Ann and Ben. Numbers: 5, 21.
- L2: three mini splits (5,0,0), (0,5,0), (0,0,5) under Ben / Cy / Dee, each with the `=` badge; row `21 − 3 = 18`; the
  cell becomes 18 (green). Numbers: 3, 21, 18.

### sol1-four, 4 lines
- L1: row 4: "left 6", ways 28 (grey). Tag "a kid with 4 or more = trouble". Numbers: 4, 6, 28.
- L2: Ben's card gets 4 candies (outlined "given first"); the last 2 candies hop among Ben, Cy, Dee; row
  "Ben ≥ 4: 6 ways" (6 from the lookup strip at "left 2"). Numbers: 4, 2, 3, 6.
- L3: a struck mini-pair "Ben 4 + Cy 4 = 8 > 6" (a strike on the inequality pair, it's an impossible case); then row
  `3 × 6 = 18` with "bad ways" in red. Numbers: 4, 8, 3, 6, 18.
- L4: row `28 − 18 = 10`; the cell becomes 10 (green). Numbers: 28, 18, 10.

### sol1-total, 2 lines
- L1: the ways column (10, 18, 15, 10, 6, 3, 1) highlights cell by cell as spoken, building the row
  `10 + 18 + 15 + 10 + 6 + 3 + 1` with no total yet. Numbers: 7, 10, 18, 15, 6, 3, 1.
- L2: `= 63`; the 63 chip (Choice B) in the choice row turns green with a ✓. Strong beat, chime at line end. Numbers: 63.

### sol2 (chapter "Solution 2: list the patterns"), 6 lines
Two columns: "Ann gets 4 (others share 6, each ≤ 3)" left, "Ann gets 5 (others share 5, each ≤ 4)" right. Each pattern
is a row of three candy-count chips (largest first) plus an "orders" badge.
- L1: column headers fade in. Numbers: 4, 5.
- L2: left column: patterns 3-3-0, 3-2-1, 2-2-2 appear one per spoken pattern. Numbers: 4, 6, 3, 3, 0, 2, 1, 2.
- L3: badges "3 orders", "6 orders", "1 order"; for 3-3-0 briefly fan its 3 orders onto Ben/Cy/Dee mini-cards. Then
  `3 + 6 + 1 = 10` and a green check "= 10 ✓" next to the sol1 value. Numbers: 3, 6, 1, 10.
- L4: right column: 4-1-0 and 3-2-0, badges "6 orders" each. Numbers: 5, 4, 1, 0, 3, 2, 6.
- L5: 3-1-1 and 2-2-1, badges "3 orders" each; row `6 + 6 + 3 + 3 = 18`, green "matches ✓". Numbers: 3, 1, 2, 6, 18.
- L6: "When to use it" pill: "Only a few candies left → a short list shows every way." No numbers.

### traps (chapter "Common traps"), 7 lines
One red trap card per wrong choice, headed by its value; voiced card full opacity, others dimmed.
- L1 (286): card "no rule for Ann: every way to share 10" with `286`. Numbers: 286, 10.
- L2–L3 (66): L2 mini-split Ann 5, one kid 5, amber `=` badges ×3. Numbers: 66, 5. L3 row `63 + 3 = 66`, then a red
  "tie ≠ more" stamp and strike the `63 + 3 = 66` row (it's the trap total). Numbers: 3, 63, 66.
- L4–L5 (72): L4 Ann 4 card, "remove only kids with 5 or 6". Numbers: 72, 4, 5, 6. L5 mini-split Ann 4, Ben 4 with `=`
  badge; "3 ways per kid × 3 kids = 9"; row `63 + 9 = 72`, struck. Numbers: 4, 3, 9, 63.
- L6–L7 (48): L6 card "Ann ≥ everyone + 2?" Numbers: 48, 2. L7 Ann 4 vs Ben 3 with green ">" badge, tag "1 more is
  enough"; strike the "+ 2" rule. Numbers: 4, 3.
(verify.py simulates each wrong rule: 286 = all splits; 66 = ties kept only at Ann = 5; 72 = exactly-4 kids kept at
Ann = 4; 48 = Ann ≥ max + 2.)

### variant (chapter "Your turn: eight candies"), 2 lines
Kid cards with a pile of 8 candies, no split. L1: "8 identical candies, a kid may get none". L2: "Ann > each of the other
three. How many ways?" Numbers: 4, 8. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Eight candies: the answer"), 6 lines
A new case table "Ann gets | ways".
- L1: kid cards Ann 2, others 1 each; row `2 + 1 + 1 + 1 = 5` (say "two plus three": show `2 + 3 = 5` under it); red
  "5 < 8"; table column fills 3–8. Numbers: 2, 1, 3, 5, 8.
- L2: row 3: "left 5, each ≤ 2" → pattern 2-2-1, "3 orders", cell 3. Numbers: 3, 5, 2, 1.
- L3: row 4: "left 4", `15 − 3 = 12`, with a mini Ann 4 / one kid 4 `=` badge; cell 12. Numbers: 4, 15, 3, 12.
- L4: rows 5, 6, 7, 8 fill 10, 6, 3, 1 with tag "nobody catches Ann". Numbers: 5, 6, 7, 8, 10, 3, 1.
- L5: row `3 + 12 + 10 + 6 + 3 + 1` (no total). Numbers: 3, 12, 10, 6, 1.
- L6: `= 35`, green badge "35 ways" (chime at line end). Numbers: 35.

### recap (chapter "Recap"), 3 lines
- L1: card "Fix Ann's amount → count how the others share the rest, each below Ann." No numbers.
- L2: card "Watch for ties: a kid who matches Ann → take those ways out" with the amber `=` badge. No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="Keep counting!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Beat All Three?"**. Figure: the four kid cards big, Ann's card raised with the
crown and a "?" over her empty plate, a pile of 10 candies above. Never 63, no choice row, no split, no case table.

## Title + thumb pairs
1. `Ann Wants the Most Candy: How Many Ways? | AMC 8 Counting` (57) + "Beat All Three?" **← picked**
2. `No Ties Allowed: Ann Gets the Most Candy | AMC 8 Counting` (57) + "How Many Ways?"
3. `Guess First: Can Ann Out-Candy All Three? | AMC 8 Counting` (58) + "More Than Each?"
4. `Share 10 Candies So Ann Wins: How Many Ways? | AMC 8 Counting` (61, too long) + "Ann Wins?"
5. `Ann Must Get More Than Everyone. How Many Ways? | AMC 8 Counting` (64, too long) + "Top Share?"
Why 1 beat 2: 1 is the puzzle in kid words with a name from the problem; 2's "No Ties" spotlights the trap story before the
viewer has met the question, and 1 avoids the "10 Candies, 4 Kids" shape of `2026-11-16-candies-one-to-five`.
Query test: "AMC 8 counting candies problem", "share identical candies more than others" → "candy/candies", "AMC 8
Counting", "share", "identical candies", "more than each" are in the title or description lines 1–3.

## meta.json
Written to `videos/2026-11-29-ann-gets-most/meta.json` (no chapters yet: add the tts.py chapter lines after the kid lines,
then a blank line and "Sound effects: Freesound (CC0)." if SFX are used, like `2026-11-19-2a3b4c-by-9`).
