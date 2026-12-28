"""Verify amc_practice_amc10_mock_test_template:c1-453 (square side 2, random P, APB and BPC both
obtuse), its wrong-choice stories and the variant. Run from anywhere: python3 verify.py"""
import json
from math import pi, acos, degrees, hypot, isclose
from pathlib import Path

A, B, C, D = (0, 0), (2, 0), (2, 2), (0, 2)     # y up
M, N, O = (1, 0), (2, 1), (1, 1)


def dist(p, q): return hypot(p[0] - q[0], p[1] - q[1])


def angle(p, x, y):
    ux, uy, vx, vy = x[0] - p[0], x[1] - p[1], y[0] - p[0], y[1] - p[1]
    return degrees(acos(max(-1, min(1, (ux * vx + uy * vy) / (hypot(ux, uy) * hypot(vx, vy))))))


# --- brute force on a grid of midpoints, from the angles alone ---
G = 1000
both = either = apb = bpc = quarter = 0
for i in range(G):
    for j in range(G):
        p = ((i + .5) * 2 / G, (j + .5) * 2 / G)
        a, b = angle(p, A, B) > 90, angle(p, B, C) > 90
        in_m, in_n = dist(p, M) < 1, dist(p, N) < 1
        assert (a, b) == (in_m, in_n)            # Thales
        little = p[0] > 1 and p[1] < 1           # square M B N O
        if a: assert p[1] < 1                    # only the half-disk, bottom half
        if b: assert p[0] > 1
        if a and b: assert little                # the lens sits in the little square
        if little:
            assert in_m or in_n                  # the two quarter-disks leave no gap
            # each covers its own side of BO (line x + y = 2)
            assert in_m if p[0] + p[1] < 2 else in_n
            quarter += in_m
        both += a and b; either += a or b; apb += a; bpc += b
T = G * G
near = lambda count, exact: abs(count / T - exact) < 1e-3

lens = pi / 2 - 1
answer = lens / 4
assert isclose(answer, pi / 8 - 1 / 4) and near(both, answer)
assert isclose(lens, 2 * (pi / 4 - 1 / 2)) and isclose(lens, pi / 4 + pi / 4 - 1)

# --- figure facts ---
for q in (B, O):
    assert dist(q, M) == dist(q, N) == 1         # both circles pass through B and O
assert dist(M, B) == dist(B, N) == dist(N, O) == dist(O, M) == 1 and dist(M, N) == dist(B, O)

# --- choices (bank order) ---
ch = {'A': pi / 8 - 1 / 4, 'B': pi / 16, 'C': pi / 4 - 1 / 2, 'D': pi / 8, 'E': pi / 2 - 1}
assert [k for k, v in ch.items() if isclose(v, answer)] == ['A']
assert near(quarter, ch['B']) and isclose(ch['B'], (pi / 4) / 4)     # one quarter-disk
assert isclose(ch['C'], lens / 2)                                    # divided by the side
assert near(apb, ch['D']) and near(bpc, ch['D'])                     # one chosen angle
assert isclose(ch['D'], (pi / 4 + pi / 4) / 4)                       # forgot the little square
assert isclose(ch['E'], lens)                                        # never divided
assert [k for k, v in ch.items() if v > 1 / 4] == ['C', 'D', 'E']    # quick check
assert abs(both / apb - bpc / T) > .02                               # not independent: don't multiply

# --- variant: at least one obtuse ---
variant = (pi / 2 + pi / 2 - lens) / 4
assert isclose(variant, (pi / 2 + 1) / 4) and isclose(variant, pi / 8 + 1 / 4) and near(either, variant)

# --- demo points used in brief.md: (APB, BPC) in whole degrees ---
for p, want in {(.75, 1.3): (74, 75), (1.2, .35): (140, 88), (1.2, 1.4): (70, 97), (1.6, .6): (103, 130)}.items():
    assert (round(angle(p, A, B)), round(angle(p, B, C))) == want, (p, angle(p, A, B), angle(p, B, C))
assert isclose(angle((1.5, 3 ** .5 / 2), A, B), 90)

# --- bank and script ---
here = Path(__file__).resolve().parent
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c1-453': return x
            x = list(x.values())
        return next((r for r in map(find, x) if r), None) if isinstance(x, list) else None
    q = find(json.loads(bank.read_text()))
    assert q['correct_index'] == 0 and q['choices'][0] == r'\(\frac{\pi}{8} - \frac{1}{4}\)'
lines = [l for s in json.loads((here / 'narration.json').read_text())['scenes'] for l in s['lines']]
assert len(lines) <= 58
print('all checks passed;', len(lines), 'lines; longest', max(len(l.replace('<short pause> ', '')) for l in lines),
      '; answer', answer, 'variant', variant)
