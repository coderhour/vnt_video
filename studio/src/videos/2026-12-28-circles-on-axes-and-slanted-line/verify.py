"""Checks for amc_practice_amc10_mock_test_template:c4-119 (circles tangent to both axes and 3x+4y=12)."""
from fractions import Fraction as F
from pathlib import Path
import itertools, json, math

HERE = Path(__file__).resolve().parent


def tangent_circles(a, b, c):
    """All circles tangent to x=0, y=0 and a x + b y = c (exact, by sign cases)."""
    n = math.isqrt(a * a + b * b)
    assert n * n == a * a + b * b
    out = set()
    for sx, sy in itertools.product((1, -1), repeat=2):
        k = a * sx + b * sy  # center (sx r, sy r): |k r - c| = n r
        for sign in (1, -1):
            if k != sign * n and (r := F(c, k - sign * n)) > 0:
                assert abs(k * r - c) == n * r
                out.add((sx * r, sy * r, r))
    return out


# question
circ = tangent_circles(3, 4, 12)
assert circ == {(1, 1, 1), (6, 6, 6), (-2, 2, 2), (3, -3, 3)}
choices = [1, 6, 7, 10, 12]
assert sum(c[2] for c in circ) == 12 == choices[4]

# independent grid search over centers (x, +-x), step 1/200, in integers
found = {(F(i, 200), F(j, 200)) for i in range(-4000, 4001) if i for j in (i, -i)
         if abs(3 * i + 4 * j - 2400) == 5 * abs(i)}
assert found == {c[:2] for c in circ}

# the slanted line: intercepts 4 and 3, sides 3-4-5
assert 3 * 4 == 12 == 4 * 3 and math.hypot(3, 4) == 5


def tangent_equations(legx, legy, hyp, inside, across, left, low):
    """The four equal-tangent equations; each is linear in r, so its root is unique."""
    r = inside; assert (legx - r) + (legy - r) == hyp
    r = across; assert (r - legx) + (r - legy) == hyp
    r = left;   assert legx + r == hyp + (legy - r)
    r = low;    assert legy + r == hyp + (legx - r)


tangent_equations(4, 3, 5, 1, 6, 2, 3)


def touch(cx, cy, a, b, c):
    t = F(a * cx + b * cy - c, a * a + b * b)
    return cx - a * t, cy - b * t


# touch points on the slanted line, as in brief.md (inside, across: on segment AB; left: beyond A; low: beyond B)
for (cx, cy), p in {(1, 1): ('1.6', '1.8'), (6, 6): ('2.4', '1.2'), (-2, 2): ('-0.8', '3.6'), (3, -3): ('4.8', '-0.6')}.items():
    assert touch(cx, cy, 3, 4, 12) == tuple(map(F, p))

# solution 2: the four centers, with the working rows of brief.md
assert 7 * 6 - 12 == 5 * 6 and 12 - 7 * 1 == 5 * 1      # (r, r)
assert 12 - 2 == 5 * 2 and F(-3) - 12 == 5 * F(-3)      # (-r, r); the other sign gives r = -3
assert 3 + 12 == 5 * 3                                  # (r, -r)
assert 7 * -6 + 12 == 5 * -6                            # (-r, -r): only root is negative

# bonus: in a right triangle the four radii add up to the perimeter
for p in range(2, 30):
    for q in range(1, p):
        a, b, c = p * p - q * q, 2 * p * q, p * p + q * q
        assert sum(x[2] for x in tangent_circles(a, b, a * b)) == a + b + c
assert 3 + 4 + 5 == 12

# wrong choices
inside, big, left, low = 1, 6, 2, 3
assert inside == choices[0]
assert big == inside + left + low == choices[1]
assert inside + big == choices[2] == sum(r for x, y, r in circ if x > 0 and y > 0)
assert inside + big + low == choices[3]

# variant: 8x + 15y = 120
v = tangent_circles(8, 15, 120)
assert v == {(3, 3, 3), (20, 20, 20), (-5, 5, 5), (12, -12, 12)}
assert 8 * 15 == 120 and math.hypot(8, 15) == 17
tangent_equations(15, 8, 17, 3, 20, 5, 12)
assert sum(c[2] for c in v) == 3 + 20 + 5 + 12 == 40 == 8 + 15 + 17

# script limits and leftovers from the parent
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
text = ' '.join(lines).lower()
assert len(lines) <= 58 and max(map(len, lines)) <= 100
assert 'the answer is e!' in text
assert not any(w in text for w in ('eleven', 'thirteen', 'thirty', 'sixty', 'answer is d', 'is drawn'))
print('all checks pass:', len(lines), 'lines')
