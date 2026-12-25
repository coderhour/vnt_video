"""amc_practice_amc8_mock_test_template:c2-347: 5 fair flips, P(no two heads in a row)?"""
from fractions import Fraction as F
from itertools import product
CHOICES = [F(1, 4), F(3, 8), F(13, 32), F(1, 2), F(19, 32)]
def lists(n): return ["".join(p) for p in product("HT", repeat=n)]
def good(n, run=2): return [s for s in lists(n) if "H" * run not in s]

G = good(5); ans = F(len(G), len(lists(5)))
assert len(lists(5)) == 2 ** 5 == 32 and CHOICES.index(ans) == 2 and len(G) == 13
# Solution 1
c = {n: len(good(n)) for n in range(1, 6)}
assert list(c.values()) == [2, 3, 5, 8, 13]
assert set(lists(2)) - set(good(2)) == {"HH"} and set(lists(3)) - set(good(3)) == {"HHH", "HHT", "THH"}
for n in range(3, 6):
    t = [s for s in good(n) if s[-1] == "T"]; h = [s for s in good(n) if s[-1] == "H"]
    assert sorted(s[:-1] for s in t) == sorted(good(n - 1))
    assert all(s.endswith("TH") for s in h) and sorted(s[:-2] for s in h) == sorted(good(n - 2))
assert sum(s[-1] == "T" for s in good(3)) == 3 and sum(s[-1] == "H" for s in good(3)) == 2
# Solution 2: h heads, 5-h tails, 6-h gaps
by = [sum(s.count("H") == h for s in G) for h in range(6)]
assert by == [1, 5, 4 * 3 // 2, 1, 0, 0] and [6 - h for h in (1, 2, 3, 4)] == [5, 4, 3, 2] and 1 + 5 + 6 + 1 == 13
assert [s for s in G if s.count("H") == 3] == ["HTHTH"]
# Traps
assert F(c[4], 32) == CHOICES[0] == F(8, 32)
assert F(len(G) - 1, 32) == CHOICES[1] == F(12, 32) and "TTTTT" in G
two = [s for s in lists(5) if s.count("H") <= 2]
assert [sum(s.count("H") == h for s in two) for h in range(3)] == [1, 5, 10] and 5 * 4 // 2 == 10
assert F(len(two), 32) == CHOICES[3] == F(16, 32) and "HHTTT" in two and "HTHTH" not in two
assert F(sum("HH" in s for s in lists(5)), 32) == CHOICES[4] == 1 - ans
# Variant: 7 flips, never HHH
v = [len(good(n, 3)) for n in range(1, 8)]
assert v == [2, 4, 7, 13, 24, 44, 81] and v[2] == 8 - 1
for n in range(4, 8):
    g = good(n, 3); parts = []
    for k, e in ((1, "T"), (2, "TH"), (3, "THH")):
        parts.append([s for s in g if s.endswith(e)]); assert sorted(s[:-k] for s in parts[-1]) == sorted(good(n - k, 3))
    assert sum(map(len, parts)) == len(g)
va = F(v[6], 2 ** 7); assert va == F(81, 128) and va not in CHOICES
print("answer", ans, "C | variant", va)
