# Short builder brief: 2026-12-07-ai-closeness (Math Inside AI ep 3) + its zh twin

Contract: `short/narration.json` here and in `../2026-12-07-ai-closeness-zh/short/`. No new numbers, no meaning
changes; reword only lines TTS mishears (list each). Every number is in the episode's `verify.py`: songs A (2, 3),
B (5, 7), C (8, 3); walking A→B 3 + 4 = 7, A→C 6; straight A→C 6, A→B: 3·3 = 9, 4·4 = 16, 9 + 16 = 25 = 5·5 → 5.

**Format in the row of four shorts:** ep 3 = the *visible trap* hook: the wrong answer's numbers (6 < 7) are on screen
from frame 0 and the guess line leans into them ("Six beats seven, so it's C?"). Guess = TWO chips that are the map's
own song dots (B blue, C coral), not text chips.

## Files
- Shared scenes `short/closeness.tsx` here (`T = {en, zh}`, timings via `at()`, exports `ClosenessShort` /
  `ClosenessCover` with `lang`), thin `Short.tsx` here and in `-zh`, as `2026-12-03-birthday-23-people/short/birthday.tsx`.
- `<ShortFrame badge="Math Inside AI" captions="words" music={MUSIC} />` (zh `badge="AI里的数学"`, `ZH_FONT`, `captions="box"`).
- Reuse from `../Composition.tsx` (add `export`; don't change them): `MapFrame`, `SongDot`, `Route` (dashed stair + ruler
  line), `Walker`, `TTag` / `Tag` (the big number pills), `HeartSvg`, `NoteSvg`, `growSq`, `Tile`, the `Squares` scene's
  tile-flight code (9 green + 16 blue tiles flying into the tilted 5 × 5 square: copy it, re-laid on your geometry),
  `SONGS`, `STAIR`, `ROW`, `COL`. Photo `headphones.jpg`.

## Layout (1080 × 1920)
Chip "Math Inside AI" (zh "AI里的数学") at y≈280 in hook, guess, end. Map = dark panel (`MapFrame` look) with
`Geo = { mx: 110, my: 470, cs: 78 }` → 0–10 grid x 110…890, y 470…1250 (left of 920 ✓, above captions ✓).
Captions y 1330–1500.

## Scenes
**hook** (L0 "You loved Song A. In a straight line, which one is nearer: B or C?")
- Frame 0 = thumbnail a, stacked: the chip at y≈215 and the headline at y≈320 (84 px) **"Which Is CLOSER?"**
  ("CLOSER?" in `AI.glow`; zh "哪首更<Glow>近</Glow>？"); keep both clear of each other and of the top 200 px.
  Headphones photo 300 px in the map's empty top-left corner (x 110…410, y 470…770: B (5, 7) sits at x 500, y 704,
  so it's clear) with a small "now playing · Song A ♥" card (40 px) along its bottom edge.
- The map with A (heart), B, C dots, the amber STAIR path A→B with a big "7" pill, the coral ROW line A→C with "6",
  and a white "?" between B and C: all on screen at frame 0 (thumbnail = frame 0). Motion in the first second: the two
  paths draw from A (frames 0–24, a `Walker` dot running each), `PushIn frames={30}`, click on each label pop.
- Honesty tag under the map (36 px, muted): "tiny made-up song map" (zh "很小的、编出来的歌曲地图").

**guess** (L0 "Six beats seven, so it's C? Comment your guess!")
- The B and C dots grow to chip size (r 30 → 62, letter 64 px) and pulse (`choicePulse` i=0 for B, i=1 for C), the "6"
  pill wiggles on "Six", the "7" on "seven". A small bird icon (flat SVG, white) appears at A with a dotted arc
  "straight line?" toward the B/C gap (no line to B yet!).
