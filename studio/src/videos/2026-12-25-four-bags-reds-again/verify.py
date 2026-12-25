"""Checks for amc_practice_amc10_counting_template:c3-008 and the video's variant. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import combinations, permutations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
QID = "amc_practice_amc10_counting_template:c3-008"


def play(bags, size, clue):
    """List every equally likely story: bag, `clue` draws with replacement, then a pair without."""
    fit, stories, good = [], 0, []
    for k in bags:
        red = lambda m: m < k
        ways = [w for w in product(range(size), repeat=clue) if all(map(red, w))]
        pairs = list(combinations(range(size), 2))
        fit.append(len(ways))
        stories += len(ways) * len(pairs)
        good.append(sum(all(map(red, p)) for _ in ways for p in pairs))
    return fit, stories, good


B = (1, 2, 3, 4)
fit, stories, good = play(B, 4, 2)
assert fit == [1, 4, 9, 16] and sum(fit) == 30 and stories == 180
assert good == [0, 4, 27, 96] and sum(good) == 127
ans = F(127, 180)
assert F(sum(good), stories) == ans

# Independent check: ordered draws, all four of them.
seen = both = F(0)
for k in B:
    for a, b in product(range(4), repeat=2):
        for c, d in permutations(range(4), 2):
            p = F(1, 4) * F(1, 16) * F(1, 12)
            if a < k and b < k:
                seen += p
                both += p * (c < k and d < k)
assert both / seen == ans

# Solution 2: weigh the bags
pair = [F(k * (k - 1), 12) for k in B]
assert pair == [0, F(1, 6), F(3, 6), 1]
assert [F(k, 4) ** 2 for k in B] == [F(1, 16), F(4, 16), F(9, 16), 1]
parts = [F(k * k, 30) * p for k, p in zip(B, pair)]
assert parts == [0, F(4, 180), F(27, 180), F(96, 180)] and sum(parts) == ans

# Wrong choices
A = sum(pair) / 4
assert A == F(0 + 1 + 3 + 6, 24) == F(5, 12)
Bch = sum(k * p for k, p in zip(B, pair)) / 10
assert Bch == F(0 + 2 + 9 + 24, 60) == F(35, 60) == F(7, 12)
Cch = F(127 - 4, 180)
assert Cch == F(123, 180) == F(41, 60)
E = sum(F(k * k, 30) * F(k, 4) ** 2 for k in B)
assert E == F(1 + 16 + 81 + 256, 480) == F(354, 480) == F(59, 80)
assert F(9, 16) > F(3, 6)  # putting marbles back makes a second red easier in bag 3

# Variant: three bags of 3 marbles, ONE red seen (put back), then a pair
vfit, vst, vgood = play((1, 2, 3), 3, 1)
assert vfit == [1, 2, 3] and vst == 18 and vgood == [0, 2, 9]
assert F(sum(vgood), vst) == F(11, 18)

# Bank
bank = next(p / "vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json" for p in HERE.parents
            if (p / "vnt/priv/quiz_banks").is_dir())


def walk(o):
    if isinstance(o, dict):
        if o.get("id") == "c3-008" and "prompt" in o:
            yield o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            yield from walk(v)


q = next(walk(json.loads(bank.read_text())))
assert q["correct_index"] == 3
for text, v in zip(q["choices"], (A, Bch, Cch, ans, E)):
    assert f"{{{v.numerator}}}{{{v.denominator}}}" in text, (text, v)

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("all checks pass:", ans, "| variant 11/18 |", len(lines), "lines")
