# Packaging: ep 4 "The Tiny Decider" (math-ai, designed before the script)

Familiar thing: a real-looking sunny park (AI-generated with `tools/gen_image.py`, no people; declare AI imagery on
posting). The AI view is the decider's real numbers for the intro / day-1 case in `verify.py` (`DAY1`):
sunny 1 × 3 = 3, homework 1 × 4 = 4, friends 2 × 2 = 4 → score 11 ≥ 6 → GO. So the thumbnail is literally the
episode's first computation, not the try-its' or the challenge's answer.

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | The Tiny Decider Inside AI \| The Math Behind AI | 47 | It's Just ADDING? | "a tiny thing inside AI" is a secret; the hook says the secret is math they can already do |
| 2 | How Does an AI Make a Choice? \| The Math Behind AI | 50 | Park or HOME? | a question kids type; the hook is their own Saturday dilemma |
| 3 | AI's Smallest Part Does 5th-Grade Math \| Math Behind AI | 56 | It's Just ADDING? | a bold, checkable claim; slightly braggy |
| 4 | Build an AI Neuron With a Pencil \| How AI Works | 47 | Sun + Friends = GO? | "build it yourself" promise; "neuron" sounds hard to some kids |
| 5 | What Is a Neuron in AI? (Math for Kids) \| Math Behind AI | 56 | Park or HOME? | best search match, least curiosity (homework label) |

Not "Inside EVERY AI": not every AI is a neural network (ep 3's nearest-song recommender has no neurons); an ML engineer would object.

Query test (searches a kid or parent types): "how does AI make decisions", "what is a neuron in AI",
"neural network for kids", "math behind AI for kids". Title 1 has "inside AI" + "math behind AI"; description line 1
has "how does it make a choice", line 3 has "artificial neuron", "AI", "math"; tags add "neural network for kids" and
"how does AI make decisions".

## Thumbnail variants (`Thumb`, prop `v`; dark `AIThumbFrame` look, `chip={false}`)
- **a** `thumb-a.jpg` (pick): left ~45 %: `park-thumb.jpg` (sunny park, swing, path), soft dark vignette into the panel.
  Right, glowing on the dark panel: three stacked input cards, each a big icon + numbers ≥ 70 px:
  `☀ 1 × 3`, `📘 1 × 4`, `👫 2 × 2` (flat SVG icons in the Vantee palette, not emoji glyphs), a glowing bar under them,
  then a huge `= 11` (≥ 150 px, green glow) with a small green pill `GO ✓`. Thin glowing lines run from the photo (sun in
  the sky, the path, the swing) into the three cards: "what you see → what the decider gets". Hook top or bottom-left:
  "It's Just **ADDING**?" (ADDING in green, ≥ 110 px).
- **b** `thumb-b.jpg`: the classic neuron picture, simplified: one big glowing circle (the decider) right of centre,
  four input lines entering it from the left, each with a weight label: `×3` (sun icon), `×4` (book), `×2` (friend),
  and `×−5` in red from a rain cloud; one output arrow to a big `GO` / `STAY` switch with GO lit. The park photo fills
  the left third, darkened. Hook "Park or **HOME**?" (HOME in amber).
- **c** `thumb-c.jpg`: layout a (same photo, cards, `= 11`), a different hook: "Sun + Friends = **GO**?" (GO in green).
  (A rainy-park "STAY" variant was considered and dropped: it would show try 2's answer, 5 → stay.)

Feed test (builder runs it, SKILL.md step 4, 320×180 and 168×94 next to 2–3 existing posters): expect a to read best
(photo is the familiar thing, `= 11` is the brightest, biggest shape); b risks reading as "diagram/homework" at 168 px
(many thin lines); c tests the hook only. If `= 11` or the card numbers are illegible at 168 px, drop the card icons'
labels before shrinking the numbers.

Pick: **title 1 + thumb a** (default `poster.jpg`), Test & Compare a / b / c. Why: the split "sunny park → three
numbers → one score" is the series' proven "what you see → what AI gets" transformation (ep 1 lesson), the hook is the
surprise kids feel when they see it ("wait, that's all?"), and title 1's "tiny decider inside AI" promises a secret the
first 15 s reveal.

## gen_image prompts (the builder runs these; outputs in `studio/public/2026-12-07-ai-neuron/`)
1. `park.jpg`:
   `python3 tools/gen_image.py studio/public/2026-12-07-ai-neuron/park.jpg 16:9 "A photorealistic photo of a sunny neighbourhood park on a bright afternoon: a wooden swing set with two empty swings on green grass, a curving paved path leading into the distance, leafy green trees, a clear blue sky with one small white cloud, warm soft sunlight with gentle shadows. No people, no animals, no text, no signs, no logos. Wide shot, simple uncluttered composition, the swing set slightly left of centre, rich natural colours, sharp focus."`
2. `park-rain.jpg` (same park, used in `rain` / `try2`):
   `python3 tools/gen_image.py studio/public/2026-12-07-ai-neuron/park-rain.jpg 16:9 "The same park as in the reference photo, from exactly the same viewpoint with the same swing set, path and trees, but on a grey rainy day: dark grey clouds, steady rain falling, puddles on the path, wet grass, the swings wet and empty. No people, no animals, no text, no signs, no logos. Photorealistic, same framing." studio/public/2026-12-07-ai-neuron/park.jpg`
3. `park-thumb.jpg`: a crop of `park.jpg` (no new generation) framed on the swing + sky, ~ 4:5, for the thumbnail's left side.
Reject a take with people, text, a sign or a brand; re-roll. Every image is AI-generated: the description footer says so.

## The episode must deliver (first 15 s)
Frame 0: `park.jpg` full frame (the thumbnail's photo). L0 asks "Should we go to the park?" while three icons lift out of
the photo (sun from the sky, a homework book, two friend figures). L1: the dark panel slides in and the icons become
thumbnail a's three cards `1 × 3`, `1 × 4`, `2 × 2`. L2 "Its score is eleven… go!": the cards' products 3, 4, 4 slide
into `= 11` and the GO pill lights. That is thumbnail a in motion, done by ≈ 0:12.
