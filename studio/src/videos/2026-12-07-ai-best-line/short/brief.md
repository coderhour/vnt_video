# Short brief: 2026-12-07-ai-best-line (ep 5 "How Does AI Learn?") + its -zh twin

Vertical 1080×1920, 30 fps, ~38–43 s. Guess format: **"you be the judge"**: two rule cards + a tie chip (3 chips, a
match-up). Hook style: a direct challenge to the viewer to pick a winner. Contract = `narration.json` here and in
`../../2026-12-07-ai-best-line-zh/short/`; every number is in `../verify.py` (DATA, rule A / B errors and totals).

## Files to build
- `short/bestline.tsx` (shared scenes, model `2026-12-03-birthday-23-people/short/birthday.tsx`): `T = {en, zh}` text
  table, `LangCtx`, every in-scene timing from `at(scene, line, fraction)` (zh lines run longer), exports
  `BestLineShort({timeline, lang})` and `BestLineCover({lang})`.
- `short/Short.tsx` (EN) and `../../2026-12-07-ai-best-line-zh/short/Short.tsx`: thin wrappers exporting `SLUG`, `Short`,
  `ShortCover` (as the birthday pair). No `ShortCover34` needed (no Xiaohongshu cover planned for AI shorts).
- Frame: `<ShortFrame timeline scenes badge={T[lang].badge} font={zh ? ZH_FONT : undefined} captions={en ? 'words' : 'box'} music={MUSIC} />`.
  Badge / top chip: EN "Math Inside AI", zh "AI里的数学" (violet pill at y≈280, as birthday's `FunChip`).
- No challenge number, no `yourturn`, no `NOPE` stamp.

## Reuse from the long video (`../Composition.tsx`, add `export` to each; the -zh Composition is a copy, so for zh text
labels import from `../../2026-12-07-ai-best-line-zh/Composition.tsx` or pass the label as a prop)
`Chart` (pass `W={1080} H={1920}` and a vertical-frame `rect`), `Dot`, `Ln`, `Bar`, `ERR`, `TotalChip` (or redraw the
stacked total bars), `Sprout`, `Crown`, `Dial`, `BEAN` (`staticFile('2026-12-07-ai-best-line/bean.jpg')`; the -zh public
folder has its own copy), `AI` / `AIPanel` / `Glow` from `lib/AIView.tsx`. Colours as the long video: data dots AI
green, rule A line green, rule B line amber, error bars red `#ef4343` with labels.

## Layout (safe zone: top 200, bottom 340, right 160 below y≈900; captions own y 1330–1500)
Dark `AIPanel` background for the whole short (the AI's view), like thumb b.
- Chip "Math Inside AI" y≈280. Headline y≈360 (80 px, 1 line): EN **"Rule A vs. Rule B"**, zh **"规则A 对 规则B"**
  (the headline, the spoken hook and the title use three different wordings).
- Top band y≈450–860: the bean photo (`bean.jpg`, cover-cropped, ~400×400 at x 40–440, rounded 28, soft glow) on the
  left; on the right two stacked rule cards (x 470–1040): **A** green border "Rule A: 2 × day + 1" (zh "规则A：天数×2+1"),
  **B** amber border "Rule B: 3 × day" (zh "规则B：天数×3"), 56–60 px.
- Chart y≈880–1310, x 90–900 (stays left of the right-edge UI below y 900): x = day 0…4.5 (ticks "day 1…4" / zh "第1天…"),
  y = 0…13 cm, the 4 green data dots (3, 4, 7, 10), rule A's green line and rule B's amber line.
- Guess chips: the two rule cards themselves are chips A and B (they pulse with `choicePulse`); a third chip
  **"Tie" / "打平"** (violet border, same height) pops in under them at y≈760–850, x 470–1040.
  `CommentBubble text="Comment your guess!" / "评论区写下你的猜测！" choices={3}` at y≈1150 over the chart (chart dims to 40 %).

## Line by line
**hook** L0 "Two rules try to guess…": everything visible at frame 0 (photo, both rule cards, chart with dots and both
lines; NO bars, no numbers besides the axis). Motion in the first second: `PushIn frames={30}` on the photo; the two
lines draw in from day 0.5 (`Ln dur={20}`) with a click each (frames 0 and 6); rule cards settle 0.92→1. `SFX.whoosh` 0.2 at 0.

**guess** L0 "Rule A, rule B, or a tie?": rule cards = chips A / B pulse (`choicePulse` i = 0, 1), "Tie" chip pops on
"tie" (i = 2) and pulses; `CommentBubble`. Short scene, keep moving.

**aha** (the strongest motion; something changes every 2–3 s)
- L0 "three, four, seven and ten centimeters": each dot pulses with its number label ("3", "4", "7", "10", 52 px, white
  glow) as it is said (fractions ≈ 0.35, 0.5, 0.65, 0.8 of the line); click on each.
- L1 "Every miss gets a red bar": zoom the chart ×1.35 on days 2–4 (`transformOrigin` ~ day 3), whoosh; rule A's two
  red bars grow (day 2 from the line at 5 DOWN to the dot at 4; day 4 from 9 UP to 10), label "1" each.
- L2 "Rule A misses two days, by one each. Rule B misses three days…": on "Rule A" the A bars flash + mini readout
  chip "A: 2 misses × 1"; on "Rule B" (≈ 0.5) B's three red bars grow (days 2, 3, 4: 6→4, 9→7, 12→10, each from the
  amber line DOWN to the dot), label "2" each, chip "B: 3 misses × 2". Zoom back out on "by two each".
