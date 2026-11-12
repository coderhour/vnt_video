# Build brief: 2026-11-11-distance-rate-time

**AMC 8 Core Formulas** series (skill `.claude/skills/math-formula/SKILL.md`, read it AND
`.claude/skills/math-explainer/SKILL.md` steps 4–8). Model the build on the pilot `2026-11-11-pythagorean-theorem`.
No `question_id`: `meta.json` gets `"contest": "AMC 8"`, `"formula": "amc8-rate"`. Badge (top right, Explainer `badge`
prop): `AMC 8 Core Formula`. `narration.json` and `verify.py` are the contract: do not change maths or meaning (reword
only for TTS, and list it). Line numbers below are 1-based per scene.

## Colours (one per variable, whole video, figure AND equations)
- d (distance, miles / km / meters) = primary green `C.primary` #0cc281
- r (rate, speed: 30 mph, 6 km/h, 4 m/s …, also a and b in Pro tip two) = violet `C.violet` #7b61ff
- t (time: hours, minutes, seconds, hour blocks) = amber `C.amber` #f59f0a
- average speed (the "?" cell, 40, 9, the target 6 in Ex 3) = blue `C.blue` #3c83f6
- traps / wrong moves = red #ef4343; correct answer chips = success green `C.green`.
KaTeX: `{\color{#0cc281}d} = {\color{#7b61ff}r} \times {\color{#f59f0a}t}`; `{\color{#7b61ff}r} = \dfrac{\color{#0cc281}d}{\color{#f59f0a}t}`,
`{\color{#f59f0a}t} = \dfrac{\color{#0cc281}d}{\color{#7b61ff}r}`. Numbers take their variable's colour when they sit in
a d/r/t slot (60 miles green, 30 mph violet, 2 h amber). Use `\dfrac` everywhere (digits ≥ 48 px).

## Figure 1: the trip (intro, proof2, traps L1, Thumb-adjacent, short hook)
A road: horizontal grey line, Home pin at the left end, Lake pin at the right end (stage x ≈ 260…1400, y ≈ 420).
Above the road a right-pointing arrow with a small car, label `30 mph` (violet). Below it a left-pointing arrow, label
`60 mph` (violet). In the intro NO distance label (the "60 miles each way" is first said in proof2 L1).
- **intro L1**: road + both arrows on screen from frame 0 (car drives right on "there", back on "sixty back").
  On "forty-five?" a big `\text{average} = 45\,?` (blue "average", 45 in black) appears; on "No!" a red ✗ stamp on the 45.
  **40 must NOT appear anywhere before proof2 L7** (not in the intro, names, rules, chips, Thumb).
- **intro L2**: title card "Distance = Rate × Time" (≥ 96 px) over the faded road.

## Figure 2: the formula card (names, rules, summary)
- **names L1** `d = r × t` built term by term, ≥ 120 px, centred, coloured. Under each letter its word in the same colour:
  "distance", "rate", "time". L2 "rate" glows, a sub-label "speed: how far in 1 hour (or 1 second)". L3 d and t glow.
- **rules L1** pill "steady speed" (✓ icon). L2 pill "units match: miles per HOUR ↔ time in HOURS".
  L3 mini road with a 2-hour amber brace and `30 mph`. L4 row `30 × 2 = 60` (30 violet, 2 amber, 60 green) and "60 miles".
  L5 the two forms appear as two smaller cards beside the main one: `r = \dfrac{d}{t}` and `t = \dfrac{d}{r}`.

## Figure 3: the number line (proof1) — key visual #1, build exactly
A number line in miles, x from 0 to 75 miles, scale 18 px/mile, origin at stage x = 260, y = 560 (so 30 mi = x 800,
60 mi = x 1340). Ticks + labels only at 0, 30, 60 (no 90; the 15 tick appears at L6). Car icon at 0.
Each "hour block" = a violet-tint rectangle 30 mi long × 70 px tall sitting on the line, its own violet outline, label
`30` inside (violet), and under the line an amber tag `1 h`.
- **L1** line draws left→right, label "miles" at the right end.
- **L2** the car drives 0→30 while block 1 (0–30) grows behind it; amber `1 h` under it.
- **L3** after "one hour" a pin "30"; then block 2 (30–60) grows as the car drives 30→60, amber `1 h`; green bracket
  0–60 above both blocks with `60`.
