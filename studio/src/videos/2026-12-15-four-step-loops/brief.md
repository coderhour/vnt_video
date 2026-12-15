# Builder brief: 2026-12-15-four-step-loops

Question `amc_practice_amc10_mock_test_template:c2-138` (AMC 10, level 5): how many functions f from {1,…,12} to itself
satisfy f(f(n)) = 13 − n for every n? Choices 15 / 60 / 120 / 720 / 960. **Answer 120 (C).** `verify.py` (≈20 s) brute-forces
{1..8} (8^8 functions) against the search, finds all 120 for {1..12}, and checks every trap sum and the variant (12).
Duplicate check: closest existing video is `2026-12-15-swap-pairs-functions` (f³ = f, no fixed points: targets swap, loners
point anywhere) and `2026-12-01-swap-twice-function` (f(f(n)) = n on the integers): different problems and tricks.

Hook pattern: **which is bigger / guess first** ("More than a hundred, or fewer?"). 59 lines. App-first: `"mp4": "pending"`, no mp4.

## Visual language (whole video)
- **Number chips**: round chips 96 px, digits 56 px. **Partners** = two numbers adding to 13; draw a partner pair as a
  vertical **domino** (top n, bottom 13 − n): top row 1 2 3 4 5 6, bottom row 12 11 10 9 8 7. Domino spacing 200 px,
  row centres at x = 460, 660, 860, 1060, 1260, 1460; top chip y = 330, bottom chip y = 500 (moves as each scene needs).
- **A loop** = a square with corners in clockwise order TL → TR → BR → BL, arrows (green `#0cc281`) along the four edges.
  Partners always sit on **opposite (diagonal) corners**, joined by a faint dashed purple (`#7b61ff`) diagonal: "two steps
  along the square = the opposite corner = your partner". The diagonals are perpendicular only because it is a square; no
  line says anything about angles, so that is fine.
- Formula row style: KaTeX ≥ 48 px, `13 - c` rendered as `13 − c`. Symbol c in orange (`#f59e0b`-ish) everywhere it appears.
- Global "never show X before line Y":
  - **120** (number or chip highlight on C) never before `sol1-count` L5 ("Ten times six times two is one hundred twenty…").
  - The count **10** for c never before `sol1-c` L3; **6** and **2** in sol1-count only on their own lines.
  - **15** (teams) only from `sol2-teams` L4 on (it is choice A on the question card earlier: that is fine).
  - Variant answer **12** never before `variant-ans` L3; the **0** for {1..10} only on `variant-ans` L5.
  - No complete 12-number function drawn before `sol1-count` (the intro/question show only chips + the rule).

## Scenes

**intro** (chapter "The question", ≤ 8 s). Frame 0: the rule `f(f(n)) = 13 − n` big (72 px) top centre (y ≈ 200) and the
twelve chips 1…12 in one row below (y ≈ 420, x from 300 step 120). L1 "Twelve numbers, one strange rule": chips pulse once left to
right. L2: a balance-style pill pair appears: `more than 100?` (left, x ≈ 700) vs `fewer?` (right, x ≈ 1220), y ≈ 640, with a
small "Guess!" tag. Nothing marked as the answer.

**question**. L1–L3: question card (top): "How many functions f from {1, 2, …, 12} to {1, 2, …, 12} satisfy f(f(n)) = 13 − n
for every n?" (full by ≈ 8 s). L4–L5: choices row (A 15, B 60, C 120, D 720, E 960) at y ≈ 620, each chip lighting as read.
L6 "Hi, I'm Vantee." nothing new (keep the card).

**asked**. L1: chips 1…12 row; a sample arrow out of 4 labelled `f` lands on a `?` chip (no real value). L2: a
second `f` arrow from `?` to chip **9**, with the label `13 − 4 = 9` (this is the rule itself, not a solution claim).
L3 "Call two numbers partners…": the row folds into the **six dominoes** (1/12, 2/11, 3/10, 4/9, 5/8, 6/7), each with a small
`= 13` tag under it; 1/12 and 2/11 flash as read. L4 "two steps of f must always land on your partner": a curved double-arrow
`f, f` on the 1/12 domino, top → bottom.

