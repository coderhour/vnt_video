# Short brief: 2026-12-08-ai-downhill (ep 6 "How Does AI Get Better? It Walks Downhill") + its -zh twin

Vertical 1080×1920, 30 fps, ~40–45 s. Guess format: **outcome chips with pictures** (what happens: land on it / stop
short / jump past). Hook style: **a "what if" scenario** about the blindfolded walker. Contract = `narration.json` here
and in `../../2026-12-08-ai-downhill-zh/short/`; every number is in `../verify.py`: the valley E(w) = 5(w − 3)²
(45, 20, 5, 0, 5, 20, 45, 80, 125 at w = 0…8) and `walk(0, 4) == [0, 4]` (steps of 4 stop at w = 4, error 5).
This is the episode's try2, re-told: the short reveals it (the long video's challenge, steps of 3 → stops at 6, is NOT
used or hinted).

## Files to build
- `short/downhill.tsx` (shared scenes; model `2026-12-03-birthday-23-people/short/birthday.tsx`): `T = {en, zh}`,
  `LangCtx`, timings from `at(scene, line, fraction)`, exports `DownhillShort({timeline, lang})`, `DownhillCover({lang})`.
- `short/Short.tsx` + `../../2026-12-08-ai-downhill-zh/short/Short.tsx`: thin wrappers (`SLUG`, `Short`, `ShortCover`).
- `ShortFrame` badge EN "Math Inside AI", zh "AI里的数学"; chip pill at y≈280; `captions` words (EN) / box (zh); `MUSIC`.

## Reuse from the long video (`../Composition.tsx`, add `export`; the -zh copy has the zh labels, e.g. `VChart`'s
y title `tr('error', '误差')`, so import zh-labelled helpers from `../../2026-12-08-ai-downhill-zh/Composition.tsx`)
`VChart` (pass `W={1080} H={1920}` + a vertical `rect`, `xMax={8}`, `yMax={130}`, yTicks e.g. [0, 50, 100]), `Curve`
(`fn = E5`), `VDot`, `Ball` (its `blind` scarf + `blindEnd` fly-off is perfect for the hook and the reveal), `Peek`
(the peek arcs with the eye), `Fog` (the blindfold band with windows at tried spots, `lift` sweeps it away), `Cross`,
`Flag`, `E5`, `VALLEY`, `HIKER` (`hiker.jpg`), `AI` / `AIPanel` / `Glow`.

## Layout (safe zone: top 200, bottom 340, right 160 below y≈900; captions own y 1330–1500)
Dark `AIPanel` throughout.
- Chip y≈280. Headline y≈360 (84 px): EN **"Peek. Step. Repeat."**, zh **"探一探，走一步"** (≠ spoken hook ≠ title).
- Top band y≈440–860: `hiker.jpg` (cover crop on the hiker + blindfold, ~1000×420, rounded 28), a glowing green scan
  line along its bottom edge, the slope visually "continuing" into the chart below (thumb b stacked).
- Chart y≈880–1300, x 80–900: x = w 0…8 (labels 0…8, 40 px; zh same digits), y = error, the valley curve (green glow).
  Dots at w = 0…8 appear only when "tried" (fog windows) until the reveal lifts the fog.
- Guess chips (during `guess`, in the top band over a 60 %-dimmed photo, 3 chips in a row x 40–1040, each ~320×300):
  **"Lands on the bottom"** (green border, icon: ball sitting in the dip), **"Stops short"** (blue, icon: ball halfway
  down the left slope), **"Jumps past it"** (amber, icon: ball on the right slope with a hop arc over the dip). Zh:
  "正好到谷底", "没走到", "跳过头了". Text 48–52 px, icons ~150 px (simple SVG: a tiny valley + the amber ball).
  `CommentBubble text="Comment your guess!" / "评论区写下你的猜测！" choices={3}` at y≈1150.

## Line by line
**hook** L0 "This AI is blindfolded in a valley. Can giant steps find the bottom?": frame 0 = photo top + chart below
with the `Fog` band over the whole valley (the curve hidden), the `Ball` with its scarf (`blind`) at w = 0, error 45
(only the w = 0 dot visible, label "45"). Motion in the first second: `PushIn frames={30}` on the photo, the ball
bobs/settles (pop), whoosh 0.2 at 0. On "giant steps" (≈ 0.65) a big amber arrow "4 →" (zh "一步4格") over the
chart points right, from w = 0 to w = 4 (no landing yet).

