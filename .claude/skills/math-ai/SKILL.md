---
name: math-ai
description: Make a 16:9 English episode of "The Math Inside AI", a series for grade 5+ kids (10–14) in which Vantee shows the school math behind one AI idea (pixels, embeddings, neurons, gradient descent, next-word prediction…) with a tiny hand-computable version, a try-it pause, the scale-up and a challenge chain, plus a click-first thumbnail and a vertical short. Use when the user asks for a math-behind-AI video, an AI math episode, or the next video in the Math Inside AI series.
---

# The Math Inside AI

One episode = one AI idea, shrunk until a 5th grader can do it with a pencil, then scaled back up.
Promise to the viewer: **"AI isn't magic. It's math you already know."** Every episode lands on one school topic
(grids, the coordinate plane, mean, distance, probability, multiplying and adding), and that is the Vantee tie-in.

This is a **delta on `math-formula`**, which is a delta on `math-explainer`. Read both first and follow them
(model routing, voice + voice checks, storyboard and layout rules, build, render, independent review, the challenge chain
mechanics) except where this file differs. The series list with status is `episodes.md` beside this file: take the next
`todo` row unless the user names an episode; set its status to the slug when the video is made.

## Decisions (series plan approved 2026-12-07; the channel / zh / export points are the plan's defaults)
- Channel: the main math (AMC) channel. `"contest": "AI Math"` in meta (no `question_id`), folder `"The Math Inside AI"`.
  Not made for kids (as math-explainer: comments on, thumbnail Test & Compare available).
- Format: a long 16:9 episode + a vertical short each. Chinese cut `<slug>-zh`: made for ep 1 (user, 2026-12-07); see § Chinese cut.
- Not exported to the Vantee app (no `question_id` → `export_vnt.py` skips it).
- **Click appeal is the top priority** of this series (§ Packaging first). A great episode nobody clicks teaches nobody.

## Pipeline per episode (eps 2–5 were made this way, 2026-12-07)
1. Main session: the episode design (AI idea, school math, toy data, try-its, challenge, honest limit, next tease,
   thumbnail direction) + fetched sources for any real-world fact.
2. One Opus author per episode with `author-brief.md` (beside this file): packaging, verify.py, EN + zh narration,
   builder brief, meta, challenge (in `videos/<slug>/challenge.json` + `challenge_check.py`). Main session reads every
   script, then merges the challenges into `challenges*.json` / `challenges_verify.py` and runs
   `challenges.py <slugs incl. -zh>` (each episode answers the previous one, so merge all before building).
3. One Sonnet builder per episode: images, voice, scenes, stills, thumbnails, render; then the zh twin.
4. One Opus reviewer per episode (both languages); fixes back to the builder.

## Wiring (done with ep 1)
`tools/youtube.py`: contest "AI Math" (from meta `contest`) → tags default, `AI_MATH_FOOTER` (no MAA line), playlists
"The Math Inside AI: …" (full episodes, appended in publish order: publish in episode order) and "The Math Inside AI ·
Shorts"; tested in `tools/test_serve.py`. The challenge chain: `math-formula/scripts/challenges.py` reads `episodes.md`
(chain "AI Math", `challenges.json` + `challenges_verify.py` beside this file) and sets `short.challenge` = the episode
number (site sort). An episode is "last" (answer in the pinned comment) only when it is the final row of `episodes.md`.

## Truth gate (AI is easy to get subtly wrong)
- **Simplified but true.** Every simplification is said out loud ("Real models use thousands of directions, not two.").
  The test for every line: would an ML engineer object? Never: "AI thinks / understands / knows like a brain",
  "AI is just autocomplete" (too dismissive to be true), "neurons work like brain cells". Fine: "the computer
  stores", "the model guesses", "it learned from examples".
- Every number on screen or spoken (pixel values, distances, weighted sums, counts, probabilities) is recomputed in
  `verify.py`. The tiny example must really work: if the episode says "the filter lights up the edges", `verify.py`
  runs the filter on that exact grid and the screen shows its output.
- **Real-world scale facts** ("a phone photo has about 12 million pixels", parameter counts, training data sizes) need a
  fetched source in `brief.md` and a hedge word ("about", "billions"). No numbers from memory. No company's model
  size unless the company published it.
- No brand UI: draw a generic chat bubble app, photo app, music app, map app. No logos of OpenAI / Google / Apple etc.,
  no screenshots, no other channels' clips. Products may be named in narration only if needed and true
  ("chatbots like ChatGPT"), never in the thumbnail or title.
- No fear or hype ("AI will take your job", "AI is alive"). Curious and confident, kid-safe.

