# Build brief: 2026-12-28-three-at-the-park-twenty-minutes

Question `amc_practice_amc10_counting_template:c5-128` (level 5). Answer **B = 7/27** (index 1). Variant (30-minute stays) answer **1/2**.
Parent: `2026-12-01-three-friends-cafe` (15-minute stays, 5/32). `narration.json` and `verify.py` are the contract. Lines are 0-indexed
(L0 = first line of a scene). 1920x1080, stage above y ~ 860, maths >= 48 px, `\dfrac`, badge "AMC 10-style · Level 5", both pauses
`Countdown seconds={5}` with the question card visible, chime at the END of each reveal line. The bank has no figure.

Prompt (verbatim): "Ann, Ben and Cy each arrive at a park at a random time between 1:00 and 2:00, independently. Each one stays exactly \(20\) minutes after arriving. What is the probability that at some moment all three are at the park together?"
Choices: A \(\frac{1}{27}\), B \(\frac{7}{27}\), C \(\frac{1}{3}\), D \(\frac{5}{9}\), E \(\frac{20}{27}\).

## What differs from the parent
- Names Ann / Ben / Cy, a park, 1:00-2:00, 20-minute stays. The hour is **3 units** (parent 4), the box 3x3x3 = 27, stick 2, tip 1/3, total 7.
- The parent's VARIANT has this question's numbers; its variant-answer scene is a useful model for the box. The variant here is new (30 minutes, box 2x2x2).
- sol2-fix speaks of Ann coming after 1:40 (chance 1/3), not of "the first friend" (the first of three is that late far less often). Keep labels to match.
- Traps: C is the rough answer, D two named friends, E the complement (new story), A one set third. The parent's 8-of-64 card has no match here.
- Box projection changed (below): the parent's makes the stick nearly edge-on.

## Shared figures
Ann = #0cc281, Ben = #7b61ff, Cy = #f59e0b. Good region #21c45d, traps #ef4343.

**Timeline (T):** axis y = 520, x = 250 (1:00) to 1660 (2:00), 470 px per 20 minutes; ticks 1:00, 1:20, 1:40, 2:00 at x = 250, 720, 1190, 1660.
Bars: height 46, rows Ann y = 300, Ben 370, Cy 440, 470 px long, name left of the bar. A bar starting at unit u spans 250+470u to 720+470u.
Example starts: Ann 0.6, Ben 1.1, Cy 1.4 -> overlap [1.4, 1.6] = x 908 to 1002. A bar may run past 2:00 (only arrivals are limited): draw that part lighter.

**Box (B), side 3:** screen = (240, 800) + x(147, 0) + y(90, -30) + z(0, -147); x = Ann (across), y = Ben (back), z = Cy (up).
(3,3,3) -> (951, 269). Rows go at x >= 1060. Ticks 0 to 3 on each axis, names at the far ends.
- Slanted stick (Ann first, t from 0 to 2): slice at x = t is the square y, z in [t, t+1]. Start square (0,0,0) (0,1,0) (0,1,1) (0,0,1); end square (2,2,2) (2,3,2) (2,3,3) (2,2,3).
- Leaning tip (t from 2 to 3): base = the end square, apex (3,3,3). Slice at t has side 3 - t.
- One green solid (fill alpha 0.55, clear edges), not layered translucent pieces.
**Box, side 2 (variant):** (240, 800) + x(220.5, 0) + y(135, -45) + z(0, -220.5). Stick t from 0 to 1, tip t from 1 to 2, apex (2,2,2).

## Not on screen too early
- 7/27 only in the choice chips (never highlighted) before sol1-total L3. 7/3 not before sol1-total L0; 7 not before its L2.
- Choice letters' stories not before traps. In sol2, show 3/9 (not 1/3) as the rough answer; "= 1/3" appears on the C card.
- Variant: 4/8 and 1/2 not before variant-answer L2.
- No decimal labels on the example bars: the voice does not say them.

## Scenes
- **intro** (1): T from frame 0, the three bars slide in, a "?" over the overlap. No probability words or numbers beyond "20 min".
- **question** (5): full prompt card + chips A-E, up by ~8 s. L0 marks 1:00-2:00, L1 "20 minutes", L2 the goal, L3 chips light as read. L4 nothing new.
- **asked** (2): L0 T with three bars, "20 min" on each. L1 a vertical dashed line sweeps; green only inside all three bars.
- **try1**: countdown, question card beside it.
- **sol1-key** (5): L0 units 0 1 2 3 under the clock labels, "1 unit = 20 min". L1 bracket "1 unit" on each bar. L2 highlight Ann's bar, "leaves" at its end.
  L3 Cy at 1.4: green check; then Cy steps (no tween) to 1.9: gap after Ann's end (1.6), red cross. L4 `\text{last} - \text{first} \le 1`.
- **sol1-box** (4): L0 B draws itself, axes named as spoken. L1 `3 \times 3 \times 3 = 27`. L2 one dot at (0.6, 1.1, 1.4) with dashed guides to the axes. L3 `P = \dfrac{\text{good volume}}{27}`.
- **sol1-stick** (7): L0 marker t on Ann's axis at 0.8, row "Ben, Cy between t and t + 1". L1 the 1x1 slice, green, "1 × 1". L2 t runs 0 to 2 leaving the stick (ghost squares at 0, 1, 2), bracket "2" along Ann's axis.
  L3 inset: a straight deck pushed slanted, `2 \times 1 \times 1 = 2`. L4 t runs 2 to 3, slices at 2, 2.5, 3 shrink to the apex. L5 tip fills in, "base 1 × 1, height 1". L6 1x1x1 wire box round the tip, `\text{tip} = \dfrac13`.
