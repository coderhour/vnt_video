"""c1-664: 6 coins, each nickel, dime or quarter: number of different totals"""
import json, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../../../.claude/skills/math-explainer/scripts')
import tts
_n = json.load(open(H + '/narration.json'))
SPOKEN = ' | '.join(_n.get('captions', {}).get(l) or tts.caption(l, True) for s in _n['scenes'] for l in s['lines'])
def say(t):  # a DERIVED sentence part must be in the script (captions = the spoken text with digits)
    assert t in SPOKEN, t
def piles(k): return [(k-d-q, d, q) for q in range(k+1) for d in range(k+1-q)]
val = lambda m: 5*m[0] + 10*m[1] + 25*m[2]
P = piles(6); T = sorted({val(m) for m in P}); choices = [22, 23, 24, 25, 28]
assert len(T) == 22 == choices[0]; say("Is it 22, 23, 24, 25, or 28?"); say("22 totals!"); say("22 again!")
assert min(T) == 30 and all((t-30) % 5 == 0 for t in T)
st = {q: sorted((val(m)-30)//5 for m in P if m[2] == q) for q in range(7)}
assert all(st[q] == list(range(4*q, 4*q + 6-q + 1)) for q in st)
r = {q: (st[q][0], st[q][-1]) for q in st}; assert r == {0: (0, 6), 1: (4, 9), 2: (8, 12), 3: (12, 15), 4: (16, 18), 5: (20, 21), 6: (24, 24)}
say(f"2 quarters reach steps {r[2][0]} to {r[2][1]}. 3 quarters reach {r[3][0]} to {r[3][1]}"); say("4 quarters reach 16 to 18"); say("5 quarters reach steps 20 and 21. 6 quarters reach only step 24")
S = {s for x in st.values() for s in x}; assert set().union(*(st[q] for q in range(5))) == set(range(19)); say("19 plus 2 plus 1 gives")
# solution 2: 4 dimes = 1 quarter + 3 nickels
assert 4*10 == 40 == 25 + 3*5
few = [m for m in P if m[1] <= 3]; assert len({val(m) for m in few}) == len(few) == 22
c = [sum(m[2] == q for m in few) for q in range(7)]; assert c == [4, 4, 4, 4, 3, 2, 1]; say("16 plus 3 plus 2 plus 1 gives")
# traps
assert len(P) == 28 and len(range(0, 25)) == 25 and max(S) == 24
gap = sorted(set(range(25)) - S); say(f"{gap[0]}, {gap[1]} and {gap[2]}"); assert len(gap) == 3 and 25 - 1 == 24 and 25 - 2 == 23
# variant: 5 coins
W = piles(5); assert len({val(m) for m in W}) == 18; fw = [m for m in W if m[1] <= 3]
assert [sum(m[2] == q for m in fw) for q in range(6)] == [4, 4, 4, 3, 2, 1]; say("12 plus 3 plus 2 plus 1 gives"); say("18 totals!")
print("ok: 22 (choice A), variant 18")
