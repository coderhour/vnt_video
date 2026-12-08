# Packaging: ep 2 "Words on a Map" (math-ai, designed before the script)

The curiosity gap is word math: "Puppy − Dog + Cat = ?" with real-looking photos (AI-generated with `tools/gen_image.py`,
dark backgrounds like episode 1's kitten). The answer (kitten = episode 1's own `cat.jpg`) is NEVER on the thumbnail.
The map positions on the thumbnails are the episode's real toy-map coordinates (`MAP2` in
`studio/src/videos/2026-12-07-ai-word-map/verify.py`: cat (1, 7), dog (9, 7), puppy (9, 3); kitten (1, 3) stays hidden).

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | How Does AI Turn Words Into Numbers? \| The Math Behind AI | 57 | Puppy − Dog + Cat = ? | a riddle they want to solve, three cute faces; the title promises the "how" |
| 2 | Words Are Secretly Points on a Map \| The Math Behind AI | 55 | Puppy − Dog + Cat = ? | a strange claim + the riddle; weaker search words |
| 3 | Why AI Knows "Cat" Fits but "Truck" Doesn't \| Math Behind AI | 60 | Guess the DOT | relatable chat moment; "knows" is a truth-gate risk, and quotes in titles read poorly |
| 4 | You Can Do Math With Words. Here's How AI Does It. | 50 | Puppy − Dog + Cat = ? | challenge-to-the-viewer tone; repeats "math"-ish promise, no search tail |
| 5 | Word Embeddings Explained for Kids \| How AI Works | 49 | Cat or TRUCK? | best keyword match, reads as homework (series rule: no subject labels) |

Pick 3 considered: 1, 2, 3. Hook/title word check for the pick: title 1 = {AI, turn, words, numbers, math, behind},
hook = {puppy, dog, cat}: no shared key word.

Query test (searches a kid or parent types): "how does AI understand words", "how AI turns words into numbers",
"math behind AI for kids", "word embeddings for kids". Title 1 matches "how does AI … words … numbers" + "math behind AI";
description line 3 adds "word embeddings", "coordinate plane", "grade 5" (`How AI turns words into numbers (word
embeddings), explained with grade 5 and up math: the coordinate plane, ordered pairs and moves.`).

## Photos to make first (`tools/gen_image.py`, 1:1, into `studio/public/2026-12-07-ai-word-map/`)
Make `dog.jpg` first, then `puppy.jpg` with `dog.jpg` as the reference (same breed, same colouring), and `cat.jpg` with
episode 1's kitten as the reference (the same cat, grown up: so "kitten" lands on OUR kitten). The kitten itself is NOT
generated: hard-link episode 1's photo as `kitten.jpg`:
`ln studio/public/2026-12-07-ai-pixels/cat.jpg studio/public/2026-12-07-ai-word-map/kitten.jpg`.

- `dog.jpg`: `python3 tools/gen_image.py studio/public/2026-12-07-ai-word-map/dog.jpg 1:1 "Photorealistic studio portrait of an adult golden retriever dog, front-facing, looking straight into the camera, head and upper chest, centred, filling most of the frame, mouth closed, calm friendly expression, plain very dark navy-black background, soft studio light from the front, sharp fur detail, no collar, no text"`
- `puppy.jpg`: `python3 tools/gen_image.py studio/public/2026-12-07-ai-word-map/puppy.jpg 1:1 "Photorealistic studio portrait of a young golden retriever puppy, about 8 weeks old, the same breed and coat colour as the dog in the reference image, front-facing, looking straight into the camera, head and upper chest, centred, filling most of the frame, big round eyes, plain very dark navy-black background, soft studio light from the front, sharp fur detail, no collar, no text" studio/public/2026-12-07-ai-word-map/dog.jpg`
- `cat.jpg`: `python3 tools/gen_image.py studio/public/2026-12-07-ai-word-map/cat.jpg 1:1 "Photorealistic studio portrait of an adult orange tabby cat: the kitten in the reference image, fully grown up (same orange tabby markings and green eyes, but an adult face: longer muzzle, smaller eyes relative to the head, full-sized ears), front-facing, looking straight into the camera, head and upper chest, centred, filling most of the frame, plain very dark navy-black background, soft studio light from the front, sharp fur detail, no collar, no text" studio/public/2026-12-07-ai-pixels/cat.jpg`

Check each: front-facing, eye contact, dark background, clearly adult vs. clearly baby (the puppy must read as a
puppy at 168 px; the cat must NOT read as a kitten, or the riddle breaks). Re-roll until yes.

## Thumbnail variants (`Thumb`, prop `v`; all on the series' dark `AIThumbFrame` look)
- **a** `thumb-a.jpg` (pick, default): the photo equation. Three round photo "dots" in a row, puppy − dog + cat
  (each ≈ 300 px, glowing green ring = a map dot), big white "−" and "+" between them, then "= ?" in amber (≥ 140 px),
  the "?" inside a glowing dashed empty dot. Under each photo its word (≥ 56 px, white): "Puppy", "Dog", "Cat".
  Background: the faint glowing coordinate grid of the AI view. The equation IS the hook (no separate hook line; chip off).
- **b** `thumb-b.jpg`: the map view. Dark coordinate grid 0–10, photo dots at their real spots: dog (9, 7), puppy (9, 3),
  cat (1, 7); a glowing green arrow dog → puppy; a dashed amber arrow from cat straight down to a glowing "?" dot at
  (1, 3). Hook top-left "Guess the DOT" (≥ 110 px, "DOT" in amber).
- **c** `thumb-c.jpg`: a different hook. Left: a generic chat bubble "I have a pet ___" with two chips "cat ✓" (green)
  and "truck ✗" (red); right: the glowing map with the cat photo dot in the bottom-right animal corner and a plain truck
  icon dot far up-left. Hook "Cat or TRUCK?" (≥ 110 px, "TRUCK" in amber).

Feed test to run after rendering (320×180 and 168×94 next to `videos/2026-12-07-ai-pixels/poster.jpg` and 2 AMC
posters): expected, a reads best (three big faces + a riddle every kid can read in one second; ep 1's lesson: big faces
with eye contact win); b's photo dots are small at 168 px (keep as Test & Compare challenger); c has the weakest
familiar thing (a chat bubble, one small photo).

Pick: **title 1 + thumb a** (default `poster.jpg`), Test & Compare a / b / c. Beat title 2 + a because title 1 has the
search words kids and parents type ("how does AI", "words", "numbers") and continues ep 1's question-title pattern.

## The episode must deliver (first 15 s)
Frame 0: thumbnail a's equation, the same three photos and "= ?", built term by term as line 0 says "Puppy, minus dog,
plus cat"; the "?" dot pulses on "What could that equal?". Line 1 ("AI really can do math with words"): the photos slide
onto a faint glowing map (the AI view) by ≈ 0:08. The answer (kitten) is revealed only in `try2-answer`.
