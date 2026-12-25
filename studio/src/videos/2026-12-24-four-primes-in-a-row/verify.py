"""amc8_number_theory c1-962: sums of four primes in a row that are prime. Answer 1 (index 1). Variant (eight primes) 0."""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
LINES = [l for s in json.load(open(D + '/narration.json'))['scenes'] for l in s['lines']]
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()


def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    return ONES[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')


def ws(ns, end=' and '):
    ns = [w(n) for n in ns]
    return ', '.join(ns[:-1]) + end + ns[-1]


def said(text):
    """The narration really speaks this (derived) text."""
    assert any(text.lower() in l.lower() for l in LINES), text


CHOICES = [0, 1, 2, 3, 4]; CORRECT = 1
N = 200000
sieve = bytearray([1]) * N; sieve[0] = sieve[1] = 0
for i in range(2, int(N ** .5) + 1):
    if sieve[i]: sieve[i * i::i] = bytearray(len(range(i * i, N, i)))
P = [i for i in range(N // 8 - 100) if sieve[i]]


def sums(k): return [sum(P[i:i + k]) for i in range(len(P) - k)]


S = sums(4)
good = [s for s in S if sieve[s]]
assert good == [17] and len(good) == CHOICES[CORRECT] == 1
assert [p for p in P if p % 2 == 0] == [2]          # with this, the parity proof covers every start
assert all(s % 2 == 0 and s > 2 for s in S[1:])
said('from the list ' + ', '.join(w(p) for p in P[:6]) + ', and so on')
said('Start at five, and she gets ' + ws(P[2:6]))
said(' plus '.join(w(p) for p in P[:4]) + ' is ' + w(S[0]))
assert 17 % 2 and 17 % 3 and 5 * 5 > 17
said('The first window holds ' + ws(P[:4]) + '. The sum is ' + w(S[0]))
said(f'{w(P[0])} leaves and {w(P[4])} joins, so the sum goes up {w(S[1] - S[0])}, to {w(S[1])}. Even!')
said(f'{w(P[1])} leaves and {w(P[5])} joins, so it goes up {w(S[2] - S[1])}, to {w(S[2])}. Still even!')
said('the next sums are ' + ws(S[1:5]))
assert all(b > a and (b - a) % 2 == 0 for a, b in zip(S[1:], S[2:]))   # later sums grow by even steps
# variant: eight primes
E8 = sums(8)
assert [s for s in E8 if sieve[s]] == [] and E8[0] == 77 == 7 * 11 and all(s % 2 == 0 for s in E8[1:])
said(ws(P[:8]) + '. They add up to ' + w(E8[0]))
print('ok', good, E8[:3])
