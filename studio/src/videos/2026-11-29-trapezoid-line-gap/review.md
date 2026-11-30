# Review: 2026-11-29-trapezoid-line-gap (independent, fresh context)

Verdict: **FIXES 4 MUST + 7 NICE**. Math is right.

## What I checked
- **Math**: blind solve: E at t = 1/4 down from D. In triangle DAB, EH ∥ AB → EH = 1/4 · 20 = 5. In triangle ADC, EG ∥ DC with
  AE/AD = 3/4 → EG = 3/4 · 12 = 9. Order E, H, G, F → GH = 4 (choice 4). Sol 2: CF/CB = DE/DA = 1/4, HF = 3/4 · 12 = 9 (triangle BDC),
  EF = 14, GF = 1/4 · 20 = 5 (triangle CBA), 14 − 5 − 5 = 4. Variant (24, 16): EH = 6, EG = 12, GH = 6. `verify.py` → ALL OK.
  Figure coordinates re-checked by hand (E, F, G, H all exactly on their lines at y = 230).
- **Off-scale**: drawn GH = 250 px. Ruler AB = 20 → 6.25, DC = 12 → 5.00, AB + DC = 32 → 5.71: nearest choice is 5, never 4. Pass.
  (Variant: DC = 16 → 6.67, AB = 24 → 7.5, total → 7.1: reads as 7, not 6. Pass.)
- **No leaks**: no 4 / ✓ / "9 − 5" before sol1-gap; EH = 5, EG = 9 only after the pause; the chip row has no letters (pass);
  the variant's 6 shows only on variant-answer L4; the captions of the reveal lines ("So GH is…" / "4!") are split correctly.
- **Packaging**: intro 238 frames = 7.93 s; card + chips fade in from frame 238 and are fully in by ~246 (8.2 s) — OK.
  Title 53 chars, hook first, ends "| AMC 8 Geometry", no answer. Thumb hook "Mind the Gap?" shares no word with the title.
  Description: hook line, skill-check link, "(Level 5 of 5)", 7 chapters, all ≥ 10 s (shortest: 0:00–1:10 is fine; 4:30–4:51 = 21 s).
  pinned_comment present. Duration 5:14. Hook (question-first) has no size claim, rules out nothing, names no method, and its
  wording is distinct from every other hook in this batch and from the near-twins (sat-trapezoid-brace: "Nine is the average…";
  trapezoid-equal-halves: "Stretch it tall or squash it flat…").

## Fix list

1. **MUST — traps L5 (narration + caption): the 16 story is not true as spoken.** If EF really were the middle line, the GAP
   would be 10 − 6 = 4 (the right answer again!), not 16. 16 is only the WHOLE midline. So the slip is two slips (wrong height +
   answering the whole line), and "16 is what you'd get if you treated EF as the middle line" reads as "GH would be 16".
   New line: `"Sixteen is what you'd get for the whole line if E F were the middle line, halfway down."`
   Caption: `"16 is what you'd get for the whole line if EF were the middle line, halfway down."` (81 chars, 2 lines).
   Keep L6 as is. Re-voice L5 only (tts.py), then re-check traps timing (`wf(scene, 4, 'halfway')`, `'middle line'` still exist).

2. **MUST — sol1-h L4 and sol1-g L3: false equations on screen.** `\triangle DEH = \triangle DAB` and `\triangle AEG = \triangle ADC`
   (rows at y = 190) say the small triangle EQUALS the big one; the "shrunk to 1/4" row underneath doesn't fix row 1 read alone.
   Replace with
   - sol1-h: ``tex={T`\triangle ${gc('DEH')}: \text{ copy of } \triangle DAB`}``
   - sol1-g: ``tex={T`\triangle ${vc('AEG')}: \text{ copy of } \triangle ADC`}``
   (keep the "shrunk to 1/4" / "shrunk to 3/4" rows at y = 290). Width check: ≈ 760 px from x = 960 → ends ≈ 1720 < 1880.

3. **MUST — Sol2: stray "=" left floating inside the trapezoid (L6, L7).** The `Tg t="="` between the two 5-brackets stays after
   both brackets slide out and fade on "off" (frame `trim`), so L6/L7 show a lone "=" in the middle of the figure.
   Fix: `<Tg x={447} y={EYB + 66 * (1 / 0.85)} t="=" … start={same} end={trim} … />`.

4. **MUST — Sol2 L4–L7: the right "1/4" tag (CF) sits on top of the black EF "14" bracket.** `Tg x={738} y={196} t="1/4"` and the
   bracket line at `EYA = 205` cross; at L4–L7 the tag's halo cuts the bracket and its right tick. The tag is only needed on L2.
   Fix: give it `end={L(2)}`. Also end the left `QTag` in Sol2 at `L(3)` (`<QTag end={L(3)} />`): it touches the left end of the same
   14 bracket.

