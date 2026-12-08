# Short brief: 2026-12-08-ai-layers (+ `-zh`), "Math Inside AI" ep 10 short

Vertical 1080×1920, 30 fps, ≈ 40–44 s. Build after the long video (its `Composition.tsx` doesn't exist yet when this
was written). Read first: `.claude/skills/math-short/SKILL.md` (frame, safe zone, SFX, parallel-build rules) and the
model short `studio/src/videos/2026-12-03-birthday-23-people/short/` (`birthday.tsx` = one shared scenes file).
Contract: `narration.json` here and `../../2026-12-08-ai-layers-zh/short/narration.json` (same scene ids and line
counts). Every claim comes from `../verify.py` / the episode narration: the four dots, the midpoint proof (`why-not`),
the two lines across + up = 3 and = 5 with the stripe, "plus one more decider to combine them" (`check` L6), "the idea
behind AI layers" (`intro` L2). No numbers are said in this short.

**Hook style: a dare** (a puzzle the viewer tries in their head). **Guess format: binary YES / NO** (two chips).

## Files
- `short/layers.tsx` (shared scenes, `T = {en, zh}`, timings from `at(scene, line, fraction)`; exports
  `LayersShort({timeline, lang})`, `LayersCover({lang})`), `short/Short.tsx` (EN), `../../2026-12-08-ai-layers-zh/short/Short.tsx` (zh).
- Frame: `ShortFrame`, badge "Math Inside AI" / "AI里的数学", `captions` words (EN) / box (zh), `MUSIC`.
- Asset: `staticFile('2026-12-08-ai-layers/pencil.png')` (the gen_image pencil, cut out; made by the long-video build).

## Reuse from the long video (`../Composition.tsx`, once built; add `export`)
Its dot-grid panel (the 0–4 grid with faint lines, the four glowing dots at BLUE (1, 1), (3, 3) and RED (1, 3), (3, 1),
y drawn upward), its line component (a glowing line given by across + up = k, clipped to the grid), the stripe
shading between the two lines, the red ✗ / green ✓ badges, the pencil drawing, and the small network diagram from
`name` (2 inputs → 2 circles → 1 circle). Whatever names the builder gave them: export them, don't redraw. If a piece
is missing, draw it to the same spec: dots ≥ 56 px (here ≥ 90 px), red `#ff6b6b`, blue `#4da3ff`, soft glow; ✗ / ✓
badges `#ef4343` / `#21c45d` (badges, never dots); decider lines glow green.

## Layout (1080×1920, light ShortFrame background, one dark "AI window")
- Platform UI: top ~200, bottom ~340, right ~160 below y≈900. Captions own y 1330–1500.
- **Series chip** y≈280 centred (green-rimmed "Math Inside AI" / "AI里的数学", 44 px).
- **Headline** y≈350, 72 px, centred: EN "The 4-dot puzzle" (zh "四个点的难题"). Not the spoken question.
- **AI window**: dark `AIPanel`-styled rounded square, x 140…940, y 440…1240 (800 px). The grid 0–4 fills it with a
  ≈ 80 px margin (so one grid unit ≈ 160 px); dots ≥ 90 px wide. Axis ticks not needed (no coordinates are said).
- **Guess chips** (hook, guess, end): two chips 380 × 170 at x 100 and 540 (right edge 920), y 1070…1240, overlapping
  the window's lower edge on a white card with a shadow: **"YES"** (green rim, sub "1 line works", zh "能" / "一条线就行")
  and **"NO"** (violet rim, sub "impossible", zh "不能" / "做不到"). (Not red: neither is an error yet.)

