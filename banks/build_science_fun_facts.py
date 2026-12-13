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
  "In a lab experiment (Agranoff and colleagues, 1966), goldfish learned to swim over a little barrier whenever a light came on, to avoid an electric shock. After a break of an hour, a day, a week or even a month, they still remembered how. In another study (Gee and colleagues, 1994), goldfish learned to press a lever for food, and to expect it during a one-hour window at the same time each day.",
  "Don't trust a 'fact' just because everyone repeats it: test it, like scientists did with goldfish.",
  ["https://web.archive.org/web/2/https://deepblue.lib.umich.edu/bitstream/2027.42/33473/1/0000878.pdf", "https://researchportal.plymouth.ac.uk/en/publications/temporal-discrimination-learning-of-operant-feeding-in-goldfish-c/"])

q("f-006", "life", "octopus_three_hearts", 3,
  "How many hearts does an octopus have?",
  ["1", "2", "3", "8"], 2,
  {0: "Like us, you'd think one is enough. But an octopus has extra hearts just for its gills.",
   1: "Close: two of its hearts pump blood through the two gills, but there's one more.",
   3: "Eight arms, but not eight hearts: one heart per arm is a guess from the arms, not how octopuses are built."},
  "An octopus has three hearts. Two small ones each pump blood through one of the two gills, where the blood picks up oxygen. The third heart pumps that blood to the rest of the body. Its blood carries oxygen with a copper-based protein (hemocyanin). When an octopus jet-swims, its heartbeat stops for a moment.",
  "Two hearts for the gills, one for the body: three hearts in all.",
  ["https://www.livescience.com/how-many-hearts-does-an-octopus-have", "https://doi.org/10.1242/jeb.131.1.175"])

q("f-007", "physical", "lightning_hotter_than_sun", 3,
  "Which one is the hottest?",
  ["Lava from a volcano", "The surface of the Sun", "A lightning bolt"], 2,
  {0: "Lava is hot (Hawaii's Kilauea erupts at about 2,140 °F, 1,170 °C), but it's the coolest of the three.",
   1: "The Sun's surface is about 10,000 °F (5,500 °C). A lightning bolt heats the air around it to about 5 times that."},
  "As lightning passes through air, it can heat the air to about 50,000 °F (about 28,000 °C): about 5 times hotter than the surface of the Sun, which is about 10,000 °F (5,500 °C). Lava from Hawaii's Kilauea erupts at about 2,140 °F (1,170 °C). The sound of thunder travels about a mile every 5 seconds.",
  "For a split second, a lightning bolt is about 5 times hotter than the surface of the Sun.",
  ["https://www.weather.gov/safety/lightning-science-overview", "https://science.nasa.gov/sun/facts/",
   "https://www.usgs.gov/faqs/how-hot-hawaiian-volcano"], ["the Sun's surface = the photosphere; its core is much hotter"])

q("f-008", "life", "banana_is_a_berry", 3,
  "Botanists (plant scientists) have their own rule for what counts as a berry. Which one of these do they call a berry?",
  ["Strawberry", "Raspberry", "Banana", "Blackberry"], 2,
  {0: "The juicy red part of a strawberry grows from the base of the flower, not its ovary, and the 'seeds' on the outside are each a tiny fruit. Not a berry, to a botanist.",
   1: "A raspberry is an aggregate fruit: a cluster of many tiny fruits, not one berry.",
   3: "Like the raspberry, a blackberry is an aggregate fruit, not a true berry."},
  "To a botanist, a berry is a fleshy fruit whose seeds and pulp develop from the ovary of a flower. A banana fits: its soft flesh grows from the flower's ovary (even seedless supermarket bananas count, like seedless grapes). A strawberry's red part grows from the receptacle (the base of the flower), and each 'seed' on the outside is really a tiny dry fruit with one seed inside. Raspberries and blackberries are aggregate fruits. Pumpkins and oranges are berries too.",
  "A berry's seeds and pulp come from the flower's ovary, so bananas are berries and strawberries aren't.",
  ["https://www.lsop.colostate.edu/?p=4277", "https://www.mcgill.ca/oss/node/6843"], ["the botanical definition, not the everyday word"])