- **sol1-total** (4): L0 `2 + \dfrac13 = \dfrac73`. L1 three mini boxes side by side, "Ann first", "Ben first", "Cy first", each with its own turned shape (swap the roles of the axes; do NOT overlay them).
  L2 `3 \times \dfrac73 = 7`. L3 reveal `\dfrac{7}{27}` + badge B + chime.
- **sol2** (3): L0 T, 2:00 wall greyed out. L1 Ann's window [t, t+1] in green, Ben and Cy dots inside, `\dfrac13` each. L2 `\dfrac13 \times \dfrac13 = \dfrac19`, `3 \times \dfrac19 = \dfrac39` tagged "rough".
- **sol2-fix** (8): L0 the 2:00 wall returns, shade 1:40-2:00 (x 1190 to 1660); Ann at 2.5 units (x 1425), the window part past 2:00 (1660 to 1895) red. L1 `\text{Ann late: } \dfrac13`, squares of side 1, 0.75, 0.5, 0.25, dot.
  L2 `\dfrac13 \times \dfrac19 = \dfrac1{27}` with a small pyramid icon by the first 1/3 (it is an average over the late times). L3 `\dfrac13 \times \left(\dfrac19 - \dfrac1{27}\right)`, first 1/3 tagged "Ann late".
  L4 `= \dfrac13 \times \dfrac2{27} = \dfrac2{81}`. L5 `3 \times \dfrac2{81} = \dfrac2{27}`, `\dfrac39 = \dfrac9{27}`. L6 `\dfrac9{27} - \dfrac2{27} = \dfrac7{27}` green + chime. L7 pill "rough guess, then trim the edge".
- **traps** (8), one red card per choice: L0 C: `\dfrac39 = \dfrac13`, the cut window icon.
  L1-L4 D: 3x3 square, Ben across, Cy up, 160 px per unit; green band |b - c| <= 1; red corner triangles with legs 2: (1,0) (3,0) (3,2) and (0,1) (0,3) (2,3). L2 corners pulse. L3 they slide together into a 2x2 square, `\dfrac{9 - 4}{9} = \dfrac59`. L4 "+ Ann -> smaller".
  L5 E: B with the good part (three mini boxes, green) vs the rest red, `1 - \dfrac7{27} = \dfrac{20}{27}`. L6 A: B with only the cube [0,1]^3 red, `\left(\dfrac13\right)^3 = \dfrac1{27}`, "1:00-1:20 only". L7 the dot from sol1-box, outside that cube but good, lights green.
- **variant** (2): card "Each stays 30 minutes", T with ticks 1:00, 1:30, 2:00 (705 px per unit). **try2**: countdown, card visible.
- **variant-answer** (4): L0 side-2 box, `2 \times 2 \times 2 = 8`. L1 stick + tip, `1 + \dfrac13`. L2 `= \dfrac43`, `3 \times \dfrac43 = 4`, reveal `\dfrac48 = \dfrac12` + chime.
  L3 `\dfrac34 - \dfrac14 = \dfrac12`, with small notes under the terms: `3 \times \dfrac12 \times \dfrac12` and `3 \times \dfrac12 \times \left(\dfrac14 - \dfrac1{12}\right)`.
- **recap** (3): L0 timeline icon "last arrives before first leaves". L1 mini box, stick + tip, "× 3". L2 `<SignOff text="You have got this!" />`.

## Traps in one line each
A 1/27: (1/3)^3, one set third of the hour · C 1/3: 3 × 1/9, no edge fix · D 5/9: two named friends only, 1 - 4/9 · E 20/27: 1 - 7/27, never all together.

## Thumb
Chip "AMC 10 Practice", hook **"What Are the Odds?"** ("Odds?" red). Figure: T big with three coloured bars labelled Ann, Ben, Cy on a 1:00-2:00 axis and a "?" over the overlap. No box, no fraction.
Title: "Can All 3 Friends Meet in the Park? | AMC 10 Probability".

## As built (Composition.tsx)
- Box projection and T geometry as above; bars are 56 px high with 48 px "20 min" / "1 unit" texts (asked scene: T compressed, top 530, bars 52 px).
- Choice chips are visible from the start of the question scene (frame ~221) and light as read; `asked` and both pause cards show the full question card; pause 2 (open question) has no choices.
- sol1-key L0 shows unit numbers under the clock labels; each bar gets "1 unit" text in L1 (no separate bracket per bar, one bracket on Ann).
- Review: box figure drawn 32 px higher (origin y 768); sol1-key shows the good case on L3, the gap at the start of L4, then the good case again with last - first <= 1; the three mini boxes include the pyramid tip; sol2-fix has Ann at 2.4 units (window ends x 1848).
- sol1-box dot has dashed guides but no coordinate label; sol1-stick bracket "2" is a thick green segment on Ann's axis.
- sol2: rough 3/9 is shown (not 1/3); the cut-window icon of trap C is a small 1:00-2:00 strip; trap E shows the box in red plus three small green boxes.
- Reworded for TTS (narration.json + script.md): "With Ann first: a stick…" is now "Say Ann arrives first, and we get a stick one unit across, volume one, plus a pyramid tip of one over three." (variant-answer L1).
