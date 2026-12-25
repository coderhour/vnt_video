"""Verify 2026-12-24-sam-stacks-coins (amc_practice_amc8_number_theory_template:c1-596).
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


from math import gcd, lcm
CHOICES, CORRECT = [67, 247, 387, 427, 467], 3
def fit(rules, top): return [n for n in range(1, top) if all(n % d == r for d, r in rules)]
R = [(8, 3), (5, 2), (9, 4)]
F = fit(R, 500); ans = max(F)
assert ans == 427 == CHOICES[CORRECT] and F == [67, 427]
say('question', 1, 500); say('question', 2, 8, 3, 5, 2, 9, 4); say('question', 4, *CHOICES)
say('asked', 0, 8, 3, 3, 8, 11, 8, 3); assert 11 % 8 == 3
nine = [n for n in range(1, 40) if n % 9 == 4]
say('first', 1, 4, 9, *nine, 9)
say('first', 2, 5, 4, 4 % 5, 13, 13 % 5, 22, 20, 22 % 5); say('first', 3, 8, 22, 16, 22 % 8, 22 % 8, 3)
two = fit(R[1:], 500); assert two[:2] == [22, 67]                   # 22 fails, so 67 is the smallest
say('first', 4, 5, 9, lcm(5, 9), 5, 9, two[0], 45, two[1]); say('first', 5, F[0], 64, F[0] % 8, 3); assert 64 % 8 == 0
assert gcd(8, 5) == gcd(8, 9) == gcd(5, 9) == 1
say('step', 3, 8, 5, 40, 40, 9, lcm(8, 5, 9)); assert F[1] - F[0] == 360
say('climb', 0, 2, 500, 67, 360); assert 67 + 2 * 360 == 787 > 500; say('climb', 1, 67 + 360)
# solution 2
A = [n for n in range(1, 500) if (n + 5) % 72 == 0]
assert A == fit([(8, 3), (9, 4)], 500)
say('plus5', 4, 499, 5, 504); say('plus5', 5, 504, 7, 72, 5, A[-1], A[-1] % 5, 5); assert 7 * 72 == 504
say('plus5', 6, 6, 72, 6 * 72, 5); say('plus5', 7, A[-2], 425, 2, 5); assert A[-2] == ans
# traps
passes = lambda n: [d for d, r in R if n % d == r]
assert passes(67) == [8, 5, 9] and passes(247) == [5, 9] and passes(467) == passes(387) == [8, 5]
say('traps', 1, 247, 5, 9, 240, 7, 8, 247 % 8); say('traps', 2, 467, 8, 5, 9, 467 % 9, 4)
say('traps', 3, 387, 8, 5, 9, 387 // 9, 9); assert 387 % 9 == 0
# variant
Q = [(4, 2), (5, 1), (7, 4)]; W = fit(Q, 300)
assert W == [46, 186]
say('variant', 0, 300); say('variant', 1, 4, 2, 5, 1, 7, 4)
sev = [n for n in range(1, 20) if n % 7 == 4]; say('variant-answer', 0, 4, 7, *sev, 11, 10, 1, 5)
assert fit(Q[1:], 300)[:2] == [11, 46]
say('variant-answer', 1, 11, 11 % 4, 4, 5, 7, 35, 11 + 35, 3)
say('variant-answer', 2, 4, 5, 7, lcm(4, 5, 7), 2, 300); assert 46 + 2 * 140 > 300
say('variant-answer', 3, 46, 140); say('variant-answer', 4, W[-1])
print('answer', ans, 'variant', W[-1])