- `<CommentBubble text="Comment your guess!" choices={2} y={1120} />` from ≈ `at(guess,0,0.55)` (y 1120 sits on the
  map's bottom rows; move it to y 380 above the map if it covers A or C: A/C are at y 1016).

**aha** (the thumbnail's stair path turns into a triangle with squares: the strongest motion)
- L0 "C is on A's row: six either way. But B's seven walks the grid, three across, then four up.": the coral row line
  gets a tag "straight = 6 too" on "six either way" (C done: dim it to 50 %). Then the `Walker` walks the stair to B
  with step ticks "1, 2, 3" across and "1, 2, 3, 4" up (click per step, 0.22), the "7" pill sitting on the corner.
- L1 "A straight line cuts the corner, making a right triangle. Put a square on each side.": a glowing green straight
  line A→B draws (`SFX.whoosh`), labelled "?"; the triangle (A, corner (5, 3), B) fills faint; a right-angle mark at
  the corner. Then ZOOM: the map fades back (30 %) and the triangle scales up ×1.4 about its centre so the squares fit
  (the slanted square would leave the 0–10 map: the long video drew squares on a separate card for that reason;
  here, fade the grid to a plain dark panel during the zoom, then draw them).
- L2 "Three times three is nine. Four times four is sixteen.": the 3 × 3 green square grows off the across side on
  "three times three" ("9" big inside on "nine"), the 4 × 4 blue square off the up side ("16" on "sixteen").
- L3 "The big square holds nine plus sixteen: twenty-five tiles!": the 9 green + 16 blue tiles fly one by one
  (2-frame stagger, a soft click every 3rd) into the tilted 5 × 5 amber square on the slanted side; counter chip at
  the panel top "9 + 16 = 25" ticking up as they land, landing on 25 at "twenty-five". `SFX.riser` 31 frames before
  reveal's answer word.

**reveal**
- L0 "Five times five is twenty-five, so B is only five away. B wins!": the slanted square shows "5 × 5 = 25" (one big
  formula, 80 px), then zoom back out to the map: the straight line A→B gets the big pill **"5"** on "five away"; ON
  "B wins" (≈ `at(reveal,0,0.85)`) the B dot pops with a ✓ and a green ring, C's "6" gets a soft strike; chime +
  `Confetti` at the line's end.
- L1 "Same songs, same map. Only the way we measured changed.": side-by-side mini scoreboard at the panel top
  (52 px): "walking: C 6 · B 7" and "straight: B 5 · C 6", the winner in each row glowing. No buzz here: walking
  wasn't wrong, it's a different ruler (the episode's point).

**end** (L0 "That's the Pythagorean theorem. The full episode shows you how to use it yourself.", `hold: 0.8`)
- "a² + b² = c²" is NOT spoken: don't show it. Show the three squares small with "9 + 16 = 25" and the label
  "Pythagorean theorem" (64 px) for the first half of the line.
- Then cut back to the hook layout (photo, map, stair "7", row "6", "?") with `<CtaPill start={at(end,0,0.55)} y={860} />`
  floating over the map's empty right-middle band (x 60…920; it may cover the "?", not the A/B/C dots or the "7"/"6"
  pills: check the still and nudge y).
- Loop: last 20 frames the pill fades; the last frame = frame 0 (both paths drawn, "?" on).

## zh differences
- `T.zh`: headline "哪首更近？", "now playing" card "正在播放 · 歌曲A ♥", tags "直线也是6", "直线？", "勾股定理",
  scoreboard "走路：C 6 · B 7" / "直线：B 5 · C 6".
- Answer moment: "B更近" at the end of reveal L0 (≈ `at(reveal,0,0.85)`).
- `CtaPill` in CN mode is the logo only.

## ShortCover (thumb a, stacked vertically)
`ClosenessCover lang`: dark panel. Top (y 200…560): hook "Which Is" / `<Glow>CLOSER?</Glow>` (150 px; zh "哪首" /
`<Glow>更近？</Glow>`). Middle (y 600…1000): `headphones.jpg` 400 px centred. Bottom (y 1040…1700): the thumbnail's map:
A ♥, B, C dots ≥ 70 px, amber stair to B with a "7" pill and coral row to C with a "6" pill (pills ≥ 110 px), big
white "?" between B and C. No "5" on the cover.
