# Build brief: 2026-12-14-hidden-sum-digit

AMC 8-style explainer, question `amc_practice_amc8_counting_template:c1-127` (difficulty 5). Answer **126** (choice C,
index 2). Variant (same rule, every digit 0–5) answer **40**.
`narration.json` (48 lines) and `verify.py` are the contract: don't change maths or meaning (reword only for TTS, and list
every reworded line). `caption_digits` is on. Line numbers below are 1-based within each scene (`at()` is 0-indexed).
Coordinates are px on the 1920×1080 frame (y down). Stage above y ≈ 860.

**Near-twin: `2026-12-01-halfway-digit-numbers`** (one digit = the MEAN of the other two; listed digit sets by gap,
digit-strip + gap visuals). Same topic, different rule and method. Keep visuals different: no "gap" ladders, no sorted
small-to-big sets in sol1. Our sol1 is a **three-slot place board** (first / middle / last), sol2 is a **three-bin sort**
(different digits / a digit with itself / with zero).

**No figure.** The bank has no SVG. Nothing is drawn to scale, so there is no off-scale concern.

Bank prompt (verbatim on the question card): "In \(253\), the digit \(5\) is the sum of the other two digits. How many
three-digit numbers have one digit that is the sum of the other two?"
Choices (in this order, lettered A–E): 108, 117, 126, 135, 144.

Hook pattern: **real-world setup** (one story line, then the question): "Cleo rides bus two hundred fifty-three. Five is two
plus three. Is that rare?" No size claim, no method, rules out no choice.

