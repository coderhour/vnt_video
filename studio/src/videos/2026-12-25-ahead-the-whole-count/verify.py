"""Ballot problem 9 v 6: brute force of every number, row and ring the script uses. Runs from any directory."""
import json
from fractions import Fraction as F
from itertools import combinations
from math import comb
from pathlib import Path

HERE = Path(__file__).resolve().parent


def rows(a, b):
    n = a + b
    for bs in combinations(range(n), b):
        s = set(bs)
        yield "".join("B" if i in s else "A" for i in range(n))


def leads(row):
    out, h = [], 0
    for c in row:
        h += 1 if c == "A" else -1
        out.append(h)
    return out


def swap(row):
    """Swap A and B up to and including the first tie."""
    k = leads(row).index(0) + 1
    return "".join("BA"["AB".index(c)] for c in row[:k]) + row[k:]


def good(row):
    return min(leads(row)) >= 1


def cancel(row):
    """Remove clockwise neighbours A then B until no B is left; return removed pairs and survivors (indexes)."""
    left, pairs = list(range(len(row))), []
    while any(row[i] == "B" for i in left):
        j = next(j for j in range(len(left)) if row[left[j]] == "A" and row[left[(j + 1) % len(left)]] == "B")
        p = (left[j], left[(j + 1) % len(left)])
        pairs.append(p)
        left = [i for i in left if i not in p]
    return pairs, left


def starts(row):
    return [i for i in range(len(row)) if good(row[i:] + row[:i])]


# --- the question ---
ALL = list(rows(9, 6))
assert len(ALL) == comb(15, 6) == 5005
b_first = {r for r in ALL if r[0] == "B"}
a_tie = {r for r in ALL if r[0] == "A" and 0 in leads(r)}
ok = {r for r in ALL if good(r)}
assert F(len(b_first), 5005) == F(len(a_tie), 5005) == F(6, 15)
assert {swap(r) for r in a_tie} == b_first and all(swap(swap(r)) == r for r in a_tie)
assert all(r.count("B") == 6 for r in map(swap, a_tie))
assert len(ok) == 1001 and F(len(ok), 5005) == F(3, 15) == F(1, 5)
assert ok | b_first | a_tie == set(ALL) and not (b_first & a_tie)

# --- the ring: exactly 3 starts in every ring, and they are the survivors of the cancelling ---
for r in ALL:
    pairs, left = cancel(r)
    assert len(pairs) == 6 and left == starts(r) and len(left) == 3
# "winner's lead over all the votes" for every small win
for a in range(1, 8):
    for b in range(a):
        rr = list(rows(a, b))
        assert F(sum(map(good, rr)), len(rr)) == F(a - b, a + b)

# --- choices ---
choices = [F(1, 5), F(1, 3), F(2, 5), F(3, 5), F(7, 10)]
assert choices[0] == F(len(ok), 5005)
assert choices[1] == F(9 - 6, 9)
assert choices[2] == F(sum(min(leads(r)) >= 0 for r in ALL), 5005)  # ties allowed
assert choices[3] == F(9, 15)  # first ballot for A
assert choices[4] > F(9, 15)

# --- example rows in the brief ---
GOOD, BAD, TWIN = "AABAABABAABABBA", "AABABBABAAABAAB", "BBABAAABAAABAAB"
assert good(GOOD) and leads(GOOD) == [1, 2, 1, 2, 3, 2, 3, 2, 3, 4, 3, 4, 3, 2, 3]
assert leads(BAD) == [1, 2, 1, 2, 1, 0, 1, 0, 1, 2, 3, 2, 3, 4, 3] and swap(BAD) == TWIN
assert leads(TWIN) == [-1, -2, -1, -2, -1, 0, 1, 0, 1, 2, 3, 2, 3, 4, 3]
assert all(r.count("A") == 9 and r.count("B") == 6 for r in (GOOD, BAD, TWIN))
RING = "ABAABBAABAABABA"
assert RING.count("A") == 9 and RING.count("B") == 6
RING_PAIRS, RING_LEFT = cancel(RING)
assert [(i + 1, j + 1) for i, j in RING_PAIRS] == [(1, 2), (4, 5), (3, 6), (8, 9), (11, 12), (13, 14)]
assert [i + 1 for i in RING_LEFT] == [7, 10, 15]
assert leads(RING[6:] + RING[:6]) == [1, 2, 1, 2, 3, 2, 3, 2, 3, 4, 3, 4, 5, 4, 3]

# --- variant: Reds 7, Blues 2 ("A" = Red): tied at some point after the first goal ---
V = list(rows(7, 2))
assert len(V) == 36
v_b = [r for r in V if r[0] == "B"]
v_a = [r for r in V if r[0] == "A" and 0 in leads(r)]
assert all(0 in leads(r) for r in v_b) and {swap(r) for r in v_a} == set(v_b)
assert F(len(v_b), 36) == F(len(v_a), 36) == F(2, 9)
assert F(sum(0 in leads(r) for r in V), 36) == F(4, 9) == 1 - F(7 - 2, 9)
VROW, VTWIN, VBLUE = "AABBAAAAA", "BBAAAAAAA", "BAABAAAAA"
assert leads(VROW) == [1, 2, 1, 0, 1, 2, 3, 4, 5] and swap(VROW) == VTWIN
assert leads(VBLUE) == [-1, 0, 1, 0, 1, 2, 3, 4, 5]
assert all(r.count("B") == 2 for r in (VROW, VTWIN, VBLUE))

# --- script limits ---
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
for l in lines:
    assert len(n.get("captions", {}).get(l, l)) <= 105, (len(l), l)
assert set(n.get("captions", {})) <= set(lines)

if __name__ == "__main__":
    print("ring", RING, "pairs", RING_PAIRS, "starts", RING_LEFT)
    print("lines", len(lines), "words", sum(len(l.split()) for l in lines))
    print("all checks pass: 1/5, variant 4/9")
