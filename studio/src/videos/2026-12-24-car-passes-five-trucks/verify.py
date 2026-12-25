"""2026-12-24-car-passes-five-trucks: recompute every number the script states, and check it is really spoken."""
import json, os
B = json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))
Q = next(q for q in (B['questions'] if isinstance(B, dict) else B) if q['id'] == 'c2-144')
CH = [int(c.strip('\\()')) for c in Q['choices']]
N = json.load(open(os.path.dirname(os.path.abspath(__file__)) + '/narration.json'))
SC = {s['id']: ' '.join(s['lines']) for s in N['scenes']}
W = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
def w(n):
    if n < 20: return W[n]
    if n < 100: return 'twenty thirty forty fifty sixty seventy eighty ninety'.split()[n // 10 - 2] + ('-' + W[n % 10] if n % 10 else '')
    if n < 1000: return W[n // 100] + ' hundred' + (' ' + w(n % 100) if n % 100 else '')
    return w(n // 1000) + ' thousand' + (' ' + w(n % 1000) if n % 1000 else '')
def said(scene, *parts):
    """the phrase built from computed numbers is in that scene"""
    p = ' '.join(w(x) if isinstance(x, int) else x for x in parts).replace(' ,', ',').replace(' .', '.').replace(' :', ':').lower()
    assert p in SC[scene].lower(), (scene, p)
def answer(n, scene):
    assert CH[Q['correct_index']] == n
    said(scene, n)
    before = ' '.join(SC[s['id']] for s in N['scenes'][:[s['id'] for s in N['scenes']].index(scene)] if s['id'] not in ('question',))
    assert ' ' + w(n) + ' ' not in before.lower().replace(',', ' ').replace('.', ' '), 'answer spoken early'
    said('question', *[x for c in CH[:-1] for x in (c, ',')], 'or', CH[-1])
D6 = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
def exposed(S, c): return sum((c[0]+a, c[1]+b, c[2]+d) not in S for a, b, d in D6)
from fractions import Fraction as F
def simulate(n, truck, gap, car, vt, vc):
    """positions in m, speeds in km/h: back of last truck at 0 at t = 0, car front at 0."""
    a, b = F(vt*1000, 3600), F(vc*1000, 3600)
    front = sum([truck]*n) + gap*(n-1)              # front of the first truck at t = 0
    t = F(0)                                        # step in quarter seconds until the car's back reaches that front
    while b*t - car < front + a*t: t += F(1, 4)
    assert b*t - car == front + a*t                 # exactly level, no overshoot
    return front, b - a, t
line, gain, t = simulate(5, 20, 10, 10, 54, 90)
assert (line, gain, t) == (140, 10, 15)
said('sol1-line', 5, 'trucks of', 20, 'meters make', 5*20); said('sol1-line', 4, 'gaps of', 10, 'meters make', 4*10); said('sol1-line', 'line is', line)
said('sol1-car', 'so it needs', 10, 'more:', line+10); said('sol1-speed', 90, 'minus', 54, 'is', 90-54, 'kilometers')
said('sol1-speed', (90-54)*1000, 'meters in', 'three thousand six hundred seconds'); assert (90-54)*1000 == 10*3600
total = int(t); answer(total, 'sol1-total')
tr, gp, own = 5*F(20, gain), 4*F(10, gain), F(10, gain)
assert (tr, gp, own) == (10, 4, 1); said('sol2', int(tr), 'plus', int(gp), 'plus', int(own), 'is', total)
trap = {'no car': F(line, gain), 'five gaps': F(5*20+5*10+10, gain), 'no gaps': F(5*20+10, gain), 'trucks alone': F(5*20, gain)}
assert trap == {'no car': 14, 'five gaps': 16, 'no gaps': 11, 'trucks alone': 10} and set(trap.values()) | {total} == set(CH)
for k, s in (('no car', 'if you forgot the car'), ('five gaps', 'if you counted five gaps'), ('no gaps', 'if you skipped the gaps'), ('trucks alone', 'if you counted the trucks alone')):
    said('traps', int(trap[k]), "is what you'd get", s)
l2, g2, t2 = simulate(4, 15, 10, 5, 50, 68)
assert (l2, g2, t2) == (90, 5, 19)
said('variant-answer', 'line is', l2); said('variant-answer', 'must gain', l2+5); said('variant-answer', 68, 'minus', 50, 'is', 18)
said('variant-answer', 18*1000, 'meters in three thousand six hundred seconds:', int(g2)); said('variant-answer', int(t2), 'seconds!')
print('ok', total, t2)
