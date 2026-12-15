# Build brief: 2026-12-15-ban-double-plus-one

AMC 10-style explainer, question `amc_practice_amc10_mixed_template:c2-049` (difficulty 5). Answer **65** (choice D,
index 3). Variant (same rule on 1 to 60) answer **39**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on, plus `captions` overrides (digits for "one", "2k + 1"). Line numbers below
are 1-based within each scene (`at()` is 0-indexed). Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

Near-twins (same topic, different problem): `2026-12-01-gaps-five-eight` (loops + 13-hour clock) and
`2026-11-07-no-double-triple` (largest subset of 1–100 with no double/triple, chessboard grid). **Keep visuals different**:
no loops, no clock, no grid/chessboard; this video is a family tree + range strips.

Bank prompt (verbatim on the question card): "What is the largest number of elements in a set \(S\) of numbers from
\(\{1,2,\dots,100\}\) such that whenever \(k\) is in \(S\), neither \(2k\) nor \(2k+1\) is in \(S\)?"
Choices (in this order): A 50, B 58, C 64, D 65, E 66.

Hook pattern: **number prompt** ("Call a size!"), no "guess", no size claim, names no method. Character: Lysander (only
in intro + question L2; the card keeps the bank's wording).

## Global rules
- **No tree before sol1-tree L1.** intro / question / asked / try1 show NO tree, no "parent/child" words, no rows, no
  ranges like 51–100. Pre-pause figure = a plain number strip 1…100 (see below) with one ban example (7 → 14, 15).
- Nothing from the rounds before the pause. In sol1-rounds each item first appears on the line that says it: 50 on L1,
  25–50 on L2, 13–24 on L3, 12 / 6–12 on L4, 3-is-free on L5, "3, 4, 5" + 1–2 on L6, `50 + 12 + 3 =` (empty box) on L7,
  and 65 / ✓ on D only on L8. 35 pairs only in sol2 L4.
- Never show the variant's answer 39, or its rounds/ranges, before variant-answer. Variant card + try2: question only.
- Shown == said: numbers per line listed below are the full set of NEW numbers for that line.
- Every spoken result stays on screen ≥ 2 s.
- Numbers ≥ 48 px, KaTeX ≥ 56 px. Write `2k` and `2k + 1` in KaTeX; `k` italic. Use `\dfrac` if any fraction (none planned).
- No chained equations on screen: `50 + 12 + 3 = 65` is one equation; never `… = 65 + 0 …`.
- Answer reveals (sol1-rounds L8, variant-answer L4): chime at the END of the reveal line; strong motion beat on L8.
- Traps in error red `#ef4343`; taken numbers / correct in success `#21c45d`; crossed-out numbers grey with a red X.
- **No scaled figure**: there are no lengths or areas; the tree and range strips are schematic. The 51–100 block may be
  wider than 13–24, but don't draw blocks proportional to their counts before the pause (no blocks before the pause at all).

## TTS notes
- "two k" / "two k plus one": if `--check` hears "to k", "2 K" spelled oddly or drops the k, reword minimally to
  "two times k" / "two times k, plus one" and list the change.
- A lone "S" ("is in S", "the largest size S can have") may be heard as "is"/"as": if so, say "the set S" and list it.
- "Lysander" (li-SAN-der): if `--check` mishears it, re-roll; don't change the name.

## Shared visual A: the number strip (pre-pause)
One row of number chips with ellipses: `1 2 3 … 7 … 14 15 … 99 100` (chips 72 px, numbers ≥ 48 px, x 160–1760,
y ≈ 760). The question card sits above it.

## Shared visual B: the family tree (sol1 onward)
Tree node numbers are figure labels, exempt from "shown == said" (like axis labels), but they fade in after "and so on"
(sol1-tree L2), never before. Binary tree, node = circle 64 px with the number at ≥ 40 px inside (top rows) — show rows 1 (1), 2 (2–3), 3 (4–7),
4 (8–15) as real nodes, centered at x 960: row y = 170, 280, 390, 500; row spacing x halves each row (row 4 spacing 110 px,
x from 575 to 1345). Below row 4, rows 5–7 are drawn as three labelled range bars (not nodes): `16–31`, `32–63`,
`64–100` (y 610, 690, 770), with thin fan lines from row 4. Edges: k to 2k and 2k+1. Use it as a schematic: children of k
always directly below k.

## Shared visual C: the range ladder (rounds)
A vertical ladder of range chips (right half, x ≈ 1100–1800). It STARTS as two chips only: `1–50` (top) and `51–100`
(bottom). Each new range splits off the top block on the line that names it (L2: `1–50` → `1–24` + `25–50`; L4:
`1–24` → `1–5` + `6–12` + `13–24`, with 13–24 already split on L3; L6: `1–5` → `1–2` + `3–5`). Never show a range
before its line. Taken ranges turn green with a count badge, crossed-out ranges grey with a red X. Left half: running total.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the number strip (visual A), big, with a name tag "Lysander" and a pill "Call a size!" fading in on those
words. A big "S = { ? }" bracket above the strip. Numbers on screen: 1, 100 only.
The full question card AND the choice row must be on screen by ~8 s (they come in on question L1).

### question, 6 lines
Strip slides down / shrinks; prompt card (verbatim KaTeX) at top, choice row (A 50 … E 66) under it, both appearing on L1.
- L2: highlight "set S of numbers from {1, 2, …, 100}". Numbers: 1, 100.
- L3: highlight "whenever k is in S, neither 2k nor 2k + 1". Numbers: 2 (in 2k, 2k + 1), 1.
- L4: highlight "largest number of elements".
- L5: chips A 50, B 58, C 64 pulse as said. L6: chips D 65, E 66 pulse.

### asked, 2 lines
Number strip with 7 highlighted green.
- L1: chip 7 green, two arrows from 7 to chips 14 and 15, which get red X. No equations (their 2 and 1 aren't said).
  Numbers: 7, 14, 15.
- L2: swap: 14 green, 7 red X (arrow pointing back). A goal pill "S as big as possible". Numbers: 14, 7.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row visible.

### sol1-tree (chapter "Solution 1: a family tree"), 4 lines
- L1: tree (visual B) grows from the top node; a caption box "k → children 2k and 2k + 1". Numbers: 2, 1 (in formula).
- L2: nodes 1, then 2 and 3, then 4 and 5 pop in as said; the rest of rows 3–4 and the range bars fade in after
  "and so on". Numbers: 1, 2, 3, 4, 5.
- L3: one parent–child edge (e.g. 7–14) glows red: "never a number and its own parent". No new numbers.
- L4: the bottom bar `64–100` and part of `32–63` restyle into a highlighted band labelled `51–100` with a note
  "children > 100: none". Numbers: 51, 100.

### sol1-swap, 2 lines
Small inset: parent P (green, in S) above childless child C (grey).
- L1: C's only edge goes to P; then P and C swap colors (P grey, C green). No numbers.
- L2: a tick badge "same size, still legal" and a pill "take every childless number". No numbers.

### sol1-rounds, 8 lines
Switch to the range ladder (visual C); keep a mini tree top-left (optional).
- L1: `51–100` turns green, badge `50`. Numbers: 51, 100, 50.
- L2: `25–50` gets a red X, grey. Numbers: 25, 50.
- L3: "left: 1–24" bracket over the remaining chips (`1–2`, `3–5`, `6–12`, `13–24`); `13–24` glows. Numbers: 1, 24, 13.
- L4: `13–24` green, badge `12`; `6–12` red X. Numbers: 13, 24, 12, 6.
- L5: "left: 1–5"; mini tree of 1–7: nodes 6 and 7 grey X under 3, so 3 glows. Numbers: 1, 5, 6, 7, 3.
- L6: `3–5` green, badge `3` (the count; the chip text is "3, 4, 5"); `1–2` red X. "nothing left" tick. Numbers: 3, 4, 5, 1, 2.
- L7: total row `50 + 12 + 3 =` with an empty answer box. Numbers: 50, 12, 3.
- L8: box fills `65`; chip D in the choice row turns green with ✓ (strong beat, chime at line end). Numbers: 65.

### sol2 (chapter "Solution 2: pair them up"), 7 lines
Ladder stays; now each crossed-out range is linked to a taken range by a pairing bracket.
- L1: a big "65" with a "beat it?" question mark. Numbers: 65.
- L2: arrows from each grey range down to the green range it was crossed out for. No numbers.
- L3: two example pairs as linked node chips, parent above child: `25 — 51`, `50 — 100`, then a faint "…" for the rest
  and a tag "parent + child". No equations (their 2 and 1 aren't said). Numbers: 25, 51, 50, 100.
- L4: counts by the grey ranges: `26`, `7`, `2`; row `26 + 7 + 2 = 35 pairs`. Numbers: 26, 7, 2, 35. (Round labels 1–3.)
- L5: card "at most 1 from each pair"; row `35 pairs → 70 numbers`. Numbers: 35, 70.
- L6: row `100 − 70 = 30` is NOT said: show only "the other 30" tag on the unpaired green numbers, then
  `35 + 30 = 65` and a "our set: 65 ✓" badge. Numbers: 30, 35, 65.
- L7: "When to use it" pill: "to prove nobody can do better". No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by the choice letter + value; voiced card full opacity, others dimmed.
- L1 (A 50): ladder with only `51–100` green. Numbers: 50, 51, 100.
- L2: `1–24` bracket with a "+15 still fits" tag in green. Numbers: 1, 24, 15.
- L3 (B 58): the tree (visual B) with rows 1, 3, 5, 7 shaded (every other row from the top). Numbers: 58.
- L4: row labels `1`, `4–7`, `16–31`, `64–100`, then row `1 + 4 + 16 + 37 = 58`. Numbers: 1, 4, 7, 16, 31, 64, 100, 37
  (58 already shown).
- L5: bottom row bar `64–100: 37` next to `51–100: 50`. Numbers: 37, 50.
- L6 (C 64): ladder with round 3 showing only 4 and 5 green, 3 left grey with a "?" (it was free); row
  `50 + 12 + 2 = 64`. Numbers: 64, 4, 5, 3, 50, 12, 2.
- L7 (E 66): range chip `13–25` green (one too long). Numbers: 66, 13, 25.
- L8: link 25 → 51 glows red; equation `2 × 25 + 1 = 51`; 25 gets red X. Numbers: 51, 2, 25, 1.

### variant (chapter "Your turn: a variant"), 1 line
Card: "Same rule: whenever k is in S, 2k and 2k + 1 are not. Numbers 1 to 60. Largest S?" Numbers: 1, 60. No ladder.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "The variant: the answer"), 4 lines
Fresh range ladder, same splitting rule: starts as `1–30` + `31–60`; L1 splits `15–30` off; L2 splits `1–14` into
`1–3`, `4–7`, `8–14`; L3 splits `1–3` into `1` and `2–3`. No range before its line.
- L1: `31–60` green badge `30`; `15–30` red X. Numbers: 31, 60, 30, 15.
- L2: "left: 1–14"; `8–14` green badge `7`; `4–7` red X. Numbers: 1, 14, 8, 7, 4.
- L3: `2–3` green (2 and 3), `1` red X; row `30 + 7 + 2 =` with empty box. Numbers: 2, 3, 1, 30, 7.
- L4: box fills `39`, green badge (chime at line end). Numbers: 39.

### recap (chapter "Recap"), 2 lines
- L1: card "Take every number with no children → cross out their parents → repeat." No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Happy climbing!" />` (sign-off line: "Sketch a number tree tonight and
  pick it from the bottom. Happy climbing!").

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 10 Practice". Hook at 96 px: **"1 to 100. Your Max?"** (doesn't repeat the title's words). Figure: the top of
the family tree (1; 2, 3; 4–7) with `k → 2k, 2k + 1` edges, a few nodes green and their children red X. Never 65, no
choice row, no ranges like 51–100, no counts.

## Title / thumb pairs (picked #1)
1. "Ban 2k and 2k+1: How Big Can the Set Get? | AMC 10 Counting" (59) + "1 to 100. Your Max?"
2. "1 to 100, Never k With 2k or 2k+1 | AMC 10 Counting" (51) + "Biggest Set?"
3. "Lysander Bans 2k and 2k+1: Max Set? | AMC 10 Counting" (53) + "Pick the Most"
4. "Keep k, Lose 2k and 2k+1: How Many Fit? | AMC 10 Counting" (57) + "Fill It Up?"
5. "No k Next to 2k or 2k+1: Biggest Set? | AMC 10 Counting" (55) + "Max Size?"
#1 beats #2: the "Ban …: How big" hook is a clear puzzle promise and keeps "set" + "2k+1" (search words) while the thumb
supplies the range; #2 has no question in it. Queries: "AMC 10 largest set no k 2k", "largest subset 1 to 100 2k 2k+1".
