# Packaging: ep 7 "Guess the Next Word" (math-ai, designed before the script)

Familiar thing: a chat on a phone. A real-looking phone held in a kid's hand (`tools/gen_image.py`, screen left blank
white, dark background); the chat bubbles are DRAWN on its screen by us (generic, no brand UI): the kid's bubble
"Tell me a story about a cat" and the reply bubble "The cat saw the ▍" (cursor). The AI view: glowing bars of the
next-word chances after "the", computed from the episode's own tiny story (`verify.py`): cat 1/2, dog 1/3, bird 1/6
(50 %, 33 %, 17 %). So the thumbnail is literally true for the story the episode builds.
Never on a thumbnail: the challenge's answer (40 %), or the try-it answers (1/3, 33 %, 75 %). Only "50 %" (cat, shown
in the walkthrough before any try-it) may appear as a number.

## 5 title + thumb-hook pairs (title ≤ 60, hook first, search words at the end, hook shares no key word with the title)

| # | title | chars | thumb hook | why a 12-year-old clicks |
|---|---|---|---|---|
| 1 | How Does a Chatbot Pick Its Next Word? \| Math Behind AI | 55 | It's GUESSING? | a question they've wondered while watching a chatbot type + a surprising answer on the image |
| 2 | How Chatbots Write, One Word at a Time \| Math Behind AI | 55 | What Comes NEXT? | "one word at a time" matches what they've seen on screen; less of a question |
| 3 | What a Chatbot Does Before Every Word \| How AI Works | 52 | It's All CHANCES | mystery ("does what?"), but vague: weaker search match |
| 4 | How AI Writes Sentences With Fractions \| Math Behind AI | 55 | It's GUESSING? | odd pairing (AI + fractions) is a hook, but "fractions" reads as homework |
| 5 | Language Models Explained: Next-Word Chances (Math for Kids) | 60 | It's All CHANCES | best keyword match, reads as homework (and "What Comes NEXT?" would share "next": not used) |

Picked 3 for variants: **1** (the question kids literally type), **2** (backup title), **4** (search fallback for parents).
Final: **title 1**.

Query test (searches a kid or parent types): "how does a chatbot work", "how does AI write sentences",
"how do chatbots work for kids", "math behind AI". Title 1 has "How Does a Chatbot", "Next Word", "Math Behind AI";
description line 3 adds "chatbots", "language models", "write text", "probability", "fractions"; tags add
"how do chatbots work", "next word prediction".

## Thumbnail variants (`Thumb`, prop `v`; `AIThumbFrame`, dark series look, `chip={false}`)
- **b** `thumb-b.jpg` (default): ONE image, the ep 1 lesson. `phone.jpg` fills the left ~58 %: the phone big, its
  screen showing our drawn chat (small grey kid bubble "Tell me a story about a cat", a big white reply bubble
  "The cat saw the ▍" in ≥ 54 px text). From the cursor a glowing scan line runs right into the dark panel, where three
  big glowing bars stand: **cat** (tallest, green), **dog** (blue, 2/3 of cat's height), **bird** (amber, 1/3), each word
  under its bar in ≥ 60 px white; "50%" above the cat bar only (≥ 64 px). Bar heights exactly 3 : 2 : 1.
  Hook "It's GUESSING?" ("GUESSING" amber), top right, ≥ 110 px.
- **a** `thumb-a.jpg`: no photo: a big generic chat bubble (white, rounded, tail bottom-left) on the left with
  "The cat saw the ___" → a glowing arrow → the three bars right (same as b, no numbers). Hook "What Comes NEXT?"
  ("NEXT" green).
- **c** `thumb-c.jpg`: bars only, bigger, the story strip "the cat saw the ___" across the top in glowing word blocks,
  "50%" over cat. Hook "It's All CHANCES" ("CHANCES" amber). Test & Compare challenger only (no familiar thing).

Exact gen_image prompts (builder runs them, from the repo root):
- `phone.jpg` (1:1): `python3 tools/gen_image.py studio/public/2026-12-08-ai-next-word/phone.jpg 1:1 "Photorealistic photo of a child's hand holding a plain black smartphone upright, the phone seen straight from the front, the screen facing the camera squarely, not tilted, the screen glowing plain empty white with nothing on it: no text, no icons, no app interface, no logos. A simple modern phone with thin black bezels and no brand marks or visible camera details. Soft warm light, the hand and phone sharp, plain very dark navy background fading to black, the phone in the left half of the frame with empty dark space on the right, no other objects, no text, no watermark."`
- `phone-wide.jpg` (16:9, hook scene): the same prompt with `16:9` and "the phone in the left third of the frame, large
  empty dark space on the right", passing `studio/public/2026-12-08-ai-next-word/phone.jpg` as the reference image.
Re-run if the screen shows any text, icons, a logo or a notch-like brand detail, or is visibly tilted (the drawn chat
must sit flat on the screen: measure the screen rectangle in each image and record it in `Composition.tsx`).

Feed test and blind check: the builder renders the three variants, makes the 320×180 / 168×94 sheets next to 2–3
existing posters (e.g. ep 1 and ep 5's) and runs the blind check (SKILL.md steps 4–5). Expectation to match: "a chatbot
writing a story, and the bars are how likely each next word is: it's guessing the next word".

## Pick: title 1 + thumb b
Why: b repeats what won ep 1 (one big familiar thing turning into its AI view in one image); the phone with a chat is
the most familiar AI moment a 12-year-old has, and the blank after "the" + three bars makes the question visible
without words. "It's GUESSING?" is answered in the first 10 s ("It's guessing, using chances!") and shares no key word
with the title (Chatbot, Pick, Next, Word). It's a curious question, not a put-down: the episode also says it isn't
"just" anything (billions of learned numbers). Test & Compare: b / a / c.

## The episode must deliver (first 15 s)
Frame 0: `phone-wide.jpg`, the chat on its screen; the reply "The cat saw the" types in word by word (L0). At L1 "How does
it pick each next word?" the cursor blinks after "the"; on "It's guessing, using chances!" the scan line runs right and
the three glowing bars (cat, dog, bird; heights 3 : 2 : 1) rise in the dark space: thumb b in motion, done by ~0:08.
