"""c1-653: exactly 10 coins (pennies, nickels, dimes, quarters) making 1 dollar: how many combinations?"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../../.claude/skills/math-explainer/scripts')
import tts
_n = json.load(open(H + '/narration.json'))
SPOKEN = ' | '.join(_n.get('captions', {}).get(l) or tts.caption(l, True) for s in _n['scenes'] for l in s['lines'])
def say(t):  # a DERIVED sentence part must be in the script (captions = the spoken text with digits)
    assert t in SPOKEN, t
def mixes(k, total):
    return [(p, n, d, q) for q in range(k + 1) for d in range(k + 1 - q) for n in range(k + 1 - q - d)
            for p in [k - q - d - n] if p + 5*n + 10*d + 25*q == total]
choices = [2, 3, 4, 5, 6]
M = mixes(10, 100)
assert len(M) == 4 == choices[2]
assert sorted(M) == [(0, 0, 10, 0), (0, 3, 6, 1), (0, 6, 2, 2), (5, 0, 2, 3)]
say("Is it 2, 3, 4, 5, or 6?"); say("4 combinations!"); say("4 ways again!")
# pennies: multiple of 5
pen = [p for p in range(11) if (100 - p) % 5 == 0]; assert pen == [0, 5, 10]; say("must be 0, 5 or 10")
assert {m[0] for m in M} == {0, 5}
# case 1: from ten nickels; dime +5, quarter +20
gain = 100 - 10*5; assert gain == 50 and 10 - 5 == 5 and 25 - 5 == 20
c1 = [(q, (gain - 20*q)//5) for q in range(11) if gain >= 20*q and (gain - 20*q)//5 + q <= 10]
assert c1 == [(0, 10), (1, 6), (2, 2)] and 20*3 > gain
q, d = c1[1]; say(f"1 quarter gains 20. {d} dimes gain the other {gain-20}, and {10-q-d} nickels stay")
q, d = c1[2]; say(f"2 quarters gain 40. {d} dimes gain the other {gain-40}, and {10-q-d} nickels stay")
say(f"case 1 has {sum(m[0]==0 for m in M)} ways")
# case 2: five other coins make 95
five = [(n, d, q) for q in range(6) for d in range(6-q) for n in [5-q-d] if 5*n+10*d+25*q == 95]
assert five == [(0, 2, 3)] and 4*25 > 95 and 3*25 == 75 and 95 - 75 == 20
best2 = max(5*n+10*d+25*q for q in range(3) for d in range(6-q) for n in [5-q-d]); say(f"the most you can make is {best2} cents"); assert best2 < 95
# solution 2: over/under a dime
over = {'q': 25-10, 'n': 10-5, 'p': 10-1}; assert over == {'q': 15, 'n': 5, 'p': 9} and 100/10 == 10
say(f"A quarter is {over['q']} over. A nickel is {over['n']} under. A penny is {over['p']} under")
bal = [(p, n, 10-p-n-q, q) for q in range(11) for n in range(11-q) for p in range(11-q-n) if 15*q == 5*n + 9*p]; assert sorted(bal) == sorted(M)
assert 5*9 == 45 == 3*15; assert 45//5 == 9 and 9 + 3 > 10 and 5 + 3 <= 10
for q in range(4, 11): assert 15*q > 9*(10-q)
say(f"4 quarters are {4*15} over. The other 6 coins cancel at most {6*9}")
# traps
assert len([m for m in M if m[0] == 0]) == 3                 # forgot the five-penny mix
assert len([m for m in M if m[1] > 0]) == 2                  # only mixes with nickels
assert 4*25 == 100 and len(M) + 1 == 5                       # let in four quarters (4 coins)
# variant
assert max(5*d + 20*q for q in range(3) for d in range(8-q)) == 65 < 80  # fewer than 3 quarters gain too little
W = mixes(12, 120); assert len(W) == 6; say("6 combinations!")
assert sorted(m[3] for m in W if m[0] == 0) == [0, 1, 2, 3] and sorted((m[3], m[2], m[1]) for m in W if m[0] == 5) == [(3, 4, 0), (4, 0, 3)]
assert not [m for m in W if m[0] == 10] and 12*5 == 60 == 120 - 60 and 120 - 5 == 115 and 7*5 == 35 and 115 - 35 == 80 and 2*25 < 110
print("ok: 4 (choice C), variant 6")
