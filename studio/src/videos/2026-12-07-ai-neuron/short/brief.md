# Short builder brief: 2026-12-07-ai-neuron (Math Inside AI ep 4) + its zh twin

Contract: `short/narration.json` here and in `../2026-12-07-ai-neuron-zh/short/`. No new numbers, no meaning changes;
reword only lines TTS mishears (list each). The day is the episode's `TRY2` in `verify.py`: no sun 0 × 3 = 0,
homework 1 × 4 = 4, 3 friends 3 × 2 = 6 → 10 ("ten would be an easy go"), rain 1 × (−5) = −5 → 5 < 6 → STAY.
Line to reach = 6 ("six or more means go"). "Most of today's AIs" = the episode's own hedge (`recall` / `summary`).

**Format in the row of four shorts:** ep 4 = the *everyday dilemma* hook (a kid's own Saturday question, no maths on
screen yet) and a binary GO / STAY switch as the guess, with a fake-out in the aha (the score passes 6, GO lights,
then the rain card drops it). Distinct from ep 1 (number chips), ep 2 (riddle + word chips), ep 3 (trap on a map).

## Files
- Shared scenes `short/decider.tsx` here (`T = {en, zh}`, timings via `at()`, exports `DeciderShort` / `DeciderCover`
  with `lang`), thin `Short.tsx` here and in `-zh`, as `2026-12-03-birthday-23-people/short/birthday.tsx`.
