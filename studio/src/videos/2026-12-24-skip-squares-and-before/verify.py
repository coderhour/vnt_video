"""Verify 2026-12-24-skip-squares-and-before (amc_practice_amc8_mixed_template:c2-004).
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


CHOICES, CORRECT = [109, 110, 118, 119, 122], 3
SQ = {k * k for k in range(1, 40)}; BEF = {s - 1 for s in SQ}      # BEF holds 0, which is never written
K = [n for n in range(1, 1000) if n not in SQ and n not in BEF]
ans = K[99]
assert ans == 119 == CHOICES[CORRECT]
say('question', 3, *K[:8]); say('question', 5, *CHOICES)
say('asked', 0, 1, 4, 9, 16, 3, 8, 15); assert {1, 4, 9, 16} <= SQ and {3, 8, 15} <= BEF
gap = {k: [n for n in K if k * k < n < (k + 1) ** 2] for k in range(1, 20)}
say('sol1-gaps', 1, 1, 4, *gap[1], len(gap[1])); say('sol1-gaps', 2, 4, 9, *gap[2], len(gap[2]))
say('sol1-gaps', 3, 9, 16, gap[3][0], gap[3][-1], len(gap[3]))
say('sol1-odd', 0, *[len(gap[k]) for k in (1, 2, 3)])
say('sol1-odd', 1, *[(k + 1) ** 2 - k * k for k in (1, 2, 3, 4)], 2, 2)
assert all(len(gap[k]) == (k + 1) ** 2 - k * k - 2 == 2 * k - 1 for k in gap)
say('sol1-odd', 2, 2, *[len(gap[k]) for k in (1, 2, 3, 4)])
tot = [sum(len(gap[j]) for j in range(1, k + 1)) for k in range(1, 12)]
assert tot == [k * k for k in range(1, 12)]
say('sol1-add', 0, len(gap[1]), len(gap[2]), tot[1], len(gap[3]), tot[2], len(gap[4]), tot[3])
say('sol1-add', 2, 10, 10, 10, tot[9])
g = tot.index(100) + 1                                             # the gap that reaches 100 numbers
say('sol1-answer', 0, 1, 1, g, g, g * g, g + 1, (g + 1) ** 2)
say('sol1-answer', 1, 11 ** 2, 11 ** 2 - 1); say('sol1-answer', 2, gap[10][-1]); assert gap[10][-1] == ans
s100 = [n for n in range(1, 101) if n in SQ]; b100 = [n for n in range(1, 101) if n in BEF]
say('sol2', 0, 100, len(s100)); say('sol2', 1, *b100[:3], b100[-1], len(b100))
miss = len(s100) + len(b100)
say('sol2', 3, miss, 100, 100 - len([n for n in K if n <= 100]))
say('sol2', 4, min(n for n in range(101, 200) if n not in K), miss, 100, miss); say('sol2', 5, 100 + miss)
# traps
say('traps', 0, [n for n in range(1, 300) if n not in BEF][99]); say('traps', 1, [n for n in range(1, 300) if n not in SQ][99])
say('traps', 2, 118, K.index(118) + 1); say('traps', 3, 122, K.index(122) + 1)
# variant
say('variant', 1, 50); say('variant-answer', 0, 7, 7, 7, tot[6])
assert gap[7][-1] == 62 and 63 in BEF and 64 in SQ and K[48] == 62
say('variant-answer', 3, K[49]); assert K[49] == 65
print('answer', ans, 'variant', K[49])
