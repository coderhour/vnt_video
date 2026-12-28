"""Verify amc_practice_amc10_algebra_template:c6-059 and its variant.
(x-1)(x-3)(x-5)(x-7) = k has exactly four different real solutions for how many integers k?  Answer 24 (choice D).
Variant: x(x-4)(x-6)(x-10) = k  ->  168.
"""
import json
from pathlib import Path

import sympy as sp

x, u, t = sp.symbols("x u t", real=True)


def eq(a, b):
    return sp.expand(a - b) == 0


def roots(expr, k):
    return len(set(sp.real_roots(sp.Poly(sp.expand(expr - k), x))))


# --- Brute force -------------------------------------------------------------
P = (x - 1) * (x - 3) * (x - 5) * (x - 7)
counts = {k: roots(P, k) for k in range(-40, 41)}
good = [k for k, c in counts.items() if c == 4]
choices = [9, 16, 23, 24, 25]
assert good == list(range(-15, 9)) and choices[3] == len(good) == 24
assert all(counts[k] == 2 for k in range(9 + 1, 41))   # above the hump
assert counts[9] == 3                                  # touches the hump
assert counts[-16] == 2                                # touches both dips
assert all(counts[k] == 0 for k in range(-40, -16))    # below the dips

# --- Solution 1 --------------------------------------------------------------
assert eq((x - 1) * (x - 7), x**2 - 8 * x + 7)
assert eq((x - 3) * (x - 5), x**2 - 8 * x + 15)
assert 7 + 15 == 2 * 11
U = x**2 - 8 * x + 11
assert eq(U - 4, (x - 1) * (x - 7)) and eq(U + 4, (x - 3) * (x - 5))
assert eq((u - 4) * (u + 4), u**2 + 4 * u - 4 * u - 16) and eq(P, U**2 - 16)
assert eq((x - 4) ** 2, x**2 - 8 * x + 16) and eq(U, (x - 4) ** 2 - 5)
for uv, n in [(3, 2), (-3, 2), (-4, 2), (-5, 1), (-6, 0)]:
    assert roots(U, uv) == n
assert sp.solve(U + 5, x) == [4]
assert [k for k in range(-40, 41) if 0 < k + 16 < 25] == good
assert (sum(k < 0 for k in good), good.count(0), sum(k > 0 for k in good)) == (15, 1, 8)

# --- Solution 2 --------------------------------------------------------------
Pt = P.subs(x, t + 4)
assert eq(Pt, (t + 3) * (t + 1) * (t - 1) * (t - 3)) and eq(Pt, (t**2 - 1) * (t**2 - 9))
assert eq((t**2 - 1) - (t**2 - 9), 8)
assert Pt.subs(t, 0) == 9
assert eq(u * (u + 8), (u + 4) ** 2 - 16)              # eight apart: smallest product (-4)(4) = -16
assert (5 - 9, 5 - 1) == (-4, 4) and sp.expand(Pt.subs(t, sp.sqrt(5))) == -16
assert set(sp.solve(sp.diff(Pt, t), t)) == {0, sp.sqrt(5), -sp.sqrt(5)}

# --- Traps -------------------------------------------------------------------
assert len([k for k in good if k >= 0]) == choices[0]  # A: only 0..8
assert len([k for k in good if k <= 0]) == choices[1]  # B: only -15..0
assert 8 - (-15) == choices[2]                         # C: subtract the ends
assert len(good + [9]) == choices[4]                   # E: include k = 9

# --- Variant -----------------------------------------------------------------
V = x * (x - 4) * (x - 6) * (x - 10)
assert eq(x * (x - 10), x**2 - 10 * x) and eq((x - 4) * (x - 6), x**2 - 10 * x + 24)
UV = x**2 - 10 * x + 12
assert eq(UV - 12, x * (x - 10)) and eq(UV + 12, (x - 4) * (x - 6))
assert eq(V, UV**2 - 144) and eq(UV, (x - 5) ** 2 - 13) and 13**2 == 169
vgood = [k for k in range(-160, 41) if roots(V, k) == 4]
assert vgood == list(range(-143, 25)) == [k for k in range(-160, 41) if 0 < k + 144 < 169]
assert len(vgood) == 143 + 1 + 24 == 168
assert V.subs(x, 5) == 25

# --- Script ------------------------------------------------------------------
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert "The answer is twenty-four, choice D." in lines
assert not any(w in l for l in lines for w in ("times x plus", "x plus one", "plus eight x", "x plus four"))  # parent leftovers

print("all checks pass: answer 24 (D), variant 168")
