"""Verify c2-256: angles x, 2x, third larger than both. Numbers are derived by brute force, then matched against the narration text."""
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

def vals(k, rule=lambda t, m: t > m): return [x for x in range(1, 180) for t in [180 - (1 + k) * x] if t > 0 and rule(t, max(x, k * x))]
choices = [30, 34, 35, 36, 59]; ci = 2
ok = vals(2)
brute = [x for x in range(1, 180) for t in range(1, 180) if x + 2 * x + t == 180 and t > x and t > 2 * x]
assert ok == brute == list(range(1, 36)) and len(ok) == choices[ci] == 35
ang = lambda x, k=2: [x, k * x, 180 - (1 + k) * x]
has('sol1-answer', say(len(ok)) + ' values', lst(ang(max(ok))))
has('sol1-limit', lst(ang(30)), 'then the angles are ' + lst(ang(1)))
gap = lambda x: ang(x)[2] - ang(x)[1]
assert gap(30) == 30 and all(gap(x) - gap(x + 1) == 5 for x in range(1, 59)) and 30 // 5 == 6 and gap(36) == 0 and ang(36) == [36, 72, 72]
assert 180 // 5 == 36
# traps
assert len(vals(2, lambda t, m: t >= m)) == 36 == choices[3]
assert len([x for x in ok if x >= 2]) == 34 == choices[1]
assert len(vals(2, lambda t, m: True)) == 59 == choices[4] and ang(59) == [59, 118, 3]
assert len([x for x in ok if ang(x)[2] >= 90]) == 30 == choices[0]
has('traps', lst(ang(36)), ', '.join(map(say, ang(31))))
assert 31 in ok
has('traps', f"at x equals {say(max(vals(2, lambda t, m: True)))}, that's just {say(ang(59)[2])} degrees", f"doesn't beat {say(59)}, and it doesn't beat {say(118)}", ', '.join(map(say, ang(30))))
# variant
v = vals(3); assert v == list(range(1, 26)) and 7 * 26 == 182 and 7 * 25 == 175
has('variant-answer', say(len(v)) + ' values', lst(ang(25, 3)))
assert 17 * 3 == 51 and 17 + 51 + 112 == 180 and 112 > 51      # variant figure
# figure: drawn with x = 22, nearest choice is not the answer
assert 22 + 44 + 114 == 180 and min(choices, key=lambda c: abs(c - 22)) != 35
print('ok: 35 (C), variant 25')
