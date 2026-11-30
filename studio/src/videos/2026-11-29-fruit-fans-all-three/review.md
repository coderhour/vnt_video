# Review: 2026-11-29-fruit-fans-all-three (independent, 2026-11-30)

**Verdict: FIXES 5 MUST + 11 NICE. Math is correct.**

Checked: the math solved blind (x + y + z = 25 and 3x + 2y + z = 37 give 2x + y = 12, so the most is x = 6 with y = 0, and 9/6/4
singles; variant 2x + y = 17, so x = 8, y = 1, with 11/6/6). `verify.py` passes (main 0..6 → 6, variant 0..8 → 8, centre region 5% vs 24%).
Every trap is true as spoken (3 and 4 are reachable, 12 > 10 cherry fans, 10 leaves 7 stickers for 15 students). "6 is less than 10" is
a complete check here (singles 15−6, 12−6, 10−6 are all ≥ 0). Stills: every line, the thumb, and single frames 2106, 3242, 5440, 5460, 5485,
6775, 8422, 8444.
Packaging passes: card and choices at 7.8 s, intro 7.0 s, chapters 0:00/0:56/2:32/3:19/3:56/4:20/5:14 (all ≥ 10 s), title 57 chars
and no answer, thumb "Biggest Overlap?" shares no word with the title and shows no answer, "(Level 5 of 5)", pinned_comment, 5:36.
No answer leaks before the pauses. The 8 amber pair rings before "Eight!" are the argument itself, not a readout.

Re-voicing note: a re-voiced line changes `words.json`, and `wf`/`sq` throw on a missing phrase. Each re-voice item below lists
the anchors to update.

**Split scheme for timed KaTeX rows** (items 2, 6, 7): a trailing `+` in its own KaTeX part loses its binary spacing, and EqSplit adds a
14 px flex gap. That is why `8 + 1 + 11 + 6 + 6 = 32` looks uneven. Use one rule everywhere. Add a `gap?: number` prop to `EqSplit`
(default 14) and pass `gap={12}`. Each part ends with its own operator, written with an explicit kern, e.g. `15\;+`, `12\;+`, `10\;=`,
then `37`. With the gap this gives an even ~12 px on both sides of every operator.

## MUST

1. **sol1-top L3: the voice never says what a sticker is.** The first spoken use, "gets three stickers", sounds like a reward. L4 ("How many
   stickers are there in all? 15 + 12 + 10") only makes sense once a sticker = one liked fruit. The screen has this (asked-scene
   tiles, muted row "1 sticker = 1 fruit a student likes"), and the framing is true to the question, but it has to be said.
   New L3: **"Now try ten. Each student gets one sticker for each fruit they like. Ten all-three fans get three each: thirty."**
   Anchors in `SolTop`: 'try ten' (keep), 'group gets' → 'one sticker' (definition row), 'ten of them' → 'ten all' (triple fill),
   'get thirty' → 'each thirty' (skip 1 → the `30` part). Start the `10 \times 3 =` part at `wf(scene, 2, 'three each')` (see item 2).
   NICE in the same TTS pass: L6 "But each of them needs at least one fruit." → "…at least one sticker." (no anchor change: the row uses 'seven stickers').

2. **Numbers shown ≥ 1.5 s before they are spoken** (visual only, use the split scheme above):
   - sol1-top L3 `10 × 3 =` appears at "ten" (f 364). "three" comes at f 468, so the 3 is **3.5 s early** (frame 2106 confirms). Parts:
     [`10\;\times`, wf(2,'try ten',1)], [`3\;=`, "three" frame], [`30`, …], [stickers, …].
   - sol1-top L4 `15 + 12 + 10 =` all at "fifteen" (657). "ten" comes at 715 (2 s). Parts: [`15\;+`, wf(3,'fifteen plus')],
     [`12\;+`, wf(3,'plus twelve',1)], [`10\;=`, wf(3,'plus ten',1)], [`37`, …], [stickers, …].
   - variant-answer L1 `20 + 15 + 14 =` at "twenty" (48). "fourteen" comes at 119 (2.4 s). Parts: [`20\;+`, wf(0,'twenty plus')],
     [`15\;+`, wf(0,'plus fifteen',1)], [`14\;=`, wf(0,'plus fourteen',1)], [`49`, …], [hands, …].
   - sol2 L6 "6 is less than 10 🍒 fans ✓" all at "six is" (1055). "ten" comes at 1102, so the ✓ lands before the comparison is said.
     Make it an `EqSplit` with node parts at `ts={50}`: [<span>6 is less than</span>, wf(5,'six is')], [<>10 <Icon k={2} size={54}/> fans <Tick size={48}/></>, wf(5,'ten cherry')].
   - variant-answer L3 "17 is odd: 1 left over" at "seventeen is" (503). "one" comes at 547. Node parts: ["17 is odd:", t17],
     ["1 left over", wf(2,'one bonus')].

