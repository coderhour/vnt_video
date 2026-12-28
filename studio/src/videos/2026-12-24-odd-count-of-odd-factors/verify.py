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

def odd_part(n):
    while n % 2 == 0: n //= 2
    return n
def odd_divs(n): return [d for d in divs(n) if d % 2]
def good(N): return [n for n in range(1, N + 1) if len(odd_divs(n)) % 2]
CHOICES, CORRECT = [5, 10, 14, 17, 20], 3
G = good(100)
assert len(G) == CHOICES[CORRECT] == 17
said('question', 'A is five, B is ten, C is fourteen, D is seventeen, and E is twenty')
# intro, asked
assert (len(divs(60)), len(odd_divs(60))) == (12, 4); said('intro', 'Sixty has twelve factors', 'only four')
said('asked', divs(6), 'so six is out'); assert odd_divs(6) == [1, 3] and 6 not in G and 6 not in CHOICES
# Solution 1
said('sol1-oddpart', odd_divs(36)); assert odd_part(36) == 9 and 36 == 4 * 9
for n in range(1, 201):
    assert odd_divs(n) == divs(odd_part(n)) and odd_part(2 * n) == odd_part(n)
    sq = int(n ** .5 + .5) ** 2 == n
    assert (len(divs(n)) % 2 == 1) == sq == any(d * d == n for d in divs(n))
assert divs(9) == [1, 3, 9] and divs(15) == [1, 3, 5, 15]
starts = [k * k for k in range(1, 11) if k % 2]
said('sol1-count', starts); assert 11 ** 2 == 121 > 100; said('sol1-count', 121)
chains = []
for s in starts:
    c = [s]
    while c[-1] * 2 <= 100: c.append(c[-1] * 2)
    chains.append(c)
    if len(c) > 2: said('sol1-count', f'From {say(s)}: ' + ', '.join(map(say, c[:-1])) + ' and ' + say(c[-1]) + f'. {say(len(c))} numbers')
said('sol1-count', 'forty-nine and ninety-eight. Two numbers'); assert chains[3] == [49, 98] and chains[4] == [81]
assert sorted(sum(chains, [])) == G
said('sol1-count', ', plus '.join(say(len(c)) for c in chains))
# Solution 2
squares = lambda N: [k * k for k in range(1, N + 1) if k * k <= N]
doubles = lambda N: [2 * k * k for k in range(1, N + 1) if 2 * k * k <= N]
for N in (100, 200):
    assert sorted(squares(N) + doubles(N)) == good(N) and not set(squares(N)) & set(doubles(N))
assert 4 * 9 == 6 ** 2 and 8 * 9 == 2 * 6 ** 2
assert (len(squares(100)), len(doubles(100))) == (10, 7) and 7 ** 2 == 49 <= 50 < 8 ** 2 == 64
# traps as spoken
assert len([n for n in squares(100) if n % 2]) == CHOICES[0] and odd_divs(18) == odd_divs(9)
assert len([n for n in range(1, 101) if len(divs(n)) % 2]) == CHOICES[1]  # all factors counted
assert len(divs(2)) == 2 and odd_divs(2) == [1] and 2 in G
assert 7 + 7 == CHOICES[2]   # both lists stop at 7 squared
assert 10 + 10 == CHOICES[4] and 2 * 10 ** 2 == 200
# variant
assert (len(squares(200)), len(doubles(200)), len(good(200))) == (14, 10, 24) and 14 ** 2 == 196 and 15 ** 2 > 200
said('variant-answer', 196, 'Fourteen plus ten makes', 'Twenty-four numbers')
# on screen, not spoken
assert 2 * 81 == 162 > 100 and 15 ** 2 == 225 and 36 // 9 == 2 * 2 and 8 == 2 ** 3
print('OK', len(G), chains, 'variant', len(good(200)))
