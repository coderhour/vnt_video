"""c1-662: nickels, dimes, quarters making 1 dollar with nickels >= dimes"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../../.claude/skills/math-explainer/scripts')
import tts
_n = json.load(open(H + '/narration.json'))
SPOKEN = ' | '.join(_n.get('captions', {}).get(l) or tts.caption(l, True) for s in _n['scenes'] for l in s['lines'])
def say(t):  # a DERIVED sentence part must be in the script (captions = the spoken text with digits)
    assert t in SPOKEN, t
def allm(T): return [((T-10*d-25*q)//5, d, q) for q in range(T//25+1) for d in range((T-25*q)//10+1) if (T-10*d-25*q) % 5 == 0]
A = allm(100); M = [m for m in A if m[0] >= m[1]]; bad = [m for m in A if m[0] < m[1]]
choices = [20, 21, 24, 25, 29]; assert len(M) == 20 == choices[0]
say("Is it 20, 21, 24, 25, or 29?"); say("20 combinations!"); say("20 again!")
per = [sum(m[2] == q for m in M) for q in range(5)]; assert per == [7, 6, 4, 2, 1]
say(" plus ".join(map(str, per)) + " gives")
for q in range(5):
    left = 100 - 25*q; ds = [m[1] for m in M if m[2] == q]; assert ds == list(range(left//15 + 1))
say(f"6 fifteens make {6*15}, and 7 would make {7*15}"); say("1 quarter: 75 left. 5 fifteens fit exactly. 0 to 5 dimes: 6 ways")
say("2 quarters: 50 left. 3 fifteens make 45. 0 to 3 dimes: 4 ways"); say("3 quarters: 25 left. Only one 15 fits. 0 dimes or 1: 2 ways"); assert 75 == 5*15
tot = [sum(m[2] == q for m in A) for q in range(5)]; mx = [max(m[1] for m in A if m[2] == q) for q in range(5)]
assert tot == [11, 8, 6, 3, 1] and mx == [10, 7, 5, 2, 0] and sum(tot) == 29
say(f"0 to {mx[0]} dimes. That's {tot[0]} mixes")
say(f"1 quarter: up to {mx[1]} dimes, {tot[1]} mixes. 2 quarters: up to {mx[2]} dimes, {tot[2]} mixes")
say(f"3 quarters: up to {mx[3]} dimes, {tot[3]} mixes. 4 quarters: 1 mix. That's {len(A)} in all")
b = [[m[1] for m in bad if m[2] == q] for q in range(5)]; assert [sorted(x) for x in b] == [[7, 8, 9, 10], [6, 7], [4, 5], [2], []]
assert len(bad) == 9 and len(A) - len(bad) == 20; say("29 minus 9 gives")
assert (100 - 7*10)//5 == 6 and (100 - 6*10)//5 == 8  # no quarters: the switch is at seven dimes
# traps
assert (6, 7, 0) in bad and len(M) + 1 == 21           # let in 7 dimes + 6 nickels
assert len(A) - len(b[0]) == 25                        # took away only the no-quarter bad mixes
assert sum(map(len, b[1:])) == 5 and len(A) - 5 == 24  # took away only the bad mixes with quarters
# variant: 80 cents
W = [m for m in allm(80) if m[0] >= m[1]]; pw = [sum(m[2] == q for m in W) for q in range(4)]
assert pw == [6, 4, 3, 1] and len(W) == 14 and 80 - 75 == 5 and 4*25 > 80 and [(80-25*q)//15 for q in range(4)] == [5, 3, 2, 0]; say(" plus ".join(map(str, pw)) + " gives"); say("14 combinations!")
# coin groups on screen: the "left" box (3 pairs + 1 nickel) and the thumb heaps (6 N + 7 D, a mix that breaks the rule)
assert 3*15 + 5 == 50 == 100 - 2*25 and 5 < 15 and 6*5 + 7*10 == 100 and (6, 7, 0) in bad
print("ok: 20 (choice A), variant 14")
