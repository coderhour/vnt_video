"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from fractions import Fraction as F
from itertools import permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def orders(n):
    """All orders with no match; o[s-1] = card in spot s."""
    return [o for o in permutations(range(1, n + 1)) if all(c != s for s, c in enumerate(o, 1))]


# Main question, brute force over all 720 orders
d6 = orders(6)
by_spot = [sum(o[s - 1] == 1 for o in d6) for s in range(1, 7)]
assert len(d6) == 265 and by_spot == [0, 53, 53, 53, 53, 53]
assert F(by_spot[1], len(d6)) == F(1, 5)

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")


def find(x):
    if isinstance(x, dict):
        if x.get("id") == "c1-892":
            return x
        x = list(x.values())
    return next((r for v in x if (r := find(v))), None) if isinstance(x, list) else None


q = find(json.loads(BANK.read_text()))
assert q["choices"][q["correct_index"]] == r"\(\frac{1}{5}\)" and q["correct_index"] == 1

# Order pictures: out / in, and the name trade 2 <-> 3
out, before, after = (2, 1, 3, 5, 6, 4), (4, 1, 5, 6, 3, 2), (4, 5, 1, 6, 2, 3)
assert [s for s, c in enumerate(out, 1) if s == c] == [3] and before in d6


def trade(o, a, b):
    t = {a: b, b: a}
    new = {t.get(s, s): t.get(c, c) for s, c in enumerate(o, 1)}
    return tuple(new[s] for s in sorted(new))


assert trade(before, 2, 3) == after and after in d6 and trade(after, 2, 3) == before
for a in range(2, 7):  # any two of the five spots pair up one for one
    for b in range(a + 1, 7):
        A, B = ({o for o in d6 if o[s - 1] == 1} for s in (a, b))
        assert {trade(o, a, b) for o in A} == B

# Solution 2: 4 cards (the list in the brief), the split, 5 cards
groups = {2: ["2143", "3142", "4123"], 3: ["2413", "3412", "4312"], 4: ["2341", "3421", "4321"]}
d4 = {"".join(map(str, o)) for o in orders(4)}
assert d4 == {x for g in groups.values() for x in g} and len(d4) == 9
assert all(x[s - 1] == "1" for s, g in groups.items() for x in g)
in2 = [o for o in d6 if o[1] == 1]
assert sum(o[0] == 2 for o in in2) == 9 and sum(o[0] != 2 for o in in2) == 44
d5 = orders(5)
assert len(d5) == 44 == 4 * (2 + 9) and len(orders(3)) == 2
for s in range(2, 6):  # first card in the friend's spot s
    g = [o for o in d5 if o[s - 1] == 1]
    assert sum(o[0] == s for o in g) == 2 and sum(o[0] != s for o in g) == 9
assert 9 + 44 == 53 and 5 * 53 == 265 and F(53, 265) == F(1, 5)

# Traps
plain = list(permutations(range(1, 7)))
assert all(F(sum(o[s] == 1 for o in plain), len(plain)) == F(1, 6) for s in range(6))  # A
assert F(1, 6) + F(1, 6) / 5 == F(1, 5)  # A: spot 1's share split among the five
assert F(sum(x[1] == "1" for x in d4), 9) == F(1, 3)  # D is the 4-card answer

# Variant: 8 cards, card 3 in an even spot
d8 = orders(8)
assert F(sum(o.index(3) % 2 for o in d8), len(d8)) == F(4, 7)  # index odd = spot even
assert (3, 4, 1, 2, 6, 5, 8, 7) in d8

n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok", len(lines), "lines")
