#!/usr/bin/env python3
"""Writes banks/math_fun_facts.json: "guess first" surprising-math questions for the Fun Math series (math-fun-short skill).
Same question schema as vnt priv/quiz_banks (see build_science_fun_facts.py). Every number is recomputed by
math_fun_facts_verify.py; a real-world number (Earth's size, ...) also needs a fetched source in metadata.sources.
Paper folding to the Moon is already science_fun_facts:f-003, so it is not repeated here."""
import json
from pathlib import Path

Q = []
def q(id, topic, concept, difficulty, prompt, choices, correct, notes, explanation, key_idea, sources=(), assumptions=()):
    Q.append({"id": id, "type": "single_select", "difficulty": difficulty, "prompt": prompt, "choices": choices,
              "correct_index": correct, "choice_notes": {str(k): v for k, v in notes.items()},
              "explanation": explanation, "key_idea": key_idea,
              "metadata": {"subject": "math", "topic": topic, "series": "fun_math", "concept": concept,
                           "assumptions": list(assumptions), "sources": list(sources)}})

q("m-001", "probability", "birthday_paradox", 3,
  "How many people do you need in a room for a better than 50% chance that two of them share a birthday?",
  ["23", "57", "183", "366"], 0,
  {1: "57 people is far past 50%: the chance of a shared birthday is already about 99%.",
   2: "183 is half of 365. It feels right, but it counts days, not PAIRS of people.",
   3: "With 366 people a match is certain (leaving out Feb 29, there are only 365 birthdays to go around), but you need far fewer for 50%."},
  "What matters is the number of pairs. 23 people make 23 × 22 ÷ 2 = 253 pairs, and each pair is one more chance to match. "
  "The chance that all 23 birthdays are different is 365/365 × 364/365 × … × 343/365, about 49.3%, so the chance of a shared "
  "birthday is about 50.7%. With 57 people it is about 99%.",
  "Count pairs, not people: 23 people already make 253 pairs.",
  ["https://en.wikipedia.org/wiki/Birthday_problem"],
  ["365 equally likely birthdays, ignoring Feb 29 (real birthdays are a little uneven, which only makes a match more likely)"])

q("m-002", "geometry", "rope_around_earth", 4,
  "A rope fits snugly around the Earth's equator, about 40,000 km. Add just 1 meter to the rope and lift it evenly all the way around. How big is the gap under it?",
  ["Thinner than a hair", "About 1 millimeter", "About 16 centimeters", "About 1 meter"], 2,
  {0: "1 meter spread over 40,000 km feels like nothing, but the gap doesn't depend on the Earth's size at all.",
   1: "Same trap: the extra meter isn't spread thin. Every meter of circumference adds the same radius, on any circle.",
   3: "The gap is the extra radius, and a circle's radius grows by only 1/(2π) of the extra circumference: about 0.16 m."},
  "Circumference = 2π × radius, so adding 1 m to the circumference adds 1 ÷ (2π) ≈ 0.159 m to the radius, about 16 cm. "
  "The Earth's size cancels out: a rope around a basketball, plus 1 m, also gets a gap of about 16 cm.",
  "Add 1 m around ANY circle, from a basketball to the Earth, and the gap is the same 16 cm.",
  ["https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html"],
  ["thought experiment: a perfectly round Earth and a rope lifted evenly", "equatorial radius 6378.137 km (NASA)"])

q("m-003", "number_sense", "trick_1089", 3,
  "Pick a 3-digit number whose first and last digits differ by at least 2 (like 721). Reverse it and subtract the smaller from the bigger. Reverse the answer and ADD. What do you get?",
  ["It depends on your number", "1089", "999", "0"], 1,
  {0: "Try a few: 721, 532, 940. Every allowed start ends at the same number.",
   2: "Close, but the last step adds a reversed number: 1089 every time.",
   3: "You never subtract a number from itself: the first and last digits differ, so the difference isn't 0."},
  "721 − 127 = 594, and 594 + 495 = 1089. The difference of a number and its reverse is always 99 × (first digit − last digit), "
  "so it is always one of 198, 297, 396, 495, 594, 693, 792, 891. Each of these has a middle digit of 9 and outer digits adding "
  "to 9, so adding its reverse always gives 1089.",
  "Reversing and subtracting always lands on a multiple of 99, which is why the trick can't miss.",
  ["https://en.wikipedia.org/wiki/1089_(number)"],
  ["first and last digits differ by at least 2 (differ by 1 gives 99, a 2-digit number)"])

