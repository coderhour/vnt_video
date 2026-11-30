# Builder brief: 2026-11-19-stick-red-blue-marks

Question `amc_practice_amc8_number_theory_template:c1-334` (difficulty 5). Answer **C = 8**. Variant answer **6** (15 red parts, 9 blue parts).
`narration.json` + `verify.py` are the contract (`python3 verify.py` runs clean). Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). **50 lines.** `caption_digits: true`. Hook pattern: **real-world setup**
(a carpenter marking one stick in two colors, then sawing; it names no number, no choice, no method).

Prompt (bank): "A stick has red marks that split it into 20 equal parts and blue marks that split it into 28 equal parts. It is cut at
every mark. How many of the pieces have the shortest length?" Choices (letters fixed): A 2, B 4, C 8, D 12, E 44. The bank has no figure.

## Global rules
- Never show 8 (as a count) before `sol1-gaps` L5. Never show 6 (as an answer), 45, the 3- and 5-unit variant ruler, or "three stretches"
  before `variant-sol`. No running counter that sweeps through a choice value (2, 4, 8, 12, 44): if you tally the one-unit pieces across the
  four stretches, show `2 × 4 = 8` on L4/L5 instead of a ticker 1, 2, … 8. In `sol2` L4 the eight hits may light one by one, but with NO count
  badge until L5 (the answer was already said in Solution 1, so a badge "8" on L5 is fine).
- **Off-scale / no-measuring rule:** before the pause (`intro`, `question`, `asked`, `try1`), draw the stick with **NO marks at all**: a plain
  wooden stick, a red label "red: 20 equal parts" above it and a blue label "blue: 28 equal parts" below it, and a small saw icon. Any to-scale
  or schematic tick pattern would let a kid count the answer (or a trap) off the picture. `verify.py` notes this.
- From `sol1-ruler` on, the stick is drawn **to scale** as a 0–140 number line (e.g. x 160 → 1760, so 1 unit = 11.43 px). Red ticks
  `#ef4343`-ish would clash with traps, so use: red marks a warm red `#e5484d` (tall ticks above the stick), blue marks `#3b82f6` (ticks below
  the stick), shared marks drawn as a purple `#7b61ff` full-height tick with a dot. Traps red `#ef4343` (red border + ✗), correct `#21c45d`,
  primary `#0cc281` for highlights. Math ≥ 48 px, stage above y ≈ 860, one idea per KaTeX row, rows end before x ≈ 1880.
- One-unit pieces, when highlighted, get a bright `#0cc281` fill on the stick segment plus a callout label ("1") above, since at whole-stick
  scale they're only 11 px wide.
- No jargon on screen: no "LCM", no "mod", no "≡". Write "multiples of 7", "4 × 5 × 7 = 140".

## Scenes

### intro (L0, ≤ 8 s) — chapter "The question"
From frame 0: the plain stick (no marks), the red label "20 equal parts" and blue label "28 equal parts", a saw icon that slides along
on "saws at every mark" (it must NOT leave cut lines on the stick). No numbers other than 20 and 28 (which are in the labels already; fine).

### question
- L0: question card text row 1 "Red marks split a stick into 20 equal parts." (red label highlights).
- L1: row 2 "Blue marks split it into 28 equal parts." (blue label highlights).
- L2: row 3 "It is cut at every mark. How many pieces have the shortest length?" ("shortest" underlined primary).
- L3: choice row A 2 · B 4 · C 8 · D 12 · E 44 (`Choices`), each value appearing as it's said.
- L4: name line, no new visual. Full question on screen by ~8 s.

### asked
- L0: two chips "red spacing ≠ blue spacing" and "long and short pieces" (still NO marks on the stick).
- L1: goal card: "1) find the shortest length  2) count those pieces".

### try1 (pause, hold 5)
Question card + choices visible, `<Countdown seconds={5}>`.

