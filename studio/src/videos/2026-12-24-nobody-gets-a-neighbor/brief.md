# Builder brief: 2026-12-24-nobody-gets-a-neighbor

Question `amc_practice_amc10_mock_test_template:c4-109` (AMC 10, level 4, no figure in the bank). On-screen text, exact:
"Eight people sit evenly spaced around a round table. They are split into 4 pairs at random, with all 105 ways of pairing equally likely.
What is the probability that nobody is paired with a person sitting next to them?"
Choices A 625/2401, B 31/105, C 12/35, D 3/7, E 74/105. Answer **B, 31/105**. Variant: 6 people, 3 pairs, 15 pairings → **4/15**.
`verify.py` (brute force of all 105 pairings, both solutions, traps, variant) passes. 60 lines (at the limit: don't add any).
Hook pattern: **trap-first** (as assigned; choice A).

## Packaging
Title (58 chars): **"8 at a Round Table, No Neighbor Pairs | AMC 10 Probability"**. Thumb hook: **"(5/7)⁴? Nope!"** ("(5/7)⁴?" in error red).
Pairs considered:
1. "8 at a Round Table, No Neighbor Pairs | AMC 10 Probability" + "(5/7)⁴? Nope!"  <- chosen
2. "Nobody Gets a Neighbor: What Are the Odds? | AMC 10" + "Not (5/7)⁴!"
3. "4 Random Pairs, No Neighbors Allowed | AMC 10 Probability" + "Think It's 3/7?"
4. "Remove 120 From 105?! | AMC 10 Probability" + "Too Many!" (gives away the method)
5. "105 Ways to Pair Up, How Many Are Safe? | AMC 10" + "Next Door? No!"
Why 1 beat 2: it carries the search words (round table, pairs, probability), and its puzzle reads whole in 37 characters.

## Global rules
- Never highlight choice B, or show 31 or 31/105 outside the choice row, before sol1-total L1. Case totals (7, 6, 6) appear only on their own last lines.
- 4 and 4/15 as the variant's answer: not before variant-answer L3.
- sol2: running totals only as spoken. 120 at sol2-start L2, 20 at sol2-fix L1, 60 at L2, 16 at L4, 2 at L5, 31 at L6. Never show the running total 45 in
  sol2 (it is trap D), so keep `105 − 120 + 60 − 16 + 2` whole. Never show −15 as a result.
- Partner line = straight chord between two people. Good chord purple `#7b61ff`; person one's chord green `#0cc281`, thicker; forbidden neighbor chord red `#ef4343`.
  Lines may cross; crossing means nothing here. Never tween a chord's endpoint between people: draw it from one person to the other, or fade it.
- A drawn "pairing" always uses each person exactly once. Partial pairings leave unpaired people hollow (white, grey ring); paired people are filled.
- Stage above y ≈ 860 (captions). KaTeX ≥ 48 px, use `\dfrac`, one idea per row, nothing past x ≈ 1880.

## Figure (screen px, y down, numbers clockwise)
Table: circle centre (470, 490), radius 200, light wood or grey fill. People: discs of radius 40 with 48 px numbers, on radius 260:
1 (470,230) · 2 (654,306) · 3 (730,490) · 4 (654,674) · 5 (470,750) · 6 (286,674) · 7 (210,490) · 8 (286,306).
Chords run centre to centre, drawn UNDER the discs, on top of the table. Person 1 is at the top, 5 straight below; 2, 3, 4 are on the RIGHT, 6, 7, 8 on the LEFT.
Right panel: x 860–1860.
Variant: same centre and radii, 6 people: 1 (470,230) · 2 (695,360) · 3 (695,620) · 4 (470,750) · 5 (245,620) · 6 (245,360).
Mini table for the lists: same angles, person radius 90, 28 px dots; numbers may be dropped on minis if the big table is visible, else keep them.

## Every pairing (ab = a with b; from verify.py)
- 1 with 5 (7): crossing 15 26 37 48 · 15 26 38 47 · 15 27 36 48 · 15 27 38 46 · 15 28 36 47 · 15 28 37 46; same side 15 24 37 68
- 1 with 4 (6): leftover 57 → 14 26 38 57, 14 28 36 57; leftover 58 → 14 26 37 58, 14 27 36 58; leftover 68 → 14 25 37 68, 14 27 35 68
- 1 with 3 (6): 2 takes 6 → 13 26 47 58, 13 26 48 57; 2 takes 4 → 13 24 57 68; 5 → 13 25 47 68; 7 → 13 27 46 58; 8 → 13 28 46 57
- Variant (4): 14 25 36 · 14 26 35 · 13 25 46 · 15 24 36

## Scenes (L0 = first line)
- **intro**: full table with 8 people from frame 0. L0 big `(5/7)⁴` on the right, red strike on "wrong". L1 the pairing 12 35 47 68 draws; chord 1–2 is red and
  shakes once ("next door!").
- **question**: L0 the FULL question card appears on the right at once (by ~8–10 s), table left, no chords. L1 highlight "4 pairs" and "105 ways"; draw 15 26 38 47.
  L2 highlight "nobody is paired with a person sitting next to them". L3 choices A, B; L4 choices C, D, E (row under the card).
- **asked**: L0 name line, calm. L1 numbers pop in 1→8, then the arc between 8 and 1 pulses. L2 chord 1–3 in purple with ✓, then chord 1–2 in red with ✗ (one at a
  time). L3 right panel: `probability = good pairings / 105` with the numerator "?".
- **try1**: question card + choices + `<Countdown seconds={5}>`.
- **sol1-start**: L0 person 1 glows, seven faint "?" rays to everyone else. L1 2 and 8 get red ✗; chords 1–3, 1–4, 1–5, 1–6, 1–7 fade in thin green.
  L2 dashed vertical fold line through 1 and 5; arrows 7→3 and 6→4. L3 right panel table "partner | good pairings" with rows 3, 4, 5, 6, 7, all "?";
  brackets tie 3↔7 and 4↔6; rows 5, 4, 3 marked "to do".
- **sol1-five**: L0 green chord 1–5; right side {2,3,4} tinted amber, left side {6,7,8} tinted blue. L1 list `3 × 2 × 1 = 6`: person 2 gets rays to 6, 7, 8, then 3 has two
  left, then 4 has one; then the six crossing pairings as minis. L2 green ✓ on all six. L3 clear to chord 1–5, then chord 2–4 draws; flash 2–3 and 3–4 red ✗ for a moment first.
  L4 chord 6–8, then 3–7 (flash 6–7 and 7–8 red ✗). L5 `6 + 1 = 7`; table row 5 = 7.
- **sol1-four**: L0 green chord 1–4; {2,3} amber, {5,6,7,8} blue. L1 red ✗ on chord 2–3; rays from 2 and 3 toward the blue four. L2 label "left over: a pair that isn't
  next door". L3 three option cards "5–7", "5–8", "6–8", each drawn on its own mini. L4 under each card its two finished pairings (list above); `3 × 2 = 6`; row 4 = 6.
- **sol1-three**: L0 green chord 1–3, person 2 amber, 4–8 blue. L1 chord 2–6 → minis 47 58 and 48 57, "2 ways". L2 four cards: 2–4 → 57 68, 2–5 → 47 68,
  2–7 → 46 58, 2–8 → 46 57, "1 way" each. L3 `2 + 4 = 6`; row 3 = 6.
- **sol1-total**: L0 rows 7 and 6 fill from their mirrors; `6 + 6 + 7 + 6 + 6` in partner order 3, 4, 5, 6, 7. L1 `= 31`, then `31/105`, Answer badge "B", chime at the END of the
  line (the one strong beat).
- **sol2-start**: L0 `105` big, "− pairings with a neighbor pair". L1 pair 1–2 glued (red chord + capsule); the other six people: `5 × 3 = 15`. L2 the glued capsule steps
  round the 8 spots with a ×8 counter; `8 × 15 = 120`. L3 `120 > 105` in amber, with pairing 12 34 57 68 as "removed twice" (its neighbor pairs are 1–2 and 3–4 only).
- **sol2-fix**: right panel table "neighbor pairs fixed | ways to choose | rest pair up | total", one row per step.
  - L0 capsule 1–2, then the 5 pairs that share no person light up: 3–4, 4–5, 5–6, 6–7, 7–8 (2–3 and 8–1 grey ✗); `8 × 5 = 40`. L1 `40 ÷ 2 = 20`, "rest: 3 ways".
    L2 `20 × 3 = 60`, sign +.
  - L3 capsules 1–2, 4–5, 6–7, leftover 3 and 8: gaps {1,2} = 2 people and {4,5,6,7} = 4 people, both labelled "even". L4 odd people 1 3 5 7 vs even people 2 4 6 8
    in two colours, 3 and 8 ringed; `4 × 4 = 16`, "rest: 1 way", sign −.
    L5 the two rings 12 34 56 78 and 23 45 67 81 side by side; `2`, sign +.
  - L6 `105 − 120 + 60 − 16 + 2 = 31` (chime at the end). Small note under it: "a pairing with 3 neighbor pairs: −3 + 3 − 1 = −1, removed exactly once".
    L7 tip card "Bigger table → subtract, then fix".
- **traps** (red cards, one at a time; choice value on each):
  - L0 "A 625/2401 = 5/7 × 5/7 × 5/7 × 5/7"; person 1 with 7 possible partners, 5 OK: "one person: 5/7 ✓". L1 "the pairs affect each other" and × signs struck.
  - L2 "C 12/35 = 36/105": the 8 people in a straight row, 1 and 8 at the ends joined by a curved line, "allowed in a row, not at a round table".
  - L3 "D 3/7 = 45/105": `105 − 120 + 60 = 45`, faded "− 16 + 2 missing".
  - L4 "E 74/105 = at least one neighbor pair", with `74 + 31 = 105`.
- **variant**: 6-person table. L0 text card: "Six people sit evenly spaced around a round table. They are split into 3 random pairs." L1 "15 pairings, equally likely".
- **try2**: add "What is the probability that nobody is paired with a neighbor?"; table stays, `<Countdown seconds={5}>`.
- **variant-answer**: L0 green 1–4, then 14 25 36 and 14 26 35, "2 ways". L1 13 25 46, "1 way". L2 mirror 15 24 36, "1 way". L3 `2 + 1 + 1 = 4`, `4/15` (chime).
  Small check row allowed after the reveal: `15 − 18 + 9 − 2 = 4`.
- **recap**: L0 card "Follow one person's partner" with person 1's five green chords. L1 card "Subtract, then fix the repeats". L2 `<SignOff start={at(scene, 2, 0.1)} text="You have got this!" />`.

## Thumb
`ThumbFrame`, chip "AMC 10 Practice", hook "(5/7)⁴? Nope!" at 96 px, "(5/7)⁴?" in `#ef4343`. Figure (right half): the round table, 8 numbered people, chords 1–2 (thick red),
3–5, 4–7, 6–8 (purple). No 31, no 105, no choices.
