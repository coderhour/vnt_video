"""Verify 2026-12-24-ben-hundredth-written (amc_practice_amc8_number_theory_template:c1-828).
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


CHOICES, CORRECT = [184, 186, 187, 188, 190], 2
def kept(a, b, top): return [n for n in range(1, top + 1) if n % a and n % b]
K = kept(3, 5, 600)
ans = K[99]
assert ans == 187 == CHOICES[CORRECT]
say('question', 4, *CHOICES); say('asked', 0, *K[:4])
block = [n for n in K if n <= 15]; k = len(block)
say('sol1-block', 1, *range(3, 16, 3), *[n for n in range(5, 16, 5) if n % 3])
say('sol1-block', 2, k, *block)
assert all((n in set(K)) == (n + 15 in set(K)) for n in range(1, 580))
b = 100 // k
say('sol1-jump', 0, 100, b, k, b * k, b + 1, k, (b + 1) * k); assert b * k <= 100 < (b + 1) * k
say('sol1-jump', 1, b, 15, b * 15, len([n for n in K if n <= b * 15]), 100 - b * k)
say('sol1-answer', 0, *block[:4])
say('sol1-answer', 1, *K[96:99], 97, 98, 99); assert [n - b * 15 for n in K[96:100]] == block[:4]
say('sol1-answer', 2, block[3], 100, b * 15, block[3]); say('sol1-answer', 3, b * 15 + block[3])
end = (b + 1) * 15; upto = [n for n in K if n <= end]
say('sol2', 1, b + 1, end, len(upto)); say('sol2', 2, len(upto) - 100, 4)
say('sol2', 3, *upto[::-1][:4]); say('sol2', 4, 100, upto[::-1][4]); assert upto[::-1][4] == ans
# traps
say('traps', 0, 184, K.index(184) + 1); say('traps', 1, 188, K.index(188) + 1)
say('traps', 2, 186, 3, 186 // 3); assert 186 not in K and 186 % 3 == 0
assert 190 not in K and 190 % 5 == 0
# variant
W = kept(3, 4, 300); vb = [n for n in W if n <= 12]
say('variant', 0, 3, 4); say('variant', 1, 50)
say('variant-answer', 1, len(vb), *vb)
w = 50 // len(vb)
say('variant-answer', 2, w, w * len(vb), w * 12); say('variant-answer', 3, 50 - w * len(vb), W[48], 49, 50)
say('variant-answer', 4, W[49]); assert W[49] == 98
print('answer', ans, 'variant', W[49])
