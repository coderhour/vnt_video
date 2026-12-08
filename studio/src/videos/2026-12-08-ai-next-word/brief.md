# Builder brief: 2026-12-08-ai-next-word ("The Math Inside AI" ep 7)

Read `.claude/skills/math-ai/SKILL.md` (series rules), then follow `.claude/skills/math-explainer/SKILL.md` steps 4–7
(voice + voice checks + name check, scenes, stills, render). `narration.json` + `verify.py` are the contract: no maths
or meaning changes; reword only lines TTS mishears, and list each rewording. Run
`python3 .claude/skills/math-formula/scripts/challenges.py 2026-12-08-ai-next-word` first (it inserts `last-answer`
(ep 6's challenge) + `challenge` before `summary`; this episode's challenge is `videos/2026-12-08-ai-next-word/challenge.json`,
merged into `.claude/skills/math-ai/challenges*.json` by the orchestrator). Render both with `lib/Challenge.tsx` as in ep 1's
`Composition.tsx`. After TTS, run `challenges.py --tts 2026-12-08-ai-next-word` once to refresh the meta.json chapter list.
Reuse ep 1's structure (`studio/src/videos/2026-12-07-ai-pixels/Composition.tsx`): `AIPanel`, `AIThumbFrame`, `AI` colours,
`Glow` from `lib/AIView.tsx`; `SignOff`, `BrandMark` from `lib/Brand.tsx`.

## Data (copy from verify.py, never retype differently)
- Story (EN), 3 sentences, 15 words: "The cat saw the dog. The dog saw the cat. The cat saw the bird."
- The 6 "the"s, in reading order, and the word after each: cat, dog, dog, cat, cat, bird.
  Counts after "the": **cat 3, dog 2, bird 1** (total 6). Chances: cat 3/6 = 1/2 = 50 %; dog 2/6 = 1/3 ≈ 33 %;
  bird 1/6 ≈ 17 %; 3/6 + 2/6 + 1/6 = 6/6 = 1; 50 + 33 + 17 = 100. Bar heights exactly 3 : 2 : 1.
- Word colours, the same in every scene and the thumbnail (ep 8 reuses them): **cat = `AI` green glow, dog = blue,
  bird = amber**; the key word "the" = white with a ring; other words dim grey.
- Loop (always the tallest bar, starting at "the"): the → cat → saw → the → cat → saw … ("the cat saw the cat saw the cat
  saw the cat…"). After cat: saw is the most common next word (both "cat saw" pairs; the third cat ends sentence 2).
  After saw: always the (3 of 3).
- Longer memory: after the three words "cat saw the": dog 1, bird 1, cat 0 (sentences 1 and 3).
- Try-it 2 story: "I like pizza. I like cake. I want pizza. I like apples." After "I" (4 times): like 3, want 1 →
  3/4 = 75 %.
- Limit sentence: "the dog saw the bird": pairs the–dog, dog–saw, saw–the, the–bird are all in the story; the sentence
  is not (only "the cat saw the bird" is).
- Scale (sources below): GPT-3 (2020): about 175 billion learned numbers; trained on about 300 billion pieces of text
  (tokens); looks back up to 2,048 pieces (context window).
- Answers never shown early: try1 (2/6 = 1/3 ≈ 33 %, and bird's 1/6 ≈ 17 %), try2 (like, 3/4 = 75 %), challenge (40 %).
  The intro/thumbnail bars show cat / dog / bird heights only (no numbers) until `count` L4 gives 50 %.

## zh twin (`2026-12-08-ai-next-word-zh`): its OWN story, same lesson, same numbers
Chinese has no "the", so the zh story counts what follows 看见 (verify.py checks both):
"小猫看见小狗。小狗看见小猫。小猫看见小鸟。小鸟看见小猫。小狗看见小猫。小猫看见小狗。" (6 sentences, 18 word blocks;
draw each word as its own block so kids see where words split). After the 6 看见: 小狗、小猫、小鸟、小猫、小猫、小狗 →
**小猫 3, 小狗 2, 小鸟 1** (same 1/2, 1/3, 1/6, same colours: 小猫 green, 小狗 blue, 小鸟 amber).
- `bars` L2: the zero-chance example is 看见 itself (not "saw").
- `write`: starts from 小猫 (not "the"): 小猫 → 看见 (3 of 3 inside sentences) → 小猫 → … "小猫看见小猫看见小猫看见小猫……".
- `memory`: remembers TWO words "小猫看见" → 小狗 2 (两次), 小鸟 1, 小猫 0.
- `game`: "一闪一闪亮……" → "晶晶" (EN: "twinkle, twinkle, little…" → "star").
- try2: "我喜欢披萨。我喜欢蛋糕。我想要披萨。我喜欢苹果。" 我 4 times → 喜欢 3, 想要 1 → 75 %.
- `limit`: "小狗看见小鸟" (pairs 小狗–看见, 看见–小鸟 in the story; the sentence isn't: only 小猫看见小鸟).
- Labels: "猜词器" (the guesser), "语言模型", bars "可能性". Series label `AI里的数学`. Thumb hook "它在猜？" (b),
  "下一个是？" (a), "全是可能性" (c).
The scene code differs from EN in these places (other words in each data set); line counts per scene are identical.

## Look
- **Two worlds**: the AI's view (the bars, the story as glowing word blocks, the memory window) on the dark `AIPanel`,
  glowing; teaching cards (count tables, fraction steps, pause cards, math-used, challenge, summary text) on the light
  Vantee background. Quick crossfades between worlds.
- **The story strip** (one component, reused): the story as word blocks (rounded rects, ≥ 44 px text) in 3 rows (one per
  sentence; zh: 6 sentences in 2 columns × 3 rows). Highlights: a ring on a key word, an arrow from it to the next block,
  a colour fill on the follower.
- **The bar chart** (one component, reused): 3 vertical bars on the dark panel, heights 3 : 2 : 1, word label under each
  (≥ 52 px), optional value label above (count "3", fraction "3/6", or "50%", as the line says), a baseline. Max ~520 px tall.
- Fractions on light cards as `Tex` (≥ 64 px): `\frac{3}{6} = \frac{1}{2}`.
- Every number said is on screen at that moment. Captions bottom; keep stage above y ≈ 860.
- **One strong motion beat**: `scale` L2–L6 (the zoom-out: 15 words → a wall of text, 6 counted pairs → billions of
  learned numbers, a 1-word memory window → a 2,048-piece window). Second (small): `write` L4, the loop words typing on
  and on, then the strip spinning into a circle.

## gen_image stills (in `studio/public/2026-12-08-ai-next-word/`; exact prompts in `videos/2026-12-08-ai-next-word/packaging.md`)
- `phone.jpg` (1:1): thumbnail + summary. `phone-wide.jpg` (16:9, `phone.jpg` as reference): intro.
- The screen must be blank white, front-on, no brand marks (re-run otherwise). Measure the screen rectangle (x, y, w, h,
  corner radius) in each image and draw the chat UI inside it: white screen, a small grey right-aligned kid bubble
  "Tell me a story about a cat" (zh: "给我讲个小猫的故事"), a left-aligned reply bubble that types "The cat saw the" (zh:
  "小猫看见") + a blinking cursor. Plain system font look, no app name, no logos, no avatars.
- No "AI-generated" label on screen: the description footer declares it.

## Thumb (`Thumb`, prop `v`, default **b**; details in packaging.md)
- **b** (default): `phone.jpg` left ~58 % with the drawn chat, scan line from the cursor, bars cat/dog/bird right, "50%"
  over cat only; hook "It's GUESSING?" ("GUESSING" amber), `chip={false}`.
- **a**: drawn chat bubble "The cat saw the ___" left → arrow → bars right, no numbers; hook "What Comes NEXT?" ("NEXT" green).
- **c**: bars only + story strip "the cat saw the ___"; "50%" over cat; hook "It's All CHANCES" ("CHANCES" amber).
Never show "40%" (challenge), "33%", "1/3", "75%" (try-its).

## Scene by scene (line numbers 0-based within the scene)
- **intro** (dark): frame 0 = `phone-wide.jpg` full frame with the drawn chat; the kid's bubble already there. L0: the
  reply types word by word "The cat saw the" (one word per ~0.3 s, done by the end of L0), slow push-in. L1: cursor
  blinks after "the"; at "It's guessing, using chances!" a green scan line runs from the cursor to the right and the three
  bars (cat, dog, bird; 3 : 2 : 1, no numbers) rise in the dark space, words under them. Thumb b in motion, by ≈ 0:08.
- **hello**: name line, then L1: icons "story → count → chances" (a page, a tally "|||", a mini bar chart).
- **recall**: L0 a small card of ep 6's idea: a valley curve with a ball taking small steps down (simple, no numbers),
  label "learn = walk downhill on the error". L1 the ball becomes a few dial icons ("learned numbers") with an arrow to a
  chat bubble "→ next word?".
- **game** (light): L0 a big card "Twinkle, twinkle, little ___" (zh "一闪一闪亮___"), the blank pulsing. L1 "star"
  (zh "晶晶") drops into the blank with a chime; a small "heard it many times" stack of faded copies behind. L2 a loop
  diagram: "guess a word → add it → guess again" (3 arrows cycling once). L3 a tally icon "count!" + "tiny guesser" label.
- **story** (dark, the story strip): L0 a single page icon labelled "all it ever reads". L1 the 3 sentences appear block
  by block as read (each sentence on its own row). L2 the question chip: "the → ?" L3 each "the" gets a white ring, one
  by one (6), counter "6". L4 arrows from each "the" to its next block. L5 the 6 followers light up in reading order in
  their colours, and copy down into a row "cat, dog, dog, cat, cat, bird".
- **count** (light table + the dark strip small at top): L0 the row sorts into 3 stacks: cat ×3, dog ×2, bird ×1
  (tally marks + numbers 3, 2, 1). L1 "3 + 2 + 1 = 6" with "= number of 'the's". L2 "cat: 3 out of 6 = 3/6". L3 "3/6 = 1/2"
  with a 6-square strip, 3 squares green: exactly half. L4 a 100-square grid (10 × 10) with 50 squares green: "1/2 = 50/100
  = 50%". L5 the cat bar on the dark mini chart gets "50%". Don't show dog's or bird's chance.
- **try1** (pause card): the stacks cat 3 / dog 2 / bird 1 and "total 6", question "After 'the': chance of dog = ?
  (fraction)", `<Countdown seconds={5}>`. No dog fraction or percent yet.
- **try1-answer**: L0 "dog: 2 out of 6 = 2/6". L1 "2/6 = 1/3" (÷2 on top and bottom, small arrows) then "≈ 33%".
  L2 "bird: 1/6 ≈ 17%". L3 "3/6 + 2/6 + 1/6 = 6/6 = 1" with the 6-square strip filled green / blue / amber (3, 2, 1 squares).
- **bars** (dark): L0 the full bar chart (cat, dog, bird). L1 labels pop as said: "50%", "33%", "17%", then a bracket
  "= 100%". L2 a fourth, empty slot labelled "saw" (zh "看见") with "0" and a flat line: zero chance.
- **write** (dark): an output line at the top that grows word by word; the bar chart below changes to the current word's
  followers. L0 output "the", chart = after "the" (cat tallest glows). L1 "cat" added. L2 chart = after "cat": saw (2)
  tallest; "saw" added. L3 chart = after "saw": the (3 of 3); "the" added; then after "the" again: cat. L4 the output
  keeps typing "the cat saw the cat saw the cat saw the cat…" faster. L5 the repeating words bend into a circle that keeps
  spinning, label "loop!" (the small motion beat).
- **memory** (dark strip): L0 a "memory" window (a bright frame) one block wide sits on a "the": every "the" in the story
  lights the same. L1 the window widens to 3 blocks: "cat saw the". L2 those 3-word runs light up in the story (sentences
  1 and 3) with their followers dog, bird; mini chart: dog 1, bird 1, cat 0. L3 a red "✗ cat" stamp + "longer memory →
  better guesses".
- **try2** (pause card): the new story as 4 rows of blocks, question "After 'I': which word most often? chance as %?",
  countdown 5. No counts shown.
- **try2-answer**: L0 the 4 "I"s ringed, followers lit: like ×3, want ×1, "4" total. L1 "like: 3 out of 4 = 3/4".
  L2 "3/4 = 75/100 = 75%" with a 100-grid (or a circle in quarters, 3 filled).
- **name** (light): L0 title card "language model" (zh "语言模型") with our mini chart as its icon. L1 a big
  "every next word → a chance" chart (bars for many words, most tiny), then one bar gets a "pick" check. L2 the picked word
  joins the output line, and the chart reshuffles: "again, word after word".
- **scale** (dark, the strong motion beat): L0 a big "language model" box (plain rounded box, no brain, no robot) with
  a chat bubble beside it. L1 "count pairs ✗" crossed out, then "billions of learned numbers" as a wall of tiny dials.
  L2 "GPT-3 (2020)" chip + "≈ 175 billion" counter rolling up. L3 a small valley-and-ball icon (ep 6) beside the dials:
  "learned by walking downhill (fancier)". L4 zoom out: our 15-word story shrinks into a dot inside a vast wall of text,
  counter "≈ 300 billion pieces of text". L5 a word split into pieces, e.g. "unbelievable" → "un | believ | able" as
  three blocks, labelled "a piece = a word or part of one" ("for example", small: it's an illustration, not GPT-3's real
  split). L6 the 1-block memory window from `memory` stretches across a long row of blocks: "looks back up to 2,048
  pieces". L7 a small "extra training: follow instructions, be helpful" card. Credit small: "GPT-3: Brown et al., 2020".
- **limit**: L0 the bar chart after "the" with a spinner-like hand that can land on the shorter bars too (no maths about
  how: that's ep 8). L1 the output "the dog saw the bird" types. L2 its 4 pairs each fly to their match in the story strip
  with a green tick (the–dog, dog–saw, saw–the, the–bird). L3 a big red "✗ the dog saw the bird" + "only the cat did",
  pointing at sentence 3. L4 a generic chat bubble with a confident-looking answer and a "checked? ✗" sticker:
  "likely words ≠ checked facts" (no real product, no real false claim needed: draw "…" text lines). L5 a "check it
  somewhere you trust" card with a book and a magnifier icon.
- **math-used** (light): chips appear per phrase: "Counting", "Fractions: 3/6 = 1/2", "Percents: 50%", "Chances add up
  to 1", "Probability"; footer "Grade 5–6 math" + `BrandMark`. L3: chips gather into one row.
- **last-answer / challenge**: rendered from their `data` as in ep 1 (inserted by challenges.py).
- **summary**: thumbnail-b style (`phone.jpg` + drawn chat + bars), text "A chatbot works out the chances of each next
  word, again and again." L1: `SignOff` text "Stay curious!" with a small "Next: the creativity dial" chip.

## Checks before the full render
`node studio/stills.mjs 2026-12-08-ai-next-word --out <scratchpad>/2026-12-08-ai-next-word --lines --sheets < /dev/null` and look
at every sheet: every said number on screen, bar heights 3 : 2 : 1 everywhere, the follower colours consistent, nothing
over captions, answers (try1: 1/3 ≈ 33 %, try2: 75 %, challenge: 40 %) never shown early, the phone screen blank except
our chat. Then `.claude/skills/math-explainer/scripts/render.sh 2026-12-08-ai-next-word <poster_seconds>`.

## Sources (real-world facts; quote only these, with hedge words)
- [GPT3] Brown et al. 2020, "Language Models are Few-Shot Learners", arXiv 2005.14165 v4:
  - "about one hundred seventy-five billion" learned numbers: §1, "a 175 billion parameter autoregressive language model".
  - "trained on about three hundred billion pieces of text": Table 2.1 caption, "All models were trained for a total of
    300 billion tokens."
  - "look back up to two thousand forty-eight pieces": §2.1, "All models use a context window of nctx=2048 tokens."
  - "learned with a fancier version of last episode's downhill walk": Appendix B, trained with the Adam optimizer
    (a gradient-based method).
  - "guessing what comes next": OUR explanation of "autoregressive language model", not a quote (the paper doesn't
    literally say "predicts the next word").
- "A piece is often a whole word, and sometimes just part of one": general fact about tokens; the on-screen split is
  labelled as an example.
- "chatbots get extra training, to follow instructions and be helpful": general, true; no number, no product named.
- "Real language models also pick likely words, not checked facts. They can sound sure, and still be wrong.": general,
  true; no claim of how often.
