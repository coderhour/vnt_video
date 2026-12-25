"""Checks for 2026-12-25-quartic-hidden-square (amc_practice_amc10_mixed_template:c4-128)."""
import json
from math import isclose, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name


def mul(a, b):  # coefficient lists, highest power first
    out = [0] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            out[i + j] += x * y
    return out


def val(c, x):
    r = 0
    for k in c:
        r = r * x + k
    return r


def real_roots(c):
    """Blind root search: scan f' for sign changes, bisect, keep critical points where f = 0, plus f sign changes."""
    n = len(c) - 1
    d = [k * (n - i) for i, k in enumerate(c[:-1])]
    B = 1 + max(abs(k) for k in c)

    def bis(p):
        N, res = 40000, []
        xs = [-B + 2 * B * (i + 0.5137) / N for i in range(N)]
        for a, b in zip(xs, xs[1:]):
            if val(p, a) * val(p, b) < 0:
                for _ in range(100):
                    m = (a + b) / 2
                    a, b = (a, m) if val(p, a) * val(p, m) <= 0 else (m, b)
                res.append((a + b) / 2)
        return res
    return sorted(bis(c) + [x for x in bis(d) if abs(val(c, x)) < 1e-9])


P, V = [1, -6, 7, 6, 1], [1, -10, 19, 30, 9]
for poly, q, ans in ((P, [1, -3, -1], 11), (V, [1, -5, -3], 31)):
    assert mul(q, q) == poly
    roots = real_roots(poly)
    assert len(roots) == 2 and isclose(sum(r * r for r in roots), ans, abs_tol=1e-6)
    s, p = -q[1], q[2]
    assert s * s - 4 * p > 0 and s * s - 2 * p == ans
    for r, w in zip(roots, ((s - sqrt(s * s - 4 * p)) / 2, (s + sqrt(s * s - 4 * p)) / 2)):
        assert isclose(r, w, abs_tol=1e-6)
assert 9 + 4 == 13 and 25 + 12 == 37

# the other sign for the last part fails
assert mul([1, -3, 1], [1, -3, 1]) == [1, -6, 11, -6, 1]
assert mul([1, -5, 3], [1, -5, 3])[2:4] == [31, -30]
# Solution 2: P(x)/x^2 = t^2 - 6t + 9 with t = x - 1/x; both roots have x^2 = 3x + 1
for x in (-3.7, -0.4, 0.9, 2.2, 5.1):
    t = x - 1 / x
    assert isclose(val(P, x) / x**2, (x**2 + 1 / x**2) - 6 * t + 7) and isclose(x**2 + 1 / x**2, t * t + 2)
    assert isclose(val(P, x) / x**2, (t - 3) ** 2, abs_tol=1e-9)
r = real_roots(P)
assert all(isclose(x * x, 3 * x + 1, abs_tol=1e-6) for x in r) and val(P, 0) == 1
# wrong choices: A sum, B last part +1, C squared sum, E every root twice
assert [round(sum(r)), 3**2 - 2 * 1, round(sum(r)) ** 2, 2 * 11] == [3, 7, 9, 22]
# graph facts in the brief
assert [round(x, 2) for x in r] == [-0.30, 3.30] and val(P, 1.5) == 10.5625 and val(P, -1) == val(P, 4) == 9

bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c4-128':
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                if (f := find(v)):
                    return f
    b = find(json.loads(bank.read_text()))
    assert b['correct_index'] == 3 and '11' in b['choices'][3]

nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(nar['captions']) <= set(lines)
assert [l for l in lines if 'Vantee' in l] == ["Hi, I'm Vantee."]
assert all(len(nar['captions'].get(l, l)) <= 100 for l in lines)
meta = json.loads((HERE.parents[3] / 'videos' / SLUG / 'meta.json').read_text())
assert len(meta['title']) <= 60 and meta['title'] == nar['title'] and '0:00 The question' in meta['description']
print('all checks pass:', len(lines), 'lines')
