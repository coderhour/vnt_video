"""Nine flips, exactly 3 heads, no two adjacent: 35/512 (B). Variant: eight flips, 4 heads: 5/256."""
from itertools import product
from fractions import Fraction as F
from math import comb
def good(n, k): return [f for f in product("HT", repeat=n) if f.count("H") == k and "HH" not in "".join(f)]
choices = [F(5, 128), F(35, 512), F(7, 64), F(1, 8), F(21, 128)]
g = good(9, 3)
assert 2 ** 9 == 512 and len(g) == 35 and F(len(g), 512) == choices[1] and choices[1].denominator == 512
# solution 1: six tails, seven gaps (count the places a head may be dropped into TTTTTT)
assert {"".join(f).count("T") for f in g} == {6} and (6 - 1) + 2 == 7
gaps = {tuple(len(x) for x in "".join(f).split("T")) for f in g}
assert all(len(x) == 7 and max(x) == 1 for x in gaps) and len(gaps) == 35
assert 7 * 6 * 5 == 210 and 3 * 2 * 1 == 6 and 210 // 6 == 35 == comb(7, 3)
# solution 2: middle head
pos = [[i + 1 for i, c in enumerate(f) if c == "H"] for f in g]
rows = {m: ({p[0] for p in pos if p[1] == m}, {p[2] for p in pos if p[1] == m}, sum(p[1] == m for p in pos)) for m in range(1, 10)}
assert rows[3] == ({1}, {5, 6, 7, 8, 9}, 5)
assert [(len(a), len(b), n) for a, b, n in (rows[m] for m in range(3, 8))] == [(1, 5, 5), (2, 4, 8), (3, 3, 9), (4, 2, 8), (5, 1, 5)]
assert all(rows[m][2] == 0 for m in (1, 2, 8, 9)) and 5 + 8 + 9 + 8 + 5 == 35
# traps
any3 = [f for f in product("HT", repeat=9) if f.count("H") == 3]
assert len(any3) == 84 and F(84, 512) == choices[4] and len(any3) - 35 == 49
assert comb(6, 3) == 20 and F(20, 512) == choices[0] and comb(8, 3) == 56 and F(56, 512) == choices[2] and F(1, 2) ** 3 == choices[3]
# example lists on screen (brief)
assert tuple("HTTHTHTTT") in g and tuple("HHTTTHTTT") in any3 and tuple("HHTTTHTTT") not in g
# variant
v = good(8, 4)
assert 2 ** 8 == 256 and len(v) == 5 and (4 - 1) + 2 == 5
assert sorted([len(x) for x in "".join(f).split("T")].index(0) for f in v) == [0, 1, 2, 3, 4]   # the one empty gap
assert F(len(v), 256) == F(5, 256)
print("ok: 35/512 (B); variant 5/256")
# the five good lists drawn in the variant scene (goodList in Composition.tsx): four tails, one empty gap each
lists = ["".join(("H" if s != e else "") + ("T" if s < 4 else "") for s in range(5)) for e in range(5)]
assert set(lists) == {"".join(f) for f in v} and all("HH" not in x and len(x) == 8 for x in lists)

# every flip list drawn in Composition.tsx: only the ones named here may break the rule
import re
from pathlib import Path
src = Path(__file__).with_name("Composition.tsx").read_text()
ok = lambda x, n, k: len(x) == n and x.count("H") == k and "HH" not in x
drawn = set(re.findall(r"""['"]([HT]{4,})['"]""", src))
bad = {"HHTTTHTTT", "THHTTTTHT"}   # asked + trap E (red bar), and trap E's "any three"
assert bad <= drawn and all(len(x) == 9 and x.count("H") == 3 and "HH" in x for x in bad)
assert len(drawn - bad) == 4 and all(ok(x, 9, 3) for x in drawn - bad)
good3 = re.findall(r"'([HT]+)'", re.search(r"const GOOD3 = \[(.*?)\]", src)[1])
assert len(good3) == 3 and all(ok(x, 9, 3) for x in good3)
fill = lambda tails, hs: "".join(("H" if j in hs else "") + ("T" if j < tails else "") for j in range(tails + 1))
assert "const heads = [1, 4, 6]" in src and "[1, 3, 5].map((j, k) => <Coin" in src
assert ok(fill(6, [1, 4, 6]), 9, 3) and ok(fill(6, [1, 3, 5]), 9, 3)   # sol1-count, recap
print("ok: every drawn list")
