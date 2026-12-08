# Packaging: ep 11 "20 Questions to a Million" (math-ai, designed before the script)

The surprise: a number from 1 to a million, found with only 20 yes/no questions, because every good question halves
what's left (2²⁰ = 1,048,576). The AI view is the question tree itself, fanning out level by level: the same tree the
episode draws (1 → 2 → 4 → 8 → 16 → … → 1,048,576 leaves), so the thumbnail is literally what the episode computes.
Familiar thing: the guessing game everyone has played ("Is it more than…?"), and for variant b a real-looking penguin
photo (one of the episode's 8 animals, AI-generated with `tools/gen_image.py`, declared in the description).

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | The Yes-or-No Game Inside AI \| How AI Works (Math for Kids) | 59 | 20 Questions = 1,000,000? | a game they know + "inside AI" is a secret; the hook is a claim that sounds impossible |
| 2 | How Can 20 Questions Find 1 in a Million? \| Math Behind AI | 58 | Just Keep HALVING | the puzzle is in the title; but the hook gives the trick away |
| 3 | How Does AI Play 20 Questions? \| The Math Behind AI | 51 | 1 in a MILLION? | familiar game + AI; slight overclaim ("AI plays" is loose for a decision tree) |
| 4 | Why Every Question Doubles \| The Math Behind AI | 47 | 20 Questions = 1,000,000? | short, but "doubles" means nothing before watching |
| 5 | Decision Trees and Bits, Explained Simply (Math for Kids) | 57 | 20 Questions = 1,000,000? | best search match, reads like homework |

Picked 3 for the variants: 1, 2, 3. For the hook vs title check: "20 Questions = 1,000,000?" shares none of The / Yes-or-No /
Game / Inside / AI / How / Works / Math / Kids. Honest: the episode shows 20 questions handle 1,048,576 numbers, more
than a million, and plays it backwards (a million halved 20 times leaves 1).

Query test (searches a kid or parent types): "how does 20 questions work math", "what is a decision tree for kids",
"how do computers use 0 and 1", "how does AI make decisions". Title 1 has "how AI works", "math for kids", "yes or no";
description line 1 has "twenty yes-or-no questions … one number in a million"; line 3 has "decision trees", "bits",
"halving, doubling and powers of 2"; tags add "20 questions", "bits and binary", "decision tree".

## Thumbnail variants (`Thumb`, prop `v`; dark `AIThumbFrame`, chip off as ep 1)
- **a** (pick) `thumb-a.jpg`: left: hook "20 Questions / = 1,000,000?" (≥ 110 px, "1,000,000?" in green `Glow`).
  Right (≈ 700 px wide): the question tree, glowing on the dark panel, growing left → right: a root node (a white
  rounded speech bubble with a big "?"), then 2, 4, 8, 16 glowing nodes (lines in blue, nodes in green), then the
  branches get too dense to tell apart and melt into a bright vertical band of tiny dots on the right edge, labelled
  "1,048,576" in big amber numbers (≥ 80 px). One path from the root to a single dot in the band is lit bright green
  (the found number), the rest dimmer. On the first two lit edges, tiny "YES" / "NO" tags (optional; drop them if they
  turn to mush at 320 px). Max 3 elements: hook, tree, the big number.
- **b** `thumb-b.jpg`: a different visual, same hook: `penguin.jpg` big on the right (≈ 520 px, eye contact), and from
  the left a wide fan of faint glowing dots (the million) with one bright green path zig-zagging out of it straight into
  the penguin: "one found in a million". Tests ep 1's lesson (a real face beat drawings).
- **c** `thumb-c.jpg`: a's visual with a different hook: "Just Keep / HALVING" (HALVING in amber).

## Photos (`tools/gen_image.py`, 1:1, into `studio/public/2026-12-08-ai-20-questions/`; builder runs them)
The 8 animals of the decision tree (round or rounded-square tiles in the tree, labels under them). Same style for all,
so they look like one set; birds full body so feet show (the "webbed feet?" question). `dog.jpg` = ep 2's golden
retriever: `cp studio/public/2026-12-07-ai-word-map/dog.jpg studio/public/2026-12-08-ai-20-questions/dog.jpg`.
Shared ending for every prompt (written out in full below): "plain very dark navy-black background, soft studio light
from the front, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no
logos, no people".
- `penguin.jpg`: `python3 tools/gen_image.py studio/public/2026-12-08-ai-20-questions/penguin.jpg 1:1 "Photorealistic studio photo of one adult emperor penguin standing upright, full body, front-facing, looking straight into the camera, both webbed feet visible on a dark floor, calm friendly look, plain very dark navy-black background, soft studio light from the front, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no logos, no people"`
- `duck.jpg`: `python3 tools/gen_image.py studio/public/2026-12-08-ai-20-questions/duck.jpg 1:1 "Photorealistic studio photo of one adult male mallard duck standing, full body, three-quarter view, head turned to look at the camera, both orange webbed feet clearly visible on a dark floor, plain very dark navy-black background, soft studio light from the front, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no logos, no people" studio/public/2026-12-08-ai-20-questions/penguin.jpg`
- `eagle.jpg`: `python3 tools/gen_image.py studio/public/2026-12-08-ai-20-questions/eagle.jpg 1:1 "Photorealistic studio photo of one adult bald eagle perched on a short dark branch, full body, wings folded, front-facing, looking straight into the camera, yellow feet with separate curved talons visible, plain very dark navy-black background, soft studio light from the front, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no logos, no people" studio/public/2026-12-08-ai-20-questions/penguin.jpg`
- `ostrich.jpg`: `python3 tools/gen_image.py studio/public/2026-12-08-ai-20-questions/ostrich.jpg 1:1 "Photorealistic studio photo of one adult ostrich standing, full body from head to toes, three-quarter view, head turned to look at the camera, long bare legs and two-toed feet visible on a dark floor, plain very dark navy-black background, soft studio light from the front, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no logos, no people" studio/public/2026-12-08-ai-20-questions/penguin.jpg`
- `bat.jpg`: `python3 tools/gen_image.py studio/public/2026-12-08-ai-20-questions/bat.jpg 1:1 "Photorealistic studio photo of one fruit bat (flying fox) hanging upside down from a short dark branch, wings folded around its furry body, face turned to look at the camera, friendly fox-like face, soft brown fur clearly visible, plain very dark navy-black background, soft studio light from the front, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no logos, no people" studio/public/2026-12-08-ai-20-questions/penguin.jpg`
- `frog.jpg`: `python3 tools/gen_image.py studio/public/2026-12-08-ai-20-questions/frog.jpg 1:1 "Photorealistic studio photo of one bright green tree frog sitting on a dark stone, full body, front-facing, looking straight into the camera, all four legs and toes clearly visible, plain very dark navy-black background, soft studio light from the front, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no logos, no people" studio/public/2026-12-08-ai-20-questions/penguin.jpg`
- `shark.jpg`: `python3 tools/gen_image.py studio/public/2026-12-08-ai-20-questions/shark.jpg 1:1 "Photorealistic photo of one blue shark swimming calmly, full body in side view, slightly turned toward the camera, mouth closed, no teeth showing, fins clearly visible, deep very dark navy-black water background, soft light from above, sharp detail, centred, the whole animal inside the frame with a little space around it, no text, no logos, no people" studio/public/2026-12-08-ai-20-questions/penguin.jpg`

## Pick and why
**Title 1 + thumb a** (default `poster.jpg`); Test & Compare a / b / c after publishing. The title promises the AI angle
plus a game kids know and carries the search words; the thumbnail carries the impossible-sounding number, and the tree
fanning out to "1,048,576" shows HOW at a glance (that's the curiosity gap: "only 20?"). b is the photo challenger
(ep 1's face lesson), c tests whether naming the trick beats the number promise. Runner-up pair: title 2 + "Just Keep
HALVING" (lost because the hook answers the title's question before the click).
Feed test + blind check (SKILL.md steps 4–5) are the builder's job after rendering the three variants. The expectation
to match: "someone guesses a secret number out of a million with only 20 yes/no questions, and it's about how AI asks
questions". If the blind check reads a as "a family tree" or "a network", make the leaf band and "1,048,576" bigger
and the root bubble's "?" clearer, not the agent.

## The episode must deliver (first 15 s)
Frame 0: thumb a's picture on the dark panel: the "?" bubble root, the counter "1 … 1,000,000" above it. Line 0 asks the
viewer to pick a number up to a million. Line 1 ("Twenty yes-or-no questions are always enough") grows the tree level
by level from the bubble to the glowing band "1,048,576" with a "20 questions" level counter, done by ≈ 0:08. Line 2
("why do some AIs play this very same game?") turns the eight-animal tree's silhouette in beside it (a hint, no labels).
