# Short brief: 2026-12-08-ai-next-word (ep 7 "How Does a Chatbot Pick Its Next Word?") + its -zh twin

Vertical 1080×1920, 30 fps, ~40–45 s. Guess format: **sentence chips** ("what will it write?": three candidate
outputs, A / B / C). Hook style: **a prediction game** on a tiny machine the viewer can see completely (its whole
reading = 3 sentences on screen). Contract = `narration.json` here and in `../../2026-12-08-ai-next-word-zh/short/`;
every claim is in `../verify.py`: counts after "the" cat 3 / dog 2 / bird 1 (cat 1/2 = 50 %); after cat the most common
next word is saw (2); after saw always the (3 of 3); greedy from "the" = "the cat saw the cat saw the cat…" (section 3);
zh: after 小猫 most common 看见; after 看见 小猫 3 / 小狗 2 / 小鸟 1; greedy from 小猫 = 小猫看见小猫看见…; a 1-word memory;
"real chatbots look back much further" = GPT-3's 2,048-piece window (section 7; no number said in the short).
The short never says real chatbots loop: it's "this tiny guesser".

## Files to build
- `short/nextword.tsx` (shared scenes; model `2026-12-03-birthday-23-people/short/birthday.tsx`): `T = {en, zh}` incl.
  the story, the chips and the loop words, `LangCtx`, timings from `at(scene, line, fraction)`; exports
  `NextWordShort({timeline, lang})`, `NextWordCover({lang})`.
- `short/Short.tsx` + `../../2026-12-08-ai-next-word-zh/short/Short.tsx`: thin wrappers (`SLUG`, `Short`, `ShortCover`).
- `ShortFrame` badge EN "Math Inside AI", zh "AI里的数学"; chip pill y≈280; captions words / box; `MUSIC`.

## Reuse from the long video (`../Composition.tsx`, add `export`). Its data (`STORY`, `W`, `KEY`, `REPLY`, `after`) is
bound to the file's language (`ZH` from `SLUG`), so for zh import the same names from
`../../2026-12-08-ai-next-word-zh/Composition.tsx` (pick the module by `lang`), or copy the two tiny data tables into
`T` (they must match verify.py exactly).
`Block` / `Strip` (story word blocks, ring on the key word, colour fill on the follower), `BRing`, `Hop` (arrow from a key
word to its follower), `Bars` (the 3 : 2 : 1 bars), `DARKC` colours (cat AI green, dog blue `#6aa2ff`, bird amber, saw
lilac), `IMG_SQ` (`phone.jpg`), `sqScreen` (measured screen rect of the square still), `Chat` (copy its look into a
`ShortChat` with a free `text` prop: the long one types the fixed `REPLY`), `AI` / `AIPanel` / `Glow`.

