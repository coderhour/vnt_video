# Builder brief: 2026-12-01-three-friends-cafe

Question `amc_practice_amc10_mixed_template:c1-526`. Answer **5/32 (choice C)**. Variant (20-minute stays): **7/27**.
`verify.py` asserts everything (grid count, Monte Carlo, box volumes, trap values, variant). 57 lines, hook = surprise.
Sign-off line: "Happy solving!" -> `<SignOff text="Happy solving!" />`.
Colours: Ana = primary #0cc281, Ben = secondary #7b61ff, Cara = orange #f59e0b. Good region = success #21c45d, traps = #ef4343.
No figure in the bank: everything below is drawn from scratch. Never show 5/32 (or 10/64) before the sol1-total reveal line.

## Shared figures

**Timeline (T):** horizontal axis y = 520, x = 260 (3:00) to 1660 (4:00), 350 px per quarter hour; ticks + labels "3:00 3:15 3:30 3:45 4:00"
(in sol1-key relabel as units 0 1 2 3 4 under them). Visit bars: height 46, one row each (Ana y=300, Ben y=370, Cara y=440), 1 unit = 350 px long,
name label left of each bar. A bar starting at unit u spans x = 260+350u to 260+350(u+1); a bar starting after unit 3 is drawn past 4:00 (the cafe is open; only arrivals are limited) with the part past 4:00 lighter.