- L3 "stack up each rule's bars": the bars slide off the chart to the right-hand stack area (x 700–900, below y 900 is
  fine as long as x ≤ 920) or above the chart (y 450–860, replacing the photo, preferred): two horizontal stacks, A
  (green label) = two 1-unit red segments end to end, B (amber label) = three 2-unit segments. Same scale for both
  (1 cm of error = ~70 px), so B's stack is visibly 3× A's. Click per segment landing.

**reveal**
- L0 "Rule A wins! Total error two, against six.": the answer chip (rule card A) pops ×1.15 with a `Crown` ON
  "wins" (≈ 0.12 of the line); `SFX.riser` starts 31 frames before that word; the stacks get totals "2" and "6"
  (72 px) on "two" / "six"; chime + `Confetti` at the line end. Chips B and Tie dim to 35 % with a small ✕.
- L1 "Measure the mistakes, nudge the rule, keep what shrinks them…": a 3-step loop of pills "measure → nudge → keep"
  (zh "量一量 → 调一调 → 留下来") cycles once over the top band; the rule card's "+ 1" gets a small `Dial` icon (the
  adjustable number). No new number.

**end** L0 "The full episode shows you how to measure it yourself.": cut back to the hook layout (photo, both rule
cards, chart with dots + both lines, no bars) so the last frame matches frame 0; `<CtaPill start={at(scene, 0)} />`
(zh `<CtaPill start=… text="练习更多题，就在 vantee.ai" />`) at y≈1150; it fades out over the last ~12 frames before
the final frame (`hold: 0.8`) so the loop is seamless.

## Answer leaks
Nothing before `reveal` L0 shows a total (2 or 6), a crown, or a check. Bars appear only in `aha`.

## zh differences
Text from `T.zh`; day labels "第1天"…; "cm" stays "厘米"; chip "打平"; loop pills Chinese; ZH_FONT; captions "box".
Same scene ids, same picture beats; take every timing from `at(scene, line, fraction)` (zh L2 says "规则A" at ≈ 0 and
"规则B" at ≈ 0.5, as EN).

## ShortCover (1080×1920; thumb b stacked vertically)
Top half: `bean.jpg` big (≈ 900 px wide, centred, y 260–1000) with a glowing horizontal scan line at its bottom edge;
bottom half: the dark chart with the 4 dots, rule A's green line and its two red bars labelled "1" (as thumb b).
Hook text over the top: EN "Being WRONG Helps?" ("WRONG" amber), zh "猜错也有用？" ("猜错" amber). Chip "Math Inside AI".
Never a "3" big (the challenge answer), no totals.
