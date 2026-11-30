#!/usr/bin/env python3
"""Writes banks/science_fun_facts.json: "guess first" fun-fact questions for the fun-science series (science-short skill).
Same question schema as vnt priv/quiz_banks (see build_science_ms_pilot.py). Numbers checked by science_fun_facts_verify.py;
every factual claim needs a fetched source in metadata.sources before a video is made."""
import json
from pathlib import Path

Q = []
def q(id, subject, concept, difficulty, prompt, choices, correct, notes, explanation, key_idea, sources=(), assumptions=()):
    Q.append({"id": id, "type": "single_select", "difficulty": difficulty, "prompt": prompt, "choices": choices,
              "correct_index": correct, "choice_notes": {str(k): v for k, v in notes.items()},
              "explanation": explanation, "key_idea": key_idea,
              "metadata": {"subject": subject, "series": "fun_facts", "concept": concept,
                           "assumptions": list(assumptions), "sources": list(sources)}})

q("f-001", "earth", "deep_time_sharks_trees", 3,
  "Which of these appeared on Earth FIRST?",
  ["Trees", "Sharks", "Dinosaurs", "Flowers"], 1,
  {0: "Trees feel ancient, but the oldest known fossil forest is about 390 million years old. The first sharks were already swimming before that.",
   2: "Dinosaurs appeared only about 230 million years ago, long after both sharks and trees.",
   3: "Flowering plants are the newest of the four: the oldest flower fossils are about 130 million years old. The first dinosaurs lived in a world without flowers."},
  "The first sharks lived more than 400 million years ago: shark teeth about 418 million years old, and a whole fossil shark about 409 million. The oldest known fossil forest is about 390 million years old. Then came dinosaurs (about 230 million years ago) and the oldest flower fossils (about 130 million years old). Today's kinds of sharks are much younger; the question is about the first sharks.",
  "Sharks were swimming before the first forests grew.",
  ["https://doi.org/10.1038/nature02001", "https://www.cam.ac.uk/stories/earths-earliest-forest-somerset"])

q("f-002", "life", "eye_blind_spot", 3,
  "Each of your eyes has a 'blind spot' where it sees nothing at all. Why?",
  ["It's a tiny scar most people get as babies",
   "It's where the nerve to the brain leaves the eye, so there are no light-sensing cells there",
   "Your nose blocks that part of the view",
   "It's the spot where the eye makes tears"], 1,
  {0: "Everyone has a blind spot in each eye from birth. It's built into how the eye is made, not an injury.",
   2: "The nose does hide part of what each eye could see, but the blind spot is a different thing: a hole inside each eye's own picture, off to the side.",
   3: "Tears are made by glands above and to the outer side of each eye, not inside the eyeball."},
  "Light-sensing cells (rods and cones) cover the back of the eye, except at one spot, the optic disc, where the optic nerve leaves the eye for the brain. That spot can't detect light. You never notice because your other eye covers it and your brain fills in the gap.",
  "Your eye has a hole in its picture, and your brain quietly paints over it.",
  ["https://isle.hanover.edu/Ch03Eye/Ch03BlindSpot.html", "https://en.wikipedia.org/wiki/Blind_spot_(vision)",
   "https://www.yorku.ca/eye/retdist.htm", "https://www.webvision.pitt.edu/book/part-i-foundations/simple-anatomy-of-the-retina/",
   "https://en.wikipedia.org/wiki/Photoreceptor_cell"])

q("f-003", "physical", "exponential_paper_folding", 4,
  "A sheet of paper is about 0.1 mm thick. Suppose you could fold it in half as many times as you like. What is the fewest number of folds that would make it thick enough to reach the Moon, about 384,000 km away?",
  ["42", "420", "42,000", "About 4 trillion"], 0,
  {1: "Underestimating doubling. After 420 folds the stack would be far, far bigger than the whole observable universe.",
   2: "Same mistake, even bigger: doubling grows so fast that 42 folds is already enough.",
   3: "Thinking each fold ADDS one sheet's thickness. That's how stacking works; folding DOUBLES the thickness every time."},
  "Each fold doubles the thickness: 0.1 mm × 2 × 2 × … After 41 folds it's about 220,000 km; after 42 folds about 440,000 km, past the Moon. (The record for folding one real sheet of paper in half is 12 times, so this is a thought experiment.)",
  "Doubling grows shockingly fast: 42 doublings turn a sheet of paper into a tower to the Moon.",
  ["https://www.guinnessworldrecords.com/world-records/494571-most-times-to-fold-a-piece-of-paper",
   "https://science.nasa.gov/moon/facts/", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html",
   "https://www.bachelorprint.com/printing-guide/printer-paper/paper-weight/paper-thickness/"], ["thought experiment: the real record is 12 folds", "average Earth–Moon distance"])

q("f-004", "life", "spine_height_daily", 3,
  "A grown-up measures their height right after waking up and again just before bed. What will they usually find?",
  ["Exactly the same height", "About 2 cm taller in the morning",
   "About 2 cm taller at night", "About 10 cm taller in the morning"], 1,
  {0: "Bones don't change in a day, but the soft discs between the bones of the spine do.",
   2: "The other way round: standing and sitting all day squeezes the spine a little shorter.",
   3: "The change is real but small: about 2 cm, not 10 cm."},
  "Between the bones of the spine are squishy discs. During the day, body weight squeezes them and a little water seeps out, so you shrink slightly, most of it in the first hour after getting up. Lying down to sleep, the discs soak water back up. A grown-up is about 2 cm taller in the morning, about 1% of their height (kids change less, about half a centimeter over a school day). In space, with no gravity pressing down, astronauts get up to about 3% taller, and shrink back on Earth.",
  "Your spine is like a stack of sponges: squeezed shorter by day, back to full height by morning.",
  ["https://doi.org/10.1097/00007632-198503000-00011", "https://doi.org/10.1111/j.1442-200x.2005.02144.x", "https://doi.org/10.1097/00007632-199404150-00012",
   "https://www.space.com/19116-astronauts-taller-space-spines.html", "https://doi.org/10.1097/brs.0000000000001873"])

q("f-005", "life", "goldfish_memory_myth", 3,
  "People say a goldfish only remembers things for 3 seconds. In experiments, how long have goldfish remembered something they learned?",
  ["About 3 seconds", "About 1 minute", "For a month or more", "They can't learn anything"], 2,
  {0: "That's the myth. Scientists have trained goldfish and tested them much later.",
   1: "Still far too short: trained goldfish still remembered their lesson a month later.",
   3: "Goldfish can learn tricks, like swimming over a barrier when a light comes on, or pressing a lever for food at the right time of day."},
  "In a lab experiment, goldfish learned to swim over a little barrier whenever a light came on. After a month-long break, they still remembered how. Goldfish can also learn to press a lever for food at the same time each day.",
  "Don't trust a 'fact' just because everyone repeats it: test it, like scientists did with goldfish.",
  ["https://web.archive.org/web/2/https://deepblue.lib.umich.edu/bitstream/2027.42/33473/1/0000878.pdf", "https://researchportal.plymouth.ac.uk/en/publications/temporal-discrimination-learning-of-operant-feeding-in-goldfish-c/"])

out = {"title": "Fun science facts (guess first)", "format": 1, "seed_key": "science_fun_facts", "questions": Q}
Path(__file__).with_name("science_fun_facts.json").write_text(json.dumps(out, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(len(Q), "questions")
