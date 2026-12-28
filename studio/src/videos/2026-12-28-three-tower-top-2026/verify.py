"""Verify 2026-12-28-three-tower-top-2026: remainder of 3^(3^2026) divided by 100. Run: python3 verify.py (any directory)."""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
SCENES = {s['id']: s['lines'] for s in json.load(open(D + '/narration.json'))['scenes']}
S = {k: ' '.join(v) for k, v in SCENES.items()}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json'))['questions'] if q['id'] == 'c1-251')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)

# the question and the answer
assert Q['prompt'] == r'What is the remainder when \(3^{3^{2026}}\) is divided by \(100\)?'
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
assert CH == [27, 29, 43, 83, 87]
N = 3 ** 2026
ans = pow(3, N, 100)
assert ans == 83 == CH[Q['correct_index']] and Q['correct_index'] == 3
# independent of pow(): cube 2026 times, since x -> x^3 turns 3^(3^k) into 3^(3^(k+1))
def tower(base):
    x = base
    for _ in range(2026): x = x * x * x % 100
    return x
assert tower(3) == ans
has('question', ', '.join(map(say, CH[:-1])) + ', or ' + say(CH[-1]), say(2026).replace('six', 'sixth'))
has('cycle20', 'eighty-three! Choice D')

# intro / asked
assert len(str(N)) == 967
has('intro', say(967) + ' digits'); has('asked', say(967) + ' digits')

# keep / list: the 20 endings, as spoken
L = [pow(3, k, 100) for k in range(1, 21)]
assert L == [3, 9, 27, 81, 43, 29, 87, 61, 83, 49, 47, 41, 23, 69, 7, 21, 63, 89, 67, 1]
assert 81 * 3 == 243 and 200 * 3 == 600 and 43 * 3 == 129
has('keep', ', '.join(map(say, L[:4])), say(243), say(129))
has('list', ', '.join(map(say, L[6:10])), ', '.join(map(say, L[10:14])) + ', zero seven, ' + say(21), say(63) + ', ' + say(89) + ', ' + say(67))
assert len(set(L)) == 20 and all(pow(3, k, 100) == L[(k - 1) % 20] for k in range(1, 400))

# cycle20: powers of 3 divided by 20
M = [pow(3, k, 20) for k in range(1, 5)]
assert M == [3, 9, 7, 1] and 27 == 20 + 7 and 7 * 3 == 21 == 20 + 1
assert all(pow(3, k, 20) == M[(k - 1) % 4] for k in range(1, 200))
assert 2026 == 506 * 4 + 2 and M[1] == 9 and N % 20 == 9 and L[8] == 83
has('cycle20', 'three, nine, seven, one', ', '.join(map(say, L[:8])), say(506) + ' groups of four, with two steps')

# check: 3^(3^2) = 3^9 written out
assert 3 ** 2 == 9 == N % 20 and 3 ** 9 == 19683
has('check', say(19683), 'predict eighty-three')

# solution 2
assert 3 ** 5 == 243 and 43 * 43 == 1849 and 49 * 49 == 2401
has('square', say(243), say(1849), say(2401))
assert all((100 * a + 1) * (100 * b + 1) % 100 == 1 for a in range(50) for b in range(50))
assert all(pow(3, e + 20, 100) == pow(3, e, 100) for e in range(0, 200))
assert 3 ** 4 == 81 == 4 * 20 + 1 and all(81 * k % 20 == k % 20 for k in range(200))
assert N == 81 ** 506 * 3 ** 2
assert 3 ** 9 == 3 ** 5 * 3 ** 4 and 43 * 81 == 3483 and 3483 % 100 == ans
has('jump', say(3483), say(506) + ' groups of four, and two more')

# traps
assert 2026 % 20 == 6 and L[5] == 29 == CH[1]                                                # B: divided the top 2026 by 20
assert 3 ** 3 == 27 == CH[0]                                                                 # A: stopped at 3^3
assert M[2] == 7 and L[6] == 87 == CH[4]                                                     # E: three small-cycle steps
assert L[4] == 43 == CH[2] and all((20 * k + 5) % 5 == 0 for k in range(50)) and N % 5 != 0  # C: N can't leave five
has('traps', *[f'Choice {"ABCDE"[i]}, {say(CH[i])}' for i in (0, 1, 2, 4)])

# variant: 11^(3^2026) divided by 100
V = pow(11, N, 100)
loop = [pow(11, k, 100) for k in range(1, 11)]
assert V == 91 == tower(11) and loop == [11, 21, 31, 41, 51, 61, 71, 81, 91, 1]
assert 11 * 11 == 121 and all(10 * n % 100 == 10 for n in range(1, 2000, 10))
assert [3 ** k % 10 for k in range(1, 5)] == [3, 9, 7, 1] and N % 10 == 9 and loop[8] == V
assert SCENES['variant-answer'][-1] == 'Ninety-one!'
assert sum(map(len, SCENES.values())) <= 58
print('all checks pass: answer', ans, '(choice D); variant', V)
