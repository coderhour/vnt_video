# Short builder brief: 2026-12-07-ai-pixels (Math Inside AI ep 1) + its zh twin

Contract: `short/narration.json` here and in `../2026-12-07-ai-pixels-zh/short/`. No new numbers, no meaning changes;
reword only lines TTS mishears (and list each rewording). Every number below is in the episode's `verify.py` /
`grids.json` (2048 × 2048 photo, 4,194,304 pixels, × 3 = 12,582,912, fur pixel `grids["12"].rgb[4][7]` = 219 / 147 / 77).

**Format in the row of four shorts (eps 1–4 post back to back):** ep 1 = the *"how many?"* hook with three
magnitude chips. (Ep 2 is a riddle with word chips, ep 3 a visible trap with two map chips, ep 4 a go/stay switch.)
Keep this one's look distinct: the guess is three NUMBER chips stacked like a growing bar.

## Files
- Shared scenes: `short/pixels.tsx` here (`T = {en, zh}` text table, all in-scene timing from `at(scene, line, frac)`,
  exports `PixelsShort` / `PixelsCover` taking `lang`), thin `short/Short.tsx` in this folder and in the `-zh` folder,
  exactly like `2026-12-03-birthday-23-people/short/birthday.tsx`.
- `<ShortFrame timeline scenes badge="Math Inside AI" captions="words" music={MUSIC} />` (zh: `badge="AI里的数学"`,
  `font={ZH_FONT}`, `captions="box"`).
