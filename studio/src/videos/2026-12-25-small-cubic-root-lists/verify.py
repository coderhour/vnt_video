"""Checks every number in 2026-12-25-small-cubic-root-lists (brute force)."""
import json
from itertools import combinations_with_replacement, product
from pathlib import Path

SLUG = "2026-12-25-small-cubic-root-lists"


def spp(t):
    """(sum, pair sum, product) of a root list; a = -sum, b = pair sum, c = -product."""
    r, s, u = t
    return r + s + u, r * s + s * u + u * r, r * s * u


def lists(pool, allowed):
    """Sorted root lists whose coefficients (a, b, c) are all in `allowed`."""
    return {t for t in combinations_with_replacement(pool, 3)
            if -spp(t)[0] in allowed and spp(t)[1] in allowed and -spp(t)[2] in allowed}


def by_coefficients(allowed):
    """Independent count: for each (a, b, c), divide out integer roots (all |roots| <= 1 + max|coef|)."""
    n, m = 0, 1 + max(map(abs, allowed))
    for a, b, c in product(allowed, repeat=3):
        for r in range(-m, m + 1):
            if r**3 + a * r * r + b * r + c == 0:
                p, q = a + r, b + r * (a + r)  # x^2 + px + q
                n += any(x * x + p * x + q == 0 for x in range(-m, m + 1))  # one integer root => both
                break
    return n


T = lambda *ts: {tuple(sorted(t)) for t in ts}
R = range(-20, 21)
G = lists(R, range(-2, 3))
assert len(G) == by_coefficients(range(-2, 3)) == 14
assert len({spp(t) for t in G}) == 14  # different lists, different polynomials
assert max(abs(r) for t in G for r in t) == 2

# expansion, at many x
for t in G:
    s, p, q = spp(t)
    assert all((x - t[0]) * (x - t[1]) * (x - t[2]) == x**3 - s * x * x + p * x - q for x in range(-5, 6))

# s1-test
assert spp((1, -1, 2)) == (2, -1, -2) and [1 * -1, -1 * 2, 2 * 1] == [-1, -2, 2]

# solution 1
nozero = {t for t in G if 0 not in t}
assert nozero == T((1, 1, -1), (1, -1, -1), (1, -1, 2), (1, -1, -2))
assert spp((1, 1, 1))[0] == 3 and spp((-1, -1, -1))[0] == -3
assert spp((1, 1, 2))[0] == 4 and spp((-1, -1, -2))[0] == -4
assert spp((1, 1, -2)) == (0, -3, -2) and spp((-1, -1, 2)) == (0, -3, 2)
zero = G - nozero
two_zeros = {t for t in zero if t.count(0) >= 2}
assert two_zeros == T(*[(0, 0, k) for k in range(-2, 3)])
assert zero - two_zeros == T((0, 1, 1), (0, -1, -1), (0, 1, -1), (0, 1, -2), (0, -1, 2))
assert len(nozero) == 4 and len(zero) == 5 + 3 + 2 == 10

# solution 2: every list from -2..2 by sum
P = set(combinations_with_replacement(range(-2, 3), 3))
sums = {k: {t for t in P if sum(t) == k} for k in range(-2, 3)}
assert sums[2] == T((2, 2, -2), (2, 1, -1), (2, 0, 0), (1, 1, 0)) and sums[2] - G == T((2, 2, -2))
assert sums[1] == T((2, 1, -2), (2, 0, -1), (1, 1, -1), (1, 0, 0)) and sums[1] - G == T((2, 1, -2))
assert sums[0] == T((2, 0, -2), (2, -1, -1), (1, 1, -2), (1, 0, -1), (0, 0, 0))
assert sums[0] & G == T((0, 0, 0), (1, 0, -1))
assert spp((2, 2, -2)) == (2, -4, -8) and spp((2, 1, -2)) == (1, -4, -4)
assert [spp(t)[1] for t in ((2, 0, -2), (2, -1, -1), (1, 1, -2))] == [-4, -3, -3]
flip = lambda t: tuple(sorted(-r for r in t))
assert {flip(t) for t in G} == G and {t for t in G if flip(t) == t} == T((0, 0, 0), (1, 0, -1))
assert 2 * (3 + 3) + 2 == 14

# traps
assert len({t for t in G if len(set(t)) == 3}) == 5
assert {t for t in G if len(set(t)) == 3} == T((1, -1, 2), (1, -1, -2), (0, 1, -1), (0, 1, -2), (0, -1, 2))
assert len({t for t in G if t.count(0) <= 1}) == 9
assert len(G - T((0, 0, 2), (0, 0, -2))) == 12
no_pair = {t for t in P if abs(spp(t)[0]) <= 2 and abs(spp(t)[2]) <= 2}
assert len(no_pair) == 17 and no_pair - G == sums[0] - G

# bank
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c4-055":
                return o
            o = list(o.values())
        return next((f for v in o if (f := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(14\)"

# variant: a, b, c in {0, 1, 2, 3}
V = lists(R, range(0, 4))
assert V == T((0, 0, 0), (0, 0, -1), (0, 0, -2), (0, 0, -3), (0, -1, -1), (0, -1, -2), (-1, -1, -1))
assert len(V) == by_coefficients(range(0, 4)) == 7
assert V == {t for t in combinations_with_replacement(range(-3, 1), 3) if sum(t) >= -3}

# narration and meta limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
meta = json.loads((Path(__file__).resolve().parents[4] / "videos" / SLUG / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"]
print("lines:", len(lines), "words:", sum(len(l.split()) for l in lines), "- all checks pass")
