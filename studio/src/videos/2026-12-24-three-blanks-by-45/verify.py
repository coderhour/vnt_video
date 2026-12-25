"""Verify c2-139: 3a2b5c is a multiple of 45. Numbers are derived by brute force, then matched against the narration text."""
import json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'narration.json')))
S = {s['id']: s['lines'] for s in D['scenes']}
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def say(n):
    if n < 20: return W[n]
    if n < 100: return 'twenty thirty forty fifty sixty seventy eighty ninety'.split()[n // 10 - 2] + ('-' + W[n % 10] if n % 10 else '')
    return W[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
def lst(v, j='and'):
    v = [say(x) for x in v]
    return v[0] if len(v) == 1 else ', '.join(v[:-1]) + f' {j} ' + v[-1]
def has(scene, *parts):  # phrase (built from computed numbers) is spoken in that scene
    text = ' '.join(S[scene]).lower()
    for p in parts: assert p.lower() in text, (scene, p)

R = range(10)
def sols(f, g, h): return [(a, b, c) for a in R for b in R for c in R if int(f'{f}{a}{g}{b}{h}{c}') % 45 == 0]
def cases(s): # c -> {a + b: number of pairs}
    out = {}
    for a, b, c in s: out.setdefault(c, {}).setdefault(a + b, []).append((a, b))
    return {c: {t: p for t, p in sorted(d.items())} for c, d in sorted(out.items())}
choices = [11, 18, 20, 22, 24]; ci = 3
s = sols(3, 2, 5); C = cases(s)
assert len(s) == choices[ci] == 22 and set(C) == {0, 5}
cnt = {c: {t: len(p) for t, p in d.items()} for c, d in C.items()}
assert cnt == {0: {8: 9, 17: 2}, 5: {3: 4, 12: 7}}
has('sol1-zero', f'a plus b is {lst(list(cnt[0]), "or")}', f'from {say(10)} to {say(10 + 18)}', f"that's {say(cnt[0][8])} ways", f'case one gives {say(sum(cnt[0].values()))}')
assert C[0][17] == [(8, 9), (9, 8)] and [a for a, b in C[0][8]] == list(range(9))
has('sol1-five', f'a plus b is {lst(list(cnt[5]), "or")}', f'from {say(15)} to {say(15 + 18)}', 'a is ' + lst([a for a, b in C[5][3]], 'or') + ". that's " + say(cnt[5][3]) + ' ways',
    f'from {say(C[5][12][0][0])} to {say(C[5][12][-1][0])}. ' + "that's " + say(cnt[5][12]) + ' ways')
assert [m for m in range(10, 29) if m % 9 == 0] == [m for m in range(15, 34) if m % 9 == 0] == [18, 27]
has('sol1-answer', say(len(s)) + ' numbers')
# solution 2: digits that work for b
for c, special in ((0, 8), (5, 3)):
    grid = {a: [b for b in R if (a, b, c) in s] for a in R}
    assert [a for a in R if len(grid[a]) == 2] == [special] and grid[special] == [0, 9] and sum(map(len, grid.values())) == 11
    assert 10 + c + special == 18
    has('sol2', f'only at a equals {say(special)}: {say(10 + c)} plus {say(special)} is {say(10 + c + special)}')
    print(c, grid)
# traps
assert sum(cnt[0].values()) == 11 == choices[0]
assert 22 - cnt[0][17] == 20 == choices[2] and 22 - cnt[5][3] == 18 == choices[1]
assert 22 - cnt[5][12] + 9 == 24 == choices[4] and min(min(p) for p in C[5][12]) == 3
# variant
v = sols(6, 2, 1); V = {c: {t: len(p) for t, p in d.items()} for c, d in cases(v).items()}
assert V == {0: {0: 1, 9: 10, 18: 1}, 5: {4: 5, 13: 6}} and len(v) == 23 and 6 + 2 + 1 == 9 and 9 + 5 == 14
t13 = [a for a, b in cases(v)[5][13]]
has('variant-answer', f'thirteen has {say(len(t13))}, with a from {say(t13[0])} to {say(t13[-1])}')
has('variant-answer', say(len(v)) + ' numbers')
print('ok: 22 (D), variant 23')
