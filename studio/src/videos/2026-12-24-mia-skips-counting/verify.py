"""Verify 2026-12-24-mia-skips-counting (amc_practice_amc8_counting_template:c1-050).
Every number spoken in a maths line is derived here, then compared with the digits of that line's caption (say)."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(os.path.join(HERE, 'narration.json')))
S = {x['id']: x['lines'] for x in N['scenes']}


def say(scene, i, *want):
    """The digits in the caption of this line are exactly `want`, in order."""
    line = S[scene][i]
    got = [int(x) for x in re.findall(r'\d+', N['captions'].get(line) or tts.caption(line, True))]
    assert got == list(want), (scene, i, got, want)


CHOICES, CORRECT = [360, 372, 373, 374, 375], 3
def kept(a, b, top): return [n for n in range(1, top + 1) if n % a and n % b]
K = kept(3, 5, 1000)
ans = K[199]
assert ans == 374 == CHOICES[CORRECT]
say('question', 1, *K[:6]); say('question', 4, *CHOICES)
assert K[3] == 7 and 15 % 3 == 0 == 15 % 5                       # asked: 7 is the fourth number
block = [n for n in K if n <= 15]
L = min(n for n in range(1, 99) if n % 3 == 0 == n % 5)
assert L == 15 and all((n in set(K)) == (n + L in set(K)) for n in range(1, 900))
say('sol1-block', 1, *range(3, 16, 3), *[n for n in range(5, 16, 5) if n % 3])
say('sol1-block', 2, *block, len(block))
assert L // 3 == 5 and L // 5 == 3                                # five threes, three fives
say('sol1-repeat', 2, L, len(block), L - len(block))
b = 200 // len(block); assert 200 % len(block) == 0
say('sol1-jump', 0, 200, 200, len(block), b); say('sol1-jump', 1, b, L, b * L)
say('sol1-answer', 0, 3, 5, b * L); assert b * L % 15 == 0 and ans == b * L - 1
E = b * L
m3, m5, m15 = (len(range(d, E + 1, d)) for d in (3, 5, 15))
skips = sum(1 for n in range(1, E + 1) if n not in set(K))
say('sol2', 1, 3, m3, 3, 5, m5, 5); say('sol2', 2, m3 + m5, m15, 15, skips); assert m3 + m5 - m15 == skips
say('sol2', 3, E, skips, E - skips, len([n for n in K if n <= E])); say('sol2', 4, E, 200); say('sol2', 5, ans)
assert E not in K and (E - 1) % 3 and (E - 1) % 5 and K.index(E - 1) + 1 == 200
# traps
say('traps', 0, E, b); assert E not in K
say('traps', 1, 373, K.index(373) + 1)
say('traps', 2, 372, 3, 372 // 3); assert 372 % 3 == 0
say('traps', 3, 360, 360 // L, len([n for n in K if n <= 360])); assert 360 not in K and 360 % L == 0
# variant
W = kept(2, 7, 500); vb = [n for n in W if n <= 14]
say('variant', 0, 2, 7); say('variant', 1, 60)
say('variant-answer', 1, *vb, len(vb)); say('variant-answer', 2, 60, len(vb), 60 // len(vb), 60 // len(vb), 14, 60 // len(vb) * 14)
say('variant-answer', 4, W[59]); assert W[59] == 139
# scenes: the hand-typed said lists in Composition.tsx are the computed ones
SRC = open(os.path.join(HERE, 'Composition.tsx')).read()
lists = [[int(x) for x in m.split(',')] for m in re.findall(r'(?:const kv|const SEQ) = \[([\d, ]+)\]', SRC)]
assert lists == [K[:6], block, vb], lists
assert "n % 3 === 0 || n % 5 === 0" in SRC and "n % 2 === 0 || n % 7 === 0" in SRC
print('answer', ans, 'variant', W[59])
