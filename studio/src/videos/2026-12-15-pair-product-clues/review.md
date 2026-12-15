# Review: 2026-12-15-pair-product-clues (Opus, independent)

Verdict: **FIXES 3 MUST + 4 NICE**. The maths is right. I re-solved it blind: pairing the clues gives (a+b)(c+d)=77,
(a+c)(b+d)=81 and (a+d)(b+c)=72. The only factor pair of 77 with both factors ≥ 2 is 7 × 11, so S = 18; the solutions
are (2,5,7,4) and its symmetric versions. Variant: 49 = 7 × 7 gives 14, and verify.py passes. Every trap story is worded
"what you'd get if…" and is true as spoken. Nothing leaks before the pause: the only pre-pause visuals are the tiles, the
clues and the chips, and the 18 chip pulses like the other four. The choice chips carry no letters (correct, per the brief).
The question card and chips are up at 6.7 s, and the intro is 6.7 s. Chapters: 61 s / 103 s / 42 s / 45 s / 34 s / 33 s / 18 s,
all ≥ 10 s. Duration is 5:37. The title is 49 chars, and "Too Few Clues?" shares no word with it. The thumb reads at
phone size and has no answer. The hook name (Inez) and wording are distinct in hooks.txt.
The word-level sync is right: items that look missing in the 0.93 line stills (the circled 9 in traps L1, `(b + c)` in
sol1-more L3, `+ 6 = 15` in traps L6) are cued on the LAST spoken word and appear there.

1. **MUST: EqSplit spacing (the "+" gap tweak), every multi-part row in the video.** Each part is its own KaTeX span with
   `padding: '0 6px'`, and only parts starting with `+`/`-` get the `{}` prefix. The result is uneven: a wide gap before
   "+" and none around "=" or "×" at part edges. On screen you see `34 ␣␣+ 43= 77`, `ac ␣+ ad ␣+ bc ␣+ bd= 77`,
   `77 =7× 11`, `27 ␣+ 22= 49`, `18 ␣+ 22= 40`, `40 =4 × 10`, `22 ␣− 18= 4`. Fix it in `EqSplit`
   (Composition.tsx ~l.86): prefix `{}` when the part starts with `+`, `-`, `=` or `\times`
   (`/^\s*([+\-=]|\\times)/`), append `{}` when it ends with one (`/([+\-=]|\\times)\s*$/` → `t + '{}'`), and set the
   span padding to `0`. KaTeX's own operator spacing then joins the parts evenly. Re-render sheets 02–06 and 09–10 to confirm.
2. **MUST: traps, card "17" (left, y 440).** The "total = 17?" chip (y = rows(1)+2 = 82) overlaps the bottom of the
   "closest pair" chip (y = 16, about 78 px tall). Its strike line runs through both outlines. Give this card its own
   row grid: rows at y = 10 / 96 / 182 for `72 = 8 × 9`, `8 + 9 = 17` and `77 → 7 + 11 = 18`. Put the "closest pair" chip at
   y = 14 and the "total = 17?" chip at y = 100, and set the Strike to y = 134. The card stays h = 310, and row 3's bottom is about 245.
3. **MUST: traps L7, card "15" (right, y 440).** The red dashed "b missing" box (left OX+330 = 570, top rows(2)+2 = 146)
   touches the bottom of the "15" in `9 + 6 = 15` above it. It also sits AFTER "a a c d", which is not where b belongs.
   Split the tally row into parts `a\ a` | dashed box (inline-block, 70×56, `5px dashed` red, same fade on 'skips') |
   `c\ d`, so the gap sits where b would go (between "a a" and "c d"). That keeps it about 180 px left of the "15".
4. **NICE: sol1-factor L5 caption.** It wraps inside an expression: "…and 72 = 6 / × 12. Both pairs…". In the caption
   override, join the expressions with non-breaking spaces (`72 = 6 × 12`, same for `81 = 9 × 9`), so the
   break falls at a word boundary.
5. **NICE: variant + try2.** `a + b + c + d =?` renders with no space before "?". Use `a + b + c + d = {?}` (or
   `= \,?`).
6. **NICE: sol2 L1 kid jump.** "Pick one factor from each pair: say a + b = 7…" doesn't say why picking 7 (not 11) or
   6 (not 12) is safe. Add a small grey label under the three rows at L1 or L2, "any pick works: the others just swap
   the letters" (52 px, x 620, y ≈ 610, clear of the tally at y ≈ 700). verify.py already proves it, so no narration change.
7. **NICE: recap L2.** The rows `(a + b) + (c + d)` etc. never state what they equal. Append `= a + b + c + d` to each row
   (row width about 760 px at 56 px, so it fits before x 1880) to make "share one total" visible.

Checked and fine: the sol1-factor answer slot (the dashed 110×90 box sits about 16 px right of "=", and "18" fills it on
"Eighteen!" with the chime and badge at line end), the 18 chip turning green only at sol1-factor L4 end, the area model
having no numbers or 2:5/7:4 proportions, and the variant answer not appearing before variant-answer L4.

## Fixed
1. done: EqSplit spacing (padding 0, `{}` before/after +,-,=,\times,\to); also added a trailing `\ ` to the "a a a" tally so letters keep their gaps.
2. done: card 17 own row grid (10/96/182), chips y 16/102 at x 560 (size 40 so they fit inside the card), Strike y 136.
3. done: card 15 tally split into `a a` | dashed box | `c d`.
4. done: non-breaking spaces in the sol1-factor L5 caption (narration.json caption value only, no TTS change).
5. done: `= {?}` in variant + pause2.
6. done: grey label "any pick works: the others just swap the letters" during sol2 L1.
7. done: recap L2 rows end `= a + b + c + d`.
No narration/voice change: tts, words.json and meta description untouched. All stills re-read (12 sheets + traps rerun).
- orchestrator: trap chips back to 48 px (fixer had 40), moved to x 558
