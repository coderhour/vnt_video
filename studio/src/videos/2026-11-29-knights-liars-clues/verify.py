"""Verify amc_practice_amc8_mock_test_template:c2-795 (knights and liars, 4 people).

Run: python3 studio/src/videos/2026-11-29-knights-liars-clues/verify.py
True = knight, False = liar.
"""
from itertools import product

CHOICES = [0, 1, 2, 3, 4]
CORRECT_INDEX = 3

A, B, C, D = range(4)  # Ann, Bob, Cat, Dan
CLAIMS = [
    lambda t: t[B] == t[C],     # Ann: "Bob and Cat are the same type."
    lambda t: not t[D],         # Bob: "Dan is a liar."
    lambda t: t[A],             # Cat: "Ann is a knight."
    lambda t: sum(t) == 1,      # Dan: "Exactly one of us four is a knight."
]


def consistent(t, claims):
    return all(t[i] == claims[i](t) for i in range(4))


def solutions(claims):
    return [t for t in product([True, False], repeat=4) if consistent(t, claims)]


# --- main answer (brute force over all 16 assignments) ---
sols = solutions(CLAIMS)
assert sols == [(True, True, True, False)], sols
answer = sum(sols[0])
assert answer == 3 == CHOICES[CORRECT_INDEX]

# --- Solution 1: start with Dan ---
# Suppose Dan is a knight -> he is the only knight, the other three are liars.
t = (False, False, False, True)
assert CLAIMS[A](t) is True and t[A] is False          # Ann's sentence true but Ann a liar: contradiction
assert not any(consistent(x, CLAIMS) for x in product([True, False], repeat=4) if x[D])  # Dan is a liar
# Dan liar -> Bob's "Dan is a liar" is true -> Bob knight
assert all(x[B] for x in sols)
# Ann's clue (Bob already a knight): Ann knight -> Bob, Cat match -> Cat knight; Ann liar -> they differ -> Cat liar
for x in product([True, False], repeat=4):
    if x[B] and x[A] == CLAIMS[A](x):
        assert x[C] == x[A]
t = (False, True, False, False)       # Ann liar, Bob knight, Cat liar: Ann's "same type" is false (differ), fits a liar
assert CLAIMS[A](t) is False and t[A] is False
assert CLAIMS[C](t) is False and t[C] is False   # Cat (liar) says "Ann is a knight": false, fits
# Case one: Ann, Cat liars, Bob knight, Dan liar -> only Bob is a knight -> Dan's sentence true -> breaks
t = (False, True, False, False)
assert sum(t) == 1 and CLAIMS[D](t) is True and t[D] is False
assert CLAIMS[A](t) == t[A]  # Ann's sentence is fine there; only Dan breaks case one
# Case two: check all four sentences
t = (True, True, True, False)
assert [CLAIMS[i](t) for i in range(4)] == [True, True, True, False]

# --- Solution 2: twins and opposites ---
# Cat's clue -> Ann and Cat twins (in any world where Cat's own sentence fits)
for x in product([True, False], repeat=4):
    if x[C] == CLAIMS[C](x):
        assert x[A] == x[C]
for x in product([True, False], repeat=4):
    if x[B] == CLAIMS[B](x):
        assert x[B] != x[D]           # Bob and Dan are opposites
twin_counts = {0, 2}
opp_count = 1
totals = {k + opp_count for k in twin_counts}
assert totals == {1, 3}               # "one or three", always odd
# total one -> Dan's sentence true -> Dan is the knight, Ann/Bob/Cat lie
t = (False, False, False, True)
assert sum(t) == 1 and CLAIMS[D](t)
assert CLAIMS[A](t) and not t[A]      # Bob and Cat match -> Ann's sentence true: contradiction

# --- traps (all from the bank's choice_notes) ---
t = (False,) * 4                      # 0: all liars (Bob and Cat both liars)
assert CLAIMS[A](t) is True           # Ann's sentence comes out true
t = (False, False, False, True)       # 1: believing Dan -> Dan the only knight
assert CLAIMS[A](t) is True           # then Ann's sentence is true too
assert sum([True, False, True, False]) == 2  # 2: only the twins Ann and Cat
t = (True,) * 4                       # 4: Dan counted as a knight, all four knights
assert CLAIMS[D](t) is False          # "exactly one" is false -> Dan lies
assert all(k not in totals for k in (0, 2, 4))  # even totals ruled out by the pairs
for k in (0, 1, 2, 4):
    assert all(sum(x) != k for x in sols)

# --- variant: Eve, Finn, Gus, Hal ---
E, F, G, H = range(4)
VCLAIMS = [
    lambda t: t[F] == t[G],     # Eve: "Finn and Gus are the same type."
    lambda t: not t[H],         # Finn: "Hal is a liar."
    lambda t: t[E],             # Gus: "Eve is a knight."
    lambda t: sum(t) == 3,      # Hal: "Exactly three of us four are knights."
]
vs = solutions(VCLAIMS)
assert vs == [(False, True, False, False)], vs
variant_answer = sum(vs[0])
assert variant_answer == 1
# Gus -> Eve, Gus twins; Finn -> Finn, Hal opposites; total one or three
for x in product([True, False], repeat=4):
    if x[G] == VCLAIMS[G](x):
        assert x[E] == x[G]
    if x[F] == VCLAIMS[F](x):
        assert x[F] != x[H]
# total three -> Hal truthful -> Hal knight, Finn liar, Eve & Gus knights -> Eve's sentence false: contradiction
t = (True, False, True, True)
assert sum(t) == 3 and VCLAIMS[H](t) and VCLAIMS[E](t) is False and t[E]
# answer world: only Finn; Hal's "exactly three" false, so Hal lies
t = vs[0]
assert t[F] and not VCLAIMS[H](t) and not t[H]
assert variant_answer != answer

print("main answer:", answer, "(choice D)  variant answer:", variant_answer)
print("ALL CHECKS PASS")