## Layout (safe zone: top 200, bottom 340, right 160 below y≈900; captions own y 1330–1500)
Dark `AIPanel` throughout.
- Chip y≈280. Headline y≈360 (80 px): EN **"Its whole library:"**, zh **"它读过的全部内容："** (≠ spoken hook ≠ title).
- Top band y≈430–880: left, the phone (`phone.jpg` crop, D≈620 so the phone itself is ~440 px tall, x 0–460) with the
  drawn chat: kid bubble "Tell me a story about a cat" / "给我讲个小猫的故事", reply bubble "The ▍" / "小猫▍" (cursor
  blinking). Right (x 470–1040): the story strip, EN 3 rows ("The cat saw the dog." / "The dog saw the cat." / "The cat
  saw the bird."), zh 6 sentences in 2 columns × 3 rows, word blocks ≥ 44 px (zh each word its own block).
- Stage y≈900–1310, x 60–920: the guess chips, later the bars and the writing line.
- Guess chips (3 rows, each ~860×110, x 60–920, y 920 / 1045 / 1170, 50 px, letter badge left): **A "The cat saw the
  dog."**, **B "The dog saw the bird."**, **C "The cat saw the cat saw the cat…"**. zh: A "小猫看见小狗。", B "小狗看见小鸟。",
  C "小猫看见小猫看见小猫……". Then the `CommentBubble` must not cover them: place it in the top band over the phone
  (y≈700, it overlaps only the dimmed phone) or shrink chips to y 960–1290 and put the bubble at y≈880. Builder's call;
  nothing over the captions band.

## Line by line
**hook** L0 "This tiny word guesser only read these three sentences. Starting at "the", what does it write?":
frame 0 shows the phone + chat + full story strip. Motion in the first second: the story rows slide in from the right
in a 4-frame stagger with a click each, `PushIn frames={30}` on the phone; on "Starting at "the"" (≈ 0.6) the reply
bubble's "The" pulses with a ring and the cursor blinks.
zh L0 "这个小猜词器只读过这6句话。从"小猫"开始…": same, the reply is "小猫▍".

**guess** L0 "It always picks the likeliest next word. A, B, or C?": a small rule tag above the stage "always the
tallest bar" / "每次选最高的柱子" pops on "always"; chips A, B, C pop on their letters (≈ 0.55, 0.62, 0.7) and pulse
(`choicePulse`); `CommentBubble text="Comment your guess!" / "评论区写下你的猜测！" choices={3}`.

**aha** (strongest motion; something changes every 2–3 s; chips slide away at the scene start, whoosh)
EN:
- L0 "Count what comes after "the": cat three times, dog twice, bird once.": in the strip, a ring on each of the 6
  "the" blocks in reading order with a `Hop` arrow to its follower, the follower fills with its colour (cat green, dog
  blue, bird amber), click per hop (the 6 hops spread over 0.1–0.5 of the line); then on "cat three times" /
  "dog twice" / "bird once" the bars rise in the stage (`Bars`, heights 3 : 2 : 1, labels "3", "2", "1" ≥ 60 px,
  word under each ≥ 56 px).
- L1 "Cat wins, with a fifty percent chance. So: cat.": cat's bar glows and gets "50%" (64 px) on "fifty percent";
  on "So: cat" the word "cat" flies from the bar into the reply bubble: "The cat ▍". Pop + click.
- L2 "After cat, it's usually saw. After saw, it's always "the".": rings on the two "cat saw" pairs with hops, and
  "saw" flies into the bubble on "usually saw" ("The cat saw ▍"); then the 3 "saw → the" hops flash and "the" flies in
  on "always the" ("The cat saw the ▍"). No extra bars here (keep it quick).
- L3 "And after "the"… cat again!": zoom ×1.3 on the reply bubble; the same 3 : 2 : 1 bars flash once (the "the" bars,
  exactly the same picture); on "cat again" "cat" flies in, a red-amber loop arrow appears from the second "cat" back to
  the first. Whoosh on the zoom.
zh (same beats, order as the zh narration): L0 小猫's followers: rings on the 小猫 blocks with hops to 看见, "看见" flies
in ("小猫看见▍"); L1 rings on the 6 看见 blocks with hops, bars 小猫 3 / 小狗 2 / 小鸟 1 rise on the spoken counts; L2 小猫's
bar "50%" and "小猫" flies in ("小猫看见小猫▍"); L3 "又是看见，又是小猫" both fly in + the loop arrow.

**reveal**
- L0 "It's C! The cat saw the cat saw the cat… forever!": chip C (back in, small, at the stage top) pops ×1.15 with
  a green ✓ ON "C" (≈ 0.08 of the line; `SFX.riser` from 31 frames before); then the reply bubble's text keeps typing
  the loop, wrapping into a ring (the words placed on a circle, rotating slowly) while the line says "the cat saw the
  cat…". Chime + `Confetti` at the line end. A and B dim with ✕.
- L1 "It only remembers one word back, so every "the" looks the same. Real chatbots look back much further.": a
  1-word memory window (a glowing frame exactly one block wide) slides along the loop text; on "every the looks the
  same" the three "the" blocks in the story strip ring together (same colour). On "Real chatbots" the window stretches
  far to the left across the whole strip and beyond (fading off-screen), label "much further back" / "能往回看得远得多".
  No number on screen.

**end** L0 "The full episode builds this guesser with you, by hand.": cut back to the hook layout (phone with "The ▍",
full story strip, empty stage) so the last frame matches frame 0; `CtaPill` (zh text "练习更多题，就在 vantee.ai") at
y≈1150, fading out before the last frame; `hold: 0.8`.

## Answer leaks
Before `reveal` L0: no ✓, and the reply never shows "cat" twice before aha L3 (that IS the aha, said aloud a moment
before the reveal: fine). Do not show "50%" before aha L1.

## zh differences
zh story (6 sentences, 2 columns), start word 小猫, key word 看见 (it also plays "the"'s role), loop "小猫看见小猫看见…",
chips above, labels "猜词器", "可能性". ZH_FONT, captions box.

## ShortCover (1080×1920; thumb b stacked)
Top ~55 %: the phone big with the drawn chat "The cat saw the ▍" (zh "小猫看见▍"), a glowing scan line from the cursor
down; bottom: the three glowing bars cat / dog / bird (3 : 2 : 1, words under them ≥ 70 px), "50%" over cat only.
Hook text EN "It's GUESSING?" ("GUESSING" amber), zh "它在猜？" ("它在猜" amber). Never "40%", "33%", "75%".
