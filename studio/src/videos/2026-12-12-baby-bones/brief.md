# Builder brief: 2026-12-12-baby-bones (fun-science short, short-only)

Question `science_fun_facts:f-013` (bank `banks/science_fun_facts.json`). Answer **The newborn baby** (choice A, index 0).
Short-only entry: NO Composition.tsx / long video. Build `short/Short.tsx` only (export `SLUG`, `Short`, `ShortCover`). meta.json already written (`videos/2026-12-12-baby-bones/meta.json`): don't change it.

## Global (all Fun Science shorts)
- Skill: `.claude/skills/science-short/SKILL.md` (delta on `.claude/skills/math-short/SKILL.md`). Model: `studio/src/videos/2026-12-02-octopus-hearts/` (brief.md, short/Short.tsx) and `studio/src/videos/2026-11-26-sharks-older-than-trees/short/Short.tsx`: copy their structure (FunChip, hook grid settle + clicks, PushIn, Think with CommentBubble + choicePulse, riser 31 frames before the answer word, chime + Confetti at end of the answer line, End = hook layout + "Send it to a friend!" bubble fading out over the last ~12 frames so the last frame equals frame 0, ShortCover).
- `short/narration.json` + `studio/public/<slug>/short/timeline.json` are the contract (voiced, checked). Don't change narration; if a line must change, report it, don't re-voice.
- Badge `Fun Science`, word captions, `MUSIC`. No CtaPill, no AMC chip. Flat SVG drawings of our own, Vantee palette (`lib/theme` C). Honesty labels where a picture isn't literal ("simplified drawing", "not to scale", "colours for teaching").
- **Answer leak:** nothing shows the answer before the reveal (chips equal size, bank order, no ✓, no highlight, no answer number on screen). The aha may build up to it, but the answer NAME / number appears on the reveal's answer word.
- Safe zone: stage y 200…1330, x 30…1050 above y≈900, x 60…920 below (right ~160 px and bottom are platform UI). Captions own y 1330…1500. Titles 80–110 px, chips/readouts ≥ 56 px.
- Something changes every 2–3 s in `aha`; whoosh on camera moves, clicks on steps (0.22–0.3), riser 0.3, chime 0.3.
- Numbers on screen = the brief's sourced numbers only. meta.json and short/script.md are already written: don't change them.

## Sources
- Cleveland Clinic https://health.clevelandclinic.org/how-many-bones-does-a-baby-have : "A newborn has 275 to 300 bones, while most adults have 206."; "Many baby bones start as cartilage, which is tough, yet rubbery."; bones "fuse and harden" (ossification); five major skull bones; "The fontanelle is a space between these skull bones", it "gradually closes within the first year or two of life".
- Healthline: "Babies are born with around 300 bones, but some of these will fuse together with age."; "Adults, on the other hand, have 206 bones".
- Popular Science https://www.popsci.com/story/health/bones-human-skeleton/ : the collarbone "doesn't fully form until our early to mid twenties."
- Keep it friendly: no realistic or creepy skeletons. Simplified flat outlines, rounded bones, cartilage drawn in soft light blue ("colours for teaching").

## Chips (bank order): "The baby" · "The grown-up" · "Same number" (with a small baby icon, adult icon, "=" icon), equal size. Headline (frame 0): "Who has more bones?" with a baby and a grown-up silhouette.
## aha
- L0 "Most grown-ups have 206 bones.": a grown-up figure with a simplified skeleton inside (outline style); counter "Grown-up: 206" on "two hundred six".
- L1 "A baby's skeleton starts out softer, with lots of rubbery cartilage.": a baby figure, its skeleton has many separate small bone pieces, with light-blue cartilage parts; label "cartilage (soft, rubbery)"; baby counter shows "Baby: ?".
- L2 "Look at the skull: separate plates, with soft spots in between.": zoom (whoosh) on the baby's head from above: 5 skull plates as separate rounded pieces with gaps; the soft spots highlighted with label "soft spots".
- L3 "As the baby grows, many pieces fuse together, like a puzzle gluing into one.": the plates slide together and merge into one skull (puzzle seams fade), then zoom out: a few other paired pieces (e.g. in the arm) merge; clicks on each merge.
## reveal
- L0 "It's the baby! A newborn has about 275 to 300 bones.": on "baby" (word 2, estimate its time) chip A pops ✓ (riser 31 frames before); counter "Baby: ≈ 275–300" on "two hundred seventy-five". Chime + confetti end of line.
- L1 "Many of them join up as we grow, until most of us end up with 206.": the baby grows into the grown-up (scale morph); the counter ticks down from 300 to 206 and stops ON 206 on "two hundred six".
## bonus "your collarbone isn't fully formed until your early to mid twenties!": the grown-up with the collarbone highlighted (glow), label "collarbone · fully formed in your early–mid 20s", "simplified drawing".
## Cover: headline + baby + grown-up + 3 chips; no answer.