**Box (B):** oblique 3D cube, side 4 units. Projection: screen = (300,800) + x*(110,0) + y*(55,-40) + z*(0,-110)
(x = Ana's arrival, right; y = Ben's, "back"; z = Cara's, up). Corners: (0,0,0)->(300,800), (4,4,4)->(960,200). Fits x 300-960, y 200-800, leaving
the right half (x >= 1040) for equation rows. Axis labels "Ana", "Ben", "Cara" at the far ends, ticks 0-4 on each axis.
- **Slanted stick** (Ana first, Ana < 3): cross-section at x=t is the square y,z in [t, t+1]. End squares: at t=0 corners (0,0,0),(0,1,0),(0,1,1),(0,0,1);
  at t=3 corners (3,3,3),(3,4,3),(3,4,4),(3,3,4). It runs along the cube's main diagonal (that is correct, not a drawing accident).
- **Leaning pyramid tip** (Ana in 3..4): base = the t=3 square above, apex (4,4,4) = the cube's far corner. Volume 1/3.
- Draw stick + tip as one green solid with clear edges, opaque-ish fill (alpha 0.55), not several overlapping translucent layers.

## Scenes

- **intro** (2 lines): T from frame 0 with three bars sliding in (Ana starts 0.9, Ben 1.5, Cara 1.7 units); overlap [1.7, 1.9] glows green on line 1.
  Line 2: big text "less than 1 in 6" (pill), no fraction from the choices.
- **question** (5 lines): question card (full prompt as on the bank) with the five choices as chips A-E: 1/64, 1/8, 5/32, 3/16, 7/16 (`\dfrac`, >= 48 px). Full card up by ~8 s.
  Line 5 "Hi, I'm Vantee." no new visual.
- **asked** (2 lines): T again. Line 1: the three 15-min bars. Line 2: a vertical dashed "moment" line sweeps across; it turns green while inside all three bars ([1.7,1.9]), grey elsewhere.
- **try1**: pause card, `<Countdown seconds={5}>`, the question card shrunk beside it.
- **sol1-key** (5 lines): T with unit labels 0-4. L1 relabel ticks to 0 1 2 3 4 ("1 unit = 15 min"). L2 bars = 1 unit. L3 highlight the first bar (Ana, start 0.9) and a bracket "leaves" at its end.
  L4 last arrival = Cara at 1.7: green check (bars only, no decimal labels: the voice does not say 0.9, 1.7, 1.9). Then Cara steps (no tween) to 2.2: overlap vanishes, red gap, red cross. L5 row: `\text{last} - \text{first} \le 1`.
- **sol1-box** (4 lines): B draws itself edge by edge on L1, axes labelled as spoken (across / back / up). L2 rows "4 × 4 × 4 = 64". L3: one sample dot inside the box with its three coordinates shown e.g. (0.9, 1.5, 1.7). L4 row `P = \dfrac{\text{good volume}}{64}`.
- **sol1-stick** (7 lines): L1: Ana's axis marker at t (slider at t = 1.2, stepping), rows "Ben, Cara between t and t+1". L2: the 1x1 square cross-section at x=t drawn in green inside B.
  L3: slide t from 0 to 3, leaving the square's trail = slanted stick (ghost squares at t=0,1,2,3). L4: a deck-of-cards inset (straight stack -> pushed stack, same cards), row "3 × 1 × 1 = 3".
  L5: t moves 3 -> 4, the square shrinks to the point (4,4,4) (show squares at t=3, 3.5, 4). L6: the tip solid fills in; label "base 1 × 1, height 1". L7: row "pyramid = 1/3 of its box" with a 1x1x1 wireframe box around the tip, row "tip = 1/3".
- **sol1-total** (4 lines): L1 row `3 + \dfrac13 = \dfrac{10}{3}`. L2: three mini boxes side by side (each ~260 px, same projection scaled), labelled "Ana first", "Ben first", "Cara first", each with its own shape (turned) — do NOT overlay all three in one box.
  L3 row `3 \times \dfrac{10}{3} = 10`. L4 reveal `\dfrac{10}{64} = \dfrac{5}{32}` + Answer badge "C" + chime at END of line.
- **sol2** (3 lines): T with Ana's bar at t and a green bracket window [t, t+1]. L2: Ben and Cara dots inside the window with "1/4" each. L3 rows `\dfrac14 \times \dfrac14 = \dfrac1{16}`, `3 \times \dfrac1{16} = \dfrac{3}{16}` labelled "rough".
- **sol2-fix** (7 lines): L1: shade 3:45-4:00 orange; move Ana's start to 3.5 units: window clipped at 4:00 (show the cut part red). L2: row "chance 1/4", plus 4 small squares shrinking (side 1, 0.75, 0.5, 0.25 -> dot) echoing the pyramid.
  L3 row `\dfrac13 \times \dfrac1{16} = \dfrac1{48}`. L4 row `\dfrac14 \times \left(\dfrac1{16} - \dfrac1{48}\right)`. L5 `= \dfrac1{96}`. L6 rows `3 \times \dfrac1{96} = \dfrac1{32}`, `\dfrac{3}{16} - \dfrac1{32} = \dfrac{5}{32}` (green). L7 pill "rough guess, then trim the edge".
- **traps** (7 lines), one red card per choice, keep each on screen while spoken:
  - D card (L1): "3/16 = rough answer, no edge fix" with the clipped window icon.
  - E card (L2-L4): 2D square 4x4 (Ana across, Ben up, y up), green diagonal band |a - b| <= 1, two red corner triangles with legs 3. L3 row `1 - \left(\dfrac34\right)^2 = \dfrac{7}{16}`. L4: add "+ Cara" -> arrow down "smaller".
  - A card (L5-L6): B with only the corner cube [0,1]^3 shaded red, row `\left(\dfrac14\right)^3 = \dfrac1{64}`, label "3:00-3:15 only". L6: whole box flashes "meet any time".
  - B card (L7): two bars out of 64: 8 (red) vs 10 (green), row `\dfrac18 = \dfrac{8}{64}`.
- **variant** (2 lines): card "Each stays 20 minutes", same T with 3 units (3:00 3:20 3:40 4:00, 1 unit = 20 min).
- **try2**: pause card `<Countdown seconds={5}>`, variant card visible.
- **variant-answer** (4 lines): L1 B redrawn 3x3x3, row "3 × 3 × 3 = 27". L2: stick from t=0 to 2 + tip at t=2..3, rows "2 + 1/3". L3 rows `\dfrac73`, `3 \times \dfrac73 = 7`, `\dfrac{7}{27}` reveal + chime at line end.
  L4 row `\dfrac39 - \dfrac2{27} = \dfrac{7}{27}` with a check mark.
- **recap** (3 lines): L1 timeline icon "last arrival before first leaves". L2 mini box with stick + tip, "× 3". L3 SignOff "Happy solving!".

## Thumb
Chip "AMC 10 Practice". Hook (96 px, 3 words): **"Think It's 3/16?"** with "3/16" in red #ef4343. Figure: the timeline T big, three coloured bars
(Ana/Ben/Cara, overlapping a little) on a 3:00-4:00 axis, a big "?" above the overlap. No 5/32, no choice row, no captions.
Title (for reference, not on the thumb): "3 Friends, 15 Min Each: Will They Meet? | AMC 10 Probability".
