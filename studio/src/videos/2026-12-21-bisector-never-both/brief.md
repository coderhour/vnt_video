# Builder brief: 2026-12-21-bisector-never-both

Question `amc_practice_amc10_counting_template:c2-064` (AMC 10, level 5). Answer **B, 2 − π/2 (≈ 0.43)**.
`verify.py` checks every claim below (run it, it asserts). 60 lines. Hook pattern: **surprise** ("never both at once").
Sign-off: "Happy solving!" (`<SignOff text="Happy solving!" />` on recap line 3).

## Figure (one shared component, used in every scene)
Math coordinates, y UP: A(0,0) B(1,0) C(1,1) D(0,1). Screen: square of side 560 px, A at screen (180, 800),
B (740, 800), C (740, 240), D (180, 240) (keep it above y ≈ 860). Labels A B C D outside the corners, ≥ 48 px.
So on screen: A bottom-left, B bottom-right, C top-right, D top-left. Side BC = right side, CD = top side.
- Bisector of AP: line {X : 2 X·P = |P|²}; clip it to the square (and draw it a bit past, dashed, is fine). Draw it in
  secondary `#7b61ff`, with a small right-angle mark where it meets AP and a tick at the midpoint M = P/2.
- Example spots (all checked in verify.py):
  - P1 = (0.75, 0.15): bisector hits AB at (0.39, 0) and **CD at (0.19, 1)**  → "cuts CD".
  - P2 = (0.15, 0.75): bisector hits AD at (0, 0.39) and **BC at (1, 0.19)**  → "cuts BC".
  - P3 = (0.5, 0.5): bisector x + y = 0.5 hits AB and AD → "cuts neither".
- Quarter circles: radius 1 (= full side) centred B (arc from A to C, bulging toward D) and centred D (arc from A to C,
  bulging toward B). The **lens** = between the two arcs, symmetric about diagonal AC. Corner piece outside D's circle
  = region near B; corner piece outside B's circle = region near D. These two corner pieces touch only at A and C.
- When P moves, move it continuously only between example spots (all states are valid), and update the bisector live.
  Highlight the crossed side (BC or CD) in green `#21c45d` while it is crossed; never show both lit at once.

