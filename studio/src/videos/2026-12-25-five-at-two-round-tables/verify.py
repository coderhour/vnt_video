"""Five people at two identical round tables: every number the video says, by brute force."""
import json
from itertools import combinations, permutations
from math import comb, factorial
from pathlib import Path


def spin(t):
    """The same circle for every rotation: turn it until the smallest person comes first."""
    i = t.index(min(t))
    return t[i:] + t[:i]


def seatings(n, tables=2):
    """All seatings of n people at `tables` (1 or 2) identical round tables, nobody's table empty."""
    if tables == 1:
        return {frozenset([spin(p)]) for p in permutations(range(n))}
    return {frozenset([spin(p[:c]), spin(p[c:])]) for p in permutations(range(n)) for c in range(1, n)}


def by_split(n):
    out = {}
    for s in seatings(n):
        k = tuple(sorted(len(t) for t in s))
        out[k] = out.get(k, 0) + 1
    return out


# Bank question
CHOICES = [20, 30, 50, 60, 100]
assert len(seatings(5)) == 50 == CHOICES[2]
q = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if q.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-143" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    b = find(json.loads(q.read_text()))
    assert b["correct_index"] == 2 and "50" in b["choices"][2]

# Solution 1: one table (pin one person), then the two splits
assert [len(seatings(n, 1)) for n in (1, 2, 3, 4, 5)] == [1, 1, 2, 6, 24] == [factorial(n - 1) for n in range(1, 6)]
assert by_split(5) == {(1, 4): 5 * 6, (2, 3): 10 * 1 * 2}
assert 5 * 4 // 2 == len(list(combinations(range(5), 2))) == 10 and 30 + 20 == 50

# Solution 2: newcomers squeeze in after someone, or start the second table
def join(s, x):
    """Every way newcomer x sits right after (clockwise) someone already seated."""
    for t in s:
        for i in range(len(t)):
            yield (s - {t}) | {spin(t[:i + 1] + (x,) + t[i + 1:])}


for n, (squeeze, alone, total) in {3: (2, 1, 3), 4: (9, 2, 11), 5: (44, 6, 50), 6: (250, 24, 274)}.items():
    a = [s for old in seatings(n - 1) for s in join(old, n - 1)]
    b = [s | {(n - 1,)} for s in seatings(n - 1, 1)]
    assert (len(a), len(b)) == (squeeze, alone)
    assert len(set(a + b)) == len(a + b) == total and set(a + b) == seatings(n)  # each seating exactly once
assert len(seatings(2)) == 1

# The mini pictures drawn in Solution 2 (brief.md), clockwise from the top seat
def pics(txt):
    return [frozenset(spin(tuple("ABCDE".index(c) for c in side)) for side in p.split("|")) for p in txt.split()]
assert set(pics("AC|B A|BC AB|C")) == seatings(3)
eleven = pics("ADC|B ACD|B AC|BD AD|BC A|BDC A|BCD ADB|C ABD|C AB|CD ABC|D ACB|D")
assert len(eleven) == 11 and set(eleven) == seatings(4)
assert len(set(pics("ABCD|E ABDC|E ACBD|E ACDB|E ADBC|E ADCB|E"))) == 6  # the six orders of four

# Traps: A = pair + trio only, B = 1 + 4 only, D = 10 pairs x 6 line orders, E = tables told apart
assert by_split(5)[(2, 3)] == 20 and by_split(5)[(1, 4)] == 30
assert 10 * len(list(permutations(range(3)))) == 60
assert len({(spin(p[:c]), spin(p[c:])) for p in permutations(range(5)) for c in range(1, 5)}) == 100

# Variant: six people
assert by_split(6) == {(1, 5): 6 * 24, (2, 4): 15 * 6, (3, 3): 10 * 2 * 2} == {(1, 5): 144, (2, 4): 90, (3, 3): 40}
assert comb(6, 2) == 15 and comb(6, 3) == 6 * 5 * 4 // 6 == 20 and 144 + 90 + 40 == 274 == len(seatings(6)) == 50 * 5 + 24

# Script contract
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print("all checks pass;", len(lines), "lines")
