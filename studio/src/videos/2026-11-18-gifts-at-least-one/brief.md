# Builder brief: 2026-11-18-gifts-at-least-one

Question `amc_practice_amc8_counting_template:c1-399` (no bank figure). Answer **C = 76**. Variant answer **455**.
`narration.json` + `verify.py` are the contract. Don't change maths or meaning; list any reworded line.
Line numbers are 0-indexed within each scene (L0 = first line). 50 lines.

Choices (letters fixed): A 44, B 60, C 76, D 96, E 120.

Sibling video: `2026-11-18-one-back-in-seat` (same derangement family, seats). Reuse ideas, not its look: this one is
**kids + gift boxes**, not seats.

## Global rules
- Never show 76 (or a running total reaching it) before `cases` L5. Never show 455 before `variant-answer` L6.
  No live counter that sweeps through choice values (44, 60, 96, 120 are all choices; 120 is fine once `total` L2 says it).
- **Cast**: five kid tokens in a row, each a colored circle with its initial + name under it:
  Ava (A) `#0cc281` green-teal, Ben (B) `#7b61ff` purple, Cara (C) orange `#f59e0b`, Dev (D) blue `#3b82f6`, Eli (E) pink `#ec4899`.
  Fay (F, variant only) teal-grey `#14b8a6`. Each kid's **gift** is a small gift box (square + ribbon) in that kid's color with the
  initial on it. A "way" (shuffle) = the row of kids with one gift under each kid.
- **Lucky** = kid's own-color gift under them: draw a gold star / gold ring around that kid. Not lucky = plain.
  Keep trap red `#ef4343` for trap cards only; the correct answer in success `#21c45d`.
- Compact notation for a shuffle (use in lists): a row of 5 small gift boxes under the initials header `A B C D E`,
  e.g. for "Ben has Ava's gift": the box under B is the A-box. Lucky boxes get a gold outline.
- Numbers and math ≥ 48 px, stage above y ≈ 860, `\dfrac` if any fraction appears (none should be needed).
- No factorial "!" anywhere on screen; write `5 × 4 × 3 × 2 × 1` in full.
- Each line: shown == said. The "Show" items below list every number that must be on screen for that line.

## intro (1 line, chapter "The question" at 0:00)
- L0: from frame 0: the five kids in a row, their five gift boxes tumble into a pile in the middle and shuffle (deterministic
  seeded positions), then land one under each kid in a scrambled order. Big "?" over the row. Full question card must be
  ready to appear when `question` starts (~5 s). No numbers.

## question (3 lines) — poster fallback: ~1 s into L2
- L0: question card: "Five kids each bring a gift. The gifts are mixed up and handed back at random, one to each kid."
  Keep the kid row + scrambled gifts small above or beside it.
- L1: second sentence "In how many ways does **at least one** kid get back their own gift?" with a Mark sweep on "at least one".
- L2: Choices row A–E: 44, 60, 76, 96, 120, each chip lighting as it's read.

## asked (3 lines)
- L0 "Hi, I'm Vantee.": question stays visible.
- L1: one kid (Ava) gets her own green box: gold star pops, label "lucky = gets own gift back". Goal pill: "at least 1 lucky".
- L2: a strip of 6 tiles "0 lucky, 1, 2, 3, 4, 5 lucky": tiles 1–5 light green-check as said ("one… two, three or more"),
  the "0 lucky" tile is greyed and crossed out on "Only zero lucky kids is left out". (These are counts of kids, not ways.)

## try1 (pause, hold 5) — `<Countdown seconds={5}>`, question + choices visible, calm.

## total (3 lines, chapter "Solution 1: sort by lucky kids")
- L0: header "All ways".
- L1: slot under Ava shows "5" (five boxes fan out, one picked), under Ben "4", then "3", "2", "1" under Cara, Dev, Eli as said.
- L2: row `5 × 4 × 3 × 2 × 1 = 120`, with "120 ways in all" badge. Keep "120" visible as a small corner chip for later.

## tools (5 lines) — a side panel "Nobody lucky" tool table that fills in: `2 kids → 1`, `3 kids → 2`, `4 kids → 9`
- L0: two kids (A, B): their gifts cross over (A gets B's, B gets A's). Table row "2 kids: 1 way".
- L1: three kids A, B, C in a triangle; gifts pass along the circle arrows clockwise (one shuffle), then counter-clockwise (second).
  Show both as compact rows of gift boxes under the header A B C: `B C A` and `C A B`. Table row "3 kids: 2 ways".
