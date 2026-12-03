# Builder brief: "Every AMC 8 Formula in One Video (+ Cheat Sheet)" — EN + ZH

Slugs: `2026-12-02-amc8-all-formulas` (EN) and `2026-12-02-amc8-all-formulas-zh` (Chinese cut, same scenes).
Goal: a high-reach compilation for the AMC 8 season (contest Jan 21–27, 2027): all 29 AMC 8 Core Formulas, each as
card → quick example → trap, then a 4-page cheat sheet that viewers pause and screenshot. It also funnels viewers to
the 29 single formula lessons.

**Contract** (don't change maths or meaning): `content.py` is the single source. It writes both `narration.json`
files (`python3 content.py`) and, after TTS, both `meta.json` (`python3 content.py meta`). If a line must be
reworded for TTS, edit it in `content.py` (never in narration.json by hand), re-run it, and list the change in your
report. `verify.py` checks every number (66 checks). Every scene carries its on-screen content in `data`; scenes
read it from `scene.data` (in the timeline). Don't hard-code text that is in `data`.

Long lines are auto-split into several narration lines (`split_long`) so captions stay ≤ 2 rows. So a scene may have
2–4 lines: **time reveals by the LAST line of the scene** (`scene.lines.length - 1`), and spread rows across
the lines in between.

## Pipeline (follow `.claude/skills/math-explainer/SKILL.md` steps 4–7 + `math-formula/SKILL.md`)
1. `python3 .claude/skills/math-explainer/scripts/tts.py <slug> --check` for both slugs (zh uses `lang`, `voice`,
   `style`, `captions` from its narration.json). Fix every MISMATCH by rewording in content.py. Run `name_check.py`.
2. Scene code (below), stills + contact sheets (`node studio/stills.mjs <slug> --out DIR --lines --sheets < /dev/null`),
   look at every sheet, both languages.
3. `python3 content.py meta` (writes titles, descriptions with chapters + lesson links, pinned comments).
4. Render both with `render.sh` (queue, blocking wait loop), then the cheat-sheet stills (below).

## Files
- `studio/src/videos/2026-12-02-amc8-all-formulas/`: `Composition.tsx` (exports `SLUG`, `Video`, `Thumb`), `scenes.tsx`
  (all scene components, language-neutral: text comes from `data`, UI labels from a small `T = {en, zh}` table chosen by
  a `lang` prop), `Sheet.tsx`.
- `studio/src/videos/2026-12-02-amc8-all-formulas-zh/Composition.tsx`: imports the EN scenes, passes `lang="zh"` and
  `font={ZH_FONT}`, badge `AMC 8 必背公式`. Its own `Thumb`.
- Scene ids are generated (`f01`, `f01-ex`, `f01-trap`, … `sheet-alg`, …), so build the `scenes` record by pattern
  (e.g. a Proxy or build it from the narration ids: `fNN` → Card, `fNN-ex` → Example, `fNN-trap` → Trap,
  `sheet-*` → SheetScene, `intro`, `outro`).
- Badge (top right): EN `AMC 8 Formulas`, ZH `AMC 8 必背公式`.

## Look
Vantee theme (`lib/theme.ts`), Nunito / ZH_FONT, KaTeX via `lib/Tex.tsx` (`\dfrac` already in the data; maths ≥ 48 px,
the main formula ≥ 72 px). Stage above y ≈ 860 (captions own the bottom). Group colours, used for the progress chip,
card accents and cheat-sheet headers: `alg` #0cc281, `geo` #7b61ff, `cnt` #3c9cf6, `nt` #ff9f1c.
SFX: soft chime at the END of each example's last line (answer chip), a quiet whoosh/pop on each new formula card at
most (reuse the formula videos' sfx files + credits). No music. Keep motion calm and consistent; 29 segments of the same
template must feel quick, not busy.

### intro (3–4 lines)
From frame 0: the 29 formula chips (`data.cards[i].tex`, group-coloured borders) fly into a 6 × 5 grid with a stagger
(all in by ~1.5 s), a big "29" behind or above. On the name line, the grid dims slightly; on the last line, three
pills appear in turn: "Rule" → "Quick example" → "Trap" (ZH: "规则" → "快题" → "陷阱").

### Card scene `fNN` (data: num, total, group, group_name, name, tex[], when, lesson)
- Top-left under the chapter pill area (y ≈ 130): progress chip `7 / 29` + group chip (group colour).
  The chapter pill already shows "7. Name", so the card title can be the name at 60 px.
- Left (x 80–1000): name, then each `tex` row built one by one during line 0 (≥ 72 px for the first row; ≥ 56 px for
  extra rows; check the widest row fits). The `when` pill (group colour) appears at the start of the last line.
- Right (x 1040–1840): "from the full lesson" panel: a still frame of the lesson video `data.lesson`, rounded 24 px,
  soft shadow, slow 3 % zoom over the scene, small label under it: EN "Full lesson + proof ▸", ZH "完整讲解和证明".
  Make the frames once: for each lesson slug, render ONE still without captions (`--props='{"nocap":true}'`; check
  stills.mjs or `npx remotion still` supports passing props; `VNT_ONLY=<lesson>`), at the END of the lesson's proof
  (the last scene before `ex1` / its "Why it's true" chapter's last scene), crop away the top 110 px (chapter pill), save
  `studio/public/2026-12-02-amc8-all-formulas/lessons/<lesson>.jpg` (EN and ZH frames in the same folder; ZH lessons have
  `-zh` slugs; 7 formulas have no ZH lesson, so ZH uses the EN frame for those: if that frame shows English words, pick
  another frame of the same lesson that is figure-only). Look at all 51 frames on a contact sheet; replace any that is
  mostly text, blank, or mid-animation.
- Transition between formulas: the new card slides in from the right (~12 frames), the old one out to the left.

### Example scene `fNN-ex` (data: question, rows[], answer)
The formula shrinks to a strip at the top (tex[0] at ~48 px, group colour) so the kid sees which formula is in use.
Question card (white, 52–56 px, `question` may contain `$…$` inline maths → render with Tex) appears on line 0.
`rows` appear one by one across the following lines (left-aligned under the question, ≥ 56 px), and the `answer`
chip (green, big, chime) appears on the LAST line, timed to the moment the answer is spoken (≈ 0.8 of that line;
check per scene that the chip never appears before the voice says the answer). No answer before then.

### Trap scene `fNN-trap` (data: wrong, right|null, why)
Red card: "✗" + `wrong` (Tex, ≥ 56 px), struck through with a red line once the voice says it's wrong (≈ end of line
0). If `right` is non-null: a green "✓" + `right` row under it on the last line. `why` pill at the bottom of the stage
(y ≈ 760), red-outlined. Header pill "Trap" / "陷阱" in red.

### Cheat sheet `sheet-<group>` (data: group, group_name, page, items[{num, name, tex[]}])
Full stage, title "AMC 8 Formula Cheat Sheet · <group_name>" (ZH "AMC 8 公式速查表 · <group_name>") + "page/4".
Cards in a 3-column grid (alg 8 items, geo 9, cnt 7, nt 5): number badge, name (30–34 px), all tex rows (≥ 34 px
here: the sheet is for screenshots, but check every row fits its card; shrink the font per card to fit rather than
wrap). Everything above y ≈ 860. The `sheet-alg` scene is held 6 s, the others 5 s; the sheet itself should be fully
built within ~1 s so the hold is all readable time. A small "📸 Pause & screenshot" / "📸 暂停截图" tag top right.

### outro (2 lines)
A grid of the 29 lesson frames as small tiles (reuse the lesson stills), then `SignOff` on the last line
(EN text "Good luck on the AMC 8!", ZH "AMC 8 加油！").

## Stills (after the video is done)
- `Thumb` (1280×720, `lib/Thumb.tsx` ThumbFrame), EN: chip "AMC 8 Formulas", hook "Screenshot This!" and a huge
  "29", with the 4 cheat-sheet pages fanned behind (render the Sheet component small). Must not repeat the title's key
  words beyond "29". ZH: chip "AMC 8 公式", hook "建议收藏", "29个公式".
- Cheat-sheet images: export `Sheet` from each Composition.tsx and register it in `studio/src/Root.tsx` as an
  optional module export (like `Thumb`): `<slug>-sheet-<page>` for pages 1–4, EN 1080×1350, ZH 1080×1440 (Xiaohongshu
  3:4), plus a page 0 cover ("AMC 8 必背29个公式" / "Every AMC 8 Formula", the 29-chip grid). Render them to
  `videos/<slug>/sheet/0N.png`. Layout re-flowed for portrait (2 columns), not the 16:9 scene squashed.
- ZH also gets WeChat covers via a `Cover` export (`<slug>-cover-3x4` / `-4x3`, see CLAUDE.md), rendered with
  `--props='{"cn":true}'` into `videos/<slug>-zh/cover-3x4.jpg` / `cover-4x3.jpg`.

## Checks before render
- Every line: what's said is on screen (formula rows, numbers). Answer chips never early.
- Widest TeX row per scene fits (x < 1880, and inside its panel); ZH captions ≤ 2 rows.
- Chapters: tts.py must report every chapter ≥ 10 s (the shortest formula segment is the risk; if one is under
  10 s, report it rather than padding the text).
- Both languages' contact sheets looked at in full.
