"""Verify 2026-12-24-minus-every-third (amc_practice_amc8_arithmetic_template:c1-048).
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


CHOICES, CORRECT = [1584, 1684, 1784, 3367, 5050], 1
def total(top, k): return sum(-n if n % k == 0 else n for n in range(1, top + 1))
ans = total(100, 3)
assert ans == 1684 == CHOICES[CORRECT]
say('question', 4, *CHOICES); say('question', 1, 1, 2, 3, 4, 5, 6, 100); assert 100 % 3
plus = sum(range(1, 101)); assert all(k + (101 - k) == 101 for k in range(1, 51))
say('sol1-plus', 1, 1, 100, 2, 99, 50, 101, plus)
say('sol1-flip', 1, 3, 3, 3 - (-3), 2)
T = [n for n in range(1, 101) if n % 3 == 0]
say('sol1-threes', 0, 3, 3, 1, 3, 2, 3, len(T), T[-1]); assert T[-1] == 3 * 33
s33 = sum(range(1, len(T) + 1))
mid = list(range(1, 34))[16]; assert mid - 1 == 33 - mid
say('sol1-threes', 1, 1, 33, mid, mid, 33, mid, s33); assert 33 * mid == s33
say('sol1-threes', 2, 3, 3, sum(T))
say('sol1-answer', 0, 2 * sum(T), plus); say('sol1-answer', 1, plus - 2 * sum(T)); assert plus - 2 * sum(T) == ans
G = [a + (a + 1) - (a + 2) for a in range(1, 99, 3)]
say('sol2-groups', 1, 1, 2, 3, G[0], 4, 5, 6, G[1], 7, 8, 9, G[2])
assert {y - x for x, y in zip(G, G[1:])} == {3}
say('sol2-groups', 3, 97, 98, 99, G[-1])
avg = (G[0] + G[-1]) // 2
say('sol2-add', 0, 99, len(G), G[-1], avg); assert G[0] == 0
say('sol2-add', 1, len(G), avg, sum(G), 100); say('sol2-add', 2, sum(G) + 100); assert sum(G) + 100 == ans
# traps
say('traps', 0, plus); say('traps', 1, plus - sum(T), 3)
say('traps', 3, total(99, 3), 100); say('traps', 4, ans + 100, 100)
# variant
v = total(40, 4); F = [n for n in range(1, 41) if n % 4 == 0]
say('variant', 0, 1, 2, 3, 4, 5, 6, 7, 8, 40)
say('variant-answer', 0, 20, 41, sum(range(1, 41))); assert 20 * 41 == 820
say('variant-answer', 1, 4, 4, 1, 4, len(F)); say('variant-answer', 2, 1, 10, sum(range(1, 11)), 4, 55, sum(F))
say('variant-answer', 3, 820, 2 * sum(F)); say('variant-answer', 4, v); assert v == 820 - 2 * sum(F) == 380
print('answer', ans, 'variant', v)
