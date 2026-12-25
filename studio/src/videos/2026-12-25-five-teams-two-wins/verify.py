"""Checks every number in narration.json / brief.md for 2026-12-25-five-teams-two-wins."""
import json
from itertools import combinations, permutations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent
T, S, H, J, K = range(5)  # Tigers, Sharks, Hawks, Jets, Kings (clockwise on the pentagon)
GAMES = list(combinations(range(5), 2))
assert len(GAMES) == 10


def results(target):
    """All results, as frozensets of (winner, loser), with the given win counts."""
    out = []
    for winners in product(*GAMES):
        if tuple(winners.count(t) for t in range(5)) == target:
            out.append(frozenset((w, a + b - w) for w, (a, b) in zip(winners, GAMES)))
    return out


# Main question: brute force over all 2^10 results
good = results((2,) * 5)
assert len(good) == len(set(good)) == 24

# Solution 1: 6 pairs for the Tigers, 4 finishes each, 2 per winner of the key game
assert 4 * 3 // 2 == 6
for x, y in combinations((S, H, J, K), 2):
    fin = [r for r in good if {(T, x), (T, y)} <= r]
    assert len(fin) == 4 and sum((x, y) in r for r in fin) == 2
base = [r for r in good if {(T, S), (T, H), (S, H)} <= r]
assert len(base) == 2 and all({(H, J), (H, K)} <= r for r in base)  # Hawks forced
built = {(T, S), (T, H), (J, T), (K, T), (S, H), (H, J), (H, K), (S, J), (K, S), (J, K)}
assert [r for r in base if (S, J) in r] == [built]

# Solution 2: "beat the next two clockwise" is a one-to-one match with seatings
def seated(o):
    return frozenset((o[i], o[(i + d) % 5]) for i in range(5) for d in (1, 2))

seatings = [(T,) + p for p in permutations((S, H, J, K))]
assert len(seatings) == 24 and {seated(o) for o in seatings} == set(good)
assert seated((T, S, H, J, K)) == built
for r in good:  # the seating recipe in sol2-why
    x, y = [b for a, b in r if a == T]
    if (y, x) in r:
        x, y = y, x
    z = next(b for a, b in r if a == x and b != y)
    last = ({S, H, J, K} - {x, y, z}).pop()
    assert seated((T, x, y, z, last)) == r

# Wrong choices
assert (6 * 2, 10 * 2, 5 * 6, 6 * 6) == (12, 20, 30, 36)

# Variant: Tigers 3, Sharks 3, Hawks 2, Jets 1, Kings 1
var = results((3, 3, 2, 1, 1))
assert len(var) == 8
first = [r for r in var if (T, S) in r]
assert len(first) == 4 and all({(S, H), (S, J), (S, K)} <= r for r in first)
assert [sum((t, T) in r for r in first) for t in (H, J, K)] == [2, 1, 1]
assert all({(H, J), (H, K), (K, J)} <= r for r in first if (J, T) in r)
assert all({(H, J), (H, K), (J, K)} <= r for r in first if (K, T) in r)
loops = [{(H, J), (J, K), (K, H)}, {(J, H), (K, J), (H, K)}]
assert all(any(l <= r for r in first if (H, T) in r) for l in loops)

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
print("ok: 24 (C), variant 8,", len(lines), "lines")
