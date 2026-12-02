# Build brief: 2026-12-01-committee-teacher-chair

AMC 8-style explainer, question `amc_practice_amc8_mixed_template:c1-493` (difficulty 5). Answer **486** (fourth
choice, index 3). Variant (team of 4 from 5 boys + 4 girls, at least 2 girls, a boy on it is captain) answer **140**.
`narration.json` (47 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**No geometric figure.** The bank has no SVG. Visuals are people tokens, case cards and equation rows. Nothing is a
length or area, so there is no off-scale concern; just never show a count of committees before its line.

Bank prompt (verbatim on the question card): "A committee of \(5\) is chosen from \(6\) teachers and \(4\) parents. It
must include at least \(2\) parents, and one of the teachers on it is named chair. How many ways can this be done?"
Choices (in this order): (A) 186, (B) 336, (C) 480, (D) 486, (E) 930.

Hook pattern: **real-world setup** (person + question): "Principal Diaz picks five helpers, and one teacher runs the
show. How many ways?" Not trap-first (the bank's trap 480 sits next to 486). No size claim, no case split named.

## Shared visual: people tokens
- Teacher token: 72 px circle, fill `#0cc281`, white "T" (Nunito 800, 40 px). Parent token: same, fill `#7b61ff`, "P".
- Pool row: 6 teachers then 4 parents, centered, 24 px gaps, at y ≈ 300 in the intro/question (scale 1), reused small
  (scale 0.6, y ≈ 110) at the top of solution scenes.
- Committee: 5 seat outlines (rounded squares, 96 px, dashed grey) in a row. Tokens fly from the pool into seats.
- Chair: a gold crown icon (`#f5a524`) that drops onto a teacher token. It is never placed on a parent token except in
  the 930 trap (where it is shown red).

## Global rules
- Never show 486, a ✓ on the 486 chip, "360 + 120 + 6" as a sum, or any case total before its line:
  360 first at sol1-two L4; 120 (case total) at sol1-three L2; 6 (case total) at sol1-four L2; 486 only at sol1-total L2.
  (sol1-two L2 shows "6 × 5 × 4 = 120" as ordered picks: that 120 is said there, fine.)
- Pre-pause scenes (intro, question, asked, try1): no case list "2, 3, 4", no "chair first", no 81/126.
- Never show the variant answer 140, or its pieces 120 / 20 / 0, before variant-answer. Variant + try2 cards show the
  variant question only (no choices).
- Shown == said: the numbers listed per line are the NEW numbers for that line; nothing else new appears.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, rows end before x ≈ 1880. One equation per row, never chained false equations
  (`6 × 20 × 3 = 360` and then a separate row for the next step). Use `\dfrac` for fractions, never `\tfrac`.
- Answer reveals (sol1-total L2, variant-answer L5): chime at the END of the line; the answer line is its own caption.
- Trap cards use error red `#ef4343`; correct count success `#21c45d`.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: the pool row (6 green T, 4 purple P) big, center, with 5 empty seats below (y ≈ 560) and the crown hovering
over the seats with a "?" . On "one teacher runs the show" the crown bobs toward the teachers. Numbers: 5.

### question, 4 lines
By ~5 s (L2) the full prompt card is on screen (pool shrinks to top, y ≈ 130) AND the choice row (5 chips with letters
A–E) is visible under it, so both are up by ~8 s.
- L1 "Hi, I'm Vantee.": prompt card + choice row fade in.
- L2: highlight "committee of 5", "6 teachers", "4 parents". Numbers: 5, 6, 4.
- L3: highlight "at least 2 parents" and "one of the teachers on it is named chair". Numbers: 2.
- L4: chips pulse one by one as said: 186, 336, 480, 486, 930.

### asked, 2 lines
"What we know" panel:
- L1: row "At least 2 parents → 2 or more of the 4". Numbers: 2, 4. (Do not list 2/3/4 as cases.)
- L2: row "Chair = a teacher ON the committee" with a small crown on a green token; row "pick members, then the chair".
  No numbers.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice chips still visible.

### sol1-cases (chapter "Solution 1: split into cases"), 3 lines
- L1: three case cards appear left→right: "2 parents", "3 parents", "4 parents". Numbers: 2, 3, 4.
- L2: a fourth greyed card "5 parents" appears and is struck red, tag "only 4 parents". Numbers: 5, 4.
- L3: each card fills its seat row: 2P+3T, 3P+2T, 4P+1T (tokens in seats). Numbers: 2, 3, 3, 2, 4, 1.

### sol1-two, 4 lines (case card "2 parents" enlarged)
- L1: the 6 parent pairs drawn as 6 small P–P chips (P1P2, P1P3, P1P4, P2P3, P2P4, P3P4) stepping in. Numbers: 4, 6.
- L2: row `6 × 5 × 4 = 120` labelled "teachers in order". Numbers: 3, 6, 5, 4, 120.
- L3: row `120 ÷ 6 = 20` labelled "groups of 3"; then crown hops across the 3 teacher seats (3 spots). Numbers: 3, 6, 20.
- L4: row `6 × 20 × 3 = 360`, card total badge 360. Numbers: 6, 20, 3, 360.

### sol1-three, 2 lines (card "3 parents")
- L1: 4 parent tokens, one at a time greyed as "stays home" (4 ways). Numbers: 3, 4.
- L2: rows `teacher pairs: 15`, `chair: 2`, then `4 × 15 × 2 = 120`, badge 120. Numbers: 6, 15, 4, 2, 120.

### sol1-four, 2 lines (card "4 parents")
- L1: 4 parents seated, one empty seat; 6 teacher tokens line up beside it. Numbers: 4, 1, 6.
- L2: crown drops on the seated teacher; row `6 × 1 = 6`, badge 6. Numbers: 6, 1.

### sol1-total, 2 lines
- L1: the three badges slide together: row `360 + 120 + 6 =` (no result yet). Numbers: 3, 360, 120, 6.
- L2: `= 486` appears (strong motion beat), choice chip 486 turns green ✓, chime at line end. Numbers: 486.

### sol2 (chapter "Solution 2: crown the chair first"), 7 lines
- L1: crown lands on one teacher; "× 6" counter as it hops across the 6 teachers. Numbers: 6.
- L2: remaining pool: 5 T + 4 P (9 tokens), 4 empty seats. Numbers: 4, 9, 5, 4.
- L3: row "need ≥ 2 parents in 4 seats"; "all − bad". Numbers: 2, 4.
- L4: rows `any 4 of 9: 126` and `no parents: 4 of 5 teachers = 5` (red, "bad"; write "no parents", not "0").
  Numbers: 4, 9, 126, 4, 5, 5.
- L5: row `1 parent: 4 × 10 = 40` (red, "bad"); 10 labelled "groups of 3 teachers". Numbers: 1, 4, 10, 3, 40.
- L6: row `126 − 5 − 40 = 81`, then a separate row `6 × 81 = 486` (green). Numbers: 126, 5, 40, 81, 6, 486.
- L7: "When to use it" pill: "A forced role? Fill it first, then count the rest." No numbers.

### traps (chapter "Common traps"), 8 lines
One red trap card per wrong choice, headed by its letter + value; the voiced card full opacity, others dimmed.
- L1–L2 (C, 480): row `360 + 120 = 480`; L2: the "4 parents" card with badge 6 slides back in with a green "forgot!" tag.
  Numbers L1: 480, 3, 360, 120. L2: 4, 6.
- L3–L4 (A, 186): rows `6 × 20 = 120`, `4 × 15 = 60`, then `120 + 60 + 6 = 186`, tag "no chair". L4: one committee with
  the crown hopping over its teachers (each hop = a different way). Numbers L3: 186, 120, 60, 6. L4: none.
- L5–L6 (E, 930): crown hops over all 5 seats of one committee, tag "5 choices in every case", value 930. No
  per-case products (600/300/30 aren't said).
  L6: crown on a parent token turns red, struck. Numbers L5: 930, 5. L6: none.
- L7–L8 (B, 336): 2 parents seated first, then 3 seats filled from "8 others". L8: row `6 × 56 = 336`; a committee with 3
  parents shown 3 times (the three different "first two" pairs highlighted), tag "counted 3 times", and "no chair" tag.
  Numbers L7: 336, 2, 3, 8. L8: 6, 56, 3, 3.

### variant (chapter "Your turn: pick a captain"), 2 lines
Pool: 5 boy tokens (teal outline "B") + 4 girl tokens (amber "G"), 4 seats, a captain's star. L1 numbers: 4, 5, 4.
L2: "at least 2 girls", "captain = a boy on the team", "How many ways?". Numbers: 2.

### try2 (pause, hold 5)
PauseCard over the variant card, Countdown 5.

### variant-answer (chapter "Pick a captain: the answer"), 5 lines
- L1: row `6 × 10 × 2 = 120` labelled "2 girls". Numbers: 2, 6, 10, 2, 120.
- L2: row `4 × 5 × 1 = 20` labelled "3 girls". Numbers: 3, 4, 5, 20.
- L3: card "4 girls": 4 girls seated, no boy, star with nowhere to go → `0` (red). Numbers: 4, 0.
- L4: row `120 + 20 + 0 =` (no result). Numbers: 120, 20, 0.
- L5: `= 140` green badge, chime at end. Numbers: 140.

### recap (chapter "Recap"), 3 lines
- L1: card "One case for each number of parents → count each case's role choices too." No numbers.
- L2: card "Watch for impossible cases (no one left for the role)." No numbers.
- L3: `<SignOff start={at(scene, 2, 0.1)} text="See you at the next meeting!" />`.

## Title + thumb pairs (picked: #1)
1. "Committee of 5, a Teacher Chair: How Many? | AMC 8 Counting" + thumb "Who Runs It?"
2. "5 Helpers, 1 Teacher Chair: How Many Ways? | AMC 8 Counting" + "Pick the Team?"
3. "Pick a Committee, Crown a Chair | AMC 8 Counting" + "How Many Ways?"
4. "At Least 2 Parents, a Teacher Chair | AMC 8 Counting" + "Who Sits In?"
5. "6 Teachers, 4 Parents, 1 Chair | AMC 8 Counting" + "Count Them All?"
#1 wins: "committee" + "chair" are the words a parent searches ("AMC 8 committee problem", "committee with a chair counting");
#2 swaps "committee" for "helpers", weaker for search.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"Who Runs It?"**. Figure: the 6 green T + 4 purple P tokens big, 5 seats, gold
crown hovering with "?". No 486, no choice row, no case list.