- Reuse from `../Composition.tsx` (add `export` to them; don't change them): `Photo`/`Pic`, `GrayGrid`, `ColorBar`, `Lights`
  (optional), `Ring`, `grid()`, the `Intro` scan-line code (copy its sweep: a glowing `AI.glow` bar, numbers revealed
  behind it). From `lib/AIView.tsx`: `AIPanel`, `NumberGrid` (`mosaic`, `tint`), `Glow`, `AI`.
- Photo: `cat.jpg` (the real 2048 × 2048 photo: the "2048" brackets are about THIS file). `cat-thumb.jpg` only on the cover.

## Layout (1080 × 1920)
Light frame (`ShortFrame`). Series chip "Math Inside AI" (violet pill, zh "AI里的数学") at y≈280 in hook, guess and
end. The AI view is a dark `AIPanel` card, rounded 36, x 60…1020, y 360…1300 (aha + reveal), so "what the computer
gets" keeps the series' dark look. Under y≈900 nothing important right of x 920. Captions own y 1330–1500.

## Scenes
**hook** (L0 "How many numbers does a computer get from this one photo?")
- Frame 0: `cat.jpg` 760 px square, centred at y 470…1230 (the thumbnail's kitten, eye contact), `PushIn frames={30}`.
  Headline at y≈385 (80 px): **"1 photo = ? numbers"** (zh "1张照片 = ?个数"); not the spoken words.
- Motion in the first second: a width bracket above the photo and a height bracket on its left draw in (frames 0–20,
  `SFX.click` ×2), labels "2048 px" (56 px) on both. They stay through `guess`.

**guess** (L0 "About two thousand? Four million? Or twelve and a half million? Comment your guess!")
- Photo shrinks to 420 px (y 380…800) with its brackets. Three chips stacked at y 830, 960, 1090 (h 110, x 100…920),
  each popping as its number is said (`at(scene,0,0.1/0.3/0.55)`, click each): **"≈ 2 thousand"**, **"≈ 4 million"**,
  **"≈ 12.5 million"** (zh "约2千" / "约400万" / "约1250万"). Chip widths grow 40 % → 70 % → 100 % (a bar chart feel).
- At "Comment your guess!" (≈ `at(guess,0,0.75)`, wrap it in a `Sequence` from there): `<CommentBubble
  text="Comment your guess!" choices={3} y={700} />` over the photo's lower edge (the chips own y 830–1200); the chips
  pulse with `choicePulse` (offset by the bubble's start).

**aha** (4 lines; the thumbnail coming alive; something changes every 2–3 s)
- L0 "Watch: the computer cuts the photo into tiny squares called pixels.": dark panel slides up; `cat.jpg` 900 px
  (x 90…990, y 380…1280). At `at(aha,0,0.35)` the glowing scan line sweeps **right → left** over ~1.2 s and behind it
  the photo becomes `NumberGrid grid(12)` `mosaic tint={1}` (12 × 12, 75 px cells, numbers ≈ 30 px), as thumb b.
  `SFX.whoosh` on the sweep. Label "1 pixel" with a `Ring` on one cell at the end of the line.
- L1 "Each pixel gets a number: small means dark, big means bright.": tint fades to 0.4 so numbers dominate;
  ring a dark background cell (12) with "dark → small" and the brightest cell (196, row 5 col 9) with "bright → big"
  (amber `Ring`s, 2 s apart, click each). Values from `grids["12"].gray`, never typed by hand.
- L2 "Two thousand forty-eight each way: that's about four million pixels!": zoom OUT (scale 1 → 0.55, grid
  re-centred) and a readout chip at the top of the panel (y≈400, 64 px) counts up "≈ 4,000,000 pixels"
  (ticks: `SFX.click` every ~6 frames while counting; land on 4,000,000 on "four million"). Brackets "2048" return.
  The "≈ 4 million" guess chip ghosts in at the panel's bottom-left as a small grey pill (it's the trap, keep it neutral).
- L3 "But this fur is orange. Color takes three numbers per pixel: red, green and blue.": zoom IN (scale ~2.2,
  `transformOrigin` on cell row 4 col 7) to the fur pixel (`Ring` white), then that cell splits into three stacked
  `ColorBar`s R 219 / G 147 / B 77 (each filling on its colour word: `at(aha,3,0.62/0.75/0.88)`), numbers ≥ 64 px.
  `SFX.whoosh` on the zoom.
- `SFX.riser` 31 frames before `reveal`'s answer word (see below).

**reveal**
- L0 "So it's over twelve and a half million numbers, for ONE photo!": zoom back out to the full 12 × 12 mosaic,
  every cell flashes three times fast (R, G, B tint) once. The answer chip **"≈ 12.5 million"** pops big (110 px,
  `AI.glow`) at y≈420 ON "twelve" (≈ `at(reveal,0,0.2)`), chime + `Confetti` at the line's end. Under the grid, ONE big
  formula (60+ px, white on dark): **"4,194,304 × 3 = 12,582,912"**, typed in left to right during the line.
- L1 "Four million was the trap: every pixel holds three numbers.": the grey "≈ 4 million" pill gets a red strike,
  `SFX.buzz` (0.2); "× 3" in the formula pulses green.

**end** (L0 "To a computer, this cat is all numbers. The full episode shows you how to read them yourself.", `hold: 0.8`)
- Cut back to the hook layout (chip, headline, `cat.jpg` 760 px, the 2048 brackets) but the photo's RIGHT half is the
  number mosaic with the scan line in the middle (thumb b, vertical). `<CtaPill start={at(end,0,0.45)} />` at y 1150.
- Loop: over the last 20 frames the scan line sweeps left → right and the mosaic half wipes back to photo, the
  brackets fade out and the pill fades out by the last 8 frames, so the last frame = frame 0 (full photo, chip,
  headline, no brackets yet: frame 0 draws them in).

## Captions
`caption_digits` + the `captions` map in narration.json ("2048", "4 million", "12.5 million"). Check every caption in
`timeline.json`; "ONE" stays uppercase.

## zh differences
- Text from `T.zh`: headline "1张照片 = ?个数", chips "约2千" / "约400万" / "约1250万", labels "1个像素", "暗 → 小",
  "亮 → 大", readout "≈ 400万个像素", formula stays digits "4,194,304 × 3 = 12,582,912".
- zh lines run longer: every timing via `at()`. Chip pops: "大约2000个" → chip 1, "400万个" → chip 2, "1250万个" → chip 3.
- Answer chip pops on "1250万" in reveal L0 (≈ `at(reveal,0,0.55)`).
- TTS risk: "2048" may be read digit by digit ("二零四八"). If the voice check hears that, write "两千零四十八" in the line
  and add `"captions": {"<line>": "<same line with 2048>"}`.
- `CtaPill` in CN mode is the logo only (render with the `-zh` slug as usual; no ".ai", no link).

## ShortCover (thumb b, stacked vertically)
`PixelsCover lang`: dark `AIPanel` full frame. Hook at the top (y 260…620, 140 px, 3 lines): "This Cat" / "Is" /
`<Glow>NUMBERS</Glow>` (zh "这只猫" / "全是" / `<Glow>数字</Glow>`). Below: `cat-thumb.jpg` 960 px square at y 700…1660,
its BOTTOM half replaced by `NumberGrid grid('thumb16')` `mosaic tint={1}` with a horizontal glowing scan line at the
middle (thumb b turned 90°). No answer (no 12.5 million) on the cover.
