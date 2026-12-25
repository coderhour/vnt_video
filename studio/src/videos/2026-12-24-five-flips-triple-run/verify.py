"""Check: 5 fair flips, P(same side at least 3 times in a row somewhere) (amc8 counting c1-911). Every number the narration says."""
from fractions import Fraction as F
from itertools import groupby, product


def runs(s):
    return [len(list(g)) for _, g in groupby(s)]


def out(n):
    return ["".join(p) for p in product("HT", repeat=n)]


def want(s):
    return max(runs(s)) >= 3


def pats(n):  # block patterns: ordered 1s and 2s adding to n
    return [()] if n == 0 else [(p,) + r for p in (1, 2) if p <= n for r in pats(n - p)]


def by_doubles(n):
    d = {}
    for p in pats(n):
        d[p.count(2)] = d.get(p.count(2), 0) + 1
    return d


CHOICES = [F(1, 4), F(3, 8), F(7, 16), F(1, 2), F(5, 8)]
O = out(5)
W = [s for s in O if want(s)]
assert len(O) == 2 ** 5 == 32 and len(W) == 16 and F(len(W), 32) == F(1, 2) == CHOICES[3]  # correct_index 3

# asked: the example coins
assert want("THHHT") and runs("THHHT") == [1, 3, 1] and want("HTTTH") and want("THHHH") and want("HHHHH")
# Solution 1: opposite = no streak longer than 2; pattern + first side <-> outcome
assert runs("HHTHH") == [2, 1, 2] and sum(runs("HHTHH")) == 5
assert by_doubles(5) == {0: 1, 1: 4, 2: 3} and {len(p) for p in pats(5) if p.count(2) == 1} == {4} and {len(p) for p in pats(5) if p.count(2) == 2} == {3}
built = {"".join((a if i % 2 == 0 else b) * L for i, L in enumerate(p)) for p in pats(5) for a, b in ("HT", "TH")}
assert built == set(O) - set(W) and len(built) == 2 * (1 + 4 + 3) == 16 and 32 - 16 == 16
# Solution 2: where the long streak starts (exactly one long streak per wanted outcome)
start = {1: 0, 2: 0, 3: 0}
for s in W:
    pos, hits = 1, []
    for L in runs(s):
        if L >= 3:
            hits.append(pos)
        pos += L
    assert len(hits) == 1
    start[hits[0]] += 1
assert start == {1: 2 * 2 * 2, 2: 2 * 2, 3: 4} and 8 + 4 + 4 == 16
assert {s for s in W if s[1] != s[0] and len(set(s[1:4])) == 1} == {s for s in O if s[0] != s[1] == s[2] == s[3]}
# Traps
assert F(sum(len(set(s[:3])) == 1 for s in O), 32) == CHOICES[0]             # A: first three match
assert F(start[1] + start[2], 32) == F(12, 32) == CHOICES[1]                  # B: misses streaks starting at flip 3
assert F(sum(len(set(s)) > 1 for s in W), 32) == F(14, 32) == CHOICES[2]      # C: forgets HHHHH and TTTTT
assert F(sum(s.count("H") in (3, 2) for s in O), 32) == F(20, 32) == CHOICES[4]  # E: one side exactly three times, any order
assert "HTHTH".count("H") == 3 and max(runs("HTHTH")) == 1
# Variant: 6 flips
O6 = out(6)
assert by_doubles(6) == {0: 1, 1: 5, 2: 4 * 3 // 2, 3: 1} and len(pats(6)) == 13
assert {len(p) for p in pats(6) if p.count(2) == 1} == {5} and {len(p) for p in pats(6) if p.count(2) == 2} == {4}
assert len(O6) == 64 and sum(not want(s) for s in O6) == 26 and sum(map(want, O6)) == 38 and F(38, 64) == F(19, 32)
print("ok: 1/2 (D); variant 19/32")
