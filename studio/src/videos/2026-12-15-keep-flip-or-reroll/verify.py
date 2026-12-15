"""Verify c2-142 (keep / turn over / roll again dice game). Run: python3 verify.py"""
from fractions import Fraction as F
from itertools import product

D = range(1, 7)

def bob_win(a, tie_bob=False):
    """Bob's best chance to beat Alice's final number a (brute force over his choices)."""
    beats = (lambda b: b >= a) if tie_bob else (lambda b: b > a)
    reroll = F(sum(beats(b) for b in D), 6)
    return sum(max(F(int(beats(b))), F(int(beats(7 - b))), reroll) for b in D) / 6

def alice_val(tie_bob=False):
    return {a: 1 - bob_win(a, tie_bob) for a in D}

def alice_total(V, opts=('keep', 'flip', 'roll'), override=None):
    fresh = sum(V.values()) / 6
    tot = 0
    for r in D:
        cand = []
        if 'keep' in opts: cand.append(V[r])
        if 'flip' in opts: cand.append(V[7 - r])
        if 'roll' in opts: cand.append(fresh)
        v = max(cand)
        if override and r in override: v = override[r](V, fresh)
        tot += v
    return tot / 6, fresh

# --- brute force check of Bob's table by explicit enumeration of his strategies
for a in D:
    best = 0
    for strat in product(('keep', 'flip', 'roll'), repeat=6):  # one choice per first roll
        p = 0
        for b in D:
            s = strat[b - 1]
            if s == 'keep': p += F(int(b > a), 6)
            elif s == 'flip': p += F(int(7 - b > a), 6)
            else: p += F(sum(c > a for c in D), 36)
        best = max(best, p)
    assert best == bob_win(a)

V = alice_val()
assert [V[a] for a in D] == [0, 0, 0, F(2, 9), F(5, 9), 1]
# Bob vs 4: wins on 1,2,5,6 (4 of 6), rerolls 3,4 and then wins 2/6
assert bob_win(4) == F(4, 6) + F(2, 6) * F(2, 6) == F(7, 9)
# Bob vs 5: wins on 1,6 (2 of 6), rerolls 2,3,4,5 and then wins 1/6
assert bob_win(5) == F(2, 6) + F(4, 6) * F(1, 6) == F(4, 9)
# Bob always wins vs 1,2,3: every b has b>a or 7-b>a
for a in (1, 2, 3): assert all(b > a or 7 - b > a for b in D)

total, fresh = alice_total(V)
assert fresh == F(8, 27)                 # a fresh roll is worth 8/27 to Alice
assert F(2, 9) == F(6, 27) < F(8, 27)    # on a 3 or 4: roll again beats turning to/keeping 4
assert total == F(50, 81)
# sum spoken: 1 + 5/9 + 8/27 + 8/27 + 5/9 + 1 = 100/27, divide by 6
assert 1 + F(5, 9) + F(8, 27) * 2 + F(5, 9) + 1 == F(100, 27)
assert F(100, 27) / 6 == F(50, 81)

choices = [F(31, 81), F(37, 81), F(16, 27), F(49, 81), F(50, 81)]
assert choices.index(total) == 4  # correct_index 4 -> E

# --- traps
assert 1 - total == F(31, 81)                                     # A: Bob's chance
assert alice_total(V, opts=('keep', 'roll'))[0] == F(37, 81)      # B: Alice never turns over
assert alice_total(V, opts=('keep', 'flip'))[0] == F(16, 27)      # C: Alice never rolls again
assert alice_total(V, override={3: lambda V, f: V[4]})[0] == F(49, 81)  # D: turn a 3 over to a 4
# A: 81 - 50 = 31
assert 81 - 50 == 31

# --- variant: ties go to Bob (Bob wins if his number is at least Alice's)
Vv = alice_val(tie_bob=True)
tv, fv = alice_total(Vv)
print('(unused alt: ties to Bob)', [str(Vv[a]) for a in D], 'fresh', fv, 'total', tv)

print('Bob table', [str(1 - V[a]) for a in D])
print('OK: answer', total, '(choice E)')

# --- variant spoken numbers: Bob may only keep or turn over; Alice has all three choices
def bob_win_kf(a):
    return sum(max(int(b > a), int(7 - b > a)) for b in D) / F(6)
W = {a: 1 - bob_win_kf(a) for a in D}
assert [W[a] for a in D] == [0, 0, 0, F(2, 6), F(4, 6), 1]
assert all(b > a or 7 - b > a for a in (1, 2, 3) for b in D)
fresh_v = sum(W.values()) / 6
assert fresh_v == F(2, 6) == W[4]
best = {r: max(W[r], W[7 - r], fresh_v) for r in D}
var = sum(best.values()) / 6
assert var == F(1, 3) * (F(6, 6) + F(4, 6) + F(2, 6)) == F(12, 18) == F(2, 3)
# variant via the explicit-strategy brute force too
assert var == alice_total(W)[0]
# pair argument for the main answer: 1/3*(1 + 5/9 + 8/27) and 27+15+8 = 50 over 27
assert F(1, 3) * (1 + F(5, 9) + F(8, 27)) == F(50, 81) and 27 + 15 + 8 == 50
assert F(16, 9) / 6 == F(8, 27)
# variant answer 2/3 is not one of the main choices
assert F(2, 3) not in choices
print('variant (Bob keeps or turns only):', var)
