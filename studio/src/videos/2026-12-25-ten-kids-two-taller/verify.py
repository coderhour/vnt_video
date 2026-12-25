"""Checks for the "ten kids, at most 2 taller in front" video. Kid 1 = tallest; index 0 = front of the line."""
import json
import sys
from itertools import permutations
from math import factorial, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def blocked(line, m=2):
    return [k for i, k in enumerate(line) if sum(j < k for j in line[:i]) > m]


def front_to_back(n, m):
    """Every good line, by exhaustive search from the front (independent of both solutions)."""
    def go(line, left):
        if not left:
            yield line
        for k in left:
            if sum(j < k for j in line) <= m:
                yield from go(line + (k,), left - {k})
    return list(go((), frozenset(range(1, n + 1))))


def tallest_first(n, m):
    lines = [()]
    for k in range(1, n + 1):
        spots = range(min(k - 1, m) + 1)
        lines = [x[:s] + (k,) + x[s:] for x in lines for s in spots]
    return lines


def back_first(n, m):
    lines = [((), tuple(range(1, n + 1)))]
    for _ in range(n):
        lines = [((k,) + x, tuple(j for j in left if j != k)) for x, left in lines for k in left[:m + 1]]
    return [x for x, _ in lines]


# plain brute force over all orders for small n, against the search and both solutions
for m in (2, 3):
    for n in range(1, 8):
        brute = {p for p in permutations(range(1, n + 1)) if not blocked(p, m)}
        for f in (front_to_back, tallest_first, back_first):
            r = f(n, m)
            assert len(r) == len(set(r)) and set(r) == brute

# the question
good = set(front_to_back(10, 2))
assert len(good) == 13122 == 2 * 3**8 == 2 * 6561 and 81 * 81 == 3**8
for f in (tallest_first, back_first):
    r = f(10, 2)
    assert len(r) == 13122 and set(r) == good

# traps and variant
assert (3**9, 2 * 3**9, 3**10, factorial(10)) == (19683, 39366, 59049, 3628800)
assert len(front_to_back(6, 3)) == 384 == 1 * 2 * 3 * 4**3 == 6 * 64

# lines drawn on screen
assert blocked((1, 2, 3, 4)) == [4] and not blocked((1, 2, 4, 3))
SPOTS = [0, 0, 2, 1, 2, 2, 0, 1, 2, 1]  # how many kids each new kid stands behind
STEPS, x = [], ()
for k, s in enumerate(SPOTS, 1):
    x = x[:s] + (k,) + x[s:]
    STEPS.append(x)
    assert not blocked(x)
assert STEPS[2] == (2, 1, 3) and STEPS[3] == (2, 4, 1, 3) and STEPS[4] == (2, 4, 5, 1, 3)
FINAL = (7, 10, 8, 9, 2, 4, 6, 5, 1, 3)
assert x == FINAL and FINAL in good
left, ALLOWED = list(range(1, 11)), []
for k in reversed(FINAL):
    ALLOWED.append(tuple(left[:3]))
    assert k in left[:3]
    left.remove(k)
assert ALLOWED == [(1, 2, 3), (1, 2, 4), (2, 4, 5), (2, 4, 6), (2, 4, 7), (2, 7, 8), (7, 8, 9), (7, 8, 10), (7, 10), (7,)]
assert prod(map(len, ALLOWED)) == 13122
THUMB = (7, 10, 8, 9, 2, 4, 6, 1, 5, 3)
assert blocked(THUMB) == [5]
assert not blocked((3, 5, 2, 6, 1, 4), 3)  # variant card
assert not blocked((4, 5, 6, 3, 2, 1), 3)

# figure: 10 bars fit the frame, strictly ordered heights
H = [440 - 34 * (k - 1) for k in range(1, 11)]
X = [330 + 140 * i for i in range(10)]
assert H == sorted(H, reverse=True) and H[-1] == 134 and X[-1] + 55 == 1645

# bank and script limits
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-144" and "choices" in o:
                return o
            o = list(o.values())
        return next((f for v in o if (f := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(13122\)"
sys.path.insert(0, str(ROOT / ".claude/skills/math-explainer/scripts"))
from tts import caption  # noqa: E402
n = json.loads((HERE / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60
for x in lines:
    c = n.get("captions", {}).get(x) or caption(x, True)
    if "-v" in sys.argv:
        print(len(c), c)
    assert len(c) <= 100, c
print(f"all checks pass, {len(lines)} lines")
