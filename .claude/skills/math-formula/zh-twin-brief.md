# Brief: Chinese twin (`<slug>-zh`) of a finished English Core Formula video

You make `<slug>-zh`: the same video in Mandarin for Chinese parents and kids (Xiaohongshu / WeChat Channels / YouTube),
same scenes, same maths, same timing logic. Model twin to copy conventions from: `2026-11-12-units-digits` →
`2026-11-12-units-digits-zh` (diff the two folders under `studio/src/videos/` and their `videos/<slug>/meta.json`).

Read first: `CLAUDE.md` (China rules: no domain or link on screen or in text), `.claude/skills/math-explainer/SKILL.md`
steps 4–7 (voice, voice check, name check, build, stills/contact sheets, render.sh + blocking wait), and
`.claude/skills/math-formula/SKILL.md`.

## Steps
1. Copy `studio/src/videos/<slug>/` to `studio/src/videos/<slug>-zh/` (not `brief.md`). `SLUG` = `<slug>-zh`.
2. **Translate `narration.json`** line by line (same scene ids, same number of scenes; a line may be split or merged
   only inside a scene, and then fix the scene code's `at(scene, i)` indexes). Top-level fields exactly like the model
   twin: `"lang": "zh"`, no `voice` / `style` (the default is `ming:zephyr`), `"captions"` (spoken → shown).
   - Natural Mainland Chinese for a 10–14-year-old, as a warm teacher talks, not a word-for-word translation. Use the
     standard Chinese maths terms (勾股定理, 公因数, 循环小数, 抽屉原理, 同位角/内错角/同旁内角, …).
   - Name line exactly `"你好，我是Vantee！"`. "AMC 8" stays "AMC 8". Units: keep the English video's units.
   - Numbers: digits are fine below 100. Write numbers ≥ 100 as Chinese numerals in the spoken line (三百六十) and
     map the line to its digit form in `captions`. Never speak a decimal digit by digit unless the topic needs it
     (repeating decimals: "零点三六三六" is fine).
   - 2 as a count before a measure word is spoken 两 (两个, 两只, 两条, 两倍, 两百): write 两 in the spoken line and map it
     to "2个" etc. in `captions` (the voice reads "2个" as 二个). Keep 二 for ordinals, digits and arithmetic
     (第2天, 12, 2乘3, 2加1, 横2、竖3).
   - Keep every maths fact and number identical to the English. Re-run `verify.py` (unchanged) at the end.
   - Captions ≤ 2 rows (about 40 hanzi). Split longer lines.
3. **Scene code**: translate every on-screen word (labels, pills, titles, choice text, trap cards, summary card,
   SignOff text) to Chinese; `ZH_FONT` on the Explainer (`font={ZH_FONT}`) and anywhere text is styled with its own
   font; badge `AMC 8 核心公式`. Maths (TeX) stays. Check Chinese text widths: hanzi are wider, so re-check every
   text slot for overflow.
4. `Thumb`: chip `AMC 8 核心公式`, a 2–5 hanzi hook (Chinese wording of the EN thumb idea, not the title's words).
5. Voice: `tts.py <slug>-zh --check` until all lines match (reword the Chinese, never ignore a MISMATCH), then
   `name_check.py <slug>-zh`.
6. Stills + contact sheets (`node studio/stills.mjs <slug>-zh --out DIR --lines --sheets < /dev/null`), look at every
   sheet, fix overflow / overlap / early reveals.
7. `videos/<slug>-zh/meta.json` like the model twin: `title` ("AMC 8 核心公式：… — 证明 + 3道题" style, or the EN
   hook in Chinese), `description` (Chinese hook lines + chapters from tts.py + "音效：Freesound（CC0）。"), `created`
   today, `contest`, `formula` (same id as the EN meta), `tags` (Chinese), `posts: []`, `cn.video` {title, description
   with #AMC8 #数学竞赛 #数学思维, no link}, `cn.posts: []`. No `status`. No short (the EN video has none).
8. Render: `.claude/skills/math-explainer/scripts/render.sh <slug>-zh <poster_seconds>` (a `-zh` slug renders the
   China cut automatically), then wait with the blocking loop. Never end your turn while your TTS or render runs.

## Don't
- Don't edit shared files: `studio/src/lib/*`, `studio/src/Root.tsx`, `challenges*.json`, `formulas.md`, other videos.
- Parallel builders share one scratchpad: put every still / contact sheet in `<scratchpad>/<slug>/`, never a generic
  folder (`st/`, `stills/`), or you may review another builder's frames.
- Never `bundle()` / `npx remotion bundle`; always `< /dev/null` on `npx remotion`; `VNT_ONLY=<slug>-zh` for stills.
- Don't commit or publish.

## Report
Duration, chapter warnings, any line you couldn't get past the voice check, and 2 contact-sheet paths.
