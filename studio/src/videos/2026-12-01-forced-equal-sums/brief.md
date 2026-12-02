# Brief: 2026-12-01-forced-equal-sums  (amc_practice_amc10_counting_template:c1-632, answer C = 5)

52 lines, hook pattern "surprise". Sign-off "Happy solving!". `verify.py` asserts everything below.
Main figure everywhere: a horizontal NUMBER LINE 0..10 (ticks + labels 0..10 at >= 48 px, ~140 px per unit, x = 120 + 140*n, y ≈ 520),
chosen numbers = filled primary-green dots, the free 0 = hollow/purple dot. "Stretch" = a coloured bracket/arc over the line from dot to dot,
with its length written above it. "Jump" = gap between NEIGHBOURING dots, drawn as a labelled bar segment under the line. "Touch" = share an end dot.
Two equal stretches always get the SAME colour; the tie equation appears under them.

## intro (hook, figure from frame 0)
- Chips 1, 2, 4, 8 on top; a 15-cell strip of sums 1..15 fills in quickly (each cell lights once, none twice). L2: "Tie?" with the question mark pulsing.

## question / asked
- Question card: "Choose different numbers from 1, 2, …, 10. Fewest to be sure two different groups have the same sum? (group = one or more chosen numbers)".
  Choices row (A) 3 (B) 4 (C) 5 (D) 6 (E) 7 on L5.
- asked L1: mark "to be sure" → "EVERY choice". L2: two goal pills: "a size that can dodge" / "a size that always ties".

## sol1 (Step 1: build the worst case)
- Group/sum table built row by row. L2: {1}=1, {2}=2, {1,2}=3. L3: try 3 in red: 1+2 = 3 = 3 (struck out), then 4 in green.
- L4: sums 1..7 strip all lit once. L5: add 8 → 15-cell strip 1..15, each cell lit exactly once (counter "15 groups → 15 sums").
- L6: result pill "4 numbers can dodge → answer ≥ 5" (do NOT show 5 as the answer yet beyond "≥ 5").

## sol2-shortcut (Step 2: five always tie)
- L2: "5 numbers → 31 groups" (2⁵ − 1). L3: "largest sum 10+9+8+7+6 = 40", 31 ≤ 40 → grey "no promise" stamp.

## sol2-rule
- L1: number line with hollow 0 and dots 3, 5, 7, 9, 10.
- L2: brackets 3→5 and 7→9 (same colour), each labelled "2".  L3: equation 3 + 9 = 5 + 7 = 12 (ends: outer pair vs inner pair).
- L4: rule card: "same length + 4 different ends ⇒ tie".
- L5: second small line: dots 0, 4, 6, 10; brackets 0→4 and 6→10 labelled "4"; equation 4 + 6 = 10 (zero just drops out).

## sol2-jumps
- L1: line with 0 and five dots (example 1, 2, 4, 6, 9); five jump bars under it labelled 1, 1, 2, 2, 3.
- L2: brace over all jumps: "jumps add up to the biggest number ≤ 10".
- L3: two equal jumps far apart (abstract bars, e.g. "2 … 2" with a gap) → red/green "tie!" since 4 ends differ; then L4 the twins slide side by side ("2 2" touching = OK). Show "no length 3 times".
- L5: bars 1 1 2 2 3, total 9 (also faint note: five DIFFERENT lengths need 1+2+3+4+5 = 15 > 10 — optional, not spoken; leave it out if crowded).
- L6–L7: three rows of bars: [1 1 2 2 3] total 9, [1 1 2 2 4] total 10, [1 1 2 3 3] total 10.

## sol2-cases
- L1: in each row, the twin 1s outlined together as one "stretch of 2".
- L2: example points 0,1,2,4,6,9 (jumps 1,1,2,2,3): stretch 0→2 (purple) and jump 4→6 (purple) → 2 + 4 = 6 (zero drops out: {2,4} vs {6}).
  Show the other twin 2 (2→4) touching the stretch at dot 2 (fine), the far one 4→6 does not touch it.
- L3–L4: points 0,1,2,4,7,10 (jumps 1,1,2,3,3): stretch 1→4 (= 1 + 2, length 3) and jump 7→10 → 1 + 10 = 4 + 7 = 11.
  (The other 3-jump 4→7 touches the stretch at dot 4.)
- L5: answer reveal: C) 5 with chime at END of line.
- L6: tip card "Must ALWAYS happen? Hunt for equal stretches."

## traps (cards; red X on wrong value)
- A 3: {1, 2, 4} → sums 1, 2, 3, 4, 5, 6, 7 (7 groups, all different).
- B 4: {1, 2, 4, 8} dodges → "+1 more needed".
- D 6: "6 numbers → 63 groups; sums ≤ 10+9+8+7+6+5 = 45; 63 > 45 ⇒ tie" — true, but "5 already ties ⇒ not fewest".
- E 7: "even more than 5".

## variant (1 to 6)  answer 4
- Card: "Choose from 1, 2, …, 6. Fewest to be sure of a tie?" Pause card hold 5.
- L1: {1,2,4} sums 1..7 strip. L2: line 0..6 with 0 + four dots, four jump bars, "total ≤ 6".
- L3: bars 1 1 2 2 (total 6, only list). L4: points 0,1,2,4,6: stretch 0→2 and jump 4→6 → 2 + 4 = 6. L5: answer "4" chime at end.

## recap
- Two rule cards: "Biggest set that dodges + 1" and "Equal stretches, 4 different ends ⇒ tie". SignOff text "Happy solving!".

## Thumb
- Chip "AMC 10 Practice"; hook (96 px): **"Dodge the Tie?"** (no word shared with the title).
- Figure: big number line 0..10 with hollow 0 and dots 3, 5, 7, 9, 10; two same-colour brackets 3→5 and 7→9 each labelled "2", a big "?" between them. No answer, no choices.

## Meta
- Title: "How Many Numbers Force Equal Group Sums? | AMC 10 Counting" (58 chars). Thumb hook: "Dodge the Tie?".
- Description has the placeholder line CHAPTERS for the builder.