## Episode shape → `narration.json` (typically ~6–9 min, ~65–85 lines, ~5.5 s/line)
Clarity comes first: length is a guide, not a limit (user, 2026-12-08: a longer video is fine). Trim
only true repetition (a line that just repeats what was shown), and only if the idea stays clear; never a step, a
worked example, a try-it answer walk or the one-line recall. Re-read a scene after cutting: a jump means put it back. Never cut a step, an example or a picture a 10-year-old needs to
follow the idea just to hit a time; trim only repetition, tangents and filler. A clear 8 minutes beats a rushed 6.

1. **Hook** (≤ 3 lines, ≤ 10 s): an AI moment kids know, on screen from frame 0, then the question. The hook must pay off
   the thumbnail within the first 15 s (the same object, the same picture: the viewer clicked for it).
   e.g. a cat photo → "How does a computer know this is a cat? It can't see. It only gets… this." (the grid of numbers).
   Then `"Hi, I'm Vantee."` and the promise: "By the end, you'll do what the AI does, by hand."
2. **The tiny version**: the AI idea at toy size with real small numbers (an 8×8 picture, 4 words on a 2D map, a neuron
   with 3 inputs). Build it piece by piece; every computed number appears on screen as it's said.
3. **Try it** (pause card, `hold: 5`, `<Countdown seconds={5}>`): one computation the viewer can do in their head or on
   paper. "Pause and work it out. Comment your answer!" Then the answer, step by step.
4. **Scale up**: the same thing at real size, as a visual zoom-out ("now do that 12 million times"). One sourced fact max.
   This is the "whoa" beat: give it the strongest motion.
5. **Where it breaks** (optional, short): one honest limit that follows from the math ("If the map puts two words close
   by mistake, the AI mixes them up."). Kids trust a teacher who shows the limits.
6. **The math you just used**: a card naming the school topic(s) ("Coordinate plane · Distance · Grade 6–8") and the line
   the Vantee.ai logo on the card (the voice never says the name outside "Hi, I'm Vantee.": math-explainer rule), the line
   ties it to school ("It's the same math from your math class."). No other app pitch in the episode.
7. **Last episode's challenge + Your challenge** (the chain, as math-formula: a text multiple-choice card on this episode's
   math, answered in the next episode). Data in `challenges.json` beside this file with a check per slug in
   `challenges_verify.py` (same schema as math-formula's; reuse its `scripts/challenges.py` if it takes a data path,
   else extend it rather than copying it).
8. **Summary + sign-off** (`SignOff`): the toy picture again, one sentence of the idea, the topic chip. Clean screenshot frame.

Chapters as math-formula (≥ 3, ≥ 10 s each). Vocabulary: one new word per episode at most ("embedding", "neuron",
"gradient"), introduced AFTER the kid has done the thing ("What you just did has a name: …").

## Packaging first (do this BEFORE writing the script)

The thumbnail and title are designed first, then the episode is built to deliver them. Write `packaging.md` in the
video folder with the steps below, and show the user the thumbnail before the build starts.

### What makes this series clickable
- **Curiosity gap from a familiar thing**: something every kid has seen (their photo, a chatbot reply, a song
  recommendation, autocomplete) next to the surprising inside (a wall of numbers, a map of words, a hill). The click is
  "wait, THAT is how it works?".
- **Show the transformation, not the topic.** The best thumbnails are a split: *what you see → what AI sees*. Cat photo
  | the same cat as a grid of numbers. Words "cat dog car" | dots on a map. A chat reply | a bar chart of next-word chances.
- **One promise kids want**: "You can do this", "AI can't see", "This is all it does". Never a school-subject label
  ("Learn Embeddings", "Gradient Descent Explained"): that reads as homework.

### Series look (`lib/AIThumb.tsx`, built with episode 1, then reused unchanged)
Built on the same 1280×720 composition as `ThumbFrame` but its own look, so the series is recognisable in a feed and
stands apart from the light AMC thumbnails:
- **Dark "inside the machine" background** (deep navy → violet gradient, a faint grid), the figure lit up in the Vantee
  green / blue / amber, so it pops on YouTube's white and dark feeds alike.
- **Left or right: the familiar thing, in colour. Other side: the AI view, glowing** (numbers, dots, bars), joined by an
  arrow or a scan line. The AI view is the brightest thing on the image.