**try1** pause, `hold: 5`, `<Countdown seconds={5}>`, question card + choices still visible.

**sol1-loop** (chapter "Solution 1: Follow the loop"). Left: the loop square centred (560, 450), side 320: TL (400,290) = **1**,
TR (720,290) = **c**, BR (720,610) = **12**, BL (400,610) = **13 − c**. Right panel x 1000–1840, one row per step, 56 px:
- L1: chip 1 at TL, arrow TL→TR appears, TR chip "c" (orange). Row 1: `f(1) = c`.
- L2: dashed purple diagonal TL–BR labelled "partner of 1"; chip 12 at BR; arrow TR→BR. Row 2: `f(c) = 12` with a tiny
  note `f(f(1)) = 12`.
- L3: highlight c, and the goal "two steps from c → 13 − c" in grey under row 2.
- L4: chip `13 − c` at BL, arrow BR→BL. Row 3: `f(12) = 13 − c` (note: `f(f(c)) = 13 − c`).
- L5: arrow BL→TL. Row 4: `f(13 − c) = 1` (note: `f(f(12)) = 1`).
- L6: the four arrows glow in turn around the square (the one strong motion beat of the chapter), label "loop of 4".
- L7: two dashed diagonals: 1–12 tagged `1 + 12 = 13`, c–(13 − c) tagged `c + (13 − c) = 13`.

**sol1-c**. Keep the square small at left (scale 0.7). Right panel:
- L1: row `c = 1?  f(1) = 1 ⇒ f(f(1)) = 1 ≠ 12` then red ✗.
- L2: row `c = 12?  f(1) = 12 ⇒ f(12) = f(f(1)) = 12 ⇒ f(f(12)) = 12 ≠ 1` (two rows if wider than x 1880) then red ✗.
- L3: chips 2 3 4 5 6 7 8 9 10 11 light green, 1 and 12 greyed: badge **10 choices**.
- L4: the square fills with the example c = 2: TL 1, TR 2, BR 12, BL 11; arrows light in order 1→2, 2→12, 12→11, 11→1 as read.
- L5: four two-step arcs (purple, along the diagonals) 1⇒12, 2⇒11, 12⇒1, 11⇒2, each with a green ✓ (sums 13 each).

**sol1-count**. Top: the twelve chips in one row (y ≈ 200). Below, three loop squares (side 220) centred at x = 480, 960, 1440,
y = 480. Counter row at y ≈ 760 (centre), built factor by factor.
- L1: chips 2…11 highlighted (1 and 12 grey) → pick 2 → chips 1, 2, 12, 11 fly into square 1 (TL 1, TR 2, BR 12, BL 11).
  Counter: `10`.
- L2: the 8 remaining chips stay in the row; 3 gets a ring ("smallest left").
- L3: 3 and its partner 10 grey, the other six (4, 5, 6, 7, 8, 9) highlighted → pick 4 → 3, 4, 10, 9 fly into square 2
  (TL 3, TR 4, BR 10, BL 9). Counter `10 × 6`.
- L4: remaining 5, 6, 7, 8: ring on 5; 5 and 8 grey, 6 and 7 highlighted → pick 6 → square 3 (TL 5, TR 6, BR 8, BL 7).
  Counter `10 × 6 × 2`.
- L5: `10 × 6 × 2 = 120`, choice chip **C 120** pops green with the chime at the END of the line.

**sol2-teams** (chapter "Solution 2: Pair up the pairs"). The six dominoes in a row (positions above).
- L1: dominoes slide in, each tagged `= 13`.
- L2: a bracket groups two dominoes, label "team = 1 loop"; caption-free label "3 teams of 2".
- L3: domino 1/12 ringed, the other five dominoes flash in turn: `5`; then the smallest unteamed domino (3/10 in the example,
  after 1/12 teams with 2/11) ringed, three others flash: `5 × 3`.
- L4: last two team up: `5 × 3 × 1 = 15`. Final example teams: {1/12 + 2/11}, {3/10 + 4/9}, {5/8 + 6/7}, drawn as three brackets.

