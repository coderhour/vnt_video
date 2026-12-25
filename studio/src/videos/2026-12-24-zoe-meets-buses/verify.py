"""Verify c1-096 (Zoe meets buses) and every number the narration states."""
import json, os, sys
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(HERE, 'narration.json')))
CAP = {s['id']: [N.get('captions', {}).get(t) or tts.caption(t, True) for t in s['lines']] for s in N['scenes']}
def said(scene, *parts):
    """Every part (built from computed values) is spoken in this scene."""
    text = ' '.join(CAP[scene])
    for p in parts:
        assert str(p) in text, (scene, p)
def unsaid(value, scenes):
    import re
    for s in scenes:
        assert not re.search(rf'(?<!\d){value}(?!\d)', ' '.join(CAP[s])), ('leak', value, s)

def meetings(every, bus, bike, hours=4):
    """Simulate: bus k leaves x=0 at k*every minutes; Zoe starts far out and rides to x=0. Meeting times in minutes."""
    start = F(bike * hours)                       # she reaches the station after `hours`
    out = []
    for k in range(-60, 200):
        # bus: x = bus*(t - k*every)/60, Zoe: x = start - bike*t/60
        t = F(60 * start + bus * k * every, bus + bike)
        x = start - F(bike) * t / 60
        if 0 <= t and t >= k * every and x >= 0:
            out.append(t)
    return sorted(out)

def gap(every, bus, bike):
    m = meetings(every, bus, bike)
    g = {b - a for a, b in zip(m, m[1:])}
    assert len(m) > 5 and len(g) == 1
    return g.pop()

CH = [10, 12, 15, 20, 60]
E_, B, Z = 15, 40, 10
ans = gap(E_, B, Z)
assert ans == 12 == CH[1]
space = F(B * E_, 60)
assert space == 10 and F(E_, 60) == F(1, 4) and space / (B + Z) == F(1, 5)
said('question', 'every 15 minutes', '40 kilometers per hour', 'at 10 kilometers per hour', '10, 12, 15, 20, or 60')
unsaid(12, ['intro', 'asked', 'sol1-space'])
said('sol1-space', 'one fourth of an hour', f'One fourth of {B} kilometers is {space}')
said('sol1-close', f'{B} plus {Z}', f"That's {B+Z} kilometers", f'{space} over {B+Z} is one fifth', f'{ans} minutes! Choice B')
# solution 2
per_hour = 60 // E_ + Z / space
assert per_hour == 5 and 60 / per_hour == ans and Z / space == 1
said('sol2', f'so {60//E_} in each hour', f'{60//E_} plus one is {per_hour}', f'{per_hour} evenly timed buses in 60 minutes is one bus every {ans} minutes')
# traps
assert space == CH[0] and E_ == CH[2] and 60 * space / Z == CH[4] and 60 * space / (B - Z) == CH[3]
said('traps', f'{B} minus {Z} is {B-Z}', f'{space} over {B-Z} is one third of an hour, or 20 minutes')
# riding away: buses overtake her every 20 minutes (bus k at 40(t-15k)/60 = head start + 10t/60)
t = [F(60 * 5 + B * k * E_, B - Z) for k in range(5)]
assert {b - a for a, b in zip(t, t[1:])} == {20}
# variant
E2, B2, Z2 = 30, 36, 18
v = gap(E2, B2, Z2); s2 = F(B2 * E2, 60)
assert v == 20 and s2 == 18 and s2 / (B2 + Z2) == F(1, 3) and 60 // E2 + Z2 / s2 == 3 and 60 / F(3) == v
said('variant', f'every {E2} minutes', f'{B2} kilometers per hour', f'at {Z2}.')
said('variant-answer', f'half of {B2} is {s2}', f'{B2} plus {Z2} is {B2+Z2}', f'{s2} over {B2+Z2} is one third', f'{v} minutes!')
unsaid(20, ['variant', 'try2'])
print('OK', ans, v)
