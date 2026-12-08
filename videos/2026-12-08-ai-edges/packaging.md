# Packaging: ep 9 "Spotting Edges" (math-ai, designed before the script)

Familiar thing = ep 1's kitten (AI-generated, `tools/gen_image.py`; copied to `studio/public/2026-12-08-ai-edges/` by
`edges.py`): the channel's recognisable face, and viewers of ep 1 know it. No new gen_image photo is needed.
AI view = the kitten's REAL edge map: `videos/2026-12-08-ai-edges/edges.py` runs the episode's exact 3×3 filter
(−1 left column, 0 middle, +1 right column) and the same nine numbers turned on their side over the photo's real gray
values (box-averaged to 256×256), edge strength = |left-right| + |top-bottom|. Only the display brightness is scaled
(÷ 98th percentile, clipped). So the thumbnail is literally what the episode computes. Outputs (1024 px, aligned with
the photo): `edges.png` (whole photo), `edges-thumb.png` (aligned with ep 1's `cat-thumb.jpg` crop), `edges-lr.png`
(the one left-right filter: positive green, negative amber).

## 5 title + thumb-hook pairs (title ≤ 60, hook never repeats the title's key words)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | How AI Finds Edges in a Photo \| The Math Behind AI | 50 | 9 Numbers Did THIS | a cool glowing outline + "only 9 numbers?" is a puzzle they want solved |
| 2 | From Kitten to Outline With 9 Numbers \| Math Behind AI | 54 | It Sees LINES | the transformation is in the title; hook names what's on screen |
| 3 | How Does AI Spot Shapes? It Starts Here \| Math Behind AI | 56 | 9 Numbers Did THIS | a question they've wondered about; "starts here" is a mild tease |
| 4 | The Tiny Grid Inside Image AI \| How AI Sees (Math for Kids) | 59 | Kitten → LINES | "inside" = secret; but "grid" is abstract |
| 5 | Edge Detection Explained: How AI Sees Shapes (Math for Kids) | 60 | 9 Numbers Did THIS | best search match, reads like homework |

Picked 3 (for the variants): 1, 2, 3. Title 1 says exactly what the episode delivers and carries the search words
("how AI", "edges", "photo", "math behind AI"); the hook carries the surprise (just nine numbers). Title 3 overpromises
slightly ("shapes" are only the limit scene); title 2 repeats the thumbnail instead of adding to it.

Query test (searches a kid or parent types): "how does AI see pictures", "edge detection for kids",
"how does AI recognize images", "convolution explained simply". Title 1 covers "how … AI … photo" + "math behind AI";
description line 3 adds "image AIs", "edges", "filters (convolution)", "grade 5"; tags add "edge detection",
"convolution filter", "how AI sees images".

Hook vs title key words: "9 Numbers Did THIS" shares none of How / AI / Finds / Edges / Photo / Math. Honest: the
outline uses the nine numbers twice (once turned on their side, said in the `turn` scene); the numbers are the same nine.

## Thumbnail variants (`Thumb`, prop `v`; dark `AIThumbFrame`, chip off as ep 1)
- **a** (pick) `thumb-a.jpg`: ep 1's winning layout. Right side: ONE big kitten face (`cat-thumb.jpg`), its right half
  turned into its glowing outline (`edges-thumb.png`, same crop, so the halves line up exactly) at a green scan line.
  On the scan line sits the filter itself: a 3×3 tile of glowing cells `−1 0 1` (three rows), cells ≈ 70 px, numbers
  ≥ 48 px, white on dark glass with a green rim, centred vertically on the line (over the cheek, not over an eye).
  Left: hook "9 Numbers / Did / THIS" (THIS in green `Glow`), ≥ 110 px.
- **b** `thumb-b.jpg`: a different visual, same hook: photo (left, smaller, ≈ 330 px) → arrow carrying the 3×3 tile →
  the full outline (`edges.png` crop, ≈ 520 px, the brightest thing). Hook above or left, "9 Numbers Did THIS".
- **c** `thumb-c.jpg`: a's visual with a different hook: "It Sees / LINES" (LINES in amber).

## Pick and why
**Title 1 + thumb a** (default `poster.jpg`); Test & Compare a / b / c after publishing. Ep 1's feed test and blind
check: one big face with eye contact and the change inside the same image beat side-by-side, and kept the cat
readable at 168 px. The 3×3 tile makes the hook's "9 numbers" visible and true at a glance. b is the runner-up (clearest
"before → after" but the face is half the size); c tests whether a plainer hook beats the number promise.
Feed test + blind check (SKILL.md steps 4–5) are the builder's job after rendering the three variants; change the
thumbnail or the hook, not the agent, if the blind check expects something else than "a kitten turned into glowing lines
by a few numbers".

## The episode must deliver (first 15 s)
Frame 0: this kitten photo, full size, centred, as on thumb a. Line 0 ("A tiny grid of nine numbers, slid across this
kitten photo, turned it into this") slides the same glowing 3×3 tile across the photo with a scan line, and behind it
the photo becomes `edges.png`, by ≈ 0:05. Line 1 asks how. The tile reappears in the `grid` scene as the thing the kid
computes with by hand.