**sol2-join**.
- L1: the team 1/12 + 2/11 morphs into a square: TL 1, TR 2, BR 12, BL 11 (partners on the diagonals).
- L2: left copy: clockwise arrows 1→2→12→11→1; right copy: counterclockwise 1→11→12→2→1. The first arrow of each lights,
  then the other three lock in (small padlock or "forced" tag).
- L3: both copies overlay into one square with a two-headed circular arrow: "same loop, opposite directions".
- L4: `2 × 2 × 2 = 2^3 = 8` under the three team brackets (one `×2` per team).
- L5: `15 × 8 = 120`.
- L6: link card: `10 = 5 × 2`: "5 teammates for 1/12" × "2 directions".
- L7: small summary pill "names every factor".

**traps** (chapter "Common traps"). One red trap card per choice, the sum on the card:
- L1: card A **15** = `15` teams, ×8 missing (show `15 × 8` with `× 8` struck out).
- L2: card B **60** = `15 × 2 × 2` (one `× 2` missing, vs `15 × 2 × 2 × 2`).
- L3: card D **720** = `15 × 6 × 8`, the `6 = 3!` ways to order the three teams (show three brackets labelled 1st, 2nd, 3rd).
- L4: that `6` circled: "same split, counted 6 times".
- L5: `720 ÷ 6 = 120` (green).
- L6: card E **960** = `15 × 4^3 = 15 × 64`.
- L7: mini figure: arrow 1→2, then the arrow 2→12 locks in (forced, green), while a tempting free arrow 2→3 is struck red.

**variant** (chapter "Your turn: a variant"). Card: "f from {1, …, 8} to {1, …, 8}, f(f(n)) = 9 − n. How many functions?"
Chips 1…8 below. No answer.

**try2** pause, `hold: 5`, `<Countdown seconds={5}>`, the variant card visible.

**variant-ans**.
- L1: four dominoes 1/8, 2/7, 3/6, 4/5, each `= 9`.
- L2: 1 and 8 grey, 2–7 highlighted: `6`; example pick f(1) = 2 → square (TL 1, TR 2, BR 8, BL 7).
- L3: remaining 3, 4, 5, 6: ring on 3, choices 4 and 5 (3 and 6 grey): `6 × 2 = 12`, answer badge 12 (chime at line end).
- L4: teams: `3 × 2 × 2 = 12` (1/8 picks a teammate from 3).
- L5: five dominoes 1/10 … 5/6: two brackets, the fifth domino left alone with a red ✗ → `0`.

**recap** (chapter "Recap"). L1: one loop square with the `f, f` diagonal arc ("2 steps = partner"). L2: word card
"(ways to team up the pairs) × 2 for each loop" (no numbers: the voice says none here). L3 sign-off:
`<SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
- Chip "AMC 10 Practice". Hook (96 px): **"More Than 100?"** (shares no word with the title "f(f(n)) = 13 - n: How Many
  Functions? | AMC 10 Counting"; "100" in red).
- Figure: the rule `f(f(n)) = 13 − n` (big KaTeX, ≈ 80 px) above one loop square: TL **1**, TR **?**, BR **12**, BL **?**,
  green arrows around, a dashed purple diagonal 1–12. No 120, no choice row, no captions.

## Packaging (meta.json written)
Title "f(f(n)) = 13 - n: How Many Functions? | AMC 10 Counting" (55 chars). Pairs considered:
1. "f(f(n)) = 13 - n: How Many Functions? | AMC 10 Counting" + "More Than 100?" (chosen)
2. "Twelve Numbers, One Rule: How Many f? | AMC 10 Functions" + "Follow the Loop"
3. "Is It 15 Functions? Not Even Close | AMC 10 Counting" + "Teams of Pairs"
4. "Apply f Twice, Land on Your Partner | AMC 10 Counting Functions" (63, too long) + "Guess: 100+?"
5. "f of f of n = 13 - n, Counted in Loops | AMC 10 Functions" + "How Many f?"
Why 1 beat 2: the exact rule is what a student types and recognises in search, and the thumb carries the guess-first hook.
Query test: "AMC 10 counting functions", "f(f(n)) = 13 - n", "how many functions f(f(n))" all hit the title / description line 1.
Description has the "CHAPTERS" placeholder line for the builder.