### sol1-ruler — chapter "Solution 1: one shared ruler"
- L0: chip `1/20` and `1/28` with a small "messy" wobble/strike; then a ruler icon.
- L1: rows `20 = 4 × 5`, `28 = 4 × 7`.
- L2: row `4 × 5 × 7 = 140`; the stick becomes a 0–140 number line (labels 0 and 140 at the ends).
- L3: row `140 ÷ 20 = 7`; the 19 red ticks draw in left to right (at 7, 14, …, 133). Label "7 units" on the first red part.
- L4: row `140 ÷ 28 = 5`; the 27 blue ticks draw in (at 5, 10, …, 135). Label "5 units" on the first blue part.
- L5: two chips "red: multiples of 7", "blue: multiples of 5".

### sol1-stretch
- L0: the shared ticks at 35, 70, 105 turn purple with dots and labels "35", "70", "105".
- L1: four brackets under the stick, each labelled "35"; chip "3 shared marks → 4 stretches". Then the first stretch (0–35) is
  highlighted and zooms up into a big number line 0–35 (e.g. x 160 → 1760, 1 unit ≈ 45.7 px), the other three fade to ghosts.
- L2: on the zoomed stretch, blue ticks with labels 5, 10, 15, 20, 25, 30 pop in as each is said.
- L3: red ticks with labels 7, 14, 21, 28 pop in as each is said. (0 and 35 are purple ends.)

### sol1-gaps
Zoomed stretch, marks in order 0, 5, 7, 10, 14, 15, 20, 21, 25, 28, 30, 35.
- L0: gap numbers appear under each piece as said: 5, 2, 3, 4, 1, 5 (pieces 0–5, 5–7, 7–10, 10–14, 14–15, 15–20).
- L1: 1, 4, 3, 2, 5 (pieces 20–21, 21–25, 25–28, 28–30, 30–35).
- L2: chip "marks on whole numbers → every piece ≥ 1 unit".
- L3: the two "1" pieces glow primary: 14–15 and 20–21, with labels "14 → 15" and "20 → 21".
- L4: zoom back out to the whole 0–140 stick: the two glowing pieces appear in each of the four stretches (at 14–15, 20–21, 49–50, 55–56,
  84–85, 90–91, 119–120, 125–126), all at once per stretch; row `2 × 4` (no "= 8" yet).
- L5: row becomes `2 × 4 = 8`, answer badge "C  8" (chime at END of the line).

### sol2 — chapter "Solution 2: hunt for neighbors"
Whole 0–140 stick again (clean, gap labels off).
- L0: zoom-in callout: a red tick and a blue tick one unit apart, labelled "1".
- L1: chip "blue = multiples of 5 → ends in 0 or 5".
- L2: red tick 7: neighbors 6 and 8 shown grey with ✗; red 14: neighbor 15 (blue) ✓; red 21: neighbor 20 (blue) ✓.
- L3: chip "20 parts → 19 red marks inside: 7 … 133"; all 19 red ticks pulse once.
- L4: the hits light up one at a time as said: 14, 21, 49, 56, 84, 91, 119, 126 (labels above). No count badge on this line.
- L5: small inset: red tick with blue at both sides crossed out ("2 apart, but blue marks are 5 apart"); badge "8 pieces" (green).
- L6: two-chip comparison "Solution 1: read every gap" vs "Solution 2: only hunt the 1s".

### traps — chapter "Common traps"
One red trap card per line with the choice letter + value and its working:
- L0: A 2: one zoomed stretch with its 2 glowing pieces, the other three stretches greyed; note "only 1 of 4 stretches counted".
- L1: E 44: card "every piece, short or long".
- L2: row `19 + 27 − 3 = 43 marks`, then `43 marks → 44 pieces`.
- L3: B 4: the four stretch brackets with "4 stretches" (not pieces).
- L4: D 12: zoomed stretch with the three 5-unit pieces (0–5, 15–20, 30–35) highlighted red, labelled "longest: 5"; row `3 × 4 = 12`.

### variant — chapter "Your turn: fifteen and nine"
- L0: a new plain stick (NO marks), labels "red: 15 equal parts" and "blue: 9 equal parts".
- L1: "How many pieces have the shortest length?" No choices. Do not draw any ticks before the pause.

### try2 (pause, hold 5)
Variant stick + question visible, `<Countdown seconds={5}>`.