q("m-004", "exponents", "doubling_penny", 3,
  "Which is worth more: $1,000,000 right now, or 1 penny that doubles every day for 30 days?",
  ["$1,000,000 right now", "The doubling penny", "About the same"], 1,
  {0: "After 20 days the penny is only about $5,243, so the million looks safe... but doubling speeds up.",
   2: "Not even close: on day 30 the penny is worth more than 5 times the million."},
  "Day 1: 1¢, day 2: 2¢, day 3: 4¢ … On day 30 it is 2^29 cents = $5,368,709.12, over $5.3 million. "
  "Day 20 is only $5,242.88, so almost all of the money comes in the last 10 days: each new day is worth more than "
  "all the days before it put together.",
  "Doubling looks slow, then explodes: the last day is worth more than all the others combined.",
  [], ["day 1 = 1 penny; 'day 30' = the penny's value on the 30th day"])

q("m-005", "geometry", "tennis_ball_can", 3,
  "A can holds 3 tennis balls stacked snugly. Which is longer: the can's height, or the distance around the can?",
  ["The height", "The distance around", "They're equal"], 1,
  {0: "It looks taller than it is wide, but going around is π times the width.",
   2: "Height is 3 ball widths, and the distance around is π ≈ 3.14 ball widths, so they're close but not equal."},
  "If one ball is d wide, the snug can is 3d tall. The distance around it is π × d ≈ 3.14d. Since π > 3, going around the can "
  "is a little longer than its height. Try it with a string at home.",
  "π is a bit more than 3, so the way around a can of 3 balls beats its height.",
  [], ["an ideal snug can: height = 3 ball diameters, width = 1 ball diameter (real cans have extra headroom and wall thickness)"])

q("m-006", "geometry", "pizza_area", 3,
  "Same price, same thickness: which gives you more pizza, one 18-inch pizza or two 12-inch pizzas?",
  ["Two 12-inch pizzas", "One 18-inch pizza", "Exactly the same"], 1,
  {0: "Two pizzas feel like more, and 12 + 12 = 24 > 18. But area grows with the square of the size.",
   2: "Area is π × radius²: 254 square inches against 226."},
  "Pizza sizes are diameters. One 18-inch pizza: π × 9² ≈ 254 square inches. Two 12-inch pizzas: 2 × π × 6² ≈ 226 square inches. "
  "The one big pizza has 12.5% more (81π against 72π). Area grows with the square: an 18-inch pizza is more than 2 times a 12-inch one.",
  "Area grows with the square of the size, so one bigger pizza can beat two smaller ones.",
  [], ["round pizzas, sizes are diameters, same thickness"])

q("m-007", "counting", "deck_orders", 3,
  "How many different orders can a deck of 52 playing cards be shuffled into?",
  ["About 2,700", "About 1 trillion", "More than 8 followed by 67 zeros"], 2,
  {0: "That would be 52 × 52: but each position has fewer choices left, and you MULTIPLY all 52 of them.",
   1: "1 trillion is only 13 digits. 52 × 51 × 50 × … × 1 has 68 digits."},
  "The first card can be any of 52, the next any of the 51 left, then 50 … so there are 52 × 51 × … × 1 = 52! orders, "
  "about 8.07 × 10^67. That is so many that a well-shuffled deck is almost surely in an order no deck has ever been in before.",
  "52! is so huge that your shuffle is almost certainly brand new in history.",
  ["https://en.wikipedia.org/wiki/Factorial"],
  ["'almost surely new' = even 10^20 shuffles in all of history would be a vanishing fraction of 8 × 10^67"])

q("m-008", "number_sense", "kaprekar_6174", 4,
  "Take any 4-digit number whose digits aren't all the same. Sort its digits biggest-first and smallest-first, subtract, and repeat with the answer. Where do you end up?",
  ["It depends on your number", "0", "6174", "9999"], 2,
  {0: "Try a few: every allowed start lands on the same number, in at most 7 steps.",
   1: "You only reach 0 when all 4 digits are the same, which the rule leaves out.",
   3: "The difference of two 4-digit numbers is always less than 9999, and it settles on 6174."},
  "Example: 3524 → 5432 − 2345 = 3087 → 8730 − 0378 = 8352 → 8532 − 2358 = 6174 → 7641 − 1467 = 6174, stuck forever. "
  "Every 4-digit start (digits not all the same, keeping leading zeros like 0378) reaches 6174 in at most 7 steps. "
  "It's called Kaprekar's constant.",
  "Sort, subtract, repeat: every 4-digit number falls into 6174.",
  ["https://en.wikipedia.org/wiki/6174"], ["keep leading zeros: 999 counts as 0999"])

