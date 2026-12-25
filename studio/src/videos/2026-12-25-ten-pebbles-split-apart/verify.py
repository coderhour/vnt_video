"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
import random
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent


def moves(state):
    """state: sorted tuple of positions -> {point: next state}"""
    out = {}
    for p, n in Counter(state).items():
        if n >= 2:
            s = list(state)
            s.remove(p), s.remove(p)
            out[p] = tuple(sorted(s + [p - 1, p + 1]))
    return out


def sq(state):
    return sum(v * v for v in state)


def all_games(start, end):
    """Breadth-first over every reachable state: move count(s) at which `end` appears."""
    layer, n, hits, states = {start}, 0, [], 0
    while layer:
        states += len(layer)
        if end in layer:
            hits.append(n)
        nxt = set()
        for s in layer:
            for t in moves(s).values():
                assert sum(t) == sum(s)
                assert sq(t) == sq(s) + 2
                assert max(t) >= max(s) and min(t) <= min(s)  # farthest spot never shrinks
                nxt.add(t)
            assert moves(s) or s == end  # play can only stop at `end`
        layer, n = nxt, n + 1
    return hits, states


START = (0,) * 10
END = (-5, -4, -3, -2, -1, 1, 2, 3, 4, 5)
hits, states = all_games(START, END)
assert hits == [55], hits
assert moves(END) == {}

# Solution 1
assert (3 + 3, 2 + 4, 9 + 9, 4 + 16) == (6, 6, 18, 20)
for x in range(-20, 21):
    assert (x - 1) ** 2 + (x + 1) ** 2 - 2 * x * x == 2
for x in range(1, 21):  # tiles gained (x+x+1) and lost (x+x-1)
    assert (x + 1) ** 2 - x * x == 2 * x + 1 and x * x - (x - 1) ** 2 == 2 * x - 1
assert (4 * 4 - 3 * 3, 3 * 3 - 2 * 2) == (3 + 3 + 1, 3 + 2) == (7, 5)
pairs = [2 * k * k for k in range(1, 6)]
assert pairs == [2, 8, 18, 32, 50] and sum(pairs) == sq(END) == 110 and 110 // 2 == 55

# Solution 2: gates, from the right. moves at x = pebbles ending past the gate + moves at x+1
u, counts = 0, []
for x in range(4, -1, -1):
    u += sum(v > x for v in END)
    counts.append(u)
assert counts == [1, 3, 6, 10, 15]
assert 1 + 3 + 6 + 10 == 20 and 15 + 20 + 20 == 55
rng = random.Random(1)
for _ in range(200):  # any order gives the same moves at every point
    s, c = START, Counter()
    while m := moves(s):
        p = rng.choice(sorted(m))
        c[p] += 1
        s = m[p]
    assert s == END and [c[p] for p in (4, 3, 2, 1, 0)] == counts
    assert [c[-p] for p in (4, 3, 2, 1, 0)] == counts and c[5] == c[-5] == 0

# Traps
choices = [10, 25, 45, 55, 110]
assert choices[3] == 55 and len(START) == 10 and 5 ** 2 == 25 and 10 * 9 // 2 == 45

# Variant: seven pebbles at 3 end on 0..6
V0, V1 = (3,) * 7, tuple(range(7))
assert all_games(V0, V1)[0] == [14]
assert (sq(V0), sq(V1), sq(V1) - sq(V0)) == (7 * 9, 91, 28) == (63, 91, 28) and 28 // 2 == 14

# Script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, max(lines, key=len)
print(f"ok: 55 moves in every order ({states} states), variant 14, {len(lines)} lines")
