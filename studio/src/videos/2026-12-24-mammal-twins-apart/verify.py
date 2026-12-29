"""Verify every number spoken in 2026-12-24-mammal-twins-apart (bank amc_practice_amc8_counting_template:c1-248)."""
import re
from itertools import permutations, combinations
from math import factorial as f
def rows(w): return {"".join(p) for p in permutations(w)}
def touch(r, c=None): return sum(a == b and c in (None, a) for a, b in zip(r, r[1:]))

choices, ci = [6, 8, 10, 12, 20], 2
good = {r for r in rows("MAMMAL") if touch(r) == 0}
assert len(good) == 10 == choices[ci] and touch("MAMMAL", "M") == 1 and "MM" in "MAMMAL"
# solution 1: set L aside, sort by touching pairs
def by_pairs(w):
    d = {}
    for r in rows(w): d.setdefault(touch(r), []).append(r)
    return d
def ins(r, x): return {r[:i] + x + r[i:] for i in range(len(r) + 1) if touch(r[:i] + x + r[i:]) == 0}
B = by_pairs("MMMAA")
assert B[0] == ["MAMAM"] and len(ins("MAMAM", "L")) == 6 == 4 + 2
assert len(B[1]) == 4 == 2*2 and all("MM" in r and "AA" not in r for r in B[1])
def described(r):      # pair + A + lone M (or reversed), the other A at one end
    return r in {a for core in ("MMAM", "MAMM") for a in ("A" + core, core + "A")}
assert all(map(described, B[1]))
assert all("MM" in r for r in rows("MMMAA") if "AA" in r)
assert all(len(ins(r, "L")) == 1 for r in B[1]) and ins("MAMMA", "L") == {"MAMLMA"}
assert all(not ins(r, "L") for k in B if k >= 2 for r in B[k]) and 6 + 4 == 10
# solution 2: spots of the M's
pats = {s: 0 for s in combinations(range(1, 7), 3) if all(b - a > 1 for a, b in zip(s, s[1:]))}
for r in good: pats[tuple(i + 1 for i, c in enumerate(r) if c == "M")] += 1
assert pats == {(1,3,5): 3, (2,4,6): 3, (1,3,6): 2, (1,4,6): 2}
# traps as spoken
only_m = [r for r in rows("MAMMAL") if touch(r, "M") == 0]
assert len(only_m) == 12 == 4*3 == choices[3]
assert choices[0] == 6 == len(ins("MAMAM", "L")) and choices[1] == 8 == 4*2
assert sum(v == 3 for v in pats.values()) == 2
assert len(list(combinations(range(6), 3))) == 20 == choices[4]
# variant LEVEL
W = by_pairs("LLEE")
assert set(W[0]) == {"LELE", "ELEL"} and set(W[1]) == {"LEEL", "ELLE"} and set(W[2]) == {"LLEE", "EELL"}
assert [len(ins(r, "V")) for r in W[0]] == [5, 5] and [len(ins(r, "V")) for r in W[1]] == [1, 1]
assert not any(ins(r, "V") for r in W[2])
assert sum(touch(r) == 0 for r in rows("LEVEL")) == 12 == 10 + 2
# rows drawn in Composition.tsx
from pathlib import Path
src = Path(__file__).with_name("Composition.tsx").read_text()
arr = lambda n: re.findall(r"'([A-Z]+)'", re.search(rf"const {n} = \[(.*?)\];", src)[1])
assert set(arr("ONE")) == set(B[1]) and set(arr("TWO")) == {r for k in B if k >= 2 for r in B[k]}
idx = [int(x) for x in re.search(r"pairIdx = \[(.*?)\]", src)[1].split(",")]
assert all(r[:i] + "L" + r[i:] in good for r, i in zip(arr("ONE"), idx))
drawn = set(re.findall(r' l="([A-Z]+)"', src))
assert drawn == {"MAAMM", "MMAM", "MAMMA", "MLMAAM", "MAMAM", "MAMLMA"} | rows("LLEE"), drawn
assert "MLMAAM" in only_m and touch("MLMAAM", "A") == 1 and "MAMLMA" in good
def fill(ms, l): return "".join("M" if i in ms else "L" if i == l else "A" for i in range(6))
strip = {fill(m, l) for m, ls in (({1,3,5}, (0,2,4)), ({0,2,5}, (3,4)), ({0,2,4}, (1,3,5)), ({0,3,5}, (1,2))) for l in ls}
assert strip == good
print("ok: 10 (C), variant 12")
