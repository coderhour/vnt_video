"""Checks every number in this video. Run from anywhere: python3 verify.py"""
import json
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def move(p, i, k):
    """Turn over coins i..i+k-1 (1-based). 1 = tails."""
    return tuple(c ^ (i <= j < i + k) for j, c in enumerate(p, 1))


def reach(n, k):
    """All patterns reachable from all heads, by real play (search)."""
    seen = {(0,) * n}
    todo = list(seen)
    while todo:
        p = todo.pop()
        for i in range(1, n - k + 2):
            q = move(p, i, k)
            if q not in seen:
                seen.add(q)
                todo.append(q)
    return seen


def tails(p, k):
    return [sum(p[c::k]) for c in range(k)]


def matched(p, k):
    return len({t % 2 for t in tails(p, k)}) == 1


def detective(p, k):
    """Undo from the left. Returns (moves used, what is left)."""
    used = []
    for i in range(1, len(p) - k + 2):
        if p[i - 1]:
            p = move(p, i, k)
            used.append(i)
    return used, p


s = lambda p: "".join("HT"[c] for c in p)
# --- main ---
R = reach(8, 3)
P = list(product((0, 1), repeat=8))
assert len(R) == 64 == 2 ** 6 and len(P) == 256
assert R == {p for p in P if matched(p, 3)}
made = set()
for bits in product((0, 1), repeat=6):  # 64 sets -> 64 patterns, and the detective recovers each set
    want = [i + 1 for i, b in enumerate(bits) if b]
    p = (0,) * 8
    for i in want:
        p = move(p, i, 3)
    assert detective(p, 3) == (want, (0,) * 8)
    made.add(p)
assert made == R
# detective example, step by step (brief + narration)
p = (0,) * 8
for i in (1, 3, 4):
    p = move(p, i, 3)
steps = [s(p)]
for i in (1, 3, 4):
    p = move(p, i, 3)
    steps.append(s(p))
assert steps == ["TTHHHTHH", "HHTHHTHH", "HHHTTTHH", "HHHHHHHH"]
# --- solution 2 ---
assert [[j for j in range(1, 9) if (j - 1) % 3 == c] for c in range(3)] == [[1, 4, 7], [2, 5, 8], [3, 6]]
for m, par, w in [(3, 0, 4), (3, 1, 4), (2, 0, 2), (2, 1, 2)]:
    assert sum(sum(q) % 2 == par for q in product((0, 1), repeat=m)) == w
even = [p for p in P if all(t % 2 == 0 for t in tails(p, 3))]
odd = [p for p in P if all(t % 2 for t in tails(p, 3))]
assert len(even) == len(odd) == 32 == 4 * 4 * 2
# sol2-reach example: used moves 2, 3, 6
assert detective(tuple("HT".index(c) for c in "HTHHTTTT"), 3) == ([2, 3, 6], (0,) * 8)
p = tuple("HT".index(c) for c in "HTHHTTTT")
assert tails(p, 3) == [1, 3, 1]
shown = [s(p := move(p, i, 3)) for i in (2, 3, 6)]
assert shown == ["HHTTTTTT", "HHHHHTTT", "HHHHHHHH"]
# --- traps ---
assert 2 ** 3 == 8 and len(even) == 32
assert sum(tails(p, 3)[0] % 2 == tails(p, 3)[1] % 2 for p in P) == 128
assert not any(sum(p) == 1 for p in R)
# --- variant: 7 coins, turn 4 ---
V = reach(7, 4)
assert len(V) == 16 == 2 ** 4 and V == {p for p in product((0, 1), repeat=7) if matched(p, 4)}
assert all(detective(p, 4)[1] == (0,) * 7 for p in V)
# --- bank, script ---
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-104":
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((x for x in map(find, o) if x), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == "\\(64\\)" and "Eight coins" in q["prompt"]
n = json.loads((HERE / "narration.json").read_text())
lines = [l for sc in n["scenes"] for l in sc["lines"]]
assert set(n["captions"]) <= set(lines)
caps = [n["captions"].get(l, l) for l in lines]
assert len(lines) <= 60 and max(map(len, caps)) <= 105, (len(lines), [l for l in caps if len(l) > 105])
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and "64" not in meta["title"]
print("all checks passed:", len(lines), "lines")
