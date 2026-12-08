# Short brief: 2026-12-08-ai-edges (+ `-zh`), "Math Inside AI" ep 9 short

Vertical 1080×1920, 30 fps, ≈ 40–44 s. Build after the long video is done (another agent is building
`../Composition.tsx` right now: don't edit it until that build is finished; then adding `export` to helpers is fine).
Read first: `.claude/skills/math-short/SKILL.md` (frame, safe zone, SFX, parallel-build rules) and the model short
`studio/src/videos/2026-12-03-birthday-23-people/short/` (`birthday.tsx` = one shared scenes file for both languages).
Contract: `narration.json` here and `../../2026-12-08-ai-edges-zh/short/narration.json` (same scene ids, same line
counts). Every number comes from `../verify.py` (all already checked there: the step1 patch = 2, the all-ones patch = 0,
64,516 stops × 9 × 2 filters = 1,161,288 > 1,000,000).

**Hook style: magic trick first.** The finished transformation is on screen at frame 0 and the question is "how many
numbers did that?". **Guess format: pick the grid** (three chips drawn as grids of growing size, each with its count).

## Files
- `short/edges.tsx` (shared scenes, `T = {en, zh}` text table, every in-scene timing from `at(scene, line, fraction)`
  because the zh lines run longer; exports `EdgesShort({timeline, lang})` and `EdgesCover({lang})`), as `birthday.tsx`.
- `short/Short.tsx` (EN wrapper: `SLUG`, `Short`, `ShortCover`) and `../../2026-12-08-ai-edges-zh/short/Short.tsx`
  (zh wrapper, imports from `../../2026-12-08-ai-edges/short/edges`; `Short`, `ShortCover`; `ShortCover34` optional).
- Frame: `<ShortFrame timeline scenes badge={T[lang].badge} font={lang === 'zh' ? ZH_FONT : undefined}
  captions={lang === 'en' ? 'words' : 'box'} music={MUSIC} />`, badge "Math Inside AI" / "AI里的数学".
- Assets (already made by `videos/2026-12-08-ai-edges/edges.py`, both languages use the EN folder):
  `staticFile('2026-12-08-ai-edges/cat.jpg')` (2048²), `edges.png` (1024², pixel-aligned with `cat.jpg`, green glow on
  black), `cat-thumb.jpg` + `edges-thumb.png` (thumbnail crop, aligned with each other).

## Reuse from the long video (`../Composition.tsx`; add `export` to these once its build is finished)
`HEART`, `X`, `px`, `LRF`, `patch`, `conv` (data + rule), `Cells` + `heartSpec` / `HeartGrid` (the glowing 8×8 heart),
`Tile` (the glass 3×3 filter tile, green rim, −1 amber / 0 dim / 1 green, `over` mode with the pixel big and the filter
number small in the corner), `ProdPanel` (the 3×3 "×" products grid), `SplitPic` (photo | outline split with the tile
on the seam, as thumb a), `Fly`, `Ring`, `Pill`. If a helper's layout constants (`HX`, `HC`, …) are baked in for
1920×1080, pass `x / y / cell` props or wrap it in a positioned `div` with `transform: scale()`; don't copy-paste a
drawing that exists. The `t` text table in Composition.tsx is not shared: put all short text in `T`.

## Layout (1080×1920, light ShortFrame background, one dark "AI window")
- Platform UI covers top ~200, bottom ~340, right ~160 below y≈900. Captions own y 1330–1500. ShortFrame draws the
  brand + badge at y 200.
- **Series chip** at y≈280, centred: green-rimmed pill "Math Inside AI" / "AI里的数学" (the `AIChip` look, 44 px).
- **Headline** y≈350, 72 px, 900 weight, centred, one line: EN "Kitten in, outline out" (zh "小猫进去，轮廓出来").
  It is not the spoken question (title, headline and voice use three different wordings).
- **AI window**: a dark `AIPanel`-styled rounded rect (radius 40) at x 60…1020, y 450…1040 (960 × 590) for the AI's
  view (photo, outline, heart, tile). Teaching chips and the guess chips sit on the light background below it.
- **Guess chips row** y 1070…1300, x 60…920 (the right edge stays left of 920): three chips 270 × 230 at
  x 60 / 355 / 650, white card, 6 px rim, each with a small grid icon on top and the count below (count 64 px, 900).

## Scenes (line numbers 0-based)
- **hook** (frame 0, no fade-in): in the AI window, `SplitPic` big (≈ 560 px square, centred at x 540, y 745): the kitten
  photo with its right half already the glowing outline at a green scan line, the `−1 0 1` tile on the seam. Motion
  in the first second: the seam drifts right ≈ 8 % and back (eased, 45 frames each way), the tile riding on it, plus
  `PushIn frames={30}`. The three guess chips are visible from frame 0 (settle 0.92 → 1 in a 4-frame stagger, a click
  each, as birthday's `Hook`). `SFX.whoosh` 0.2 at 0.
  - Chip A (blue rim): icon = a 3×3 grid of cells (big cells), label **"9"**, sub "numbers" (zh "9个数").
  - Chip B (violet rim): icon = a dense ≈ 12×12 grid of tiny cells, label **"1,000"** (zh "1000个").
  - Chip C (amber rim): icon = a very dense grid (fine noise texture, ≈ 40×40), label **"1,000,000"** (zh "100万个").
  The icons only say "small / big / giant"; don't label them with grid sizes (1,000 is a guess, not a computed grid).
- **guess** L0 "Tiny, big, or giant? Comment your guess!": same picture, the chips pulse
  (`choicePulse`), `<CommentBubble text="Comment your guess!" choices={3} y={1100} />` over the chip row's top
  (zh "评论你的猜测！"). Keep it short.
- **aha** (the AI window grows to y 450…1300 as the chips fade out at the scene start; whoosh):
  - L0 "The trick: a tiny grid…": the split photo shrinks to a small chip at the window's top-left (≈ 200 px) and the
    `Tile` builds big in the centre (cells ≈ 130 px): the left column `−1 −1 −1` pops (amber) on "minus ones", the
    middle `0 0 0` on "zeros", the right `1 1 1` (green) on "ones" (`at(scene, 0, f)` fractions; click on each).
  - L1 "Lay it on a picture…": the HEART grid (8×8, cells ≈ 82 px, 0/1 numbers ≥ 40 px) fades in,
    legend chips "1 = white", "0 = black" under the window's top edge. On "Lay it" the tile drops onto the step1 patch
    (output (5,1), patch rows 4–6 × cols 0–2; ep's `P_STEP1`), other cells dim to 30 %. On "Multiply" a products grid
    (`ProdPanel` or a 3×3 of small products) appears beside the patch: `0 0 1 / 0 0 1 / 0 0 0`, middle column fading
    ("× 0").
  - L2 "Dark to bright: two…": `= 2` big (≥ 110 px, green glow) on "two", label "dark → bright"; then on
    "Where nothing changes" the tile hops cell by cell (never between cells) to the all-ones middle patch (output
    (3,3)), the products flash `−1 0 1` ×3 and `= 0` (dim white) lands on "zero", label "no change → 0". `SFX.click` on
    each result.
  - L3 "Now slide it across the whole kitten…" (THE motion beat): crossfade from the heart to `cat.jpg` big in the
    window (≈ 760 px wide, centred). The tile races across it row by row (raster scan: a bright tile, ~14 visible rows
    of stops, fast) with `edges.png` revealed behind it row by row (clip-path following the scan), done by ≈ 85 % of
    the line, then the full outline glows. No counter (no number is said here): just the sweep. `SFX.whoosh` at the
    start, `SFX.click` every 3rd row,
    `SFX.riser` 31 frames before the scene ends (0.3).
- **reveal**
  - L0 "The tiny one: just nine numbers, used twice, once turned on their side.": the guess chips come back in their row; chip A pops (scale
    1.15 → 1, green ✓ badge) ON "tiny" (≈ `at(scene, 0, 0.05)`; zh on "小网格", ≈ 0.1), chime + `Confetti` at the
    end of "just nine numbers". In the window: the outline stays; on "used twice" the tile (`LRF`) sits at the
    window's left; on "turned on their side" it rotates 90° clockwise into `TB` (`−1 −1 −1` on top, `1 1 1` bottom),
    beside the first (two tiles, same nine numbers).
  - L1 "And a million? That's the multiplications: over a million of them!": chip C gets a small "×" tag (not a red
    ✗: it is part-right), a pill in the window "> 1,000,000 multiplications" (zh "超过100万次乘法") pops on "over a
    million". `SFX.click` (not a buzz: the guess was half right) on "And a million?".
- **end** (`hold: 0.8`) "In the full episode, you slide the grid yourself, by hand.": cut back to the hook layout
  exactly (SplitPic at the same size and place, seam at its frame-0 position, three chips in their row, no ✓), so the
  replay is seamless. `<CtaPill start={at(scene, 0)} y={1150} />` over the chips (zh `text="练习更多题，就在 vantee.ai"`,
  the CN render shows the logo only), fading out with the pill gone ≥ 10 frames before the last frame.

## zh differences
- Text from `T.zh`: chip "AI里的数学", headline "小猫进去，轮廓出来", chip subs "9个数" / "1000个" / "100万个",
  legends "1 = 白", "0 = 黑", "从暗到亮", "没有变化 → 0", "> 100万次乘法". The tile is "小网格" (the short never names
  "filter"/滤波器). `captions="box"`, `ZH_FONT`, numbers as digits on screen.
- Timing only from `at()` (zh lines are longer); the "tiny" pop sits on "小网格" at the start of reveal L0.

## ShortCover (`EdgesCover({lang})`, 1080×1920, no answer)
Thumbnail a's split stacked vertically: series chip at y 280; hook text (thumb c's hook, NOT "9 Numbers Did THIS",
which is the answer): EN "It Sees" / "LINES" (LINES in amber `Glow`), zh "它只看" / "线条", 110 px, on a dark
`AIPanel` full-bleed background; below it `cat-thumb.jpg` (≈ 760 px wide) on top and the same crop's
`edges-thumb.png` under it (two stacked squares ≈ 520 px each, or one square split horizontally at a green scan line
with the photo on top and the outline below; keep them aligned), the `−1 0 1` tile on the seam. Nothing in the bottom
340 px. Optional zh `ShortCover34` = the same in 1080×1440.

## Checks (math-short steps 3 and 5)
TTS `--check` for both slugs; total 35–45 s each. Half-scale preview, 14-frame tile incl. frame 0 and the last frame:
the ✓ never before "tiny", the tile always on whole cells on the heart, `edges.png` aligned with `cat.jpg` in the sweep,
nothing under the captions or the right-side UI, last frame = frame 0 layout.
