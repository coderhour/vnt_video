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

def good(N): return [n for n in range(1, N + 1) if sum(divs(n)) % 2]
def odd_part(n):
    while n % 2 == 0: n //= 2
    return n
is_sq = lambda n: int(n ** .5 + .5) ** 2 == n
CHOICES, CORRECT = [4, 7, 10, 11, 12], 3
G = good(49)
assert len(G) == CHOICES[CORRECT] == 11
said('question', 'A, four. Choice B, seven. Choice C, ten. Choice D, eleven. Or choice E, twelve')
assert sum(divs(6)) == 12; said('intro', 'six add to twelve'); said('asked', divs(6))
# list 1..20
L = good(20); said('sol1-list', say(len(L)) + ' of them', L)
said('sol1-list', [n for n in L if is_sq(n)], [n for n in L if not is_sq(n)])
assert all(is_sq(n // 2) and n % 2 == 0 for n in L if not is_sq(n))
# parity
assert [d for d in divs(36) if d % 2] == [1, 3, 9] == divs(9) and odd_part(36) == 9 and sum(divs(36)) == 91
said('sol1-parity', [1, 3, 9], 'add up to ninety-one')
for n in range(1, 301):
    k = len([d for d in divs(n) if d % 2])
    assert (sum(divs(n)) % 2 == 1) == (k % 2 == 1) == is_sq(odd_part(n)) == (is_sq(n) or (n % 2 == 0 and is_sq(n // 2)))
    assert any(d * d == n for d in divs(n)) == is_sq(n)
assert 16 * 9 == 12 ** 2 and 8 * 9 == 2 * 6 ** 2
# count
squares = lambda N: [k * k for k in range(1, N + 1) if k * k <= N]
doubles = lambda N: [2 * k * k for k in range(1, N + 1) if 2 * k * k <= N]
assert len(squares(49)) == 7 and squares(49)[-1] == 49 and 49 // 2 == 24 and 4 ** 2 == 16 <= 24 < 5 ** 2 == 25
said('count', doubles(49), 'seven squares', 'four doubles'); assert len(doubles(49)) == 4
assert sorted(squares(49) + doubles(49)) == G and not set(squares(49)) & set(doubles(49))
# solution 2
def prime_powers(n):
    out, p = [], 2
    while n > 1:
        q = 1
        while n % p == 0: q *= p; n //= p
        if q > 1: out.append((p, q))
        p += 1
    return out
for n in range(1, 301):
    prod = 1
    for p, q in prime_powers(n):
        s = sum(divs(q)); prod *= s
        assert (s % 2 == 1) == (p == 2 or is_sq(q))
        e = next(e for e in range(1, 10) if p ** e == q); assert len(divs(q)) == e + 1  # one more term than the exponent
    assert prod == sum(divs(n))
assert prime_powers(72) == [(2, 8), (3, 9)] and divs(8) == [1, 2, 4, 8] and divs(9) == [1, 3, 9]
assert sorted(a * b for a in divs(8) for b in divs(9)) == divs(72) and 1 + 3 == 4 and sum(divs(9)) == 13
# traps as spoken
assert len(doubles(49)) == CHOICES[0] and {9, 25} <= set(squares(49))
assert len(squares(49)) == CHOICES[1] and {2, 8, 18} <= set(doubles(49))
assert len([n for n in G if n != 1]) == CHOICES[2] and divs(1) == [1]
assert len(good(50)) == CHOICES[4] and 50 == 2 * 5 ** 2 and 50 in good(50)
# variant
assert (len(squares(300)), len(doubles(300)), len(good(300))) == (17, 12, 29)
said('variant-answer', 17 ** 2, 300 // 2, 12 ** 2, 13 ** 2, 'Twenty-nine numbers'); assert 18 ** 2 > 300 and 12 ** 2 <= 150 < 13 ** 2
print('OK', G, 'variant', len(good(300)))