- `<ShortFrame badge="Math Inside AI" captions="words" music={MUSIC} />` (zh `badge="AI里的数学"`, `ZH_FONT`, `captions="box"`).
- Reuse from `../Composition.tsx` (add `export`; don't change them): `Icon` / `nIcon` (sun, book, friend with `n`, rain:
  flat SVG), `CheckSvg`, colours `RED` / `GREEN` / `AMBER`, and the CARD LOOK of `CardStack` (rounded 30, navy fill
  `rgba(24,34,100,0.92)`, `AI.glow` border + glow, "v × w" at 92 px with a lavender ×). `CardStack` itself is hard-wired to
  the sunny day (1 × 3, 1 × 4, 2 × 2 = 11): build a `Cards4` in decider.tsx with the same styles for the four rainy-day
  rows (the rain row's border + weight in `RED`). Photos `park.jpg` and `park-rain.jpg` (same framing).

## Layout (1080 × 1920)
Light frame; the decider lives on a dark `AIPanel` card x 40…1040, y 360…1300 from `aha` on. Chip "Math Inside AI"
(zh "AI里的数学") at y≈280 in hook, guess, end. Below y≈900 nothing right of x 920. Captions y 1330–1500.
Aha geometry: photo strip at the top of the panel (x 60…1020, y 375…555, `objectFit: cover`, rounded 24); four cards
x 60…640, h 120, at y 590 / 730 / 870 / 1010; score column x 680…920: "= N" readout (150 px, `AI.glow`) at y 600…780,
under it a vertical two-state switch: GO pill (y 820, green) above STAY pill (y 950, amber), the lit one solid, the
other a dim outline (as thumb b's switch).

## Scenes
**hook** (L0 "It's raining, but homework's done and three friends are coming. Park, or stay home?")
- Frame 0: `park.jpg` (the thumbnail's sunny park) 1000 × 700, `objectFit: cover` centred on the swing, at y 380…1080,
  `PushIn frames={30}`. Headline inside the photo's top band (y≈400, 76 px, white with a dark text shadow; the chip
  owns y≈280 above the photo): **"Go or stay?"** (zh "去，还是不去？").
- Motion in the first second: rain sweeps in: `park-rain.jpg` crossfades over `park.jpg` (frames 4–24) with animated
  rain streaks (thin white lines falling, 30 % opacity), `SFX.whoosh` 0.2. Then, on their words, three fact icons pop
  along the photo's bottom edge (y≈960, 110 px each, click each): rain cloud on "raining", book with ✓ on "homework's
  done", three friends (`Icon k="friend" n={3}`) on "three friends".

**guess** (L0 "What will the tiny decider say? Comment your guess!")
- The photo + icons stay; two big chips under the photo at y 1110 (h 150): **GO** (green outline, x 100…480) and
  **STAY** (amber outline, x 540…920) (zh "去" / "不去"), popping at scene start (4-frame stagger, click each), then
  `choicePulse`. `<CommentBubble text="Comment your guess!" choices={2} y={700} />` over the photo from ≈ `at(guess,0,0.5)`.

**aha** (the thumbnail's card stack coming alive, with a fake-out)
- L0 "In most of today's AIs, tiny deciders like this multiply each fact by a weight, then add.": the dark panel slides
  up; the photo shrinks into the top strip; the cards slide in from the left one by one (8-frame stagger, click each)
  showing only the weights first. Three cards only in L0–L2: sun "_ × 3", book "_ × 4", friends "_ × 2" (weights
  glowing, values blank); the rain card stays out until L3 (it is the twist).
  Header chip on the panel (48 px): "fact × weight, then add" (zh "情况 × 权重，再相加"). Score readout shows "= ?".
- L1 "No sun: zero times three is zero. Homework done: four. Three friends, two points each: six.": each card's value
  types in on its words ("0", "1", "3"), its product slides out to the card's right edge ("= 0", "= 4", "= 6", 80 px,
  click each). The sun card dims to 50 % after "zero" (zero times anything is zero).
- L2 "That's ten so far. Six or more means go!": products fly into the score readout, which counts up 0 → 10 (land on
  10 at "ten"); a thin "line = 6" marker (dashed, amber, 44 px label "6 or more = GO") appears under the readout on
  "Six or more"; the GO pill lights green on "go!" with a soft `SFX.click` (0.3; `SFX` has no ding). This is the fake-out: it must look like
  thumbnail a (cards → big glowing score → GO).
- L3 "But rain has a weight of minus five.": the 4th card (rain, `RED` border) drops in at y 1010 with a little shake
  (`SFX.whoosh` + `SFX.buzz` 0.15), "1 × −5" with "−5" in red; the GO pill flickers. `SFX.riser` 31 frames before reveal's
  answer word.

**reveal**
- L0 "Ten minus five is five. That's under six: stay home!": the rain product "= −5" flies into the readout, which
  counts DOWN 10 → 5 during "ten minus five is five" (one big formula under it: "10 − 5 = 5", 72 px); "5 < 6" flashes by
  the line marker on "under six"; ON "stay" (≈ `at(reveal,0,0.85)`) the switch flips: GO goes dim, STAY lights amber
  with a pop; the STAY guess chip pops back in big with ✓ at the panel bottom (y 1160, x 300…780). Chime + `Confetti`
  at the line's end. The top photo strip is the rainy park.
- L1 "One negative weight flipped the decision.": the rain card pulses red twice; a curved arrow from the rain card
  to the switch.

**end** (L0 "So it's just multiplying and adding! The full episode lets you build your own decider.", `hold: 0.8`)
- First half: the four cards, "+" signs between the products, the hook word "It's just ADDING?" style label (zh
  "原来只是加法？") 72 px at the panel top (the thumbnail's hook, answered).
- Then cut back to the hook layout (sunny `park.jpg`, headline "Go or stay?") with `<CtaPill start={at(end,0,0.55)} y={1150} />`.
- Loop: in the last 20 frames the pill fades, so the last frame = frame 0 (sunny photo, headline, no icons yet;
  frame 0's rain crossfade starts at frame 4).

## Captions
`caption_digits` + the `captions` map ("−5", "10 − 5 = 5"). "homework's" and "AIs" must read right in the captions.

## zh differences
- `T.zh`: headline "去，还是不去？", chips "去" / "不去", header "情况 × 权重，再相加", card labels optional (icons suffice),
  marker "6分或以上 = 去", switch "去" / "不去", end label "原来只是加法？".
- zh guess line names the decider "小判断器"; the answer word "留在家" ends reveal L0 (≈ `at(reveal,0,0.8)`): switch
  flips there (the STAY pill reads "不去"; the voice says "留在家": both mean stay, fine).
- "每人两分" is spoken 两 (caption map shows "2分").
- `CtaPill` in CN mode is the logo only.

## ShortCover (thumb a's split, stacked vertically, rainy version so it matches the short's question)
`DeciderCover lang`: dark `AIPanel`. Top (y 200…900): `park-rain.jpg` 1000 × 700 with a dark gradient at its bottom and the
hook on it: "Go or" / `<Glow color={AMBER}>STAY?</Glow>` (150 px; zh "去" / `<Glow color={AMBER}>还是不去？</Glow>`).
Bottom (y 940…1700): the four cards "0 × 3", "1 × 4", "3 × 2", "1 × −5" (icons + numbers ≥ 90 px, the rain one red),
a glowing bar and "= ?" big (200 px). No score, no GO/STAY lit: the cover must not answer.
