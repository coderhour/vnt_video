"""verify.py for 2026-12-01-heads-two-ahead (amc_practice_amc8_counting_template:c1-915)."""
from fractions import Fraction as F
from itertools import product
from math import comb

def leads(o):
    d, out = 0, []
    for c in o:
        d += 1 if c == "H" else -1
        out.append(d)
    return out

def first_hit(o, k=2):
    for i, d in enumerate(leads(o), 1):
        if d == k:
            return i
    return None

def prob(n):
    outs = ["".join(p) for p in product("HT", repeat=n)]
    good = [o for o in outs if first_hit(o) is not None]
    return F(len(good), len(outs)), outs, good

# main question
choices = [F(1, 16), F(1, 4), F(5, 16), F(3, 8), F(1, 2)]
p, outs, good = prob(4)
assert len(outs) == 16 == 2 ** 4
assert p == choices[3] == F(3, 8) == F(6, 16)

# lead parity: after odd flips the lead is odd
for o in outs:
    for i, d in enumerate(leads(o), 1):
        assert d % 2 == i % 2
# first moment after flip 2: HH + any 2 -> 4 orders
f2 = [o for o in good if first_hit(o) == 2]
assert len(f2) == 4 == 2 * 2 and all(o.startswith("HH") for o in f2)
# first moment after flip 4
f4 = [o for o in good if first_hit(o) == 4]
assert sorted(f4) == sorted(["HTHH", "THHH"])
three_h = [o for o in outs if o.count("H") == 3]
assert len(three_h) == 4
assert [o for o in three_h if o.startswith("HH")] == ["HHHT", "HHTH"]  # tail third or fourth
assert {o.index("T") for o in three_h if o.startswith("HH")} == {2, 3}
assert 4 + 2 == len(good) == 6

# solution 2: tree, two flips at a time
assert F(1, 4) + F(1, 2) * F(1, 4) == F(3, 8)
assert F(1, 4) == F(2, 8) and F(1, 2) * F(1, 4) == F(1, 8) and F(2, 8) + F(1, 8) == F(3, 8)
# from TT (two behind) no order of 2 more flips reaches +2
assert all(first_hit("TT" + "".join(e)) is None for e in product("HT", repeat=2))
# from HT / TH lead is 0, needs exactly HH
for s in ("HT", "TH"):
    assert leads(s)[-1] == 0
    assert [e for e in ("HH", "HT", "TH", "TT") if first_hit(s + e)] == ["HH"]

# traps
early = [o for o in outs if o.startswith("HH")]
assert F(len(early), 16) == F(1, 4) == choices[1]
assert set(good) - set(early) == {"HTHH", "THHH"}
final3 = [o for o in outs if o.count("H") >= 3]
assert len(final3) == 5 and F(5, 16) == choices[2]
assert set(good) - set(final3) == {"HHTT"} and leads("HHTT") == [1, 2, 1, 0]
assert set(final3) <= set(good) and 5 + 1 == 6
double = len(early) + len(three_h)
assert double == 8 and F(8, 16) == F(1, 2) == choices[4]
assert set(early) & set(three_h) == {"HHHT", "HHTH"} and 8 - 2 == 6
assert F(1, 16) == choices[0] and [o for o in outs if o == "HHHH"] == ["HHHH"]  # all four heads

# variant: six flips
pv, outs6, good6 = prob(6)
assert len(outs6) == 64 and pv == F(29, 64)
g = {k: [o for o in good6 if first_hit(o) == k] for k in (2, 4, 6)}
assert len(g[2]) == 16 == 2 ** 4
assert len(g[4]) == 8 and {o[:4] for o in g[4]} == {"HTHH", "THHH"}
assert sorted({o[:4] for o in g[6]}) == sorted(o for o in ("".join(p) for p in product("HT", repeat=4))
                                                if o.count("H") == 2 and o != "HHTT")
assert all(o.endswith("HH") for o in g[6]) and len(g[6]) == 5
assert comb(4, 2) == 6 and 6 - 1 == 5
assert 16 + 8 + 5 == 29 and len(good6) == 29
assert all(first_hit(o) in (2, 4, 6) for o in good6)
# same answer as the 4-flip question? (must differ)
assert pv != p
print("all checks pass: answer 3/8 (index 3), variant 29/64")