## Global rules
- **The full question card AND the five-choice row must be on screen by ~8 s** (bring both in at the start of the
  `question` scene, while "Hi, I'm Vantee." plays; highlight parts as they're read).
- Never show 126, a ✓ on choice C, "−18", "18 counted twice", 770/707 as doubles, or the 9+9 before `sol1-doubles`.
  126 first appears on sol1-doubles L7 (its own line). Before that line, sol1-doubles L6 shows only `144 − 18 = ?`
  (the "= 126" lands on L7).
- sol2: "126" appears only on sol2 L10. L9 shows `96 + 12 + 18 = ?`.
- Never show 40, 50, 20, 15 or 550/505 before `variant-answer`. The variant and try2 cards show only the variant question
  (no choices). "40" appears only on variant-answer L4 (its own line); L3 shows `50 − 5 − 5 = ?`.
- Shown == said: the numbers listed per line are the full set of NEW numbers for that line.
- Numbers ≥ 48 px, KaTeX rows ≥ 56 px, longest row ends before x ≈ 1880. One idea per row. No chained equations
  (`54 + 45 + 45 = 144` is one row; `144 − 18 = 126` is a separate row).
- Answer reveals (sol1-doubles L7, sol2 L10, variant-answer L4): chime at the END of the line.
- Trap cards use error red `#ef4343`; the correct count uses success `#21c45d`. Sum digit always in secondary
  `#7b61ff` (purple) everywhere, the two partner digits in dark text: the kid learns "purple = the sum digit".
- Number tiles: three square digit tiles (~110 px, rounded) side by side = one three-digit number. Reuse everywhere.

## Scenes

### intro (chapter "The question" at 0:00), 1 line
Frame 0: a simple flat bus front / route sign (rounded rectangle, dark sign panel with LED-style "253" in three digit
tiles), center stage, big. On "Five is two plus three" the 5 tile turns purple and a row `5 = 2 + 3` appears under the
sign (2 and 3 dark). "Is that rare?" → a small "?" pill. Numbers: 253, 5, 2, 3.

### question, 4 lines
L1 ("Hi, I'm Vantee."): bus sign shrinks to top-left (scale ~0.45); the prompt card (KaTeX, verbatim) AND the choice row
(A 108, B 117, C 126, D 135, E 144) appear together.
- L2: highlight "the digit 5 is the sum of the other two digits". Numbers: 253, 5.
- L3: highlight "three-digit numbers" and "one digit that is the sum of the other two".
- L4: choice chips pulse one by one as said.

### asked, 2 lines
Right panel "What we know".
- L1: three tiles 5 | 2 | 3, the 5 purple, label "sum digit can be in any place". Numbers: 523.
- L2: a tile row `_ _ _` with "≠ 0" under the first slot and "0 OK" under the other two. Numbers: 0.

### try1 (pause, hold 5)
`<PauseCard>` / `<Countdown seconds={5}>`, prompt card + choice row still visible.

### sol1-first (chapter "Solution 1: place by place"), 4 lines
The **place board**: three columns headed "sum digit FIRST", "sum digit MIDDLE", "sum digit LAST" (purple slot marked in
each header's mini tile row: ■□□, □■□, □□■). Only the first column is active here; the others are dim.
- L1: board appears, headers draw in. No numbers.
- L2: first column: row `first = middle + last`. No numbers.
- L3: chips 110 and 101 (first digit purple), group tag "1 → 2 ways"; then tag "2 → 3 ways" (no 220/211/202 chips: not
  said). Numbers: 1, 2, 110, 101, 3.
- L4: a compact count ladder `1:2, 2:3, … 9:10`, only "9 → 10" added as new; then row `2 + 3 + … + 10 = 54`, and "54"
  sits under the column. Numbers: 10, 9, 2, 3, 54.

### sol1-middle, 5 lines
Middle column active.
- L1: row `middle = first + last`. No numbers.
- L2: tag "first 1 → last 0 to 8", chips stack short: "1 → 9 ways". Numbers: 1, 0, 8, 9.
- L3: tags "2 → 8 ways", "9 → 1 way" with one chip 990 (middle 9 purple). Numbers: 2, 8, 9, 990, 1.
- L4: row `9 + 8 + … + 1 = 45` under the middle column; then the last column lights up with a mirror animation (the
  middle column's ladder flips across) and "45" under it. Numbers: 9, 8, 1, 45.
- L5: row `54 + 45 + 45 = 144` across the bottom, with "Done?" pill (amber). Numbers: 54, 45, 144.

### sol1-doubles, 7 lines
Board stays, smaller (top half).
- L1: chip 770 (first 7 purple) drops into the FIRST column; row `7 = 7 + 0`. Numbers: 770, 7, 0.
- L2: a second copy of 770 (middle 7 purple) drops into the MIDDLE column; red tag "counted AGAIN". Numbers: 7, 0.
- L3: 707 drops into FIRST and LAST columns (first-digit purple / last-digit purple). Numbers: 707.
- L4: card "counted twice ⇔ one digit is 0 and the other two match". Numbers: 0.
- L5: two lists: 110, 220, …, 990 (tag "9") and 101, 202, …, 909 (tag "9"), then "18 counted twice". Numbers: 9, 770,
  707, 18. (The list ends use digits already present; keep them small.)
- L6: note "never 3 times"; row `144 − 18 = ?`. Numbers: 3, 144, 18.
- L7: the "?" becomes **126** (green, strong motion beat), choice C chip turns green ✓; chime at line end. Numbers: 126.

### sol2 (chapter "Solution 2: count digit sets"), 10 lines
Three bins across the stage: "different digits", "a digit with itself", "with zero". Each set is a small group of three
digit chips with its sum digit purple.
- L1: row `small + small = big ≤ 9`. Numbers: 2, 9.
- L2: bin 1 active: pairs (1,2)…(1,8) in a row, "7 pairs". Numbers: 2, 1, 8, 7.
- L3: (2,3)…(2,7) "5", then "3", "1", total `7 + 5 + 3 + 1 = 16 pairs`. Numbers: 2, 3, 7, 5, 1, 16.
- L4: one set {1,2,3} shown in 6 orders as tiny chips, then row `16 × 6 = 96` under bin 1. Numbers: 3, 6, 16, 96.
- L5: bin 2: set 2, 2, 4 (4 purple). Numbers: 2, 4.
- L6: sets {1,1,2}, {2,2,4}, {3,3,6}, {4,4,8}; 3 orders of 2,2,4 (224, 242, 422); row `4 × 3 = 12`. Numbers: 1, 4,
  3, 12. (Show 224/242/422 as tiles without saying them is OK only if they are small and unlabelled; safer: show the 3
  orders as slot diagrams ■□□ □■□ □□■ for the 4.)
- L7: bin 3: set 0, 7, 7. Numbers: 0, 7.
- L8: tiles 077 struck (0 first, red X), 770 and 707 green; row `9 × 2 = 18`. Numbers: 770, 707, 9, 2, 18.
- L9: row `96 + 12 + 18 = ?`. Numbers: 96, 12, 18.
- L10: "?" → **126** green, chime at line end. Numbers: 126.
- L11: pill "When to use it: when counting by place repeats numbers, count each set once". No numbers.

### traps (chapter "Common traps"), 4 lines
One red trap card per wrong choice, headed by the choice letter + value; the voiced card full opacity, others dimmed.
- L1 (E 144): row `54 + 45 + 45 = 144` with the 770 chip shown twice (red "×2"). Numbers: 144, 770.
- L2 (D 135): row `144 − 9 = 135`, note "only 770-type taken away". Numbers: 135, 144, 9.
- L3 (B 117): set 0, 7, 7 with only 770 (707 missing, dashed); row `96 + 12 + 9 = 117`. Numbers: 117, 96, 12, 9.
- L4 (A 108): row `144 − 18 − 18 = 108`, note "both copies removed". Numbers: 108, 144, 18.
(All four stories are checked in verify.py. Only E is from the bank's choice_notes; B, D, A are worded "what you'd get if".)

### variant (chapter "Your turn: digits up to 5"), 2 lines
Card: "Same rule, every digit 0 to 5. How many three-digit numbers have one digit equal to the sum of the other two?"
L1 highlight "5 or less"; L2 the question. Numbers: 5. No choices, no hints.

### try2 (pause, hold 5)
PauseCard over the variant card. Countdown 5.

### variant-answer (chapter "Digits up to 5: the answer"), 4 lines
Reuse the place board (three columns), small.
- L1: FIRST column: `2 + 3 + … + 6 = 20`. Numbers: 2, 3, 6, 20.
- L2: MIDDLE `5 + 4 + 3 + 2 + 1 = 15`, LAST `15`. Numbers: 5, 4, 3, 2, 1, 15.
- L3: row `20 + 15 + 15 = 50`, chips 550 and 505, row `50 − 5 − 5 = ?`. Numbers: 50, 5, 550, 505.
- L4: "?" → **40** green badge, chime at line end. Numbers: 40.

### recap (chapter "Recap"), 2 lines
- L1: card "Count each place where the rule holds, then take away what you counted twice." (place board icon ■□□ □■□
  □□■ + a "−doubles" tag). No numbers.
- L2: `<SignOff start={at(scene, 1, 0.1)} text="Catch you on the next ride!" />`.

## Thumb (`<slug>-thumb`, `lib/Thumb.tsx` ThumbFrame)
Chip "AMC 8 Practice". Hook at 96 px: **"How Rare Is This?"**. Figure: the bus route sign "253" big, the 5 tile purple,
with `5 = 2 + 3` under it. Never 126, no choice row, no 770/707.

## Title options (title + thumb hook)
1. `5 = 2 + 3 Inside 253: How Many Like It? | AMC 8 Counting` + "How Rare Is This?"  ← picked
2. `Bus 253 Hides a Sum. How Many Numbers Do? | AMC 8 Counting` + "Spot the Sum Digit"
3. `One Digit = Sum of the Other Two: How Many? | AMC 8 Counting` + "Bus 253's Secret" (too close to the twin's title)
4. `Counted 770 Twice? A 3-Digit Sum Puzzle | AMC 8 Counting` + "Count Them All" (names the trap = method leak)
5. `253, 523, 770… How Many Have a Sum Digit? | AMC 8 Counting` + "How Rare?" (770 hints the double count)
Picked 1: the problem's own number and equation lead (a number beats an adjective), it reads alone in ~40 chars, and it
avoids the near-twin's "Digit = … of the Other Two" shape that option 3 copies.
