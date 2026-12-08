"""Every number in narration.json / on screen for ep 4 "The Tiny Decider" (math-ai): an artificial neuron =
facts x weights, added up, compared with a line to beat (6). Brute force over every possible day where a line
makes a claim about "most days" / "every other day".
Run: python3 studio/src/videos/2026-12-07-ai-neuron/verify.py"""
from itertools import product

LINE = 6  # "six or more: go"
W = {'sunny': 3, 'homework': 4, 'friend': 2, 'rain': -5}  # weights (friend = per friend)


def score(day, w=W):
    return sum(day.get(k, 0) * w[k] for k in w)


def decide(day, w=W, line=LINE):
    return 'go' if score(day, w) >= line else 'stay'


def terms(day, w=W):
    return [day.get(k, 0) * w[k] for k in w]


# --- intro + day1 (= the thumbnail): sunny, homework done, two friends, no rain -> 3 + 4 + 4 = 11 -> go
DAY1 = {'sunny': 1, 'homework': 1, 'friend': 2, 'rain': 0}
assert terms(DAY1) == [3, 4, 4, 0] and score(DAY1) == 11 and decide(DAY1) == 'go'

# --- day2: sunny, no homework, no friends -> 3 -> stay ("zero times any weight is zero")
DAY2 = {'sunny': 1, 'homework': 0, 'friend': 0, 'rain': 0}
assert terms(DAY2) == [3, 0, 0, 0] and score(DAY2) == 3 and decide(DAY2) == 'stay'
assert all(0 * w == 0 for w in W.values())

# --- line scene: with only the first 3 facts (rain not introduced yet) there are 2*2*4 = 16 days.
DAYS3 = [{'sunny': s, 'homework': h, 'friend': f} for s, h, f in product((0, 1), (0, 1), range(4))]
assert len(DAYS3) == 16
go_at = {L: sum(score(d) >= L for d in DAYS3) for L in (2, 6, 12)}
print('days that go out of 16 (no rain fact): line 2 ->', go_at[2], '| line 6 ->', go_at[6], '| line 12 ->', go_at[12])
assert go_at[2] == 15 and go_at[12] == 1  # "lower it to two: almost every day; raise it to twelve: almost never"
assert max(score(d) for d in DAYS3) == 13  # the only day >= 12: sunny, homework, 3 friends

# --- try1: cloudy (sunny 0), homework done, two friends, no rain -> 0 + 4 + 4 = 8 -> go
TRY1 = {'sunny': 0, 'homework': 1, 'friend': 2, 'rain': 0}
assert terms(TRY1) == [0, 4, 4, 0] and score(TRY1) == 8 and decide(TRY1) == 'go'

# --- try2: rainy, no sun, homework done, all three friends -> 0 + 4 + 6 = 10, then -5 -> 5 -> stay
TRY2 = {'sunny': 0, 'homework': 1, 'friend': 3, 'rain': 1}
assert terms(TRY2) == [0, 4, 6, -5] and score(TRY2) == 5 and decide(TRY2) == 'stay'
assert score({**TRY2, 'rain': 0}) == 10 and decide({**TRY2, 'rain': 0}) == 'go'  # "ten would be an easy go"
assert 1 * -5 == -5 and 10 - 5 == 5

# --- learn: the wrong day: sunny, NO homework, two friends -> 3 + 0 + 4 = 7 -> go, but the right answer is stay
WRONG = {'sunny': 1, 'homework': 0, 'friend': 2, 'rain': 0}
assert terms(WRONG) == [3, 0, 4, 0] and score(WRONG) == 7 and decide(WRONG) == 'go'
# raising the homework weight can't fix it (homework = 0): try every homework weight 0..20
assert all(score(WRONG, {**W, 'homework': hw}) == 7 for hw in range(21))
# the nudge: each friend counts 1, not 2 -> 3 + 0 + 2 = 5 -> stay
W2 = {**W, 'friend': 1}
assert terms(WRONG, W2) == [3, 0, 2, 0] and score(WRONG, W2) == 5 and decide(WRONG, W2) == 'stay'
# "every other day we tried still gets the same answer"
for name, d in (('day1', DAY1), ('day2', DAY2), ('try1', TRY1), ('try2', TRY2)):
    print(f'{name}: score {score(d)} -> {score(d, W2)} after the nudge, {decide(d)} -> {decide(d, W2)}')
    assert decide(d) == decide(d, W2)
assert len(W2) == 4  # "our decider has just four weights"

# --- pixels: ep 1's 8x8 smiley = 64 inputs, one weight each -> 64 multiplications, one sum
SMILEY = ["00111100", "01000010", "10100101", "10000001", "10100101", "10011001", "01000010", "00111100"]
assert len(SMILEY) * len(SMILEY[0]) == 64
# shown as colours only (green +1 on the smiley's lit pixels, red -1 elsewhere): no score is said or shown

# --- scale: GPT-3 has 175 billion parameters (Brown et al., 2020, "Language Models are Few-Shot Learners",
# abstract: "an autoregressive language model with 175 billion parameters"). Said: "about one hundred
# seventy-five billion adjustable numbers"; "reading them one per second would take over five thousand years".
N = 175_000_000_000
YEAR_S = 365.25 * 24 * 3600
years = N / YEAR_S
print(f'175 billion seconds = {years:,.0f} years')
assert 5000 < years < 6000

# --- end challenge (also videos/2026-12-07-ai-neuron/challenge_check.py): weights 2, 5, -3; inputs 5, 1, 2
w, x = (2, 5, -3), (5, 1, 2)
prods = [a * b for a, b in zip(w, x)]
assert prods == [10, 5, -6] and sum(prods) == 9
slips = {
    'forgot the minus': 10 + 5 + 6,                       # 21
    'left out the negative weight': 10 + 5,               # 15
    'added the inputs only': sum(x),                      # 8
    'added weight + input instead of multiplying': sum(a + b for a, b in zip(w, x)),  # 12
}
print('challenge answer', sum(prods), 'slips', slips)
assert slips == {'forgot the minus': 21, 'left out the negative weight': 15, 'added the inputs only': 8,
                 'added weight + input instead of multiplying': 12}
CHOICES = [8, 9, 12, 15, 21]
assert sorted(set(slips.values()) | {9}) == CHOICES and CHOICES.index(9) == 1  # B
assert sum(w) == 4 and 4 not in CHOICES  # weights only: not a choice, no clash
print('all checks pass')
