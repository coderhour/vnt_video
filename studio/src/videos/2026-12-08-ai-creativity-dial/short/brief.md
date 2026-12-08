# Short brief: 2026-12-08-ai-creativity-dial (ep 8 "Why Does AI Give Different Answers?") + its -zh twin

Vertical 1080×1920, 30 fps, ~40–45 s. Guess format: **number chips** (a fraction: ≈ 0 / ≈ 1/6 / ≈ 1/3). Hook style:
**"crank it" dare**: a stated fact (toaster = 1 in 6) and one physical action (turn the dial to max), then "now what?".
The two wrong chips are the natural guesses: "1/6" (a dial can't change the chances) and "0" (mixing up "dial at 10"
with "dial at 0", which the aha shows really gives toaster zero). Contract = `narration.json` here and in
`../../2026-12-08-ai-creativity-dial-zh/short/`; every number is in `../verify.py`: P = dragon 1/2, cat 1/3,
toaster 1/6; dial 0 → always dragon, toaster 0 (section 2); dial 1 = P (section 7); dial 2 → 42 / 34 / 24 %
(section 8); dial 10 → 35 / 34 / 31 %, each within 0.02 of 1/3 (section 9); toaster's chance only rises as the dial
goes up (section 10). Not used: dial ½ (9/14, 1/14), the challenge (sun 2/3), the try-its (noodles, 20).

## Files to build
- `short/dial.tsx` (shared scenes; model `2026-12-03-birthday-23-people/short/birthday.tsx`): `T = {en, zh}`, `LangCtx`,
  timings from `at(scene, line, fraction)`; exports `DialShort({timeline, lang})`, `DialCover({lang})`.
- `short/Short.tsx` + `../../2026-12-08-ai-creativity-dial-zh/short/Short.tsx`: thin wrappers (`SLUG`, `Short`, `ShortCover`).
- `ShortFrame` badge EN "Math Inside AI", zh "AI里的数学"; chip pill y≈280; captions words / box; `MUSIC`.

## Reuse from the long video (`../Composition.tsx`, add `export`; the -zh copy holds the zh words via `t(…)`, so
import word-bearing helpers from `../../2026-12-08-ai-creativity-dial-zh/Composition.tsx` for zh)
`Knob` (the real knob photo rotated + amber tick arc + stop labels `STOPS = 0, ½, 1, 2, 10`, `idx` 0…4; pass
`labels={['0', '', '1', '2', '10']}` to hide ½, which the short never visits), `Spinner` (`shares` prop: slices to
scale, icons, arrow, `blur`), `SH(idx)` (exact shares for a dial index: SH(0) ≈ [1, 0, 0], SH(2) = P, SH(3) = dial 2,
SH(4) = dial 10; animate `idx` and pass `shares={SH(idx)}` so every in-between frame is a true dial setting),
`Dragon`, `Cat`, `Toaster`, `Icon`, `COL` (dragon AI green, cat blue `#6aa8ff`, toaster amber), `Bubble` (generic chat
bubble), `START` (story start), `spinTo`, `KNOB`, `AI` / `AIPanel` / `Glow`.

