"""Verify every number in 2026-12-25-low-middle-high-steps (amc_practice_amc10_counting_template:c5-046)."""
import json
from itertools import product
from pathlib import Path


def gentle(n, top):
    return [p for p in product(range(1, top + 1), repeat=n) if all(abs(a - b) <= 1 for a, b in zip(p, p[1:]))]


def ends(n, top):
    g = gentle(n, top)
    return [sum(p[-1] == v for p in g) for v in range(1, top + 1)]


G = gentle(6, 3)
good = [p for p in G if 1 in p and 3 in p]
choices = [64, 111, 112, 175, 239]
assert len(good) == 112 and choices.index(len(good)) == 2  # C

# solution 1
assert [ends(n, 3) for n in range(1, 7)] == [[1, 1, 1], [2, 3, 2], [5, 7, 5], [12, 17, 12], [29, 41, 29], [70, 99, 70]]
assert len(G) == 239
no1 = {p for p in G if 1 not in p}
no3 = {p for p in G if 3 not in p}
assert len(no1) == len(no3) == 64 == 2**6 and no1 & no3 == {(2,) * 6}
assert 239 - 64 == 175 and 175 - 64 == 111 and 111 + 1 == 112

# solution 2: winning moment = first spot where both 1 and 3 have been seen
up = [p for p in good if p.index(1) < p.index(3)]
assert len(up) == 56
before, after = {3: 1, 4: 3, 5: 7, 6: 15}, {3: 12, 4: 5, 5: 2, 6: 1}
for k in range(3, 7):
    w = [p for p in up if p.index(3) == k - 1]
    assert all(p[k - 2] == 2 for p in w)
    assert len({p[:k] for p in w}) == before[k] == 2 ** (k - 2) - 1
    assert len({p[k - 1:] for p in w}) == after[k] == ends(7 - k, 3)[2]
    assert len(w) == before[k] * after[k]
assert [before[k] * after[k] for k in range(3, 7)] == [12, 15, 14, 15] and 2 * 56 == 112

# example paths used on screen
for p in [(2, 1, 2, 2, 3, 3), (3, 3, 2, 1, 1, 2), (1, 2, 3, 2, 1, 1)]:
    assert p in good
assert (2, 3, 3, 2, 2, 3) in no1 and (1, 1, 2, 1, 2, 2) in no3
assert (1, 2, 2, 3, 2, 3) in up and (1, 2, 2, 3, 2, 3).index(3) == 3  # win at spot 4

# variant: numbers 1 to 4, length 5
assert [ends(n, 4) for n in range(1, 6)] == [[1] * 4, [2, 3, 3, 2], [5, 8, 8, 5], [13, 21, 21, 13], [34, 55, 55, 34]]
V = gentle(5, 4)
assert len(V) == 178 and len(gentle(5, 3)) == 99 == 29 + 41 + 29
assert sum(1 not in p for p in V) == sum(4 not in p for p in V) == 99
assert sum(1 not in p and 4 not in p for p in V) == 32
twelve = [p for p in V if 1 in p and 4 in p]
assert len(twelve) == 12 == 178 + 32 - 99 - 99 and 178 + 32 == 210
climb = sorted("".join(map(str, p)) for p in twelve if p.index(1) < p.index(4))
assert climb == ["11234", "12234", "12334", "12343", "12344", "21234"], climb

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [t for s in n["scenes"] for t in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
print("all checks passed: 112, variant 12, lines", len(lines))