3. **sol1-seven L1: unexplained jump to seven.** Seven isn't a choice, so a kid asks "why 7?". New L1: **"Ten failed by a lot. Before
   trying six, let's check seven, just above it."** (It doesn't say 6 is the answer; the 6 chip stays plain.) Anchors: 'try seven' →
   'check seven' (try-7 chip), 'jump down' → 'before trying' (arrow). NICE in the same TTS pass: L3 "Anything bigger than seven runs even
   shorter." → **"Anything bigger than seven leaves even fewer stickers."**, which matches the screen row (anchor 'even shorter' → 'even fewer').
   Keep "So the most we can hope for is…" as is.

4. **variant-answer L8: 11 / 6 / 6 have no where-from, and 20/15/14 are never checked.** sol1-build L4 checks each fruit, but the
   variant only checks the total 32. Visual only, no re-voice: end the L6 `Win` at `at(scene, 7)` (`to={L8}`) and use the freed rows
   x = SX, at 56–62 px:
   - y 170: `20 - 8 - 1 = 11` + soccer icon, start `s11`
   - y 265: `15 - 8 - 1 = 6` + goggles icon, start `s6a`
   - y 360: `14 - 8 = 6` + note icon, start `s6b`
   Keep "8 do all 3" (y 470) and the total row (y 570) as they are.

5. **traps B card (L4): the hand box reads "first 2 bonus" as one phrase** (frame 6775), which is the exact slip the card refutes. In
   the 335-wide box:
   - "first" goes under the grey hand in grey `#8a909c`.
   - Retitle the other label to read "bonus ×2" in dark amber `#c98a00`, centred under the two gold hands (x 226).
   - Add a 3 px `C.line` vertical divider at left 118, top 20, height 190, between the grey hand and the gold ones.
   The two labels must never read left to right as "first 2…".
   (NICE in the same card: the strike at y 112 crosses "3 bonus hands each", not the trap sum. Add a second `<Strike x={26} y={186} w={250} start={b4} />` through `12 ÷ 3 = 4`.)

## NICE

6. **Smaller early numbers (0.9–1.4 s)**, same split scheme:
   - sol1-top L5 `37 − 30 =`: 30 at wf(4,'minus thirty',1).
   - sol1-top L6 row: start at wf(5,'fifteen students').
   - sol2 L4 mini rows: start the text at wf(3,'one bonus') / wf(3,'has two').
   - traps L2 "7 stickers for 15 students": start at `em`.
   - traps L3 `12 ÷ 3 =`: start at 'three per'.
   - Heads "E · 12" / "B · 4": start at wf(0,'twelve') / wf(2,'four').
7. **variant-answer L8 row spacing** (`8 + 1  + 11  + 6  + 6   = 32` is uneven). Rewrite with the split scheme: [`8\;+\;1\;+`, s11 − 18],
   [`11\;+`, s11], [`6\;+`, s6a], [`6\;=`, s6b], [`32`, …], tick.
8. **sol1-seven "too few" chip is on screen only 1 s** (357 → 387, `end={L3}`). Change it to `end={L4}`.
9. **variant-answer L6/L7: the 16 gold hands never land.** They just vanish at L7 (`end={e8}`), and the 8 all-three tiles keep only their grey
   hand. At wf(5,'sixteen bonus'), fly them in pairs onto tiles 0–7 (the sol2 `Fly` pattern) and set `tiles[i].hd = [['g',…],['y',a+3],['y',a+6]]`.
10. **Hand flights (sol2 L5 and variant-answer L4) work.** In frames 5440/5460/5485/8444 the hands land in the right slots and in order. In flight
    they shrink to specks, and a fading ghost stays in the pile. Fix in `Fly`: size `size + (size2 - size) * ease(f, start + dur * 0.6, dur * 0.4)`
    so the shrink happens only in the last 40%.
11. **Tile icons are tiny.** Stickers and hands are 28 px (21 px in the 72-px variant grid), and grey hands on white tiles nearly disappear at
    phone size. Darken `HG` to `#8a91a0`. The "37 ✋ hands" chip (sol2 L2) uses a gold hand, but 25 of the 37 are grey first hands: use
    `color={C.ink}` for that icon.