5. **NICE — EH bracket label "5" sits on the highlighted violet AC diagonal (sol1-g L1–L4, sol1-gap, and the "6" in variant-answer).**
   At the label (local y ≈ 423) AC passes x ≈ 192, right through the label centred at 222. Pass `lx={285}` to the EH `<Br … label="5">`
   in Sol1H, Sol1G, Sol1Gap and to the `label="6"` one in VarAnswer (BD is at x ≈ 690 there, far away).

6. **NICE — traps L1: red "5" label sits on side AB.** `<Br … y={EYB + 40} …>` puts the label at local y ≈ 495 (AB is y = 500) at
   s = 0.6. Use `y={EYB}` and `lx={285}` (same as item 5).

7. **NICE — "1/4" tag crowds the E (and D) label** (builder's note confirmed; worst on the pause card at s = 0.68). In `LAB`, change
   E to `dy: 30` and `QTag` to `y={184}` so the three stacked labels D / 1/4 / E get even gaps.

8. **NICE — try1 pause card: the QCard (`y={110}`) covers the bottom of the "The question" chapter pill.** Move it to `y={128}`
   (card bottom ≈ 360; figure starts at 455, still clear).

9. **NICE — operator spacing in split rows**: `EF = 5+ 9 = 14`, `GH = 9 −5`, `14 −5 −5`, `12 −6` render with a lopsided
   space because each part ends/starts with a bare binary operator. Use `{}+ 9`, `{}- 5` (empty group before the operator) or
   put the operator with a thin space (`\,-\,5`) in the parts of Sol1Gap, Sol2, Traps (card 14) and VarAnswer.

10. **NICE — titles of the near-twin**: `2026-11-19-trapezoid-equal-halves` is "Equal Areas, One Cut: How Long Is It?", this one
    "Trapezoid 20 and 12: How Long Is GH?" — same "How Long Is …?" frame on the same shape. Optional alternative (exactly 60 chars, no word
    shared with "Mind the Gap?"): `"Trapezoid 20 and 12, Two Diagonals: Find GH | AMC 8 Geometry"`; keep the current one
    if you prefer the question form. Also the stale `narration.json` / `script.md` title ("AMC 8-Style Level 5") can be synced to meta.

11. **NICE — thumbnail: the big "20" sits on side AB.** With `numSize={110}` the label keeps the 56-px offset (`500 + 62 * u`),
    so its top half covers the bottom edge (the "12" is fine). In `Base`, scale the offsets with the size:
    `y={500 + (numSize + 6) * u}` for the bottom number and `y={140 - (numSize * 0.4) * u}` for the top one (at 56 px these equal the
    current 62 / 22). Otherwise the thumb passes: hook readable at phone size, figure clear, no answer, no choices.

Not issues (checked): question card + chips by ~8 s; all captions ≤ 2 lines; nothing below y ≈ 860 (variant badge bottom 850);
math text ≥ 48 px; countdown seconds = hold 5 on both pauses; chimes at line end; sign-off "Keep sketching!" unique in the batch;
every wrong choice (5, 9, 14, 16) explained; traps H/G dimming during the midline beat works in the current source.

## Fixed
1. done: traps L5 re-voiced and captioned ("...for the whole line if E F were the middle line, halfway down."); voice check + name_check pass.
2. done: sol1-h / sol1-g rows now "triangle DEH: copy of triangle DAB" / "AEG: copy of ADC".
3. done: Sol2 "=" tag ends at `trim`.
4. done: Sol2 right 1/4 tag ends at L(2); left QTag ends at L(3).
5. done: EH label "5"/"6" moved to lx=170 (the review's 285 still touched AC; AC at label height spans x 215-306).
6. done: traps L1 red "5" at y=EYB, lx=170.
7. done: E label dy 30, QTag y 184.
8. done: try1 QCard y=128.
9. done: operator spacing (`{}- 5`, `{}+ 9 =`, `{}+ 12)` etc.).
10. done: narration.json / script.md title synced to meta ("| AMC 8 Geometry"); meta title kept.
11. done: thumb numbers scale with numSize.
Extra: intro hold 0.3 -> 0.1 s, so the question scene starts at frame 232 and card + chips are fully in by frame 240 (was 246). Chapter times re-copied into meta description; words.json regenerated.
Not touched: traps L6 "16" badge looks squeezed in the tall card; Sol2 L3+ "14" label touches the DC edge (neither in review).
