"""Checks for 2026-12-24-decimal-tape-two-apart: when does 1/n + 1/(n+2) terminate, n = 1..1000."""
import json
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent


def friendly(k):
    for p in (2, 5):
        while k % p == 0:
            k //= p
    return k == 1


def stops(x): return friendly(x.denominator)  # Fraction is already in lowest terms
def works(gap): return [n for n in range(1, 1001) if stops(F(1, n) + F(1, n + gap))]


# brute force, a second test that never factors, and the choices
ans = works(2)
assert ans == [2, 8] and [1, 2, 3, 4, 5].index(len(ans)) == 1
assert ans == [n for n in range(1, 1001) if 10**20 * (2 * n + 2) % (n * (n + 2)) == 0]
assert F(1, 2) + F(1, 4) == F(3, 4) == F("0.75") and F(1, 8) + F(1, 10) == F(9, 40) == F("0.225")
assert F(1, 3) + F(1, 5) == F(8, 15) and not stops(F(8, 15)) and F(1, 3) + F(1, 6) == F(1, 2)
assert F(7, 20) == F(35, 100)

# solution 1: a bad prime never cancels, so both numbers must be friendly
for gap in (2, 4):
    for n in range(1, 1001):
        s = F(1, n) + F(1, n + gap)
        assert stops(s) == (friendly(n) and friendly(n + gap))
        for p in (3, 7, 11, 13):
            if n * (n + gap) % p == 0:
                assert (2 * n + gap) % p and s.denominator % p == 0
fr = [k for k in range(1, 1003) if friendly(k)]
rows = [[m * 2**i for i in range(10) if m * 2**i <= 1002] for m in (1, 5, 25, 125, 625)]
assert sorted(sum(rows, [])) == fr and [len(r) for r in rows] == [10, 8, 6, 4, 1] and len(fr) == 29
assert fr == [1, 2, 4, 5, 8, 10, 16, 20, 25, 32, 40, 50, 64, 80, 100, 125, 128, 160, 200, 250,
              256, 320, 400, 500, 512, 625, 640, 800, 1000]
assert [(a, a + 2) for a in fr if a + 2 in fr] == [(2, 4), (8, 10)]
gaps = [(b - a, a, b) for a, b in zip(fr, fr[1:]) if a >= 10]
assert min(gaps) == (3, 125, 128)

# solution 2: odd, then halves
five = [1, 5, 25, 125, 625]
assert min(b - a for a, b in zip(five, five[1:])) == 4
assert [m for m in range(1, 501) if friendly(m) and friendly(m + 1)] == [1, 4]
assert 1002 // 2 == 501 < 625
assert (24 % 3, 26 % 13, 6 % 3, 124 % 31, 126 % 7) == (0,) * 5

# traps
assert not stops(F(1) + F(1, 3)) and F(1) + F(1, 3) == F(4, 3)
assert [(a, b) for a in fr for b in fr if b - a in (1, 2)] == [(1, 2), (2, 4), (4, 5), (8, 10)]
assert [k for k in fr if k < 10] == [1, 2, 4, 5, 8]

# variant: 1/n + 1/(n+4)
assert works(4) == [1, 4, 16]
assert [F(1, n) + F(1, n + 4) for n in (1, 4, 16)] == [F("1.2"), F("0.375"), F("0.1125")]

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
print("ok: answer B = 2, n =", ans, "| variant: 3, n =", works(4), "| lines:", len(lines))
