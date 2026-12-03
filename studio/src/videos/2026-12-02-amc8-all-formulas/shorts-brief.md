# Brief: "AMC 8 Formula Trap" shorts (EN + ZH) cut from the all-formulas compilation

Four vertical shorts, each a trap from `2026-12-02-amc8-all-formulas` (`content.py`, numbers checked by `verify.py`),
in English and Chinese. Their job: stop the scroll with a trap, give one aha, and send viewers to the full
compilation video (EN `2026-12-02-amc8-all-formulas`, ZH `2026-12-02-amc8-all-formulas-zh`), which stays as it is.

| topic key (content.py) | EN slug | trap (wrong) | answer |
|---|---|---|---|
| `rate` | `2026-12-03-amc8-trap-average-speed` | 9 | 8 mph |
| `percent` | `2026-12-03-amc8-trap-percent` | $105 | $100 |
| `painted` | `2026-12-03-amc8-trap-painted-cube` | 64 | 27 |
| `pigeonhole` | `2026-12-03-amc8-trap-socks` | 2 | 4 |

ZH slug = EN slug + `-zh`. Each builder makes ONE topic, both languages.

Read first: `CLAUDE.md`, `.claude/skills/math-short/SKILL.md` (all rules apply unless this brief says otherwise, including
the "Parallel builds" and zh sections), the reference short `studio/src/videos/2026-10-30-geometric-triangle/short/`,
and the topic's `f(...)` entry in `studio/src/videos/2026-12-02-amc8-all-formulas/content.py` (card, ex, trap: EN and ZH
lines, on-screen `q_*`, `rows`, `answer`, `wrong`, `right`, `why_*`). The compilation's `scenes.tsx` has the Card /
Example / Trap visuals; reuse its look (group colours: alg #0cc281, cnt #3c9cf6), re-laid out for 1080×1920.

## Layout: short-only entries
Each is a short-only entry (no long video of its own, no `Composition.tsx`): `studio/src/videos/<slug>/short/`
(`narration.json`, `Short.tsx` exporting `SLUG` and `Short`, optional `ShortCover`), output `videos/<slug>/short.mp4`.
`render.sh <slug> - short` renders it (a `-zh` slug renders the China cut automatically).

## Shape (~32–45 s, 6 scenes)
| scene | what |
|---|---|
| `hook` | EN "AMC eight trap! Think it's <wrong>? Nope!" (or a variant: "Is it <wrong>? Nope!"). Chip "AMC 8 · Formula Trap" + "Formula <num> of 29" (num = the topic's position in content.py). Title mirrors the speech. NOPE stamp + buzz. ZH: "AMC 8 陷阱题！你觉得是<wrong>？错！", chip "AMC 8 · 公式陷阱", "29个公式之第N个" style. |
| `question` | The example question (content.py `ex` line 0, on-screen `q_*`), big card. Whoosh. |
| `think` | "Comment your answer, then watch!" / "评论你的答案，然后接着看！" + `CommentBubble`. |
| `aha` | The formula (card `tex`, big) and the solve `rows` built one by one, then why the trap fails (`trap.why_*`, the `wrong` row struck through). 10–15 s, something changes every 2–3 s. |
| `reveal` | The answer on the spoken answer word (riser, chime, confetti), then "<wrong> was the trap." (buzz). |
| `end` | EN "That's one of twenty-nine AMC eight formulas. All twenty-nine, plus a cheat sheet, are in the full video!" ZH "这是AMC 8必背的29个公式之一。29个公式和速查表，都在完整视频里！" Show a small 29-chip grid (or the cheat-sheet page of this topic's group from the compilation's `Sheet`) + `CtaPill` (ZH `<CtaPill text="练习更多题，就在 vantee.ai" />`). `hold: 0.8`. |

No variant / "your turn" scene (it would need new maths). Lines may be reworded for a short, but every number and maths
claim must be the one in content.py / verify.py; no new maths, no invented statistics ("most kids…").
EN narration header as in math-short (`caption_digits: true`); ZH as in the math-short zh section (Zephyr, Mainland
style string from the compilation's zh narration, digits in the narration, `captions="box"`). ZH: no domain or link on
screen or in text.

## meta.json (`videos/<slug>/meta.json`, no `status`)
EN:
```json
{"title": "AMC 8 Formula Trap: <topic> (short)", "description": "Vertical short cut from the AMC 8 all-formulas compilation. Short only.",
 "created": "2026-12-03", "contest": "AMC 8", "folder": "AMC 8 Core Formulas", "posts": [],
 "short": {"title": "<trap hook, ≤ 60 chars, never the answer> #Shorts",
           "description": "<1–2 lines>\n\nAll 29 AMC 8 formulas + a free cheat sheet: {full_video_url}\n\n#math #amc8 #mathpuzzle",
           "full_video": "2026-12-02-amc8-all-formulas",
           "tags": ["AMC 8", "Math Challenge", "MathTok", "Math Puzzle"], "posts": []}}
```
`short.full_video` makes `{full_video_url}` the compilation's YouTube link (tools/youtube.py `linked_video_id`).
ZH: same shape, Chinese title/description/tags, `"folder": "AMC 8 Core Formulas Chinese"`, `"full_video":
"2026-12-02-amc8-all-formulas-zh"`, and `"cn": {"short": {"title", "description" (no link, ends "#AMC8 #数学竞赛 #数学思维")}, "posts": []}`.
Look at an existing zh short's meta (e.g. `videos/2026-10-30-geometric-triangle-zh/meta.json`) for the cn wording style.

## Steps
narration → `tts.py <slug>/short --check` until all match (read the `heard:` lines) → `name_check.py` if the skill
asks → Short.tsx (one still after every write, `VNT_ONLY=<slug>`) → half-scale preview + tiled frames, look at every
frame (safe zone, overlaps, answer never early) → `render.sh <slug> - short` with the blocking wait → `short-cover`
if you add `ShortCover`. Then the same for `<slug>-zh`.

## Don't
Don't edit shared files (`lib/*`, `Root.tsx`, the compilation's files, other videos). Scratch files go in
`<scratchpad>/<slug>/`. Never `bundle()`; `< /dev/null` on every `npx remotion`. Don't commit or publish.

## Report
Both durations, every line that needed rewording for the voice check, and the paths of 2 frame tiles (EN, ZH).