q("f-009", "earth", "sunlight_travel_time", 3,
  "Light is the fastest thing in the universe. How long does light from the Sun take to reach Earth?",
  ["It arrives instantly", "About 8 seconds", "About 8 minutes", "About 8 hours"], 2,
  {0: "Light is very fast, but not instant: it still needs time to cross the 150 million km to Earth.",
   1: "8 seconds would get light only about 2.4 million km, a tiny part of the way.",
   3: "Far too long: in 8 hours light could go about 58 times the distance from the Sun to Earth."},
  "The Sun is about 150 million km (93 million miles) away. Even so fast, light takes about 8 minutes and 20 seconds to reach us: you always see the Sun as it was about 8 minutes ago. Moonlight is only about 1.3 seconds old when it reaches your eyes.",
  "Even light takes time: sunlight is about 8 minutes old when it reaches you.",
  ["https://spaceplace.nasa.gov/all-about-the-sun", "https://science.nasa.gov/mission/webb/science-overview/science-explainers/how-does-webb-see-back-in-time"],
  ["average Sun-Earth distance"])

q("f-010", "earth", "venus_day_longer_than_year", 3,
  "Venus spins very slowly. How long does it take Venus to turn around once on its axis?",
  ["Less than one Earth day", "About one Earth week", "About one Earth month", "Longer than a whole Venus year"], 3,
  {0: "Earth spins once in about a day, so it feels like every planet should. Venus spins far more slowly.",
   1: "Much too short: one spin takes Venus about 243 Earth days.",
   2: "Still much too short: one spin takes about 243 Earth days, about 8 Earth months."},
  "Venus takes about 243 Earth days to spin around once, but only about 225 Earth days to go around the Sun. So one spin of Venus (its 'day') is longer than its year. Venus also spins backwards compared to Earth, so on Venus the Sun would rise in the west and set in the east. (Because of the backwards spin, sunrise to the next sunrise takes about 117 Earth days.)",
  "On Venus, one spin takes longer than one trip around the Sun.",
  ["https://science.nasa.gov/venus/facts/", "https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html"],
  ["one spin = rotation period (about 243 days); sunrise to sunrise is about 117 days, so never call the spin 'a day'"])

q("f-011", "earth", "tallest_mountain_base_to_peak", 3,
  "Measured from its base to its peak, which mountain is the tallest on Earth?",
  ["Mount Everest", "K2", "Mauna Kea", "Kilimanjaro"], 2,
  {0: "Everest's peak is the highest point above sea level (8,848 m), but even measured all the way from sea level it's shorter than Mauna Kea measured from its base.",
   1: "K2 is famous and very high, but NOAA names Mauna Kea as the tallest mountain from base to peak.",
   3: "Kilimanjaro is a famous giant, but NOAA names Mauna Kea as the tallest mountain from base to peak."},
  "Everest's summit, 8,848 m (29,029 ft) above sea level, is the highest point above sea level. But Mauna Kea, a volcano in Hawaii, starts deep under the Pacific Ocean: from base to peak it rises more than 10,210 m (33,500 ft), even though only 4,207 m of it is above sea level. Even counted from sea level, Everest is shorter than that. (The peak of Chimborazo in Ecuador is more than 2,000 m farther from Earth's center than Everest's peak.)",
  "Most of the tallest mountain on Earth is hidden under the sea.",
  ["https://oceanservice.noaa.gov/facts/highestpoint.html", "https://www.usgs.gov/volcanoes/mauna-kea"],
  ["'tallest' = base to peak; 'highest' = above sea level"])