**guess** L0: chips pop in (4-frame stagger, click each) and pulse (`choicePulse` i = 0, 1, 2); `CommentBubble`.

**aha** (strongest motion; something changes every 2–3 s)
- L0 "The error drops from forty-five to zero at three, then climbs back up.": a glowing trace sweeps the curve left →
  right through a gap in the fog (a "preview" for the viewer only: fog opacity 0.5 while the trace runs, then back to
  1.0); labels "45" at w=0, "0" at w=3 (on "zero at three"), small up-arrow on "climbs". This is the viewer's map;
  the ball stays blind.
- L1 "The rule: peek one step each way. Lower? Step there. Not lower? Stop.": a rule card in the top band (over the
  dimmed photo), three short rows appearing with the words: `Eye` icon + "peek both sides" → "lower? → step" (green) →
  "not lower? → stop" (red). Click per row.
- L2 "Steps of four: from zero, peek at four. Error five. Lower, so jump!": zoom ×1.3 on w 0–5; `Peek` arc from 0 to 4
  (only right: the dial can't go below 0, show a short grey wall at w = 0's left), the fog window opens at w = 4 with
  the dot + "5" on "five"; on "jump" the `Ball` hops 0 → 4 (`Hop` arc 120) over the w = 3 dip, whoosh.
- L3 "At four, both sides are higher: forty-five and one hundred twenty-five. Stop!": zoom out to the full 0…8 axis;
  two peek arcs from 4: left to 0 (window shows "45" on "forty-five"), right to 8 (window shows "125" on "one hundred
  twenty-five"), each with a red ✕ ("higher"); on "Stop!" a red `Flag`/stop sign at w = 4, the ball stops with a small
  bump.

**reveal**
- L0 "It jumped right past the bottom, and stopped at four!": the answer chip **"Jumps past it"** pops (scale 1.15,
  green ✓) ON "jumped" (≈ 0.05 of the line; start `SFX.riser` 31 frames before the line start, i.e. in the aha tail);
  the fog lifts (`Fog lift`, left → right) showing the whole valley with all 9 dots; the ball's scarf flies off
  (`blindEnd`); a glowing green ring + "0" at w = 3 (the bottom it never visited) and a dashed amber arc 0 → 4 passing
  over it. Chime + `Confetti` at the line end. Other chips dim with ✕.
- L1 "Too big, you skip the bottom. Too small, you crawl. Real training picks its step size with care.": two mini
  valleys side by side in the top band (each ~480×300): left "too big" (one huge hop over the dip, amber), right
  "too small" (many tiny hops crawling, ~12 dots, ticking); on "with care" a middle-size path (steps of 1: 0→1→2→3,
  the verified walk) lands in the main chart's dip with a green check. No step counts, no new numbers.

**end** L0 "In the full episode, you walk the AI downhill yourself.": cut back to the hook layout (photo, fogged
valley, blind ball at w = 0 with "45", no arrow) so the last frame matches frame 0; `CtaPill` (zh text "练习更多题，就在
vantee.ai") at y≈1150, fading before the last frame; `hold: 0.8`.

## Answer leaks
Before `reveal` L0: no ✓ on any chip, the fog stays on w = 3 except the viewer-only preview trace in aha L0 (that shows
the valley's shape, not where the walk ends). The w = 4 landing in aha L2 is fine (it's the walk, the reveal is that it
STOPS there).

## zh differences
`T.zh` text; zh helpers from the -zh Composition (axis title 误差); rule card rows "往两边各探一步" / "更低 → 走过去" /
"不更低 → 停下"; chips as above; mini valleys labelled "太大" / "太小". zh numbers are digits in the narration; if TTS
reads "125" oddly, write "一百二十五" in the line and add a `captions` override showing "125".

## ShortCover (1080×1920; thumb b stacked)
Top ~55 %: `hiker.jpg` big (the blindfold clearly visible), a glowing horizontal scan line at its bottom; bottom: the
dark valley curve with the glowing ball just right of the left edge and 2 amber hop arrows heading down (bottom
unmarked: no "3", no "6"). Hook text EN "Can't SEE the Bottom?" ("SEE" amber), zh "看不见谷底？" ("看不见" amber).
