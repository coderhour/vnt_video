"""Labeled trees on 5 towns: brute force for every number the script says."""
import json
from collections import Counter
from itertools import combinations, permutations
from math import comb
from pathlib import Path


def groups_after(n, roads):
    """Number of separate groups after each road is added in turn."""
    g = list(range(n))
    out = [n]
    for a, b in roads:
        ga, gb = g[a], g[b]
        g = [ga if x == gb else x for x in g]
        out.append(len(set(g)))
    return out


def degrees(roads):
    return tuple(sorted(Counter(v for r in roads for v in r).values(), reverse=True))


def sort_maps(n):
    good, bad = [], []
    for m in combinations(combinations(range(n), 2), n - 1):
        (good if groups_after(n, m)[-1] == 1 else bad).append(m)
    return good, bad


# Solution 1: five towns by shape
good, bad = sort_maps(5)
CHAIN, FORK, STAR = (2, 2, 2, 1, 1), (3, 2, 1, 1, 1), (4, 1, 1, 1, 1)
assert Counter(map(degrees, good)) == {CHAIN: 60, FORK: 60, STAR: 5}
assert len(good) == 125 == 5 + 60 + 60
chains = Counter(frozenset(frozenset(p) for p in zip(o, o[1:])) for o in permutations(range(5)))
assert len(chains) == 60 and set(chains.values()) == {2}
forks = Counter()
for busy, far, link in permutations(range(5), 3):
    rest = set(range(5)) - {busy, far, link}
    forks[frozenset(map(frozenset, [(busy, link), (link, far), *((busy, r) for r in rest)]))] += 1
assert len(forks) == 60 and set(forks.values()) == {1}  # never counted twice, so no halving

# Solution 2: throw out the bad maps
assert comb(5, 2) == 10 and 10 * 9 * 8 * 7 // 24 == comb(10, 4) == len(good) + len(bad) == 210


def loops(roads):
    """Loops of 3 or 4 towns inside a map."""
    e = {frozenset(r) for r in roads}
    found = set()
    for k in (3, 4):
        for o in permutations(range(5), k):
            c = frozenset(frozenset((o[i], o[(i + 1) % k])) for i in range(k))
            if c <= e:
                found.add(c)
    return found


assert all(not loops(m) for m in good)          # bad maps are exactly the ones with a loop
assert all(len(loops(m)) == 1 for m in bad)     # and each has just one, so nothing is counted twice
assert Counter(len(next(iter(loops(m)))) for m in bad) == {3: 10 * 7, 4: 5 * 3}
assert len(bad) == 85 and 210 - 85 == 125

# Wrong choices
assert (60, 60 + 5, 60 + 5 + 60 // 2, 60 + 60) == (60, 65, 95, 120)

# Variant: four towns, three roads; then the bonus pattern
v, _ = sort_maps(4)
assert Counter(map(degrees, v)) == {(3, 1, 1, 1): 4, (2, 2, 1, 1): 24 // 2} and len(v) == 16 == 4 * 4
assert 125 == 5 * 5 * 5
assert len(sort_maps(6)[0]) == 1296 == 6 * 6 * 6 * 6

# Drawn examples in brief.md (A..E = 0..4)
R = lambda s: [tuple("ABCDE".index(c) for c in r) for r in s.split()]
assert groups_after(5, R("AB BC CD DE")) == [5, 4, 3, 2, 1]
assert groups_after(5, R("AB BC AC DE")) == [5, 4, 3, 3, 2]
assert degrees(R("AB AC AD AE")) == STAR and degrees(R("AB BC AD AE")) == FORK

# Script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 110 for l in lines), [l for l in lines if len(l) > 110]

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-126":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for x in o if (r := find(x))), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(125\)"
print("ok", len(lines), "lines")