q("f-012", "physical", "sound_speed_media", 3,
  "Sound can travel through air, through water and through steel. In which one does it travel FASTEST?",
  ["Air", "Water", "Steel"], 2,
  {0: "Air feels light and empty, so it seems like sound should zip through it, but air is the slowest of the three: about 343 m/s at 20 °C.",
   1: "Water is about 4 times faster than air (about 1,480 m/s), but steel is faster still."},
  "Sound is a vibration passed from particle to particle. In air at 20 °C it goes about 343 m/s, in fresh water about 1,480 m/s, and in steel about 5,960 m/s: about 17 times faster than in air. How fast it goes depends on how stiff the material is and how dense it is, and stiff solids like steel pass the push along fastest. Sound is also a little faster in warm air than in cold air (331 m/s at 0 °C).",
  "Sound travels fastest through stiff solids: about 17 times faster in steel than in air.",
  ["https://openstax.org/books/university-physics-volume-1/pages/17-2-speed-of-sound",
   "https://hyperphysics.gsu.edu/hbase/Sound/souspe2.html"],
  ["air at 20 °C, fresh water at 20 °C, longitudinal waves in steel (table values)"])

q("f-013", "life", "baby_bones_fuse", 3,
  "Who has more bones: a newborn baby or a typical grown-up?",
  ["The newborn baby", "The grown-up", "Exactly the same number"], 0,
  {1: "Grown-ups are bigger, but bigger bones aren't more bones: many of a baby's bones fuse together as it grows.",
   2: "Bones grow, but they also join: most grown-ups end up with 206, fewer than a newborn."},
  "A newborn has about 275 to 300 bones; most grown-ups have 206. Many baby bones start as soft, rubbery cartilage, and as a child grows, many of them fuse together and harden. The skull is a good example: a baby's skull bones have soft spots (fontanelles) between them, which close in the first year or two. Some bones keep fusing until puberty, and the collarbone isn't fully formed until the early to mid twenties.",
  "You had more bones the day you were born than you'll ever have again: many of them fuse as you grow.",
  ["https://health.clevelandclinic.org/how-many-bones-does-a-baby-have", "https://healthline.com/health/how-many-bones-does-a-baby-have",
   "https://www.popsci.com/story/health/bones-human-skeleton/"],
  ["counts vary from person to person; 'most adults' have 206"])

q("f-014", "life", "wombat_cube_poop", 3,
  "One animal is famous for its cube-shaped poop. Which one?",
  ["Koala", "Kangaroo", "Wombat", "Platypus"], 2,
  {0: "Koalas are Australian like wombats, but only wombats' poop comes out shaped like cubes.",
   1: "Another Australian guess, but only wombats' poop comes out shaped like cubes.",
   3: "The platypus is another Australian animal, but only wombats' poop comes out shaped like cubes."},
  "Wombats, Australian burrowing marsupials, leave cube-shaped poop. The cubes form inside the last part of the intestine, not at the end: scientists found its wall has stiff and stretchy regions, and as the intestine squeezes, the stiff parts move faster and press corners into the poop. Scientists think cubes stack better and don't roll away, handy because wombats leave their droppings on rocks and logs to mark their territory. The team that studied it won the 2019 Ig Nobel Prize in Physics.",
  "Wombat cubes are shaped inside the gut by a wall with stiff and stretchy stripes.",
  ["https://www.snexplores.org/article/how-wombats-make-their-unique-cube-shaped-poop", "https://doi.org/10.1039/d0sm01230k",
   "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=wombat%20feces%20stiffness&format=json&resultType=core",
   "https://en.wikipedia.org/wiki/Wombat", "https://improbable.com/ig/winners/", "https://australian.museum/learn/animals/mammals/common-wombat/"],
  ["why the cube shape helps is a suggestion, not proven"])

out = {"title":"Fun science facts (guess first)", "format": 1, "seed_key": "science_fun_facts", "questions": Q}
Path(__file__).with_name("science_fun_facts.json").write_text(json.dumps(out, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(len(Q), "questions")