## Scenes (line numbers 0-based)
- **hook** (frame 0, no fade-in): the four dots glowing in the window (thumbnail a's panel without lines), the pencil
  lying at the lower-right corner of the window, tip at the grid. Motion in the first second: `PushIn frames={30}`,
  the dots breathe (scale 1 ↔ 1.06, staggered), the two chips settle 0.92 → 1 with a click each. `SFX.whoosh` 0.2 at 0.
- **guess** L0 "Yes or no? Comment your guess, then try it!": chips pulse (`choicePulse`),
  `<CommentBubble text="Comment your guess!" choices={2} y={1010} />` (zh "评论你的猜测！").
- **aha** (chips fade out at the start; the window may grow down to y 1300):
  - L0 "Try this line. Nope. This one? Nope. And this one? Nope!": the pencil draws three red tries one after the
    other, each in ≈ 0.6 s, landing on the words: across = 2 (vertical) → ✗ on the first "Nope"; up = 2 (horizontal)
    → ✗ on the second; across + up = 3 (the diagonal) → ✗ on the third. Each failed line fades to 25 % after its ✗.
    `SFX.click` while drawing, `SFX.buzz` 0.15 on each ✗.
  - L1 "Here's why. The path between the blue dots…": the failed lines fade out; a dashed blue path draws
    from (1, 1) to (3, 3); at "middle point" a white ring pops on (2, 2) (label "middle" / zh "中间点", 40 px).
  - L2 "Keep both blues on one side of a line…": a grey test line sweeps across the grid with both blue dots on
    its left side; the side holding them tints soft blue and the whole dashed path glows blue with it; the middle ring
    turns blue. Do it twice at two angles (≈ 1.2 s each) so "any line" reads: the path always stays on the blue side.
    Use lines that really keep both blues on one side, e.g. across = 3.5 (vertical, blues left) then up = 0.5
    (horizontal, blues above); never a line passing between the two blue dots.
  - L3 "But the red dots' path crosses that same middle point!": the dashed red path draws (1, 3) →
    (3, 1) through (2, 2); the ring gets a red half (split ring, blue | red) on "same middle point". `SFX.whoosh`.
    `SFX.riser` 31 frames before the scene ends (0.3).
- **reveal**
  - L0 "So the middle would need both sides at once. No! One line can never do it.": the split ring pulses
    with a big amber "?" ("both sides?" / zh "两边都在？"); the **NO** chip pops back in centred under the window
    (scale 1.2 → 1, green ✓ badge) ON "No!" (≈ `at(scene, 0, 0.55)`; zh on "不能", ≈ 0.45), chime + `Confetti` at the
    end of the line; the YES chip fades in beside it with a strike.
  - L1 "But two lines can, plus a decider to combine them: the idea behind AI layers.": the paths fade;
    the two green lines across + up = 3 and = 5 sweep in on "two lines", the stripe between them lights soft green, both
    red dots pulse inside it, ✓ badge (thumbnail a in motion). On "a decider" a small network icon (2 circles →
    1 circle, ≈ 300 px wide) slides in under the window; on "layers" brackets "layer 1" / "layer 2" (zh "第1层" /
    "第2层") pop on it. Keep it simple: no scores, no weights.
- **end** (`hold: 0.8`) "The full episode builds this tiny network with you, by hand.": cut back to the hook layout
  exactly (four dots, pencil in its corner, no lines, YES / NO chips unmarked), `<CtaPill start={at(scene, 0)} y={1080} />`
  over the chips (zh `text="练习更多题，就在 vantee.ai"`), pill gone ≥ 10 frames before the last frame (loop).

## zh differences
Text from `T.zh`: headline "四个点的难题", chips "能" / "不能" (subs "一条线就行" / "做不到"), "中间点", "两边都在？",
"第1层" / "第2层". The decider is 小判断器. `captions="box"`, `ZH_FONT`. Pops from `at()` fractions on the zh words.

## ShortCover (`LayersCover({lang})`, 1080×1920, no answer)
Thumbnail b's puzzle (the cover must not show the fix or the answer): dark `AIPanel` full-bleed, series chip at y 280,
hook from thumb c, EN "Split" / "THEM?" (THEM in green `Glow`), zh "分得开" / "吗？", 120 px at y≈380–620; below it the
grid square (≈ 820 px wide, x 130…950, y 700…1520) with the four big dots, the pencil diagonally with its tip at the
end of one red failed line (✗), two faint ghost lines (small ✗). Nothing in the bottom 340 px. Optional zh `ShortCover34`.

## Checks
TTS `--check` both slugs; 35–45 s. Preview tile incl. frame 0 and the last frame: the NO ✓ never before "No!", the
two green lines never before reveal L1, the dots exactly on grid points with y up, every ✗ on its "Nope", nothing under
the captions or the right-side UI, last frame = frame 0 layout.
