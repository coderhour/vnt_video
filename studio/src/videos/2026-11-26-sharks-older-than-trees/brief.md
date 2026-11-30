# Builder brief: 2026-11-26-sharks-older-than-trees (fun-science short, short-only)

Question `science_fun_facts:f-001` (bank `banks/science_fun_facts.json`). Answer **Sharks**. Skill: `.claude/skills/science-short/SKILL.md`
(delta on math-short). `short/narration.json` is the contract: don't change facts or meaning; list any reworded line.
Short-only entry: there is NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, and `ShortCover`).

## Sources (every spoken claim)
- First sharks: teeth ~418 Mya, whole (articulated) shark ~409 Mya, possible scales ~455 Mya: Miller et al. 2003, Nature, https://doi.org/10.1038/nature02001
- Oldest known fossil forest ~390 Mya (Somerset): https://www.cam.ac.uk/stories/earths-earliest-forest-somerset
- First dinosaurs ~230 Mya; oldest flower fossils ~130 Mya (fossil dates; molecular clocks say older, so we say "oldest flower fossils").
- "About twenty million years" = 409 − 390 (conservative: whole-shark fossil vs oldest forest).
- Today's shark groups are much younger than the first sharks (modern sharks ~200 Mya and later).

## Global
- Badge `Fun Science`. Word captions. Vantee palette, flat SVG drawings (ours): a shark (grey-blue), a tree (green crown, brown trunk), a
  dinosaur (long-neck or theropod silhouette, purple `#7b61ff`), a flower (pink/yellow). Same four drawings everywhere.
- **Answer leak:** until `aha` L3, nothing shows sharks as oldest: in `hook`/`think` the four chips are in bank order
  Trees · Sharks · Dinosaurs · Flowers (2×2 grid, each chip = drawing + label ≥ 56 px), equal size, no dates.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below. Captions own y 1330…1500.

## hook (1 line: "You get one guess: which one was on Earth first?")
- Chip "Fun Science" at y≈280; title (96 px) "Which came first?" at y≈385; the 2×2 chip grid under it, all visible at frame 0.
  First second: chips settle 0.92 → 1 (`pop`) 4 frames apart, a click each; `PushIn frames={30}` (5% in the first second).

## think (1 line: "Comment your guess!", ~1.5 s)
- `<CommentBubble text="Comment your guess!" choices={4} />`, chips pulse with `choicePulse`.

## aha (4 lines) — THE TIMELINE (the strongest beat)
- A vertical time ruler down the middle-left: top = "Now", going DOWN = back in time. To scale within the ruler (it is the evidence):
  0 → 450 million years ago, ticks every 100 ("100 million years ago" … as "100 Mya"? NO jargon: label ticks "100 million yrs ago",
  or just "100", "200", "300", "400" with a header "million years ago"). The camera scrolls down the ruler as the line goes.
- L0: "Now" at top, a small kid icon; scroll to 130: the flower drawing lands at 130 with label "oldest flower fossils · 130".
- L1: scroll to 230: dinosaur lands at 230, label "first dinosaurs · 230".
- L2: scroll to 390: tree (a small forest of 3 trees) lands at 390, label "oldest known forest · 390".
- L3: keep scrolling below 390 into a blue "sea" band; a shark silhouette fin glides in from the right but stays partly hidden / dark
  (no label, no number yet). Whoosh on the scroll moves, click as each icon lands. Something moves every 2–3 s.

## reveal (2 lines)
- L0: on "Sharks!" the shark pops fully lit at ~409–418 with label "first sharks · 400+" (riser 31 frames before "Sharks", chime +
  confetti at END of the line). The hook's "Sharks" chip gets a green ✓ (small inset top-right).
- L1: a bracket between the shark (409) and the forest (390) labelled "≈ 20 million years" (show "≈ 20" ON "twenty").

## bonus (1 line)
- L0: zoom to the 130–230 stretch: dinosaur at 230 with a "no flowers yet" thought bubble showing a crossed-out flower; the gap between
  230 and 130 highlighted. Small honesty note "simplified drawings".
  (A second line about younger modern sharks was cut 2026-11-27: it hedged the payoff.)

## end (1 line, hold 0.8: "Did you guess right? Send this to a friend and see if they can!")
- Loop: cut back to the hook layout (chip, "Which came first?", the grid settling in) + `<CommentBubble text="Send it to a friend!" choices={0} />`
  that fades out over the last ~12 frames so the last frame matches frame 0. No CtaPill.

## ShortCover (1080×1920 still → videos/<slug>/short-cover.jpg)
- "Which came first?" (110 px) + the 2×2 chips (bank order) + "Fun Science" chip. No answer, no ruler.

## meta.json (videos/<slug>/meta.json) — short-only entry
```json
{"title": "Fun science short #1: Sharks or trees, which came first?",
 "description": "Vertical short (1080x1920) for the Fun Science series (guess-first fun facts). Short only, no long video. Question science_fun_facts:f-001.",
 "created": "2026-11-26", "question_id": "science_fun_facts:f-001", "folder": "Fun Science",
 "tags": ["science", "fun facts"], "posts": [],
 "short": {"title": "Trees, Sharks, Dinos or Flowers? #Shorts",
   "description": "Trees, sharks, dinosaurs or flowers: which came first on Earth? Guess before you watch!\n\nThe first sharks lived more than 400 million years ago. The oldest known forest is about 390 million years old, so sharks beat trees by about 20 million years. The first dinosaurs never saw a flower: the oldest flower fossils are about 130 million years old.\n\nSources: Miller et al. 2003 (Nature); University of Cambridge (earliest forest, Somerset).\n\n#science #funfacts #sciencefacts",
   "tags": ["science", "fun facts", "science facts", "sharks", "dinosaurs", "evolution", "fun science"],
   "posts": []}}
```