### variant-sol
- L0: rows `15 = 3 × 5`, `9 = 3 × 3`, `3 × 5 × 3 = 45`.
- L1: 0–45 number line; red ticks every 3 (chip "red: 3 units", `45 ÷ 15 = 3`), blue every 5 (chip "blue: 5 units", `45 ÷ 9 = 5`).
- L2: shared ticks 15 and 30 purple; three brackets "15" each; chip "3 stretches".
- L3: zoom into 0–15: blue ticks 5, 10; red ticks 3, 6, 9, 12 (labels as said).
- L4: gap labels 3, 2, 1, 3, 1, 2, 3 (pieces 0–3, 3–5, 5–6, 6–9, 9–10, 10–12, 12–15); the two "1" pieces (5–6, 9–10) glow.
- L5: row `2 × 3` (no result yet).
- L6: row `2 × 3 = 6`, green badge "6" (chime at END of the line).

### recap — chapter "Recap"
- L0: rule card "One shared unit → every mark on a whole number" (small example `4 × 5 × 7 = 140`).
- L1: three step chips: "find the repeating stretch" · "count the shortest in one stretch" · "× number of stretches".
- L2: `<SignOff start={at(scene, 2, 0.1)} text="See you next time!" />`.

## Numbers shown == said (checklist)
intro: 20, 28 (labels; not spoken in intro, fine as labels). question: 20, 28, 2, 4, 8, 12, 44. asked: none.
sol1-ruler: 1/20, 20 = 4 × 5, 28 = 4 × 7, 4 × 5 × 7 = 140, 140 ÷ 20 = 7, 140 ÷ 28 = 5, 7, 5. sol1-stretch: 35, 70, 105, 3, 4, 35;
5, 10, 15, 20, 25, 30; 7, 14, 21, 28. sol1-gaps: 5, 2, 3, 4, 1, 5; 1, 4, 3, 2, 5; 1; 14, 15, 20, 21; 2 × 4; = 8, C.
sol2: 1; 5, 0; 7, 6, 8, 14, 15, 21, 20; 20, 19, 7, 133; 14, 21, 49, 56, 84, 91, 119, 126; 5, 8.
(The L4 tick labels 49–50 etc. in sol1-gaps L4 are tick positions, keep them small or omit them; the spoken numbers there are 2 and 4.)
traps: 2; 44; 19, 27, 3, 43, 44; 4; 12, 5, 3, 4. variant: 15, 9. variant-sol: 15 = 3 × 5, 9 = 3 × 3, 45; 45, 3, 5; 15, 30, 3; 5, 10, 3, 6, 9, 12;
3, 2, 1, 3, 1, 2, 3, 2; 2 × 3; 6.

## Thumb (`Thumb` export, `lib/Thumb.tsx` `ThumbFrame`)
Chip "AMC 8 Practice"; hook at 96 px: **"Cut at Every Mark"** (with "Every" in primary). Figure: the big plain stick with a red label
"20 parts" above and a blue label "28 parts" below, a saw icon, and a big "?" over the stick. NO ticks, no pieces, no 8, no choice row.

## meta.json (videos/<slug>/meta.json), created "2026-11-19"
```json
{
 "title": "Cut at Every Mark: How Many Shortest Pieces? | AMC 8 Number Theory",
 "description": "Red marks split a stick into 20 equal parts, blue marks split it into 28, and it's cut at every mark. How many pieces are the shortest?\nFree AMC 8 skill check: https://vantee.ai/math-coach\n\nAMC 8 practice problem on multiples and common multiples, solved with one shared ruler for both splits, a repeating stretch, and a hunt for red marks next to blue ones. (Level 5 of 5)\nPut both colors on one whole-number ruler, look at one stretch, and count.\nThen try a new pair of splits on your own.\n\n<chapter lines from tts.py>",
 "pinned_comment": "A stick has red marks that split it into 20 equal parts and blue marks that split it into 28 equal parts. It is cut at every mark. How many of the pieces have the shortest length? Comment your answer before you watch the solution!",
 "created": "2026-11-19",
 "question_id": "amc_practice_amc8_number_theory_template:c1-334",
 "posts": []
}
```
Title is 66 chars. (If this is an app-first build, add `"mp4": "pending"` per CLAUDE.md.)
