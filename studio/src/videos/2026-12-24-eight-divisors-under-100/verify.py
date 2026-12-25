import json, os
SCRIPT = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: ' '.join(s['lines']) for s in SCRIPT['scenes']}
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def said(scene, *parts):
    """the scene's spoken text contains each part; ints and lists are turned into words"""
    for p in parts:
        if isinstance(p, int): p = say(p)
        if isinstance(p, (list, tuple)): p = ', '.join(map(say, p[:-1])) + ' and ' + say(p[-1])
        assert p.lower() in SC[scene].lower(), (scene, p)
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def is_prime(n): return n > 1 and len(divs(n)) == 2

from itertools import combinations
def good(N, k): return [n for n in range(1, N) if len(divs(n)) == k]   # less than N
def odd_part(n):
    while n % 2 == 0: n //= 2
    return n
CHOICES, CORRECT = [6, 7, 8, 10, 12], 3
G = good(100, 8)
assert len(G) == CHOICES[CORRECT] == 10
said('question', ', '.join(map(say, CHOICES[:-1])) + ', or twelve')
assert (len(divs(7)), len(divs(12)), len(divs(6))) == (2, 6, 4); said('asked', divs(6))
said('sol1-recipe', ', '.join(map(say, divs(40)))); assert 40 == 2 * 2 * 2 * 5
P = [p for p in range(2, 200) if is_prime(p)]
def exps(n):
    out = []
    for p in P:
        e = 0
        while n % p == 0: n //= p; e += 1
        if e: out.append(e)
    return out
for n in range(1, 200):
    r = 1
    for e in exps(n): r *= e + 1
    assert r == len(divs(n))
def splits(k, lo=2):   # ways to write k as a product of parts >= 2
    return [[k]] + [[a] + s for a in range(lo, int(k ** .5) + 1) if k % a == 0 for s in splits(k // a, a)]
assert sorted(map(sorted, splits(8))) == [[2, 2, 2], [2, 4], [8]]
# Solution 1 lists
assert 2 ** 7 == 128 > 99
cubes = [(p, q) for p in P for q in P if p != q and p ** 3 * q < 100]
e8 = [8 * q for p, q in cubes if p == 2]
assert [q for p, q in cubes if p == 2] == [3, 5, 7, 11] and [c for c in cubes if c[0] > 2] == [(3, 2)] and 8 * 13 > 99 and 27 * 5 > 99 and 5 ** 3 > 99
trios = [p * q * r for p, q, r in combinations(P[:30], 3)]
e6 = [6 * q for q in P if q > 3 and 6 * q < 100]
assert sorted(t for t in trios if t < 100) == sorted(e6 + [70]) and e6 == [6 * q for q in (5, 7, 11, 13)] and 6 * 17 > 99
assert 2 * 5 * 11 == 110 and 3 * 5 * 7 == 105 and not [t for t in trios if t == 100]
said('sol1-shapes', ', '.join(map(say, e8)), ', '.join(map(say, e6)), 'fifty-four', 'seventy', 110, 105)
assert len(e8) + 1 == len(e6) + 1 == 5 and sorted(e8 + [54] + e6 + [70]) == G
# Solution 2
assert min(n for n in range(1, 1000, 2) if len(divs(n)) == 8) == 105
odd4 = [n for n in range(1, 50, 2) if len(divs(n)) == 4]
said('sol2', ', '.join(map(say, odd4)), ', '.join(say(2 * n) for n in odd4)); assert len(odd4) == 6
for m in range(1, 100, 2):
    for a in range(0, 7): assert len(divs(2 ** a * m)) == (a + 1) * len(divs(m))
assert not [n for n in G if n % 2 or n % 8 == 4 or n % 16 == 0] and [n // 8 for n in G if n % 8 == 0] == [3, 5, 7, 11]
assert [n for n in G if n % 4 == 2] == [2 * n for n in odd4]
# traps as spoken
assert len(odd4) == CHOICES[0]
assert len([n for n in G if n % 5]) == CHOICES[1] and [n for n in G if n % 5 == 0] == [30, 40, 70]
assert len(e8 + e6) == CHOICES[2] and sorted(set(G) - set(e8 + e6)) == [54, 70] and 54 == 27 * 2 and 70 == 2 * 5 * 7
assert len(set(G) | {8 * 13, 6 * 17}) == CHOICES[4] == 12; said('traps', 8 * 13, 6 * 17)
# variant
V = good(100, 12); assert V == [60, 72, 84, 90, 96]; said('variant-answer', *V, 'Five numbers')
assert sorted(map(sorted, splits(12))) == [[2, 2, 3], [2, 6], [3, 4], [12]]
assert 2 ** 11 > 99 and 2 ** 5 * 3 == 96 and min(2 ** 5 * 5, 3 ** 5 * 2) > 99 and 8 * 9 == 72
assert sorted(p ** 3 * q ** 2 for p in P[:9] for q in P[:9] if p != q)[:2] == [72, 27 * 4] and 27 * 4 > 100
mix = sorted(p * p * q * r for p in P[:20] for q, r in combinations(P[:20], 2) if p not in (q, r))
assert [m for m in mix if m <= 100] == [60, 84, 90] == [4 * 3 * 5, 4 * 3 * 7, 9 * 2 * 5]
print('OK', G, 'variant', V)
