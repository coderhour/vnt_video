# Packaging: ep 12 "When AI Gets It Wrong" (math-ai, season finale, designed before the script)

Familiar thing = a husky sitting in snow (AI-generated with `tools/gen_image.py`; declare it on posting and in the
description). The AI view = what the episode's own toy rule ("snow? say wolf") actually looks at: the snow. On the
thumbnail the photo's snow is the only lit part of the AI half and a glowing tag says WOLF: literally what our rule
outputs for this photo (`verify.py`: `rule(HERO) == 'wolf'`), and what the 2016 study's deliberately bad classifier did
with snow [LIME]. No percentages or confidence numbers on the tag (none are computed).

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | Why Would an AI Call This Husky a Wolf? \| The Math Behind AI | 60 | 100% Right, Still WRONG | a cute dog + an obvious mistake; the hook is a paradox ("how can 100% be wrong?") |
| 2 | When AI Gets It Wrong, and How to Catch It \| Math Behind AI | 59 | It Said WOLF? | "catch the AI" makes the kid the detective |
| 3 | Perfect in Practice, Wrong on the Test \| Math Behind AI | 55 | It Only Saw SNOW | every kid knows practice vs. test; but the dog isn't in the title |
| 4 | Overfitting Explained: Why AI Fails (Math for Kids) | 51 | TOO Perfect? | best search match, reads like homework |
| 5 | Can an AI Be Too Perfect? \| How AI Works (Math for Kids) | 56 | It Said WOLF? | a paradox question; abstract without the dog |

Picked 3 for the variants: 1, 2, 3. Title 1 names exactly what the thumbnail shows (this husky, called a wolf) and the
episode answers it in full (the snow clue, then the 2016 study); the hook adds the second surprise (perfect on practice,
still wrong) that the whole episode is about. Hook vs title 1 key words: "100% Right, Still WRONG" shares none of
Why / Would / AI / Call / Husky / Wolf / Math / Behind.

Query test (searches a kid or parent types): "why does AI make mistakes", "can AI be wrong", "overfitting for kids",
"why AI is biased". Title 1 covers "why … AI" + "math behind AI"; description line 1 adds "AI that's wrong"; line 3
adds "AI gets things wrong", "overfitting", "biased training data", "grade 5"; tags add "why AI makes mistakes",
"overfitting", "biased data".

## Thumbnail variants (`Thumb`, prop `v`; dark `AIThumbFrame`, chip off as ep 1)
- **a** (pick) `thumb-a.jpg`: ep 1's winning layout. Right side: ONE big husky face (`husky-thumb.jpg`, eye contact),
  its right half turned into the AI view at a vertical glowing scan line: the same photo at ~20 % brightness, desaturated,
  with ONLY the snow (bottom third) glowing pale cyan/green (a `Glow` mask over the snow), and a big glowing amber tag
  "WOLF" (≥ 90 px, rounded pill, amber rim) on the AI half with a thin leader line pointing down at the snow (not at
  the dog). Left: hook "100% Right," / "Still WRONG" (WRONG in amber `Glow`), ≥ 110 px.
- **b** `thumb-b.jpg`: a different visual, same hook: the husky photo (left, ≈ 380 px, full colour) → arrow → the AI
  view card (≈ 520 px, the brightest thing): the snow-only glow and the "WOLF" tag. Hook on top, "100% Right, Still WRONG".
- **c** `thumb-c.jpg`: a's visual with a different hook: "It Only" / "Saw SNOW" (SNOW in cyan/green `Glow`).

Never on any variant: the plant chart's answers (3 cm, 1/2), 40 %, the challenge's answer, a robot, a brand.

## gen_image stills (builder runs them; `studio/public/2026-12-08-ai-wrong/`, 2K)
Run `husky-snow.jpg` first; pass it as the reference for the husky stills after it.
- `husky-snow.jpg` (1:1, thumbnail + intro + `perfect` L3 + summary):
  `python3 tools/gen_image.py studio/public/2026-12-08-ai-wrong/husky-snow.jpg 1:1 "Photorealistic photo of a Siberian husky dog sitting in fresh white snow, facing the camera with direct eye contact, ice-blue eyes, grey and white fur, ears up, a friendly calm face. Head and chest fill the upper two thirds of the frame. Bright white snow covers the ground in the bottom third, a few snowflakes on its fur. Behind it, a very dark pine forest at dusk fading to near black, so the background is dark. Soft light on the face, sharp focus, centered with a little space on the left, no collar, no text, no logos, no people."`
- `husky-thumb.jpg`: a 1:1 crop of `husky-snow.jpg` with the face + snow filling it (builder crops; eyes ≈ 40 % from the top).
- `husky-grass.jpg` (1:1, `photos` L2 example card):
  `python3 tools/gen_image.py studio/public/2026-12-08-ai-wrong/husky-grass.jpg 1:1 "Photorealistic photo of the same Siberian husky dog as in the reference image, sitting on short green summer grass in a park, facing the camera, no snow anywhere, soft daylight, background softly blurred dark green trees, no collar, no text, no logos, no people." studio/public/2026-12-08-ai-wrong/husky-snow.jpg`
- `wolf-snow.jpg` (1:1, `photos` L1 example card):
  `python3 tools/gen_image.py studio/public/2026-12-08-ai-wrong/wolf-snow.jpg 1:1 "Photorealistic wildlife photo of a grey wolf standing in fresh white snow, looking toward the camera, amber eyes, thick grey and tan fur. Bright white snow on the ground in the bottom third, a very dark pine forest at dusk behind it fading to near black. Sharp focus, no text, no logos, no people."`
- `wolf-grass.jpg` (1:1, `try1-answer` L1 / `catch` L4 example card):
  `python3 tools/gen_image.py studio/public/2026-12-08-ai-wrong/wolf-grass.jpg 1:1 "Photorealistic wildlife photo of a grey wolf standing on green grass in a summer meadow, looking toward the camera, amber eyes, thick grey and tan fur, no snow anywhere, background softly blurred dark green forest. Sharp focus, no text, no logos, no people."`
- `bean.jpg`: copy ep 5's `studio/public/2026-12-07-ai-best-line/bean.jpg` into this folder (`cp`, don't link or edit ep 5).

## Pick and why
**Title 1 + thumb a** (default `poster.jpg`); Test & Compare a / b / c after publishing. Ep 1's lesson (one big face with
eye contact, the change inside the same image) carries over: a dog's face reads at 168 px where a chart of dots does
not, so the plant's wiggly curve stays inside the episode, not on the thumbnail. b is the runner-up (clearest
before → after, but the face is half the size); c tests whether naming the clue beats the "100 %" paradox.
Feed test + blind check (SKILL.md steps 4–5) are the builder's job after rendering the variants; the blind check should
expect "a husky an AI wrongly calls a wolf, and why" (if not, change the thumbnail or the hook, not the agent).

## The episode must deliver (first 15 s)
Frame 0: this husky photo, full size, as on thumb a (no tag yet). Line 0 ("This is a husky… why would an AI call it a
wolf?"): at "a wolf" the scan line sweeps and the right half becomes the AI view with the glowing snow and the "WOLF"
tag, exactly thumb a, by ≈ 0:05. Line 1 puts up "100 %" on "one hundred percent on its practice photos" (the hook's
words) by ≈ 0:10.
