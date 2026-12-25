"""Checks for 2026-12-25-chord-stops-at-the-side. Runs from any directory."""
import json
import math
from fractions import Fraction as Fr
from pathlib import Path

HERE = Path(__file__).resolve().parent
OMEGA = complex(0.5, math.sqrt(3) / 2)  # +60 degree turn


def close(a, b, tol=1e-9):
    assert abs(a - b) < tol, (a, b)


def angle(p, q, r):
    """Angle PQR in degrees."""
    return abs(math.degrees(math.atan2(((p - q) / (r - q)).imag, ((p - q) / (r - q)).real)))


def cross_point(p, q, r, s):
    d1, d2 = q - p, s - r
    t = ((r - p).real * d2.imag - (r - p).imag * d2.real) / (d1.real * d2.imag - d1.imag * d2.real)
    return p + t * d1


def figure(bd, cd):
    """Find the figure from the prompt alone: slide D along the arc until BD : CD is right, then scale."""
    A, B, C = (complex(math.cos(math.radians(t)), math.sin(math.radians(t))) for t in (90, 210, 330))
    lo, hi = 210.0, 330.0
    for _ in range(200):
        mid = (lo + hi) / 2
        D = complex(math.cos(math.radians(mid)), math.sin(math.radians(mid)))
        if abs(D - B) / abs(D - C) < bd / cd:
            lo = mid
        else:
            hi = mid
    R = bd / abs(D - B)
    A, B, C, D = (z * R for z in (A, B, C, D))
    close(abs(D - B), bd), close(abs(D - C), cd)
    E = cross_point(A, D, B, C)
    return R, A, B, C, D, E


def check(bd, cd):
    R, A, B, C, D, E = figure(bd, cd)
    F = D + bd * (A - D) / abs(A - D)
    # Solution 1
    close(angle(A, D, B), 60), close(angle(A, D, C), 60), close(angle(B, D, C), 120)
    close(abs(F - B), bd)                                   # BDF equilateral
    close(angle(A, B, F), angle(C, B, D))                   # both = 60 - angle FBC
    close(angle(A, B, F) + angle(F, B, C), 60), close(angle(F, B, C) + angle(C, B, D), 60)
    close(B + (D - B) * OMEGA, F), close(B + (C - B) * OMEGA, A)   # rigid +60 spin about B: BDC -> BFA
    close(abs(A - F), cd)
    close(((F - B) / (D - C)).imag, 0)                      # BF parallel to CD
    close(abs(F - E) / abs(E - D), bd / cd)
    close(abs(F - E) + abs(E - D), bd)                      # E is between F and D
    # Solution 2
    s = abs(A - B)
    close(abs(A - D) * s, s * cd + bd * s)                  # Ptolemy
    k = math.sqrt(3) / 2
    x = abs(E - D)
    dist = lambda p, a, b: abs(((p - a) * (b - a).conjugate()).imag) / abs(b - a)
    close(dist(E, D, B), k * x), close(dist(E, D, C), k * x), close(dist(C, B, D), k * cd)
    close((bd + cd) * x, bd * cd)
    return dict(R=R, A=A, B=B, C=C, D=D, E=E, F=F, G1=D + x / 2 * (B - D) / bd,
                G2=D + x / 2 * (C - D) / cd, H=D + cd / 2 * (D - B) / bd)


main = check(3, 6)
A, D, E, F = (main[k] for k in "ADEF")
close(abs(A - E), 7), close(abs(E - D), 2), close(abs(F - E), 1), close(abs(A - D), 9)
close(main["R"], math.sqrt(21)), close(abs(A - main["B"]), 3 * math.sqrt(7))
assert abs(angle(A, E, main["C"]) - 90) > 5                 # not a right angle at E

# exact: x with 3x + 6x = 18
assert Fr(3 * 6, 3 + 6) == 2 and 9 - 2 == 7

choices = [4, 5, 6, 7, 9]
assert choices.index(7) == 3
# wrong-choice sums: A, B, C, E
assert [6 - 2, 6 - 1, 9 - 3, 3 + 6] == [4, 5, 6, 9]

# variant: BD = 4, AD = 16 -> CD = AF = 12, FE = 1, ED = 3, AE = 13
var = check(4, 12)
close(abs(var["A"] - var["D"]), 16), close(abs(var["A"] - var["F"]), 12)
close(abs(var["F"] - var["E"]), 1), close(abs(var["E"] - var["D"]), 3), close(abs(var["A"] - var["E"]), 13)

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-674":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (r := find(v)):
                    return r
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(7\)"

narr = HERE / "narration.json"
if narr.exists():
    n = [l for s in json.loads(narr.read_text())["scenes"] for l in s["lines"]]
    assert len(n) <= 60, len(n)
    assert all(len(l) <= 105 for l in n), [l for l in n if len(l) > 105]
    print("lines:", len(n))
for name, fig in (("main", main), ("variant", var)):
    print(name, {k: (round(v.real, 4), round(v.imag, 4)) if isinstance(v, complex) else round(v, 4) for k, v in fig.items()})
print("all checks pass")