- **L4** a second, generic strip below (y = 760): 4 violet blocks labelled `r`, `r`, `r` then `⋯` then `r`
  (equal widths 200 px), amber brace under them `t \text{ hours}`, green bracket over them `d`.
- **L5** row under the strip: `d = \underbrace{r + r + \dots + r}_{t \text{ copies}} = r \times t`; on "That's the formula"
  the `r × t` part flies up and lands on a small `d = r × t` card (top right) that stays for proof2.
- **L6** back on the numeric line: a third half-width block 0–15 (hatched violet) with the `15` tick appearing,
  amber tag `\tfrac12 \text{ h}`, row `30 × \dfrac12 = 15`.

## Figure 4: the trip as a d-r-t table (proof2) — reuse Figure 1's road on top
Road (Figure 1, smaller, top half) now with a green label `60 miles` over its full length (L1). Below it a table, 4
columns × 4 rows, cells ≥ 56 px text: header `trip | d | r | t` (d/r/t coloured); rows `there | 60 | 30 | ·`,
`back | 60 | 60 | ·`, `total | · | · | ·`. Empty cells show a light dot, never a number.
- **L1** label `60 miles` on the road (each way: the label sits above the out arrow AND below the back arrow).
  Table draws with the `d` and `r` cells of both rows filled.
- **L2** `t = \dfrac{d}{r}` card glows; there-row t cell: `\dfrac{60}{30} = 2` → `2 h` (amber).
- **L3** back-row t cell: `\dfrac{60}{60} = 1` → `1 h`.
- **L4** blue definition card: `\text{average speed} = \dfrac{\text{total } d}{\text{total } t}`.
- **L5** total-row d cell `60 + 60 = 120`. **L6** total-row t cell `2 + 1 = 3`.
- **L7** total-row r cell: `\dfrac{120}{3} = 40`, the cell turns blue, 40 big (strong motion beat); a red `45` with a
  strike-through next to it. Soft chime at the END of the line.

