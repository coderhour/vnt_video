"""c1-654: pennies, nickels, dimes making 50 cents, at least one of each"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../../.claude/skills/math-explainer/scripts')
import tts
_n = json.load(open(H + '/narration.json'))
SPOKEN = ' | '.join(_n.get('captions', {}).get(l) or tts.caption(l, True) for s in _n['scenes'] for l in s['lines'])
def say(t):  # a DERIVED sentence part must be in the script (captions = the spoken text with digits)
    assert t in SPOKEN, t
def mixes(T, lo): return [(T-5*n-10*d, n, d) for d in range(lo[2], T//10+1) for n in range(lo[1], (T-10*d)//5+1) if T-5*n-10*d >= lo[0]]
M = mixes(50, (1, 1, 1)); choices = [16, 17, 20, 34, 36]; assert len(M) == 16 == choices[0]
say("Is it 16, 17, 20, 34, or 36?"); say("16 combinations!"); say("16 ways again!")
per = {d: [m[1] for m in M if m[2] == d] for d in range(1, 6)}
assert per == {1: list(range(1, 8)), 2: list(range(1, 6)), 3: [1, 2, 3], 4: [1], 5: []}
say("1 to 7 nickels. That's 7 ways"); say("2 dimes leave 30 cents. 1 to 5 nickels: 5 ways"); say("3 dimes leave 20 cents. 1 to 3 nickels: 3 ways")
assert 8*5 == 40 and (5, 1, 4) in M; say("4 dimes leave 10 cents. One nickel and 5 pennies: 1 way")
say(" plus ".join(str(len(per[d])) for d in range(1, 5)) + " gives")
# solution 2: one of each first
assert 10 + 5 + 1 == 16 and 50 - 16 == 34
F = mixes(34, (0, 0, 0)); f = [[m[1] for m in F if m[2] == d] for d in range(4)]
assert [len(x) for x in f] == [7, 5, 3, 1] and len(F) == 16 and [max(x) for x in f] == [6, 4, 2, 0] and [34-10*d for d in range(4)] == [34, 24, 14, 4]
# traps
assert len(mixes(50, (0, 0, 0))) == 36
assert len(mixes(50, (0, 1, 1))) == 20                 # nickel and dime sure, zero pennies allowed
assert (0, 0, 5) in mixes(50, (0, 0, 0)) and len(M) + 1 == 17
# coins drawn in the trap bins (P, N, D)
assert all(m in mixes(50, (0, 0, 0)) and 0 in m for m in [(10, 0, 4), (0, 8, 1), (0, 0, 5)])
# variant: 45 cents
W = mixes(45, (1, 1, 1)); assert len(W) == 12 and 45 - 16 == 29
g = [sorted(m[1] for m in mixes(29, (0, 0, 0)) if m[2] == d) for d in range(3)]; assert g == [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3], [0, 1]] and 30 > 29
say(" plus ".join(str(len(x)) for x in g) + " gives"); say("12 combinations!"); assert 12 not in choices
print("ok: 16 (choice A), variant 12")
