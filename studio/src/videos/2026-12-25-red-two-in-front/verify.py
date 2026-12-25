"""Checks every number in narration.json / brief.md for amc_practice_amc10_counting_template:c1-798."""
import json
from fractions import Fraction as F
from itertools import permutations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def orders(r, b):
    return sorted(set(permutations("R" * r + "B" * b)))


def leads(o):
    out = [0]
    for c in o:
        out.append(out[-1] + (1 if c == "R" else -1))
    return out


def first(o, k):
    """Draw number of the first moment the lead is k (None = never)."""
    ls = leads(o)
    return ls.index(k) if k in ls else None


def flip(o, k):
    n = first(o, k)
    return o[:n] + tuple("B" if c == "R" else "R" for c in o[n:])


def s(*words):
    return {tuple(w) for w in words}


# Main question, brute force. All 6! draws of distinct marbles, then color orders.
raw = list(permutations([("R", i) for i in range(3)] + [("B", i) for i in range(3)]))
assert F(sum(first([c for c, _ in p], 2) is not None for p in raw), len(raw)) == F(3, 10)
al = orders(3, 3)
good = [o for o in al if first(o, 2)]
assert len(al) == comb(6, 3) == 6 * 5 * 4 // (3 * 2 * 1) == 20
assert len(good) == 6 and F(6, 20) == F(3, 10)

# Bank answer.
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c1-798":
                return x
            x = list(x.values())
        if isinstance(x, list):
            return next((r for r in map(find, x) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["correct_index"] == 2 and "{3}{10}" in q["choices"][2]

# Solution 1: first moment is draw 2 or 4.
assert all(l % 2 == i % 2 for o in al for i, l in enumerate(leads(o)))
assert {o for o in good if first(o, 2) == 2} == s("RRRBBB", "RRBRBB", "RRBBRB", "RRBBBR")
assert {o for o in good if first(o, 2) == 4} == s("RBRRBB", "BRRRBB")

# Solution 2: two draws at a time.
rr = F(3, 6) * F(2, 5)
mixed = 1 - rr - rr
assert (rr, mixed) == (F(1, 5), F(3, 5))
assert F(sum(set(o[:2]) == {"R", "B"} for o in al), 20) == mixed
assert F(2, 4) * F(1, 3) == F(1, 6) and mixed * F(1, 6) == F(1, 10)
assert rr + F(1, 10) == F(3, 10)
assert max(max(leads(o)) for o in al if o[:2] == ("B", "B")) == 1  # blue, blue: never two ahead

# Solution 3: flipping the rest is one to one onto the orders of 5 red + 1 blue.
five = orders(5, 1)
assert sorted(flip(o, 2) for o in good) == five and len(five) == 6
assert all(leads(o)[-1] == 4 and flip(flip(o, 2), 2) == o for o in five + good if first(o, 2) and o.count("R") == 5)
PAIRS = {"BRRRBB": "BRRRRR", "RBRRBB": "RBRRRR", "RRRBBB": "RRBRRR",
         "RRBRBB": "RRRBRR", "RRBBRB": "RRRRBR", "RRBBBR": "RRRRRB"}
assert all("".join(flip(tuple(a), 2)) == b for a, b in PAIRS.items())
assert [b.index("B") for b in PAIRS.values()] == list(range(6))

# Traps.
assert F(4, 20) == F(1, 5)                    # A: only red, red first
assert F(5, 20) == F(1, 4)                    # B: one good order missed
three_of_four = [o for o in al if o[:4].count("R") == 3]
assert len(three_of_four) == 4 and F(4 + 4, 20) == F(2, 5)      # D: two orders counted twice
assert {o for o in three_of_four if o[:2] == ("R", "R")} == s("RRRBBB", "RRBRBB")
blue = [o for o in al if first(o, -2)]
assert len(blue) == 6 and not set(blue) & set(good) and 20 - 6 - 6 == 8  # E: 8 orders with no breakaway
assert set(leads(tuple("RBRBRB"))) == {0, 1}

# Variant: 4 red + 4 blue, red three ahead at some point.
va = orders(4, 4)
vg = [o for o in va if first(o, 3)]
assert len(va) == comb(8, 4) == 8 * 7 * 6 * 5 // (4 * 3 * 2 * 1) == 70
assert len(vg) == 8 and F(8, 70) == F(4, 35)
assert sorted(flip(o, 3) for o in vg) == orders(7, 1)
assert sum(first(o, 3) == 3 for o in vg) == 5 and sum(first(o, 3) == 5 for o in vg) == 3
assert "".join(flip(tuple("RRRBRBBB"), 3)) == "RRRRBRRR"

# Contract.
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, (len(lines), max(lines, key=len))
assert sum("Vantee" in l for l in lines) == 1
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question" in meta["description"]
print("all checks passed:", len(lines), "lines, answer 3/10, variant 4/35")
