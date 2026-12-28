"""Verify 2026-12-28-three-tower-over-hundred: remainder of 3^(3^27) divided by 100. Run: python3 verify.py (any directory)."""
import json, math, os, re
D = os.path.dirname(os.path.abspath(__file__))
SCENES = {s['id']: s['lines'] for s in json.load(open(D + '/narration.json'))['scenes']}
S = {k: ' '.join(v) for k, v in SCENES.items()}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json'))['questions'] if q['id'] == 'c1-421')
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
assert Q['prompt'] == r'What is the remainder when \(3^{3^{27}}\) is divided by \(100\)?'
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
assert CH == [3, 27, 43, 83, 87]
N = 3 ** 27
ans = pow(3, N, 100)
assert ans == 87 == CH[Q['correct_index']] and Q['correct_index'] == 4
# independent of pow(): cube 27 times, since x -> x^3 turns 3^(3^k) into 3^(3^(k+1))
x = 3
for _ in range(27): x = x ** 3 % 100
assert x == ans
has('question', ', '.join(map(say, CH[:-1])) + ', or ' + say(CH[-1]))
has('cycle20', 'eighty-seven! Choice E')

# intro / asked
assert 3e12 < N * math.log10(3) < 4e12  # digits of the tower: about 3.64 trillion
assert N == 7625597484987 and 7e12 < N < 8e12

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
assert 27 == 6 * 4 + 3 and M[2] == 7 and N % 20 == 7 and L[6] == 87
has('cycle20', 'three, nine, seven, one', ', '.join(map(say, L[:6])))

# check: 3^(3^3) = 3^27 written out
assert 3 ** 3 == 27 and 27 % 20 == N % 20 == 7 and N % 100 == 87

# solution 2
assert 3 ** 5 == 243 and 43 * 43 == 1849 and 49 * 49 == 2401
has('square', say(243), say(1849), say(2401))
assert all((100 * a + 1) * (100 * b + 1) % 100 == 1 for a in range(50) for b in range(50))
assert all(pow(3, e + 20, 100) == pow(3, e, 100) for e in range(0, 200))
assert 3 ** 4 == 81 == 4 * 20 + 1 and all(81 * k % 20 == k % 20 for k in range(200))
assert N == 81 ** 6 * 3 ** 3
assert 3 ** 7 == 243 * 9 == 2187
has('jump', say(2187))

# traps
assert (3 ** 3) ** 27 == 3 ** 81 and 81 == 4 * 20 + 1 and pow(3, 81, 100) == 3 == CH[0]      # A: climbing from the bottom
assert N % 4 == 3 and 3 ** 3 == 27 == CH[1]                                                  # B: divided N by 4
assert all(pow(3, k + 4, 10) == pow(3, k, 10) for k in range(50))                            # a cycle of 4 is right for the last digit
assert L[8] == 83 == CH[3] and M[1] == 9                                                     # D: small cycle stopped at nine
assert L[4] == 43 == CH[2] and all((20 * k + 5) % 5 == 0 for k in range(50)) and N % 5 != 0  # C: N can't leave five
has('traps', *[f'Choice {"ABCDE"[i]}, {say(CH[i])}' for i in range(4)])

# variant: 7^(3^27) divided by 100
V = pow(7, N, 100)
assert V == 43 and [pow(7, k, 100) for k in range(1, 5)] == [7, 49, 43, 1]
assert 7 * 7 == 49 and 49 * 7 == 343 and 43 * 7 == 301
assert [pow(3, k, 4) for k in range(1, 5)] == [3, 1, 3, 1] and all(pow(3, k, 4) == 3 for k in range(1, 99, 2))
assert SCENES['variant-answer'][-1] == 'Forty-three!'
assert sum(map(len, SCENES.values())) <= 58
print('all checks pass: answer', ans, '(choice E); variant', V)
