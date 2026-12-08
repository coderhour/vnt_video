# Short builder brief: 2026-12-07-ai-word-map (Math Inside AI ep 2) + its zh twin

Contract: `short/narration.json` here and in `../2026-12-07-ai-word-map-zh/short/`. No new numbers, no meaning
changes; reword only lines TTS mishears (list each). Every coordinate is `MAP2` in the episode's `verify.py`:
dog (9, 7), puppy (9, 3), cat (1, 7), kitten (1, 3); move puppy − dog = (0, −4); cat + move = (1, 3) = kitten.
"Hundreds of directions" = word2vec's 300–1000 (verify.py §4).

**Format in the row of four shorts:** ep 2 = the *riddle* hook: the equation IS the picture, the voice only dares you.
Guess = three WORD chips in a row (not numbers like ep 1, not map dots like ep 3).

## Files
- Shared scenes `short/wordmap.tsx` here (`T = {en, zh}`, timings via `at()`, exports `WordMapShort` / `WordMapCover`
  with `lang`), thin `Short.tsx` here and in `-zh`, as `2026-12-03-birthday-23-people/short/birthday.tsx`.
- `<ShortFrame badge="Math Inside AI" captions="words" music={MUSIC} />` (zh `badge="AI里的数学"`, `ZH_FONT`, `captions="box"`).
- Reuse from `../Composition.tsx` (add `export`; don't change them): `PhotoBadge`, `EqPhoto`, `Op`, `QDot` (the thumbnail's
  equation pieces), `Plane`/`MiniPlane` or draw a 0–10 grid in the same style, `Spot`, `Arr` (glowing arrow),
  `KittenBloom` (its `px/py` are the long video's: re-implement with your own map geometry), `AxisWords`, `MAP2`.
  Photos `puppy.jpg`, `dog.jpg`, `cat.jpg` (adult cat), `kitten.jpg` (= ep 1's kitten: never shown before the reveal).

## Layout (1080 × 1920)
The whole short sits on a dark `AIPanel` card x 40…1040, y 360…1300 (the thumbnail is all dark). Chip "Math Inside AI"
(zh "AI里的数学") at y≈280 in hook, guess, end. Below y≈900 keep content left of x 920. Captions y 1330–1500.

## Scenes
**hook** (L0 "Yes, AI can do math with words. So what does this equal?")
- Frame 0 = thumbnail a, stacked for 9:16: row 1 (y 420…740): `EqPhoto` puppy (240 px) `Op −` dog (240) `Op +` cat (240),
  words under each (56 px); row 2 (y 800…1120): `Op =` (amber) + `QDot` 300 px centred. No headline text: the equation
  is the headline.
- Motion in the first second: the three photos pop in left → right (frames 0 / 4 / 8, click each), `PushIn frames={30}`;
  the "?" dot pulses (scale 1 ↔ 1.06) through the scene.

**guess** (L0 "A cat? A kitten? Or total nonsense? Comment your guess!")
- The "?" dot moves up beside the equation (or shrinks to 200 px); three chips in a row at y 900 (w 260, h 150,
  x 70 / 330 / 590 + gaps, all left of 920): **"Cat"**, **"Kitten"**, **"Nonsense"** (zh "猫" / "小猫" / "没意义"),
  each popping on its word (`at(guess,0,0.08/0.22/0.4)`, click). Text chips only, NO photos on them (the kitten photo
  is the reveal).
- `<CommentBubble text="Comment your guess!" choices={3} y={1120} />` from ≈ `at(guess,0,0.7)`; chips `choicePulse`.

**aha** (the photos come alive: they fly off the equation onto the map, then the move)
- L0 "Put the words on a map. Across: cat-like to dog-like. Up: baby to grown-up.": a glowing 0–10 grid fades in,
  cell 76 px, origin bottom-left at (150, 1230) so x 150…910, y 470…1230. Axis words on the axes (48 px): across
  "cat-like → dog-like", up "baby → grown-up" (each on its word). The three equation photos shrink and fly onto the
  map edge waiting (`SFX.whoosh`). Small honesty tag top-right of the panel (36 px, muted): "toy map · 2 directions we picked"
  (zh "玩具地图 · 我们挑的2个方向").
- L1 "Dog sits at nine, seven. Puppy is right below it, at nine, three.": dog photo dot (110 px, green ring) lands on
  (9, 7) on "nine, seven", puppy on (9, 3) on "nine, three"; coordinate tags "(9, 7)", "(9, 3)" (52 px) beside them.
  Dashed guide lines to the axes for 1 s each.
- L2 "So puppy minus dog is a move: four steps down. Grown-up to baby!": a glowing green arrow dog → puppy draws
  (`Arr`), 4 step ticks on it counting "1, 2, 3, 4" (click each), label "(0, −4)" big (72 px) beside it.
- L3 "Plus cat means: make that same move, starting from cat.": cat photo dot lands on (1, 7) with "(1, 7)"; the green
  arrow lifts off (copy) and slides across to start at cat (`SFX.whoosh`), dashed amber, pointing down at an empty
  glowing "?" dot at (1, 3). Riser 31 frames before reveal's answer word.

**reveal**
- L0 "Cat is at one, seven. Four steps down lands at one, three: kitten!": the amber arrow draws down step by step
  (4 ticks) during "Four steps down", the "?" dot pulses on "one, three", then ON "kitten" (last word, ≈ `at(reveal,0,0.9)`)
  the kitten photo blooms into the dot (`KittenBloom` style) + the "Kitten" guess chip pops back in large
  (green, ✓) at the panel top; chime + `Confetti` at the line's end.
- L1 "On this map, grown-up to baby is the same move for both animals.": both arrows (dog → puppy, cat → kitten) glow
  together, parallel, with "(0, −4)" on each; the equation row returns small at the panel top filled in:
  puppy − dog + cat = kitten (photo badges 90 px).

**end** (L0 "Real word maps can use hundreds of directions. The full episode shows you how to do it yourself.", `hold: 0.8`)
- On "hundreds of directions": the 2-D grid gets a quick burst of faint extra axis lines fanning out (8–10 thin lines,
  no numbers, label "hundreds of directions", zh "几百个方向") for ~1.5 s.
- Then cut back to the hook layout (equation + "?" dot, chip) with `<CtaPill start={at(end,0,0.55)} y={1180} />`.
- Loop: last 20 frames, the pill fades; the last frame equals frame 0's layout (the three photos visible, "?" dot).
  Frame 0 pops the photos in from 0.92 scale, so end at scale 1 is fine.

## Captions
`caption_digits` + the `captions` map: coordinates as "(9, 7)", "(1, 3)", "puppy − dog". Check `timeline.json`.

## zh differences
- `T.zh`: words "小狗" / "狗" / "猫" / "小猫", chips "猫" / "小猫" / "没意义", axes "像猫 → 像狗", "宝宝 → 成年",
  coordinate tags "横9、竖7" (or "(9, 7)": the long zh used 横/竖 in speech and both forms on screen; use "(9, 7)" on
  the map, it is shorter), honesty tag "玩具地图 · 我们挑的2个方向".
- Answer moment: "小猫" is the last word of reveal L0 (≈ `at(reveal,0,0.9)`).
- `CtaPill` in CN mode is the logo only.

## ShortCover (thumb a, stacked vertically)
`WordMapCover lang`: dark `AIPanel`. A vertical equation centred: puppy (300 px `EqPhoto`, y≈300), "−", dog (y≈720),
"+", cat (y≈1140), then "= ?" with the amber `QDot` 320 px at y≈1520 (keep it above y 1660). Words under photos
60 px. No kitten anywhere. (Or a 2 × 2: puppy − dog / + cat = ?, each photo 400 px, if the column feels thin: pick
whichever reads at 270 px wide.)
