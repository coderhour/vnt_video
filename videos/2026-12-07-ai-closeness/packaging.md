# Packaging: ep 3 "How Close Is Close?" (math-ai, designed before the script)

Familiar thing: a pair of headphones, a real-looking photo from `tools/gen_image.py` (no brand marks, no person, dark
background so it sits in the series' dark panel; declare AI imagery on posting). The AI view: the episode's own song
map (0–10 × 0–10) with Song A (the one you liked) at (2, 3), Song B at (5, 7), Song C at (8, 3). Every distance on a
thumbnail is the real distance on that map (`studio/src/videos/2026-12-07-ai-closeness/verify.py`): walking A→B = 7,
A→C = 6; straight A→B = 5, A→C = 6.

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | How Apps Pick Your Next Song \| The Math Behind AI | 49 | Which Is CLOSER? | every kid gets "next song" picks; the image is a quiz they think they can answer at a glance (6 < 7) |
| 2 | Why Your App Plays THAT Song Next \| Math Behind AI | 50 | 5 or 7? | personal ("your app"), and one trip with two lengths is a paradox |
| 3 | How Does an App Know What You'll Like? \| Math Behind AI | 55 | Which Is CLOSER? | the exact question kids wonder about; a bit long |
| 4 | The Triangle Hiding in Your Music App \| Math Behind AI | 54 | 5 or 7? | strange pairing (triangle + music); but sounds like a school lesson to some |
| 5 | How AI Recommends Songs: Distance Explained (Math for Kids) | 59 | Which Is CLOSER? | best search match, least curiosity ("Explained" reads as homework) |

Picked 3 for variants: 1, 2, 3 (4 is the c-variant's angle, 5 only if search under-performs).

Query test (searches a kid or parent types): "how do apps recommend songs", "how does AI recommend music",
"math behind AI for kids". Title 1 covers "apps", "song", "math behind AI"; description line 3 adds "AI
recommendations", "distance", "Pythagorean theorem", "grade 5" (`How AI recommendations find songs that are close to
yours, explained with grade 5 and up math: coordinates, distance and the Pythagorean theorem.`).

## Thumbnail variants (`Thumb`, prop `v`; `AIThumbFrame` from `lib/AIView.tsx`, dark series look)
- **a** `thumb-a.jpg` (pick): left = the headphones photo (`headphones.jpg`, ≈ 540 px wide, lit green rim); right = the
  glowing song map, axes only as faint grid (no axis words at thumbnail size), three big dots: A (green, a small white
  heart inside), B (blue, a music note), C (coral `#ff8a7a`, a music note), each ≥ 56 px with its letter. From A: an amber
  STAIR path to B (3 across, then 4 up, dashed, rounded corners) with a big "7" label; a straight coral ruler line along
  the row to C with a big "6" label (labels ≥ 80 px, white on a dark pill). A large white "?" floating between B and
  C. Hook "Which Is <Glow>CLOSER?</Glow>" (green glow on CLOSER?). The kid "answers" C (6 < 7); the episode shows
  why the straight line says B. Both labels are true walking distances (C's straight line IS its walking path).
- **b** `thumb-b.jpg`: same left photo; right = only A and B on the map, joined two ways: the straight green ruler
  labelled "5" and the amber stair path labelled "7"; hook "<Glow color amber>5</Glow> or 7?". The paradox: one pair
  of songs, two distances.
- **c** `thumb-c.jpg`: the headphones photo smaller (top-left, ≈ 380 px); the AI view = the 3-4-5 right triangle
  glowing on the dark panel with its three squares drawn as tiles (9 green tiles, 16 blue tiles, the tilted 25-tile
  square amber), numbers "9", "16", "25" big inside them; hook "Just a <Glow>TRIANGLE?</Glow>". Use with title 1
  (no shared key word). Weakest familiar-thing size: Test & Compare challenger only.

Feed test (to do after the build, as SKILL.md step 4): 320×180 and 168×94 next to `videos/2026-12-07-ai-pixels/poster.jpg`
and 2 recent AMC posters. Expectation: a and b read at 168 px if the labels "6", "7", "5" are ≥ 80 px and the dots
≥ 56 px; c's tile numbers may blur at 168 px (shrink to 3 elements if so).
Blind check question: "You're 12. Which one would you click, and what do you expect the video to show?" The
expected answer for a: "which song is closer / how apps choose songs by distance".

Pick: **title 1 + thumb a** (default `poster.jpg`), Test & Compare a / b / c. Why: "Which Is CLOSER?" is a question a
kid answers in one second (and gets "wrong" by the episode's end), which is the strongest curiosity gap; it matches
the episode's opening question word for word, and title 1 is the plainest phrase kids actually type. b is the runner-up
(the 5-or-7 paradox) but needs a moment to parse at feed size.

## gen_image prompts (run from the repo root; outputs in `studio/public/2026-12-07-ai-closeness/`)
1. Square photo for the thumbnail + intro:
   `python3 tools/gen_image.py studio/public/2026-12-07-ai-closeness/headphones.jpg 1:1 "A photorealistic studio photo of a pair of modern over-ear headphones, matte charcoal gray with soft rounded ear cushions, completely plain with no logos, no text and no brand marks anywhere. The headphones rest on a dark surface in a three-quarter view, centered, with lots of empty dark space around them. Lit by a soft green rim light from the left and a faint violet glow from the right. Deep navy-to-violet dark background. Sharp focus, calm and clean. No people, no hands, no phone, no screens, no cables."`
2. Wide shot for the intro's first frame (same headphones as the reference):
   `python3 tools/gen_image.py studio/public/2026-12-07-ai-closeness/headphones-wide.jpg 16:9 "The same pair of plain charcoal over-ear headphones as in the reference image, with no logos, no text and no brand marks, resting on a dark surface slightly left of center, three-quarter view. Soft green rim light from the left, faint violet glow from the right, deep navy-to-violet dark background with plenty of empty dark space on the right side. Photorealistic, sharp focus. No people, no hands, no phone, no screens, no cables." studio/public/2026-12-07-ai-closeness/headphones.jpg`
Check both images for stray text or logo-like marks; regenerate if any appear.

## The episode must deliver (first 15 s)
Frame 0: the headphones photo (the thumbnail's photo) with a small generic "now playing" card "Song A ♥" beside it.
Line 2 (by ≈ 0:04) turns it into the thumbnail's map: A, B, C, the amber stair path to B labelled 7 and the coral
line to C labelled 6, then the "?" pops between B and C. Line 3 ("So C is closer, right? Not so fast!") ends by ≈ 0:09.
