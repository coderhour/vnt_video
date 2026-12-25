"""Checks for 2026-12-25-six-of-seven-handshakes. Brute force over ALL graphs; run from anywhere."""
import json, math
from itertools import combinations, permutations
from pathlib import Path

HERE = Path(__file__).resolve().parent


def last_values(n, known):
    """Counts the last person can have, over every graph on n people whose other counts are `known`."""
    pairs = list(combinations(range(n), 2))
    want, found = sorted(known), {}
    for mask in range(1 << len(pairs)):
        deg = [0] * n
        for i, (a, b) in enumerate(pairs):
            if mask >> i & 1:
                deg[a] += 1
                deg[b] += 1
        if sorted(deg[:-1]) == want:
            found.setdefault(deg[-1], set()).add(mask)
    return found


# Question: 2^21 graphs
main = last_values(7, [1, 2, 2, 3, 4, 5])
assert set(main) == {1, 3, 5}, main.keys()
assert [1, 2, 3, 4, 6][2] == len(main)  # choice C = correct_index 2
assert 1 + 2 + 2 + 3 + 4 + 5 == 17

# Variant: only 3 works, and the drawing is forced (one graph up to who has which count)
var = last_values(6, [1, 2, 3, 4, 5])
assert set(var) == {3} and len(var[3]) == math.factorial(5)

# The three parties. A Abby 1, L Bella 2, N Ben 2, C Cody 3, D Dana 4, E Emma 5, Z Zoe
NEED = dict(A=1, L=2, N=2, C=3, D=4, E=5)
STEPS = {  # drawn in this order, per narration line
    1: ["ED EC EL EN EA", "DC DL DN", "CZ"],
    3: ["ED EC EL EN EZ", "DC DL DN", "ZC ZA"],
    5: ["ED EC EL EN EZ", "ZD ZC ZA ZL", "DC DN"],
}


def edges(z):
    es = [frozenset(e) for line in STEPS[z] for e in line.split()]
    assert len(es) == len(set(es))
    return set(es)


def deg(es, p):
    return sum(p in e for e in es)


for z in STEPS:
    es = edges(z)
    assert all(deg(es, p) == k for p, k in NEED.items()) and deg(es, "Z") == z
    assert 2 * len(es) == 17 + z

# "still needs" numbers spoken / shown after each step
def left(z, steps):
    es = {frozenset(e) for line in STEPS[z][:steps] for e in line.split()}
    return {p: k - deg(es, p) for p, k in {**NEED, "Z": z}.items()}

assert left(1, 1) == dict(A=0, L=1, N=1, C=2, D=3, E=0, Z=1)
assert left(1, 2) == dict(A=0, L=0, N=0, C=1, D=0, E=0, Z=1)
assert left(3, 1) == dict(A=1, L=1, N=1, C=2, D=3, E=0, Z=2)
assert left(3, 2) == dict(A=1, L=0, N=0, C=1, D=0, E=0, Z=2)
assert left(5, 1) == dict(A=1, L=1, N=1, C=2, D=3, E=0, Z=4)
assert left(5, 2) == dict(A=0, L=0, N=1, C=1, D=2, E=0, Z=0)

# Swap trick: 5 -> 3 (Dana, Bella) -> 1 (Emma, Abby) gives exactly the same drawings
def swap(es, p, q):
    f = frozenset
    assert {f(p + "Z"), f(q + "Z")} <= es and f(p + q) not in es
    return es - {f(p + "Z"), f(q + "Z")} | {f(p + q)}

three = swap(edges(5), "D", "L")
assert three == edges(3)
assert swap(three, "E", "A") == edges(1)

# Traps
assert len([k for k in range(7) if k % 2 == 0]) == 4  # D
assert len(range(1, 7)) == 6  # E

# Ring layouts used in brief.md: fewest crossings, Zoe on top
def crossings(order, graphs):
    pos = {p: i for i, p in enumerate(order)}
    tot = 0
    for es in graphs:
        for e, f in combinations(es, 2):
            a, b = sorted(pos[p] for p in e)
            c, d = (pos[p] for p in f)
            tot += len({a, b, c, d}) == 4 and (a < c < b) != (a < d < b)
    return tot

VAR = {frozenset(e) for e in "ED EC EN EA EZ DN DC DZ CZ".split()}
assert [deg(VAR, p) for p in "ANCDEZ"] == [1, 2, 3, 4, 5, 3]
for order, graphs, want in (("ZALENDC", [edges(z) for z in STEPS], 5), ("ZANEDC", [VAR], None)):
    best = min(crossings("Z" + "".join(p), graphs) for p in permutations(order[1:]))
    if want is None:
        order = min(("Z" + "".join(p) for p in permutations(order[1:])), key=lambda o: crossings(o, graphs))
    assert crossings(order, graphs) == best
    print("ring", order, "crossings", best, "each", [crossings(order, [g]) for g in graphs])
    for i, p in enumerate(order):
        t = math.radians(-90 + i * 360 / len(order))
        print(" ", p, round(560 + 280 * math.cos(t)), round(490 + 280 * math.sin(t)))

n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 115, max(lines, key=len)
print("lines", len(lines), "- all checks passed")