## Global rules
- Never show 2 − π/2, ≈ 43%, or "B" as the answer before `sol1-lens` line 6. The choice row in `question` lists all 5 neutrally.
- Never shade the lens or any quarter-circle region before `sol1-corners` line 5 (B's circle) / `sol1-lens` line 1 (lens).
- Never show the "midpoint below BD" argument before `sol2-midpoint`.
- Do not show the variant's answer (π/4) before `variant-sol` line 6.
- KaTeX: use `\dfrac{\pi}{4}`, `2-\dfrac{\pi}{2}` etc.; digits ≥ 48 px.

## Scenes
**intro** (figure from frame 0): square with P at P1, bisector drawn, CD lit green (line 0, "side C D"), then P slides to P2,
BC lit green ("side B C"). On "NEVER both" a small "BC and CD? ✗" badge. Line 1: a "?" over the two sides. No numbers.

**question**: full question card on the right (x ≈ 880–1860): prompt text + the 5 choices
A 1 − π/4, B 2 − π/2, C π/2 − 1, D 3/2 − π/4, E π/4. Figure stays left with P at P1. Line 0: side length "1" labels.
Line 1: P dot pops. Line 2: bisector redraws, sides BC and CD outlined. Line 3 (name line): nothing new.

**asked**: line 0: segment AP, its midpoint M tick, right-angle mark. Line 1: P glides P1 → P3 → P2 with the line swinging;
goal pill "P(cuts BC or CD) = ?".

**try1**: pause card, `<Countdown seconds={5}>`, question + figure still visible.

**sol1-test**: P at P1. Line 0: one point X on the bisector with two equal dashed segments XA, XP (tick marks "=").
Line 1: tint the two halves: A's side pale blue, labelled "nearer A"; P's side pale green, "nearer P".
Line 2: rule card "Side crossed ⇔ its ends are on different sides". Line 3: on side CD show D on A's side (blue dot) and C on P's side (green dot), bisector crossing between them.

**sol1-corners**: line 0: diagonal CA labelled √2. Line 1: CP drawn, "CP < √2 = CA". Line 2: C gets a permanent green "nearer P" dot.
Line 3: focus side BC. Line 4: BA = 1 labelled, "B nearer A ⇔ BP > 1". Line 5: draw B's quarter circle (radius 1, A→C); shade
OUTSIDE it (near D) lightly with label "BC crossed". Line 6: draw D's quarter circle; "CD crossed ⇔ DP > 1".

**sol1-lens**: line 0: "neither ⇔ BP < 1 and DP < 1". Line 1: shade the lens (both arcs). Line 2: draw diagonal AC, two slices.
Line 3: equation row `\dfrac{\pi}{4}-\dfrac{1}{2}` with B's quarter disc outlined and triangle ABC hatched (the slice = quarter disc
minus triangle, on D's side of AC). Line 4: `2\left(\dfrac{\pi}{4}-\dfrac12\right)=\dfrac{\pi}{2}-1`. Line 5: "square = 1".
Line 6: `1-\left(\dfrac{\pi}{2}-1\right)=2-\dfrac{\pi}{2}`. Line 7: "≈ 43%". Line 8: Answer badge B, chime at END of line 8.

**sol2-corners**: clean figure. Line 1–2: shade the corner piece outside D's circle (near B) green, label `1-\dfrac{\pi}{4}`.
Line 3: shade the corner piece outside B's circle (near D), label `1-\dfrac{\pi}{4}`. Line 4: "overlap?" between them.

**sol2-midpoint**: line 0: P at P1, AP and midpoint M (dot). Line 1: small square [0, ½]² at A (corner (0,0)–(½,½)), shaded;
diagonal BD drawn; M glides around inside the small square as P moves (P anywhere ⇒ M = P/2 inside it). The small square
touches BD only at its corner (½, ½). Line 2: a sample line clipping corner C (e.g. through (1, 0.6) and (0.6, 1)), shown
inside triangle BCD, i.e. on C's side of BD. Line 3: the "never both" badge from the intro returns, ✓. Line 4:
`\left(1-\dfrac{\pi}{4}\right)+\left(1-\dfrac{\pi}{4}\right)=2-\dfrac{\pi}{2}`. Line 5: tip pill "No overlap → just add".

**traps** (trap cards, red `#ef4343` ✗; each card shows its region on a mini square):
- A `1-\dfrac{\pi}{4}`: only the corner piece near B (CD crossed), BC piece missing.
- C `\dfrac{\pi}{2}-1`: the lens (misses both).
- D `\dfrac32-\dfrac{\pi}{4} = 1-\left(\dfrac{\pi}{4}-\dfrac12\right)`: one minus ONE slice.
- E `\dfrac{\pi}{4}`: inside D's quarter circle (misses CD).
(Card values are checked in verify.py. No decimals on the cards: they are not spoken.)

**variant**: same figure, now sides AB (bottom) and CD (top) outlined. Question card: "P(bisector of AP crosses AB or CD) = ?"
**try2**: pause card, `<Countdown seconds={5}>`.
**variant-sol**: line 0: A gets a blue "nearer A" dot; "AB crossed ⇔ BP < 1". Line 1: shade INSIDE B's quarter circle.
Line 2: shade outside D's quarter circle. Line 3–4: the leftover region (inside D's circle, outside B's = D's quarter disc minus
the lens) outlined in grey: it is the corner piece at D bounded by AD, DC and B's arc (it lies wholly inside D's disc). Line 5: `\dfrac{\pi}{4}-\left(\dfrac{\pi}{2}-1\right)=1-\dfrac{\pi}{4}`.
Line 6: `1-\left(1-\dfrac{\pi}{4}\right)=\dfrac{\pi}{4}`, answer badge, chime at end of line.

**recap**: line 0–1: the rule card "crossed ⇔ one end nearer A, the other nearer P" with the P1 figure. Line 2: three chips
"test the corners → shade the regions → area = probability". Line 3: `<SignOff start={at(scene, 3, 0.1)} text="Happy solving!" />`.

## Thumb (`<slug>-thumb`, ThumbFrame)
Chip "AMC 10 Practice". Hook (96 px): **"Never Both Sides?"** (shares no word with the title
"Bisector of AP: Hit BC or CD? | AMC 10 Probability"). Figure big: the square with A B C D, P at P1, AP and its purple
bisector, side CD glowing green and side BC glowing with a "?" . No regions, no lens, no answer, no choices.

## Packaging (meta.json written)
Title pairs considered (title / thumb hook):
1. "Bisector of AP: Hit BC or CD? | AMC 10 Probability" / "Never Both Sides?"  <- chosen
2. "It Cuts BC or CD, Never Both | AMC 10 Geometric Probability" / "Which Side?"
3. "Random P: Does Its Bisector Hit BC or CD? | AMC 10 Probability" (62 chars, too long) / "Never Both?"
4. "Random Point in a Square: Which Side? | AMC 10 Probability" / "Cut BC or CD?"
5. "Perpendicular Bisector of AP: Hit BC or CD? | AMC 10 Probability" (64, too long) / "One Side Only?"
Why 1 beat 2: 2 spends the title on the surprise the thumb should carry; 1 states the puzzle (searchable "Bisector")
and the thumb adds the surprise. Query test: "AMC 10 perpendicular bisector probability", "random point in square
probability" -> words in title + description line 1. Description has a "CHAPTERS" placeholder line for the chapter list.
