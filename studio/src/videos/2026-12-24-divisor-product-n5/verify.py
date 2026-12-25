"""Verify 2026-12-24-divisor-product-n5 (amc_practice_amc8_number_theory_template:c1-224).
Smallest n > 1 whose divisors multiply to n^5. Choices 32, 36, 48, 80, 512; correct_index 2 (48)."""
import json, os, re
from math import prod

BANK = '/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'
def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-224' and 'choices' in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            if (r := find(x)): return r
q = find(json.load(open(BANK)))
assert 'n > 1' in q['prompt'] and 'n^5' in q['prompt']
CHOICES = [int(re.sub(r'\D', '', c)) for c in q['choices']]
assert CHOICES == [32, 36, 48, 80, 512] and q['correct_index'] == 2

def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def works(n, k): return prod(divs(n)) == n ** k
def smallest(k): return next(n for n in range(2, 10**4) if works(n, k))
def factor(n):
    f, p = {}, 2
    while n > 1:
        while n % p == 0: f[p] = f.get(p, 0) + 1; n //= p
        p += 1
    return f

# spoken numbers <-> narration lines
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
SC = {s['id']: s['lines'] for s in N['scenes']}
ALL = ' | '.join(l for s in N['scenes'] for l in s['lines']).lower()
def said(t, scene=None):
    assert t.lower() in (' | '.join(SC[scene]).lower() if scene else ALL), t

# answer; n = 1 fits too, hence n > 1
ans = smallest(5)
assert ans == 48 == CHOICES[q['correct_index']]
assert divs(1) == [1] and works(1, 5)
# five pairs <=> ten divisors, squares included (product^2 = n^count)
for n in range(2, 3000):
    assert prod(divs(n)) ** 2 == n ** len(divs(n)) and works(n, 5) == (len(divs(n)) == 10)
said(', '.join(map(say, CHOICES[:4])) + ', or ' + say(CHOICES[4]), 'question')

# asked + pairs
assert prod(divs(10)) == 100 == 10 ** 2
said('one, two, five and ten', 'asked'); assert divs(10) == [1, 2, 5, 10]
assert divs(12) == [1, 2, 3, 4, 6, 12] and prod(divs(12)) == 12 ** 3
said(', '.join(map(say, divs(12)[:-1])) + ' and twelve', 'sol1-pairs')
assert [a * b for a, b in zip(divs(12)[:3], divs(12)[::-1])] == [12] * 3

# squares: odd count, a middle divisor, product strictly between n^k and n^(k+1), so never a whole power
for r in range(2, 60):
    n, k = r * r, len(divs(r * r)) // 2
    assert len(divs(n)) == 2 * k + 1 and divs(n)[k] == r and n ** k < prod(divs(n)) < n ** (k + 1)
assert divs(9) == [1, 3, 9] and 9 < prod(divs(9)) == 27 < 81  # brief: sol1-pairs L8
said('between two powers of n', 'sol1-pairs')

# choices, smallest first
for n in (32, 36):
    said(f"{say(n)}: {', '.join(map(say, divs(n)))}. Only {say(len(divs(n)))}.", 'sol1-check')
said(', '.join(map(say, divs(ans)[:-1])) + ', and itself', 'sol1-check')
assert len(divs(ans)) == 10 and works(ans, 5) and min(c for c in CHOICES if works(c, 5)) == ans

# recipe and the splits of 10
assert [d for d in divs(48) if d % 3] == [2 ** i for i in range(5)] and sorted(2 ** i * 3 ** j for i in range(5) for j in range(2)) == divs(48)
said('none, one, two, three or four. that\'s five ways', 'sol2-recipe'); said('five times two is ten', 'sol2-recipe')
assert factor(48) == {2: 4, 3: 1} and (4 + 1) * (1 + 1) == 10
splits = lambda m, lo=2: [[m]] + [[a] + r for a in range(lo, m) if m % a == 0 for r in splits(m // a, a) if r[0] >= a]
assert splits(10) == [[10], [2, 5]] and splits(14) == [[14], [2, 7]]
assert 2 ** 9 == 512 and 2 ** 4 == 16 and 16 * 3 == 48 and 3 ** 4 * 2 == 162
for v in (512, 162): said(say(v), 'sol2-shapes')
assert all(len(divs(n)) != 10 for n in range(1, ans))

# traps
assert factor(80) == {2: 4, 5: 1} and works(80, 5) and 80 * 3 // 5 == 48 < 80
assert factor(512) == {2: 9} and works(512, 5) and 512 == max(CHOICES)
assert len(divs(36)) == 9 and divs(36)[4] == 6 == 36 // 6
assert prod(d for d in divs(36) if d != 6) == 36 ** 4 and prod(divs(36)) == 36 ** 4 * 6 != 36 ** 5
assert 32 == 2 ** 5 and len(divs(32)) == 6 and works(32, 3) and not works(32, 5)

# variant n^7
v = smallest(7)
assert v == 192 == 2 ** 6 * 3 and 2 ** 6 == 64 and 2 ** 13 == 8192 and len(divs(v)) == 14
said(say(v) + '.', 'variant-answer'); said(say(8192), 'variant-answer')

# nothing leaks before the reveals
flat = [(s['id'], l.lower()) for s in N['scenes'] for l in s['lines']]
r = next(i for i, (_, l) in enumerate(flat) if l.startswith('forty-eight. choice c'))
assert not any('forty-eight' in l for s, l in flat[:r] if s != 'question')
r = next(i for i, (_, l) in enumerate(flat) if l.startswith('one hundred ninety-two.'))
assert not any(re.search(r'(?<!thousand )one hundred ninety-two', l) for _, l in flat[:r])
print('answer', ans, 'choice C | variant', v, '| all checks pass')
