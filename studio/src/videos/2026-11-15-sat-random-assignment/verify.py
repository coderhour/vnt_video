"""Verify the SAT random-sampling / random-assignment video (run: python3 verify.py).

The question is about study design, so "solving" it = encoding the two rules and running every claim through them:
  1. A result can reach only the population the sample was drawn AT RANDOM from (else: only the people studied).
  2. A cause claim needs the treatment to be RANDOMLY ASSIGNED (else: only a link / association).
Then every number said in the script is checked, plus a shuffle simulation of random assignment.
"""
import json
import random
from fractions import Fraction as F
from math import comb
from pathlib import Path

q = json.loads((Path(__file__).parent / "question.json").read_text())

# Populations, nested: the people studied ⊂ the population sampled from ⊂ the country.
NEST = {"study": 0, "camp": 1, "library": 1, "country": 2}


def reach(random_sample, sampled_from):
    """How far the result can be extended."""
    return sampled_from if random_sample else "study"


def supports(claim, study):
    scope, kind = claim
    r = reach(study["random_sample"], study["sampled_from"])
    if NEST[scope] > NEST[r]:
        return False                      # rule 1: claim reaches outside the sampled population
    if kind == "cause" and not study["random_assign"]:
        return False                      # rule 2: cause needs random assignment
    return True


# ---------------- Main question ----------------
camp = {"random_sample": True, "sampled_from": "camp", "random_assign": True}
claims = [
    ("camp", "cause"),     # A: for campers at this camp, the routine likely lowers injuries
    ("camp", "link"),      # B: the result likely applies to all 1,500 campers
    ("country", "cause"),  # C: athletes of every age in the country
    ("study", "cause"),    # D: difference not likely due only to which campers ended up in each group (= not chance)
]
not_supported = [i for i, c in enumerate(claims) if not supports(c, camp)]
assert not_supported == [2] == [q["correct_index"]], not_supported
# Solution 1, per claim: C fails rule 1 only (its cause part is fine)
assert NEST["country"] > NEST[reach(True, "camp")] and camp["random_assign"]
# Trap check: without random assignment, A and D would fail too (so random assignment is what backs them)
no_assign = dict(camp, random_assign=False)
assert [i for i, c in enumerate(claims) if not supports(c, no_assign)] == [0, 2, 3]
# without the random sample, B and A (camp-wide) would fail: the random sample is what backs B
no_sample = dict(camp, random_sample=False)
assert [i for i, c in enumerate(claims) if not supports(c, no_sample)] == [0, 1, 2]

# Solution 2: the 2x2 grid (rows: random sample yes/no; columns: random assignment yes/no)
grid = {}
for rs in (True, False):
    for ra in (True, False):
        s = {"random_sample": rs, "sampled_from": "camp", "random_assign": ra}
        grid[(rs, ra)] = (supports(("camp", "cause"), s), supports(("camp", "link"), s),
                          supports(("study", "cause"), s), supports(("study", "link"), s))
assert grid[(True, True)] == (True, True, True, True)      # top left: cause, for the whole camp
assert grid[(True, False)] == (False, True, False, True)   # top right: link for the whole group, not a cause
assert grid[(False, True)] == (False, False, True, True)   # bottom left: cause, only for the people studied
assert grid[(False, False)] == (False, False, False, True)  # bottom right: just a link, people studied only
# even the best box stops at the camp's edge
assert not supports(("country", "link"), camp) and not supports(("country", "cause"), camp)

# Numbers in the prompt
assert 200 < 1500 and F(200, 1500) == F(2, 15)
assert 200 // 2 == 100 and 100 + 100 == 200

# Random-assignment shuffle (sol1, "imagine 40 of the 200 get hurt easily")
N, K, n = 200, 40, 100
p = lambda x: F(comb(K, x) * comb(N - K, n - x), comb(N, n))  # exact hypergeometric
assert sum(p(x) for x in range(K + 1)) == 1
in_14_26 = sum(p(x) for x in range(14, 27))   # X in 14..26  <=>  40-X in 14..26 too
assert all(14 <= K - x <= 26 for x in range(14, 27))
assert F(97, 100) < in_14_26 < F(99, 100)      # "about ninety-eight shuffles out of a hundred"  (0.9792)
assert round(float(in_14_26) * 100) == 98
lopsided = sum(p(x) for x in range(0, 11)) + sum(p(x) for x in range(30, 41))   # 10/30 split or worse
assert lopsided < F(1, 1000)                   # "less than once in a thousand shuffles"  (0.00065)
# seeded Monte Carlo of the same shuffle (deterministic)
rng = random.Random(5934)
campers = [1] * K + [0] * (N - K)
T = 20000
hits = lop = 0
for _ in range(T):
    rng.shuffle(campers)
    x = sum(campers[:n])
    hits += 14 <= x <= 26
    lop += x <= 10 or x >= 30
assert 0.97 < hits / T < 0.99 and lop / T < 0.002
print(f"shuffle: P(14..26) = {float(in_14_26):.4f} (sim {hits / T:.4f}), P(10/30 or worse) = {float(lopsided):.5f} (sim {lop / T:.5f})")

# ---------------- Variant ----------------
# A library picked 120 of its 3,000 members at random; each member CHOSE whether to join a reading club;
# club members read more books. Which claim CAN be supported?
library = {"random_sample": True, "sampled_from": "library", "random_assign": False}
v_claims = [
    ("library", "cause"),  # A: joining the club causes more reading
    ("library", "link"),   # B: among all 3,000 members, club members likely read more
    ("country", "link"),   # C: the same is true at every library in the country
    ("study", "cause"),    # D: the gap is not likely due to who chose to join (= rules out self-selection)
]
v_supported = [i for i, c in enumerate(v_claims) if supports(c, library)]
assert v_supported == [1], v_supported                     # answer B
assert grid[(True, False)][1] and not grid[(True, False)][0]  # B = the top-right box: link for the whole group
assert 120 < 3000
# self-selection: the club does NOTHING, yet club members read more, because eager readers join more often
rng = random.Random(120)
gaps = []
for _ in range(2000):
    club, rest = [], []
    for _ in range(120):
        eager = rng.random() < 0.5
        books = rng.gauss(10 if eager else 4, 2)          # club has zero effect on books
        (club if rng.random() < (0.7 if eager else 0.2) else rest).append(books)
    if club and rest:
        gaps.append(sum(club) / len(club) - sum(rest) / len(rest))
assert sum(g > 0 for g in gaps) / len(gaps) > 0.99          # a gap appears with no cause at all
print("all checks pass")