- **Hook: 2–4 words, ≥ 110 px, white, one word in green or amber** ("AI Can't SEE", "Words Are DOTS", "It's Just
  Adding?"). Never repeats the title's words (as math-explainer). Optional small chip "Math Inside AI" top-left: the
  series marker, not the hook.
- Big shapes, few of them: max ~3 elements (object, AI view, hook). Numbers in the AI view are big enough to read as
  numbers at phone size (show a 6×6 crop, not 1,000 tiny digits).
- No robot heads, no glowing-brain stock clichés, no fake UI of a real product, never the challenge's answer.
- Composition: `Thumb` in `Composition.tsx` takes a `v` prop (`"a" | "b" | "c"`) with three variants.

### Steps
1. **Write 5 title + thumb-hook pairs** (title ≤ 60 chars, hook first, search words at the end:
   `<hook> | The Math Behind AI` or `… | How AI Works (Math for Kids)`; at most one ALL-CAPS word; never a
   question the video doesn't answer). Pick 3; for each, one line on why a 12-year-old would click.
2. **Query test** (as math-explainer): 2–3 searches a kid or parent would type ("how does AI see pictures",
   "math behind AI for kids"); their key words are in the title or the first 3 description lines.
3. **Build 3 thumbnail variants** (A = best pair; B = a different visual; C = a different hook). Render each:
   `VNT_ONLY=<slug> npx remotion still src/index.ts <slug>-thumb ../videos/<slug>/thumb-<v>.jpg --props='{"v":"<v>"}' --image-format=jpeg < /dev/null`
   (from `studio/`); the picked variant is `Thumb`'s default `v`, so `render.sh` makes it `poster.jpg`.
4. **Feed test**: make one image with each variant at 320×180 and at 168×94 (mobile feed / suggested), each next to
   2–3 of the channel's existing posters (`videos/*/poster.jpg`). Look at it: in 1 second, can you tell what the video
   is about and why it's surprising? Does it stand out from its neighbours? Is the hook legible at 168 px? Fix until yes.
5. **Blind check**: a fresh Sonnet agent gets only the 3 variants at 320×180 and the question "You're 12. Which one would
   you click, and what do you expect the video to show?". If its expectation doesn't match the episode's hook, change the
   thumbnail or the hook, not the agent.
6. After publishing, upload B and C in YouTube Studio → Test & Compare (by hand; note it in meta `"thumb_test": "running"`).
   The winner's lesson goes into this file (what won and why), so the next episodes start from it.

### Lessons so far
- Ep 1 (`2026-12-07-ai-pixels`): a real-looking photo (`tools/gen_image.py`, dark background so it sits in the panel)
  beat flat SVG for the familiar thing, and the AI view used that photo's REAL pixel data (`pixels.py`), so the
  thumbnail is literally true. One big face with eye contact + the change in one image ("half photo, half numbers")
  won the feed test and the blind check over side-by-side; a numbers-only variant lost the cat at feed size.
  The 22 px series chip is unreadable in the feed: optional (`chip={false}`), the dark look is the series marker.
- Ep 1 review (truth slips an ML engineer would flag): say WHEN a fact holds ("was TRAINED on 224×224 crops", not
  "looks at 224×224 squares": testing used other sizes); "millions of colors", never "any color" (RGB can't make every
  colour); "every number on THIS grid" (zeros stay zero when halved). The description's first line must be a question
  the episode actually answers (not "how does AI know it's a cat", which the series answers later). A promise line
  ("you'll do X by hand") must match the try-its. Every "computers love X" needs its reason in kid words.
- Eps 2–5 (challenge chain): a challenge must use numbers inside the episode's own scales (ep 3's (6, 14) was off a
  0–10 map) and must not reuse a try-it's numbers (6-8-10 twice let kids answer from memory); no slip may land on the
  right answer (ep 4: "add the inputs" also gave 7). `steps` rows ≤ ~22 characters each (the last-answer card cuts
  longer ones) and they show every number the explanation says; explanation lines ≤ 100 characters (EN) / 40 hanzi (zh),
  naming wrong choices by letter. The spoken challenge line's caption = the choices only ("A 20 · B 30 · …").
  zh: say coordinates as "横3、竖9" (the voice reads "3，9" as 三逗号九); a term introduced in one zh episode keeps its
  name in the next (小判断器).
- A challenge states every direction it relies on ("from big to small", not "the same move"): a reversed reading
  must not defend a wrong choice. zh `steps` with words go in `challenges_zh.json` (else English shows in the zh card).
- Try-it pause lines: "Pause and …, then comment your answer!" (pause first). Every zh coordinate is said 横/竖,
  in the episode lines too, not just the challenge. A fill-in blank must not be decided by grammar (zh measure words).
- The `last-answer` / `challenge` lines live in `challenges*.json`: `challenges.py` rewrites them on every run, so a
  voice-check rewording goes into the JSON (then `challenges.py <slugs>` for every episode that shows it), never only
  into one episode's narration.json. An episode reads only its own `public/<slug>/` (no zh asset from the EN folder).
- Ep 9 review: a count said for a whole pipeline must match what's on screen (65,000 stops × 9 is not "over a
  million"; × 2 filters is). A pause card's countdown digits (5…1) must not sit next to "What number?": they read as
  answers; use a digit-free ring there. Pause-card `Countdown` at `y` ≤ 585 (625 still touches the caption box, eps 5/7). A drawing that stands in for a paper's figure says "illustration" next to the
  citation. Trim only true repeats, keeping the idea clear (§ Episode shape).
- Numbers in the AI view under ~30 px are texture on a phone: dim all cells except the ones the line talks about.
- AI-generated photos (`gen_image.py`) are called "photo" on screen: tick YouTube's altered/synthetic content box if asked,
  and say "AI-generated image" in the description footer of the episode.

### Title, description, tags
- **Description** line 1: the hook as a question; line 2: `Practise the math behind AI: https://vantee.ai`; blank; then
  one line in search words ("How AI turns pictures into numbers, explained with grade 5–8 math: grids and
  multiplication."), 2–3 kid lines, chapters, footer.
- **`tags`**: `["math behind AI", "how AI works", "AI for kids", "<the AI idea>", "<the school topic>", "Vantee"]`.
- **`pinned_comment`**: the episode's challenge + "Comment your answer! It's solved in the next episode.".

## Chinese cut (`<slug>-zh`, folder "The Math Inside AI Chinese")
Follow `math-formula/zh-twin-brief.md` with these differences (model: `2026-12-07-ai-pixels-zh`):
- The main session writes the zh `narration.json` (same scene ids and line counts; numbers ≥ 100 as Chinese numerals in
  speech, digits in `captions`; a count of 2 is spoken 两个 / 两只 …, not 2个), `meta.json` (`cn` block for parents: no link, "小猫照片为AI生成", #AI启蒙 #人工智能
  #数学思维 #小学数学 #亲子数学) and `challenges_zh.json` (beside this file); `challenges.py <slug>-zh` inserts the zh
  challenge (chain "AI Math zh", answered in the next zh episode). A Sonnet builder translates the scenes and renders.
  The challenge card ignores `\n`; to stop a word (判断器2) breaking across rows, join its characters with U+2060
  (`youtube.plain` strips it from pinned comments) and check the card in a still. A caption that says 两 when spoken
  两 needs no override (ep 10 lesson).
- Series label `AI里的数学` (chip, header, SignOff tagline); Chinese thumbnail hooks; the 3:4 / 4:3 covers come from a
  `Cover({ wide })` export in the zh Composition (no edit to the shared `Cover.tsx`), rendered with `--props='{"cn":true}'`.
- Post by hand on Xiaohongshu / WeChat Channels and tick their AI-generated content declaration (AI voice + AI kitten image).

## Visual rules (beyond math-explainer)
- One recurring visual world: the toy examples reuse each other (episode 1's 8×8 smiley returns in the filter episode;
  the word map returns in "how close is close"). Recap them in one shot when they return.
- The AI view is always drawn the same way across episodes (glowing cells / dots on the dark panel style of the
  thumbnail), so "what AI sees" has one look in the whole series. The teaching scenes stay on the light Vantee
  background; the dark panel is only the AI's view.
- Hand-drawn flat SVG in the Vantee palette. Everyday objects (cat, phone, song card, park, plant) are simple and friendly.

## Short (every episode gets one)
Scripted by an Opus author with `short-brief.md` (beside this file; EN + zh from one shared `{en, zh}` scenes file,
as math-fun-short), built by a Sonnet builder after the long episode (the aha reuses its drawing helpers).
Follow `math-short` (frame, header, voice, safe zone, render, loop) with the `science-short` / `math-fun-short`
"guess first" shape: `hook` (the familiar thing + the question, e.g. "What does a computer see when you show it a
cat?") → `guess` (2–3 options, "comment your guess") → `aha` (the transformation animation from the thumbnail, the
strongest motion) → `reveal` → `end` ("The full episode shows you how to do it yourself." + `CtaPill`, loop to frame 0).
Chip "Math Inside AI". 35–45 s. Meta `short`: title ≤ 50 chars + ` #Shorts`, never the answer;
description links `{full_video_url}`; tags `["AI", "how AI works", "math", "STEM"]`.
The short's cover (`ShortCover`) uses the same split visual as the thumbnail, vertically stacked.

## Review additions
The reviewer also checks: every line passes the ML-engineer test; every scale fact has a source; the first 15 s show
the thumbnail's object; the "try it" step is doable without a calculator by a 5th grader; the three thumbnails pass the
feed test (look at the image, don't take it on trust).