## Figure 5: the hour bars (proof3) — key visual #2, build exactly
A bar chart, left/centre of the stage. Axes origin at stage (360, 900); y axis = miles, 6 px per mile (60 mi = 360 px,
top at y = 540), ticks + labels at 0, 30, 60 only (40 appears at L5). x axis = hours: three columns, each 220 px wide
with 40 px gaps: col 1 x 400–620, col 2 x 660–880, col 3 x 920–1140; amber labels under them `hour 1`, `hour 2`, `hour 3`.
Bars (green fill = miles that hour, label on top in green): bar 1 0–30 mi, bar 2 0–30 mi, bar 3 0–60 mi. Small violet tags
inside the bars: `30 mph` (bars 1, 2), `60 mph` (bar 3).
- **L1** axes draw. **L2** bars grow one at a time on "Hour one", "Hour two", "Hour three", labels `30`, `30`, `60`.
- **L3** bars 1 and 2 pulse together with an amber brace `2 h at 30 mph`; bar 3 gets `1 h at 60 mph`.
- **L4** bar 3's top 20 miles splits (thin white cut lines at 40 and 50 mi) into two chunks, each its own outline and
  its own tint (keep them distinct from the bars while moving, ~35 frames each, one at a time, PURE TRANSLATIONS):
  - chunk A (the top one) first = col 3, 50–60 mi → bar 1 at 30–40 mi, in TWO straight moves: slide left at constant
    height by −520 px (it passes over col 2 at 50–60 mi, far above bar 2's top at 30), then drop straight down by
    +120 px (20 mi). Never move it diagonally: a diagonal path dips into chunk B while still over col 3.
  - then chunk B = col 3, 40–50 mi → bar 2 at 30–40 mi: slide left −260 px at constant height, then drop +60 px (10 mi).
  Each chunk shows `10` while it moves. After landing they keep their tint until L5.
- **L5** chunks recolour to bar green, all three bars read `40`; blue dashed line across at 40 mi with label `40`
  and the row `30 + 10 = 40` (twice) / `60 − 10 − 10 = 40`. Strong beat.
- **L6** a red dashed line at 45 mi (just above the blue one) labelled `45 = \text{average of speeds}` ✗; under the chart
  the blue card from proof2 L4 returns: `\text{average speed} = \dfrac{\text{total } d}{\text{total } t}`.

## Figure 6: the bus (ex1, ex1-solve, traps L3–L4, short `use`)
A one-hour block (violet tint, 1080 px wide, stage x 420–1500, y 520–600) labelled `45 miles` (green) above it and
`1 \text{ hour} = 60 \text{ min}` (amber) under it; a bus icon at its left end.
- **ex1 L1** bus + `45 mph` (violet). **L2** amber `40 \text{ min}` with a "?" over a green bracket (no length yet).
- **ex1-solve L1** formula card `d = r × t`. **L2** "per HOUR" and "minutes" both get red underlines, tag "units don't match".
- **L3** rows `40 \text{ min} = \dfrac{40}{60} \text{ h} = \dfrac{2}{3} \text{ h}` (each = appears on its words).
- **L4** two white cut lines split the block into three equal pieces (x 420–780, 780–1140, 1140–1500), amber `20 min`
  under each. No mile numbers on the pieces yet.
- **L5** row `45 ÷ 3 = 15`, `15` appears in each piece; then the first two pieces glow green with a bracket `40 min`,
  row `15 + 15 = 30`.
- **L6** row `d = 45 × \dfrac{2}{3} = 30`; answer chip "30 miles" (success green), chime at END of line.
  **30 must NOT appear before ex1-solve L5.** (There are no choice chips in Example 1.)

## Figure 7: Rosa's run (ex2, try2, ex2-solve, traps L2)
Two strips, one above the other, both starting at stage x = 300:
- distance strip (y = 420): 3 equal segments of 1 km, each 400 px (x 300–700, 700–1100, 1100–1500), green km ticks
  `0, 1, 2, 3 \text{ km}`, violet speed labels inside: `6`, `10`, `15` km/h. A runner icon at 0.
- time strip (y = 640), shown from ex2-solve L2: widths proportional to the time, 40 px per minute: 10 min = 400 px
  (x 300–700), 6 min = 240 px (700–940), 4 min = 160 px (940–1100); amber labels `10 min`, `6 min`, `4 min`; dotted
  connectors join each km segment to its time segment (equal distances, unequal times).
- **ex2 L1** distance strip, `3 km` bracket. **L2** the three speeds appear on their words. **L3** blue "average speed = ?".
  **L4** choice chips A `\dfrac{3}{20}` B `9` C `10` D `10\tfrac{1}{3}` (mixed number: check its digits still render ≥ 48 px; scale the chip's `Tex` up if not) E `20`.
- **try2**: pause card, `<Countdown seconds={5}>`.
- **ex2-solve L1** blue card `\dfrac{\text{total } d}{\text{total } t}`, total d = 3 filled, total t = "?".
- **L2** `t = \dfrac{d}{r}`; row `\dfrac{1}{6} \text{ h} = 10 \text{ min}`, first time segment grows.
- **L3** `\dfrac{1}{10} \text{ h} = 6 \text{ min}`, `\dfrac{1}{15} \text{ h} = 4 \text{ min}`, segments 2 and 3 grow.
- **L4** row `10 + 6 + 4 = 20 \text{ min} = \dfrac{1}{3} \text{ h}`; amber bracket `20 min` over the time strip.
- **L5** row `3 \text{ km in } \dfrac13 \text{ h}`, a "× 3" arrow to "1 h". **L6** `3 × 3 = 9`, chip B green, chime at END.
  **9 must NOT appear outside the choice chips before L6.**
- **L7** chip D red-grey with tag `\dfrac{6+10+15}{3} = \dfrac{31}{3}` "average of speeds ✗". **L8** chip C grey, tag
  "middle speed". **L9** chip E grey, tag "20 minutes: a time". **L10** chip A grey, tag `\dfrac{3}{20}` km per **minute**.

## Figure 8: Pia's laps (ex3, try3, ex3-solve1, ex3-solve2, tips L5)
A d-r-t table (like Figure 4): header `lap | d | r | t`; rows `1 | · | 4 | ·`, `2 | · | 6 | ·`, `3 | · | ? | ·`,
`all 3 | · | 6 | ·` (the target 6 in the all-3 row is blue). Beside it a small oval track icon with 3 lap arrows.
Below: a "time budget" bar (amber outline, from ex3-solve1 L5), 60 px per second, 12 s = 720 px, x 400–1120.
- **ex3 L1** track icon. **L2** r cells 4 and 6. **L3** "?" in lap 3's r cell, blue 6 in the all-3 row. **L4** chips
  A 5, B 6, C 8, D 10, E 12. **try3** pause card.
- **ex3-solve1 L1** pill "pick a friendly length". **L2** d cells of laps 1–3 fill with `24` (green). **L3** t cells:
  `\dfrac{24}{4} = 6`, `\dfrac{24}{6} = 4` (amber). **L4** all-3 d cell `3 × 24 = 72`. **L5** all-3 t cell
  `\dfrac{72}{6} = 12`; the time budget bar appears, labelled `12 s`.
- **ex3-solve2 L1** the bar fills: 6 s (x 400–760), then 4 s (760–1000), then the left-over 2 s (1000–1120) glows;
  row `12 − 10 = 2`; lap 3's t cell `2`. **L2** lap 3's r cell `\dfrac{24}{2} = 12`, chip E green, strong beat,
  chime at END. **12 as a speed must NOT appear before L2** (12 s, the budget, is fine from solve1 L5).
- **L3** chip C red with `\dfrac{4+6+8}{3} = 6` "trap!". **L4** with 8: lap 3 = `\dfrac{24}{8} = 3` s; the bar
  overflows in red to 13 s past its 12 s end (`6 + 4 + 3 = 13`) ✗. **L5** chip B: `\dfrac{24}{6} = 4` s, overflow to
  14 s (`6 + 4 + 4 = 14`) ✗. **L6** chips D (`4 + 6 = 10`) and A (`\dfrac{4+6}{2} = 5`) grey.
- **L7** pill "goal average → time budget → work backwards".

## Traps (traps)
- **L1** Figure 1 small, `\dfrac{30+60}{2} = 45` red ✗ beside the blue `40` ✓ (both from proof2). **L2** Figure 7's two
  strips small: "same distance, different times", the 10-min segment highlighted "the slow part counts more".
- **L3** red `40 \text{ min} \ne 0.4 \text{ h}` and green `40 \text{ min} = \dfrac{2}{3} \text{ h}`.
  **L4** red row `45 × 0.4 = 18` ✗ beside `45 × \dfrac23 = 30` ✓ (bus icon).
- **L5** three unit chips: `\text{mph} \leftrightarrow \text{hours}`, `\text{km/h} \leftrightarrow \text{hours}`,
  `\text{m/s} \leftrightarrow \text{seconds}`.

## Pro tips (tips)
- **L1** two equal amber hour blocks side by side. **L2** violet `30` and `60` in them, green `30 + 60 = 90 \text{ miles}`,
  `\dfrac{90}{2} = 45` ✓ with tag "equal TIMES". **L3** `\text{round trip} = \dfrac{2ab}{a+b}` (a, b violet), tag
  "equal DISTANCES". **L4** `\dfrac{2 × 30 × 60}{30 + 60} = \dfrac{3600}{90} = 40` ✓. **L5** chip "no distance? pick one"
  and "any lap length → 12" with the Figure 8 track icon.

## Summary
- Formula card (Figure 2 layout, smaller): `d = r × t` big + pills "steady speed", "units match" + blue card
  `\text{average speed} = \dfrac{\text{total } d}{\text{total } t}` + memory hook "every hour adds one block of r"
  (mini Figure 3 blocks). L5 three mini reminders: "Bus: minutes → hours", "Run: add the times",
  "Last lap: time budget". L6 `<SignOff start={at(scene, 5, 0.6)} text="Keep moving forward!" />` (late in the line so
  the card shows for a few seconds first). Keep the card clean: it is the screenshot frame.

## Thumbnail (`Thumb`)
`ThumbFrame` chip `AMC 8 Formula`, lines: `Average speed:` / `30 + 60 → 45?` (or `Not 45?!` if it doesn't fit; check the
560 px column), plus `d = r × t` (coloured) under them. Figure: Figure 5's hour bars 30 / 30 / 60, big, with the
two 10-mile chunks outlined at the top of bar 3 — but NO 40 line and no "40" anywhere (it's the proof's answer).

## Meta (videos/2026-11-11-distance-rate-time/meta.json)
```json
{"title": "AMC 8 Core Formula: Distance = Rate × Time — Proof + 3 Problems",
 "description": "AMC 8 core formula: distance = rate × time, with a visual proof and AMC-style practice problems (basic to hard).\nWhy is d = r × t, and why is 30 mph there and 60 mph back NOT an average of 45? We prove it with blocks on a number line and bars you can even out, then use it on a bus, a three-part run, and a last lap you solve backwards.\nPlus the three traps to avoid and a round-trip shortcut.\n\n<chapters from tts.py>\n\nVantee is not affiliated with the MAA. AMC is a trademark of the Mathematical Association of America.\n\nSound effects: Freesound (CC0).",
 "pinned_comment": "Rosa runs 3 kilometers: the first at 6 km per hour, the second at 10, the third at 15. What is her average speed for all 3 kilometers, in km per hour? Comment your answer before you watch the solution!",
 "created": "2026-11-11", "contest": "AMC 8", "formula": "amc8-rate",
 "tags": ["AMC 8", "AMC 8 formulas", "distance rate time", "math competition", "Vantee", "math for kids"],
 "posts": [],
 "short": {"title": "30 mph there, 60 back. Is the average 45? #Shorts",
  "description": "Average speed is NOT the average of the speeds. Here's why, in 30 seconds.\n\nFull lesson with the proof and 3 practice problems: {full_video_url}\n\n#math #amc8 #mathformula",
  "tags": ["AMC 8", "Math Formula", "MathTok", "Math Tips"], "posts": []}}
```
Poster: from `Thumb`. Render: `.claude/skills/math-explainer/scripts/render.sh 2026-11-11-distance-rate-time <sec>` (step 7).

## Short (`short/narration.json`)
Per `.claude/skills/math-formula/SKILL.md` "## Short" + math-short. Chip **"AMC 8 · Core Formula"** (no challenge number).
No new maths: every number is from the long video (30, 60, 45, 2, 1, 120, 3, 40, 10, 45 mph, 40 min, 2/3, 30 miles).
- **hook** (1 line): trap-first (deliberate, matches the long video's hook). Frame 0 = Figure 1 (road, `30 mph` → /
  ← `60 mph`), in a `PushIn`, title "Average 45?" (96 px) at y ≈ 385, and the formula on screen from frame 0 too: a
  card `\text{average speed} = \dfrac{\text{total } d}{\text{total } t}` (coloured, ≥ 64 px) under the road. On "Nope!" the red NOPE stamp over the figure + `SFX.buzz` (0.35).
- **proof** (4 lines, 15–18 s; reuse Figure 4's table re-laid out vertically, then Figure 5's bars):
  L1 `60 miles` label on the road, `t = \dfrac{d}{r}` card. L2 table t cells `\dfrac{60}{30} = 2 h`, `\dfrac{60}{60} = 1 h`.
  L3 totals `120` and `3`, `\dfrac{120}{3} = 40` blue, big (45 struck red). L4 Figure 5's bars 30 / 30 / 60, the two
  10-mile chunks move (same two-step slide-left-then-drop moves as proof3 L4, faster: ~20 frames per step), blue line at 40.
- **use** (2 lines): Figure 6 (bus block). L1 `d = r × t`, `45 mph`, `40 min ?`. L2 `40 min = \dfrac23 h`, block cut in
  thirds, `45 × \dfrac23 = 30`; answer chip "30 miles" on the spoken "thirty miles" with riser + chime.
- **reveal** (1 line): `<CtaPill start={at(scene, 0)} />`; last frame = frame 0's road figure + formula card in the same place (clean loop).
