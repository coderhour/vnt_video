"""Ten coins in a circle, a move flips 3 neighbours. Move k = middle coin k (flips k-1, k, k+1)."""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def touched(k, n):
    return [(k - 2) % n + 1, k, k % n + 1]


def flips(moves, n):
    c = dict.fromkeys(range(1, n + 1), 0)
    for k in moves:
        for j in touched(k, n):
            c[j] += 1
    return c


def heads(moves, n):
    return [c for c, f in flips(moves, n).items() if f % 2 == 0]


def bfs(n):
    """Shortest real move sequence (repeats allowed), independent of the once-or-skip argument."""
    masks = [sum(1 << (j - 1) for j in touched(k, n)) for k in range(1, n + 1)]
    seen, layer, d = {0}, {0}, 0
    while (1 << n) - 1 not in seen:
        layer = {s ^ m for s in layer for m in masks} - seen
        assert layer, "unreachable"
        seen |= layer
        d += 1
    return d


def plans(n):
    out = []
    for bits in product([0, 1], repeat=n):
        p = [k for k in range(1, n + 1) if bits[k - 1]]
        if not heads(p, n):
            out.append(p)
    return out


def forced(a, b, n=10):
    x = {1: a, 2: b}
    for coin in range(2, n):  # coin c forces move c+1
        x[coin + 1] = (1 - x[coin - 1] - x[coin]) % 2
    return [k for k in x if x[k]]


def jumps(n):
    loop = [1]
    while (nxt := (loop[-1] + 2) % n + 1) != 1:
        loop.append(nxt)
    return loop


ALL = list(range(1, 11))
CHOICES = [4, 5, 6, 8, 10]
assert bfs(10) == 10 == CHOICES[4]
assert plans(10) == [ALL]
assert touched(3, 10) == [2, 3, 4]

# solution 1: the four starts
assert forced(1, 0) == [1, 4, 7, 10] and heads([1, 4, 7, 10], 10) == [1, 10]
assert flips([1, 4, 7, 10], 10)[1] == flips([1, 4, 7, 10], 10)[10] == 2
assert forced(0, 1) == [2, 5, 8] and heads([2, 5, 8], 10) == [10]
assert forced(0, 0) == [3, 6, 9] and heads([3, 6, 9], 10) == [1]
assert forced(1, 1) == ALL and set(flips(ALL, 10).values()) == {3}

# solution 2
assert jumps(10) == [1, 4, 7, 10, 3, 6, 9, 2, 5, 8]

# traps
eight = [k for k in ALL if k not in (1, 2)]
six = [k for k in ALL if k not in (1, 2, 4, 5)]
assert len(eight) == 8 and heads(eight, 10) == [3, 10]
assert len(six) == 6 and heads(six, 10) == [6, 10]
assert flips(six, 10)[6] == flips(six, 10)[10] == flips(eight, 10)[3] == flips(eight, 10)[10] == 2

# variant: 12 coins
assert bfs(12) == 4 and jumps(12) == [1, 4, 7, 10]
assert set(flips([1, 4, 7, 10], 12).values()) == {1}
assert min(map(len, plans(12))) == 4

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
print("ok: 10 coins -> 10 (E), 12 coins -> 4;", len(lines), "lines; longest", max(map(len, lines)))