## Layout (safe zone: top 200, bottom 340, right 160 below y≈900; captions own y 1330–1500)
Dark `AIPanel` throughout.
- Chip y≈280. Headline y≈350: a white chat bubble with the story start "Once upon a time, there was a…" (zh "从前，森林里
  住着……"), 58 px, x 60–1020 (≠ spoken hook ≠ title).
- Top band y≈450–880: `Knob` left (cx≈270, cy≈670, size≈300, the photo + tick arc 0…10), `Spinner` right (cx≈760,
  cy≈670, size≈380) with the three icons and small fraction labels "1/2", "1/3", "1/6" (Tex ≥ 48 px) in their slices.
- Stage y≈900–1310, x 60–920: a big readout chip "toaster: 1/6" (toaster icon + value, 72 px, amber) at y≈930, and the
  guess chips / bar readouts below it.
- Guess chips (3 in a row, x 60–920, y≈1060–1260, each ~270×200, Tex 90 px): **"≈ 0"** (blue), **"≈ 1/6"** (violet),
  **"≈ 1/3"** (amber). Same in zh (math is universal). `CommentBubble text="Comment your guess!" / "评论区写下你的猜测！"
  choices={3}` placed in the top band over the dimmed spinner (y≈760), not over the captions.

## Line by line
**hook** L0 "Toaster has a one in six chance. Crank the dial up to ten. Now what?": frame 0 shows bubble, knob at 1
(idx 2), spinner with P, readout "toaster: 1/6". Motion in the first second: the spinner arrow spins (`spinTo`, ~1 s,
lands on dragon) with a whoosh 0.2 at 0, `PushIn frames={30}` on the knob. On "one in six" the toaster slice pulses.
On "Crank the dial" (≈ 0.45) the knob does a quick wiggle toward 10 and back (a tease: the slices must follow
`SH(idx)` exactly during the wiggle, or freeze the spinner during it), on "Now what?" the readout's value becomes "?"
(amber, pulsing).

**guess** L0 "Zero, one sixth, or one third?": chips pop on their words (≈ 0.05, 0.2, 0.4) with clicks, then pulse
(`choicePulse`); `CommentBubble`.

**aha** (strongest motion: the knob turns stop by stop and the spinner morphs live; something changes every 2–3 s)
- L0 "At zero, the AI always takes the top word: dragon. Toaster gets zero.": chips slide down out of frame; the knob
  turns to 0 (idx 2 → 0 over ~20 frames, ticks), the spinner morphs to all-dragon (`SH(idx)`), three quick spins all
  land on dragon (click each, mini history row "dragon dragon dragon" with icons under the spinner); readout
  "toaster: 0" on "Toaster gets zero" (red tint).
- L1 "At one, it spins with the chances as they are. Toaster: one sixth.": knob 0 → 1 (idx 0 → 2), slices grow back to
  1/2, 1/3, 1/6 (labels reappear), one spin lands on cat (a different answer: shows the randomness), readout
  "toaster: 1/6" on "one sixth".
- L2 "At two, toaster climbs to about twenty-four percent.": knob 1 → 2 (idx 2 → 3), slices morph; a zoom ×1.3 on the
  toaster slice (whoosh), readout counts 17% → 24% on "twenty-four" (stop on 24, not on a float), small amber up-arrow.
- L3 "Keep turning… at ten, the slices are almost equal!": zoom out; knob 2 → 10 (idx 3 → 4) slowly during the pause,
  ticks; slices morph to ~35 / 34 / 31 %, three equal-ish wedges; a faint dashed "1/3" guide (three 120° spokes)
  fades in over the spinner on "almost equal" to show how close they are. No final readout number yet (the answer).

**reveal**
- L0 "About one third! Thirty-five, thirty-four and thirty-one percent: an almost fair spinner.": chip "≈ 1/3" (back in,
  small, at the stage) pops ×1.15 with a ✓ ON "About one third" (≈ 0.05 of the line; `SFX.riser` 31 frames before the
  line start); readout "toaster: ≈ 1/3"; the three percentages appear in their slices on the spoken numbers (dragon 35,
  cat 34, toaster 31, 56 px); chime + `Confetti` at the line end. "≈ 0" and "≈ 1/6" dim with ✕.
- L1 "Spinning is one big reason AI answers change. This dial, called temperature, sets how wild it gets.": the spinner
  spins 3 times fast landing on dragon, toaster, cat (a varied row of 3 endings under it: "…dragon." "…toaster!"
  "…cat."); on "called temperature" a label "temperature" / "温度" (amber, 64 px) slides onto the knob's arc, with a
  small thermometer glyph; "how wild": the knob sweeps 10 → 0 → 10 once (slices follow `SH`).

**end** L0 "The full episode lets you turn the dial yourself.": cut back to the hook layout (bubble, knob at 1, spinner
P, readout "toaster: 1/6") so the last frame matches frame 0; `CtaPill` (zh text "练习更多题，就在 vantee.ai") at y≈1150,
fading out before the last frame; `hold: 0.8`.

## Answer leaks
Before `reveal` L0: no ✓, no "≈ 1/3" readout, no percentages at dial 10. The dial-10 slices themselves look equal in
aha L3: that is the aha (said a beat before the reveal), fine.

## zh differences
Bubble "从前，森林里住着……"; words 龙 / 猫 / 烤面包机 (from the zh Composition); readout "烤面包机：1/6"; label "温度";
endings row "……一条龙。" "……一台烤面包机！" "……一只猫。"; ZH_FONT; captions box.

## ShortCover (1080×1920; thumb b stacked)
Top: the knob photo big (≈ 560 px) with its amber arc from "0" to "MAX" (zh "最大"), pointer turned far right; bottom:
the glowing spinner (≈ 620 px) with dragon (1/2), cat (1/3), toaster (1/6) and their icons, the arrow stopped on the
toaster slice with a motion-blur arc. Hook text EN "Dragon or TOASTER?" ("TOASTER" amber), zh "龙还是烤面包机？"
("烤面包机" amber). Never "2/3", "noodles", "20".