q("m-009", "number_sense", "point_nine_repeating", 3,
  "0.999… has 9s that never end. Is it a tiny bit less than 1, or exactly equal to 1?",
  ["Less than 1", "Exactly 1"], 1,
  {0: "It feels like it is always a tiny bit short, but the gap would be 0.000…1, and the 0s never end, so there is no "
      "last place to put that 1. For n nines the gap is 1/10^n, which shrinks below any positive number: the gap is 0."},
  "Call the number x = 0.999…. Then 10x = 9.999…: every 9 moves one place left, and because the 9s never end, every 9 "
  "after the point still has a partner. Subtract: 10x − x = 9.999… − 0.999… = 9, so 9x = 9 and x = 1. "
  "Check another way: 1/3 = 0.333…, and 3 × 1/3 = 1 while 3 × 0.333… = 0.999…. And no number fits between 0.999… and 1: "
  "two different numbers always have their average between them. The same goes for any decimal that stops: 0.5 = 0.4999….",
  "10x − x = 9: the endless 9s cancel, so 0.999… is exactly 1.",
  [],
  ["the 9s go on forever (0.999 with three 9s, or any fixed number of 9s, IS less than 1)"])

q("m-010", "geometry", "chaos_game", 4,
  "Draw a triangle and start at any point inside it. Roll a die to pick one of the 3 corners, jump exactly halfway to it, and leave a dot. "
  "After 10,000 jumps, what do the dots look like?",
  ["A random cloud", "A solid triangle", "Three clumps", "A triangle full of holes"], 3,
  {0: "The corner is random, but the jump is not: halfway to a corner always lands in that corner's half-size copy.",
   1: "The three half-size copies cover only 3/4 of the triangle. The upside-down one in the middle stays empty.",
   2: "Each corner's copy touches the other two at the midpoints of the sides, and each copy has its own three copies inside."},
  "Jumping halfway to a corner shrinks the whole triangle to half size, into that corner. Three corners give three half-size copies, "
  "and none of them covers the middle. The next jump copies that hole into every corner, and so on: 3 triangles, 9, 27, 81 … "
  "This is the Sierpinski triangle. Four other rules of the same kind (shrink, turn, slide) draw the Barnsley fern.",
  "Halfway to a corner = a half-size copy of everything in that corner. Three copies leave the middle empty, at every size.",
  ["https://en.wikipedia.org/wiki/Chaos_game", "https://en.wikipedia.org/wiki/Iterated_function_system", "https://en.wikipedia.org/wiki/Barnsley_fern"],
  ["each corner equally likely", "a start dot in a hole is not on the pattern, but each jump at least halves its distance to it"])

q("m-011", "number_sense", "snail_in_well", 3,
  "A snail is at the bottom of a 10-foot well. Each day it climbs 3 feet, and each night it slips back 2 feet. On which day does it get out?",
  ["Day 4", "Day 8", "Day 10"], 1,
  {0: "That forgets the nights: 3 + 3 + 3 + 3 = 12 feet, but the snail slips back 2 feet after each of the first days.",
   2: "3 up and 2 down is 1 foot a day, but on the last day the snail is already out before night comes."},
  "After each day and night the snail is 1 foot higher, so after 7 nights it is at 7 feet. On day 8 it climbs 3 more feet, "
  "reaches 10 feet and is out, so it never slips back. In a 100-foot well it gets out on day 98, not day 100.",
  "The last climb has no night after it: stop 3 feet early and count the days to there, then add one.",
  [], ["the snail starts at the bottom on the morning of day 1", "at the top it is out and doesn't slip back",
       "same puzzle as case 1 of the Vantee detective game (vnt priv/static/detective_game/cases.js, CASES.snail)"])

out = {"title": "Fun math facts (guess first)", "format": 1, "seed_key": "math_fun_facts", "questions": Q}
Path(__file__).with_name("math_fun_facts.json").write_text(json.dumps(out, indent=2, sort_keys=True, ensure_ascii=False) + "\n")
print(len(Q), "questions")