- L2: four kids A B C D. Ava's green box with three dashed arrows to Ben, Cara, Dev, labeled "3 choices".
- L3: lock Ava's box under Ben. Then three compact rows appear, one per Ava choice, each with the rest filled in automatically
  ("forced" tag). The three rows (header A B C D):
  `B A D C` (Ava takes Ben's: Cara and Dev swap), `C A D B` (Ava takes Cara's), `D A B C` (Ava takes Dev's).
  (Verified in verify.py: exactly one completion each.)
- L4: `3 × 3 = 9`; table row "4 kids: 9 ways". Optional ghost: the other two columns (Ava's box under Cara / under Dev) each "3 ways".

## cases (6 lines) — a "sort by lucky kids" table building down the screen:
  rows `exactly 1`, `exactly 2`, `exactly 3`, `exactly 4`, `exactly 5`, then a total row. Keep the tool table (1, 2, 9) visible small.
- L0: row "exactly 1 lucky": "5 ways to pick who" × "9 (other four all miss)" — point to the tool table's 9.
- L1: row result `5 × 9 = 45`.
- L2: the ten pairs list as chips: AB AC AD AE BC BD BE CD CE DE (count badge "10"). Row: `10 × 2 = 20` (2 from the "3 kids" tool row).
- L3: show that each group of three leaves out a pair (e.g. ABC ↔ leaves DE; ADE ↔ leaves BC), badge "10 groups". Row `10 × 1 = 10`
  (1 = "the last two swap", from the "2 kids" tool row).
- L4: row "exactly 4": four gold stars on A–D, Eli's spot has only Eli's own pink box left → it drops in and Eli gets a star too.
  Row value `0`, "impossible". Then row "exactly 5: 1".
- L5: total row `45 + 20 + 10 + 0 + 1 = 76`, answer reveal (strong motion beat + chime at END of the line), "Choice C" chip highlights.

## overlaps (7 lines, chapter "Solution 2: fix the double counting")
  Layout: left = an equation row building term by term: `120 − 60 + 20 − 5 + 1` (each term appears on its line);
  right = a "how many times counted" tracker for ONE example shuffle with Ava, Ben and Cara lucky (A B C lucky, D and E swapped).
- L0: title "add, then fix the double counting".
- L1: Ava gold star fixed; the other four boxes shuffle. `4 × 3 × 2 × 1 = 24`.
- L2: five chips "A lucky: 24", "B lucky: 24", … ; `5 × 24 = 120`. First term `120` on the equation row.
- L3: one example shuffle with Ava AND Ben lucky, shown appearing in both the "A lucky" and "B lucky" piles: "counted twice".
- L4: `10 pairs × (3 × 2 × 1 = 6)`; equation row adds `− 60`.
  Tracker for the A-B-C example: "+3 (singles: A, B, C)", "−3 (pairs: AB, AC, BC)" → "0 so far!".
- L5: tracker highlights "0" in red-ish warning → "add it back"; tracker gets "+1 (group ABC)" → "1 ✓".
- L6: `10 groups × 2 = 20` ("keep or swap"); equation row adds `+ 20`.

## overlaps-finish (3 lines)
- L0: `5 groups × 1 = 5` → `− 5`; `1` → `+ 1`. Equation row now `120 − 60 + 20 − 5 + 1`.
- L1: `= 76` appears at the end of the row (chime at line end).
- L2: small "pick me when: lots of kids" card.

## traps (6 lines, chapter "Common traps") — one trap card per choice, red border + ✗, showing its arithmetic
- L0: card A `44`: `120 − 76 = 44` → label "nobody lucky (the opposite!)".
- L1: card B `60`: `120 − 60 = 60` → "stopped after the pairs".
- L2: inside card B, the A-B-C tracker again: `+3 − 3 = 0` → "counted 0 times: it vanishes!"
- L3: card D `96`: `120 − 24 = 96` with only Ava's chip "A lucky: 24" taken away; label "only Ava checked: ways Ava misses".
- L4: card E `120`: "every way, even nobody lucky" (`5 × 4 × 3 × 2 × 1 = 120`).
- L5: habit card: "At least one? Ask what's left out." with the "0 lucky" tile crossed out again.

## variant (1 line, chapter "Your turn: six kids")
- L0: Fay (F) joins the row: six kids, six boxes shuffling. Card: "6 kids. How many ways is at least 1 kid lucky?"
  Do NOT show 455 or any partial totals.

## try2 (pause, hold 5) — countdown, variant card visible.

## variant-answer (7 lines, chapter "Six kids: the answer") — same "sort by lucky kids" table, six-kid version
  Tool table visible: `2 kids → 1`, `3 kids → 2`, `4 kids → 9`, `5 kids → 44` (the new row on L0, sourced "from the five-kid problem").
- L0: row "exactly 1": "6 ways to pick who" × "44".
- L1: `6 × 44 = 264`.
- L2: pairs: chips "5 with Fay" + "10 without" = `15 pairs`; `15 × 9 = 135`.
- L3: groups of three: "10 with Fay" + "10 without" = `20 groups`; `20 × 2 = 40`.
- L4: "exactly 4": `15 groups` (each leaves out a pair) `× 1 = 15`.
- L5: "exactly 5: 0 (impossible)", "exactly 6: 1".
- L6: total `264 + 135 + 40 + 15 + 0 + 1 = 455` (the voice skips the zero; showing "+ 0" is fine but optional). Chime at line end.

## recap (3 lines, chapter "Recap")
- L0: two side-by-side cards: "Sort by exactly how many" and "Add the groups, fix the overlaps".
- L1: bar split: `76` (someone lucky) + `44` (nobody lucky) = `120`.
- L2: `<SignOff start={at(scene, 2, 0.1)} text="Happy counting!" />`.

## Thumb (`lib/Thumb.tsx` ThumbFrame)
- Chip "AMC 8 Practice". Hook (96 px): **"Anyone Get Their Own?"**
- Figure: the five kid circles with scrambled gift boxes under them, one box mid-air with a "?" — no gold stars, no numbers, no choices.

## meta.json (step 7)
- title: `Gift Swap: Anyone Get Their Own Back? | AMC 8 Counting`
- description:
  ```
  Five kids swap gifts at random. In how many ways does at least one kid get their own gift back?
  Free AMC 8 skill check: https://vantee.ai/math-coach

  AMC 8 practice problem on counting gift shuffles with at least one match, solved by sorting the cases and by fixing the double counting (inclusion-exclusion). (Level 5 of 5)
  We find how many ways nobody gets their own gift for small groups, sort every shuffle by how many kids are lucky, then count a faster way by adding and subtracting overlaps. Every wrong choice explained, plus a six-kid challenge.

  <chapter lines from tts.py>
  ```
- pinned_comment: `Five kids, five shuffled gifts: in how many ways does at least one kid get their own gift back? Comment your answer before you watch the solution!`
- created `2026-11-18`, question_id `amc_practice_amc8_counting_template:c1-399`, posts `[]`.
