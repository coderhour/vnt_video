"""Verify 2026-12-28-three-thirteens-tower: remainder of 13^(13^13) divided by 100. Run: python3 verify.py (any directory)."""
import json, math, os, re
D = os.path.dirname(os.path.abspath(__file__))
NAR = json.load(open(D + '/narration.json'))
SCENES = {s['id']: s['lines'] for s in NAR['scenes']}
S = {k: ' '.join(v) for k, v in SCENES.items()}
Q = next(q for q in json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json'))['questions'] if q['id'] == 'c2-006')
ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def end(n): return 'zero ' + ONES[n] if n < 10 else say(n)
def run(ns): return ', '.join(map(end, ns))
def has(scene, *phrases):
    for p in phrases: assert re.search(r'(?<![\w-])' + re.escape(p.lower()) + r'(?![\w-])', S[scene].lower()), (scene, p)

# the question and the answer
assert Q['prompt'] == r'What is the remainder when \(13^{\,13^{13}}\) is divided by \(100\)?'
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]
assert CH == [13, 37, 53, 73, 97]
N = 13 ** 13
ans = pow(13, N, 100)
assert ans == 53 == CH[Q['correct_index']] and Q['correct_index'] == 2
# independent of pow(): x -> x^13, 13 times, turns 13^(13^k) into 13^(13^(k+1))
x = 13
for _ in range(13): x = x ** 13 % 100
assert x == ans
has('question', ', '.join(map(say, CH[:-1])) + ', or ' + say(CH[-1]))
has('cycle20', 'fifty-three! Choice C')

# intro / asked: "more than three hundred trillion" digits, and N itself
assert 3e14 < N * math.log10(13) < 4e14
assert N == 302875106592253 and 3e14 < N

# keep / list: the 20 endings, as spoken
L = [pow(13, k, 100) for k in range(1, 21)]
assert L == [13, 69, 97, 61, 93, 9, 17, 21, 73, 49, 37, 81, 53, 89, 57, 41, 33, 29, 77, 1]
assert 13 * 13 == 169 and 100 * 13 == 13 * 100 and 69 * 13 == 897 and L[2] == 97
has('keep', say(169), say(897))
has('list', run(L[3:10]), run(L[10:15]), run(L[15:19]))
assert len(set(L)) == 20 and all(pow(13, k, 100) == L[(k - 1) % 20] for k in range(1, 400))

# cycle20: powers of 13 divided by 20
M = [pow(13, k, 20) for k in range(1, 5)]
assert M == [13, 9, 17, 1] and 169 == 8 * 20 + 9 and 9 * 13 == 117 == 5 * 20 + 17 and 17 * 13 == 221 == 11 * 20 + 1
assert all(pow(13, k, 20) == M[(k - 1) % 4] for k in range(1, 200))
assert 13 == 3 * 4 + 1 and N % 20 == M[0] == 13 and L[12] == 53
has('cycle20', 'thirteen, nine, seventeen, one', run(L[:6]), run(L[6:12]), say(169), say(117), say(221))

# check: 13^13 written out
assert 13 % 20 == N % 20 and N % 100 == 53

# solution 2
assert 69 * 69 == 4761 and 61 * 61 == 3721 and 21 * 21 == 441 and 16 + 4 == 20 and 41 * 61 == 2501
assert [L[1], L[3], L[7], L[15], L[19]] == [69, 61, 21, 41, 1]
has('square', say(4761), say(3721), say(441), say(2501))
assert all((100 * a + 1) * (100 * b + 1) % 100 == 1 for a in range(50) for b in range(50))
assert all(pow(13, e + 20, 100) == pow(13, e, 100) for e in range(200))
assert 13 ** 2 % 20 == 9 and 9 ** 2 == 81 and 81 % 20 == 1 == 13 ** 4 % 20
assert N == (13 ** 4) ** 3 * 13
assert 13 == 8 + 4 + 1 and 21 * 61 == 1281 and 81 * 13 == 1053
has('jump', say(1281), say(1053))

# traps
assert N % 4 == 1 and L[0] == 13 == CH[0]                                              # A: divided N by 4
assert all(pow(13, k + 4, 10) == pow(13, k, 10) for k in range(50)) and len({pow(13, k, 10) for k in range(4)}) == 4
assert N % 10 == 3 and L[2] == 97 == CH[4] and 10 * 2 == len(L)                        # E: divided N by 10
assert N ** 13 == 13 ** 169 and 169 == 8 * 20 + 9 and L[8] == 73 == CH[3]              # D: climbing from the bottom
assert L[10] == 37 == CH[1] and 11 not in M                                            # B: step 11, N can't leave 11
has('traps', *[f'Choice {"ABCDE"[i]}, {say(CH[i])}' for i in (0, 1, 3, 4)], say(169).replace('nine', 'ninth'))

# variant: 9^(9^9) divided by 100
W = [pow(9, k, 100) for k in range(1, 11)]
assert W == [9, 81, 29, 61, 49, 41, 69, 21, 89, 1] and 81 * 9 == 729
assert all(pow(9, k, 100) == W[(k - 1) % 10] for k in range(1, 200))
assert all(pow(9, k, 10) == 9 for k in range(1, 99, 2)) and 9 ** 9 % 10 == 9
v = pow(9, 9 ** 9, 100)
assert v == W[8] == 89 and v not in CH
has('variant-answer', say(729), run(W[3:]))
assert SCENES['variant-answer'][-1] == 'Eighty-nine!'

# script format: every caption override belongs to a real line
assert sum(map(len, SCENES.values())) <= 58
assert set(NAR['captions']) <= {l for ls in SCENES.values() for l in ls}
print('all checks pass: answer', ans, '(choice C); variant', v)
