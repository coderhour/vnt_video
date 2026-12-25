"""Checks for 2026-12-24-tilted-rectangle-29-by-22. Run from anywhere: python3 verify.py"""
import json
from math import gcd, isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def hyp(a, b):
    c = isqrt(a * a + b * b)
    return c if c * c == a * a + b * b else None


def brute(W, H):
    """All (AP, AS, BP, BQ, SP, PQ). An inscribed rectangle is a parallelogram (C=A, D=B) with a right angle at P."""
    return [(a, b, W - a, H - b, hyp(a, b), hyp(W - a, H - b)) for a in range(1, W) for b in range(1, H)
            if hyp(a, b) and hyp(W - a, H - b) and a * (W - a) == b * (H - b)]


def shapes(limit):
    return sorted((p + q, p, q, hyp(p, q)) for q in range(1, limit) for p in range(1, q)
                  if gcd(p, q) == 1 and hyp(p, q) and p + q <= limit)


def by_test(W, H):
    """Solution 1: multiples of short + long = W, other legs = H (either triangle may be the bigger)."""
    return [(p, q, s, t) for _, p, q, _ in shapes(W) for s in range(1, W) for t in range(1, W)
            if s * p + t * q == W and s * q + t * p == H]


def by_factor(W, H):
    """Solution 2: (s+t)(p+q) = W+H and (t-s)(q-p) = W-H, W > H."""
    out = []
    for n in range(2, W + H):
        if (W + H) % n:
            continue
        tot = (W + H) // n
        for s in range(1, n):
            t = n - s
            if t > s and (W - H) % (t - s) == 0:
                d = (W - H) // (t - s)
                if (tot - d) % 2 == 0 and tot > d:
                    p, q = (tot - d) // 2, (tot + d) // 2
                    if hyp(p, q) and gcd(p, q) == 1:
                        out.append((p, q, s, t))
    return out


assert brute(29, 22) == [(5, 12, 24, 10, 13, 26), (24, 10, 5, 12, 26, 13)]  # one picture and its mirror image
assert [s[1:] for s in shapes(29)] == [(3, 4, 5), (5, 12, 13), (8, 15, 17)] and shapes(60)[3] == (31, 7, 24, 25)
assert by_test(29, 22) == by_factor(29, 22) == [(5, 12, 1, 2)]
assert [(3 * s, 4 * t, 4 * s + 3 * t) for s in range(1, 10) for t in range(1, 8) if 3 * s + 4 * t == 29] == [(9, 20, 27), (21, 8, 34)]
assert not [1 for s in range(1, 9) for t in range(1, 9) if 8 * s + 15 * t == 29]
ans = 13 * 26
corners = 2 * (5 * 12 // 2) + 2 * (10 * 24 // 2)
assert ans == 338 == 29 * 22 - corners and [169, 300, 338, 390, 638].index(ans) == 2
assert (13 * 13, corners, 29 * 22, 638 - 390) == (169, 300, 638, 248)

assert brute(38, 31) == [(8, 15, 30, 16, 17, 34), (30, 16, 8, 15, 34, 17)]
assert by_test(38, 31) == by_factor(38, 31) == [(8, 15, 1, 2)]
assert 17 * 34 == 578 == 38 * 31 - 2 * 60 - 2 * 240

# brief figure coordinates (y up): on the sides, right angles, side lengths
for W, H, P, Q, R, S, s1, s2 in [(29, 22, (5, 0), (29, 10), (24, 22), (0, 12), 26, 13),
                                 (38, 31, (8, 0), (38, 16), (30, 31), (0, 15), 34, 17)]:
    v = lambda a, b: (b[0] - a[0], b[1] - a[1])
    pq, qr, rs, sp = v(P, Q), v(Q, R), v(R, S), v(S, P)
    assert P[1] == S[0] == 0 and Q[0] == W and R[1] == H
    assert pq == (-rs[0], -rs[1]) and qr == (-sp[0], -sp[1]) and pq[0] * qr[0] + pq[1] * qr[1] == 0
    assert hyp(*map(abs, pq)) == s1 and hyp(*map(abs, qr)) == s2

bank = ROOT.parent / 'vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json'
if bank.exists():
    d = json.loads(bank.read_text())
    q = next(q for q in (d['questions'] if isinstance(d, dict) else d) if q['id'] == 'c2-054')
    assert q['correct_index'] == 2 and '338' in q['choices'][2] and 'AB=29' in q['prompt'] and 'BC=22' in q['prompt']

n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and set(n['captions']) <= set(lines)
m = json.loads((ROOT / 'videos' / HERE.name / 'meta.json').read_text())
assert len(m['title']) <= 60 and m['title'] == n['title']

if __name__ == '__main__':
    print('answer', ans, '| variant 578 | lines', len(lines), '| title', len(m['title']))