12. **Near-twin wording (pizza-pasta-soup):** "Choice E, twelve, is the banana group" / "Choice D, ten, is the cherry group" follow
    the same template as pizza's "Choice E, sixteen, is the soup group".
    - Re-voice to **"Choice E, twelve, just copies the banana count."** and **"Choice D, ten, just copies the cherry count."**
    - Anchors: 'banana group' → 'banana count', 'cherry group' → 'cherry count'.
    - Card rows: "12 = 🍌 count", "10 = 🍒 count".
13. **Near-twin wording (camp-three-activities):** the chapters "Your turn: three activities" / "Three activities: the answer" repeat
    camp's identity ("Forty campers, three activities").
    - Rename them in narration.json **"Your turn: soccer, swim, dance"** / **"Soccer, swim, dance: the answer"**, and in the meta.json chapter lines.
    - Description: "thirty-two kids" → "32 kids".
    - The bonus-hand idea itself is worded differently from camp's "extra sign-ups" (fine).
14. **Hook pattern:** "…How many kids could like all three, at most?" ends the same way as marble-gift-ratio (same date, hooks.txt line 1,
    "How many marbles, at most?").
    - Non-leaking alternative: **"Mrs. Patel's class loves fruit. How big could the all-three group get?"**
    - Change the intro chip to "how big?" (anchor 'at most' → 'how big').
    - Note: hooks.txt still says "Ms." while the video says "Mrs." (stale list, not a video fix).
15. **traps L5:** the B card's "possible, not largest" chip sits on top of the faded `12 ÷ …` rows and the hand box. Move it next to the
    head: `<Chip x={200} y={18} start={a0} …>` (not centred).
16. **Thumb:** the "12" label ends ~12 px from the right edge of the 1280 frame. Use `lab(495, 0, 1, '12')`.

## Answers to the builder's notes
- Numbers before speech: one clear violation (item 2, first bullet, 3.5 s), four more at ≥ 1.5 s (item 2), the rest NICE (item 6).
  The question and variant cards show their givens at once by design (OK).
- The thumb, the trap-card B box and the L8 row were re-stilled. Thumb OK (item 16). The B box fits but misreads (item 5). L8 spacing is uneven (item 7).
- sol2 and variant-answer hand flights were seen mid-line. They land correctly; cosmetic only (item 10).
- Stickers: clear on screen and true to the question (one sticker = one liked fruit, so 37 stickers = 15 + 12 + 10). The voice must
  define it once (item 1).
- try1/try2: no figure needed. It's a word problem with no bank figure, the equal-circle Venn is only an icon, and both pause cards are
  complete as rendered (question card; choices on try1, none on try2 by design).

## Fixed
1. Done: sol1-top L3 re-voiced (sticker defined), L6 "at least one sticker"; anchors 'ten all' / 'one sticker' / 'each thirty'.
2. Done: all five early reveals re-keyed to words.json with the split scheme (EqSplit `gap` prop, `\;` kerns); verified on frames (10 x, 3 =, 30; 15 + / 12 + / 10 =; 20 + / 15 + / 14 =; 17 is odd / 1 left over; 6 is less than / 10 fans tick).
3. Done: sol1-seven L1 "Before trying six, let's check seven, just above it." + L3 "leaves even fewer stickers"; chip "check 7".
4. Done: variant-answer L8 shows 20-8-1=11, 15-8-1=6, 14-8=6 with icons; L6 Win ends at L8.
5. Done: B card hand box: grey "first", amber "bonus ×2", divider; second strike through 12 ÷ 3 = 4. Labels sit close ("first | bonus ×2"), separated by the divider.
6. Done: all listed early NICE numbers re-keyed (37 - 30, L6 row, mini rows, 7 stickers row, 12 ÷ 3, heads E / B).
7. Done: L8 total row uses the split scheme.
8. Done: "too few" chip ends at L4.
9. Done: 16 gold hands fly in pairs onto tiles 0-7 at 'sixteen bonus' and stay as gold hands.
10. Done: Fly shrinks only in the last 40%.
11. Done: HG darkened to #8a91a0; 37-hands chip icon is ink. Tile icons not enlarged.
12. Done: "just copies the banana/cherry count" + card rows.
13. Done: chapters renamed in narration.json and meta.json; "32 kids" in description.
14. Done: hook "How big could the all-three group get?", chip "how big?".
15. Done: "possible, not largest" chip moved next to the head.
16. Done: thumb "12" label at x 495.
Voice: all lines match, name_check ok, words.json re-run, chapters re-copied (5:38 total).
