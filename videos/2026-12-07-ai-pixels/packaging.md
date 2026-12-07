# Packaging: ep 1 "Every Picture Is a Grid of Numbers" (math-ai, designed before the script)

Kitten: `studio/public/2026-12-07-ai-pixels/cat.jpg` (AI-generated with `tools/gen_image.py`, dark background; declare
AI imagery on posting). Every number on the thumbnails is the photo's real brightness data: `pixels.py` box-averages
it to 12×12 / 16×16 and writes `studio/src/videos/2026-12-07-ai-pixels/grids.json` (luma 0–255).

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | How Does AI Look at a Photo? \| The Math Behind AI | 49 | This Cat Is NUMBERS | a plain question they've wondered about + a strange answer on the image |
| 2 | Your Photo, the Way a Computer Gets It \| Math Behind AI | 55 | What AI SEES | "your photo" makes it personal |
| 3 | AI Never Sees Pictures. It Gets This. \| Math Behind AI | 54 | Can You Spot the CAT? | a bold claim, the image is a puzzle |
| 4 | Computers Can't See. So How Does AI Spot a Kitten? | 51 | This Cat Is NUMBERS | paradox; but no search words at the end |
| 5 | Pixels Explained: How AI Reads Images (Math for Kids) | 53 | What AI SEES | best search match, least curiosity |

Query test (searches a kid or parent types): "how does AI see images", "how do computers see pictures",
"math behind AI for kids". Title 1 covers "how does AI … photo" + "math behind AI"; line 3 of the description adds
"images", "pixels", "for kids" (`How AI turns images into pixels and numbers, explained with grade 5–8 math: grids and multiplication.`).

## Thumbnail variants (`Thumb`, prop `v`)
- **b** `thumb-b.jpg`: one kitten, the right half turning into its own numbers at a glowing scan line; hook "This Cat Is NUMBERS".
- **a** `thumb-a.jpg`: photo → arrow → the same kitten as a 12×12 number mosaic; hook "What AI SEES".
- **c** `thumb-c.jpg`: only the number grid; hook "Can You Spot the CAT?".

Feed test (320×180 and 168×94 next to the 3 latest AMC posters): all three stand out against the light AMC look.
b reads best at 168 px (biggest face, eye contact, the change in one image); a is clear but the photo is smaller;
c loses the cat at feed size (no familiar thing: breaks the series rule), keep it only as a Test & Compare challenger.

Pick: **title 1 + thumb b** (default `poster.jpg`), Test & Compare b / a / c. Beat the runner-up (title 2 + a) because
the single face is twice as big at phone size, and title 1 is a question kids literally type.

## The episode must deliver (first 15 s)
Frame 0: this kitten photo, full size. Line 1 asks how a computer knows it's a cat; the scan line from thumb b sweeps
across and turns it into these same numbers by ~0:08.
