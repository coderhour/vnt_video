"""Verify amc_practice_amc8_arithmetic_template:c1-973 (deal one, tuck one) and every number the narration states.

Run: python3 studio/src/videos/2026-12-01-deal-one-tuck-one/verify.py
"""
from collections import deque
from itertools import permutations


def deal(pile):
    """Deal the top card, tuck the next top card under; repeat. pile[0] = top. Returns the landing order."""
    q = deque(pile)
    out = []
    while q:
        out.append(q.popleft())
        if q:
            q.append(q.popleft())
    return out


def trace(n):
    """Event list ('deal'|'tuck', spot) for spots 1..n."""
    q = deque(range(1, n + 1))
    ev = []
    while q:
        ev.append(("deal", q.popleft()))
        if q:
            s = q.popleft()
            ev.append(("tuck", s))
            q.append(s)
    return ev


def start_pile(n):
    """Card in each spot so the cards land 1..n (turn number = card number)."""
    order = deal(list(range(1, n + 1)))  # order[k] = spot dealt on turn k+1
    pile = [0] * n
    for turn, spot in enumerate(order, 1):
        pile[spot - 1] = turn
    return pile


# --- main question -----------------------------------------------------------
N = 10
choices = [2, 3, 6, 8, 10]
correct_index = 2

order = deal(list(range(1, N + 1)))
assert order == [1, 3, 5, 7, 9, 2, 6, 10, 8, 4], order
pile = start_pile(N)
assert pile == [1, 6, 2, 10, 3, 7, 4, 9, 5, 8], pile  # sol1 L12, read top to bottom
assert deal(pile) == list(range(1, N + 1))

# Brute force over all 10! piles: exactly one lands 1..10.
hits = [p for p in permutations(range(1, N + 1)) if deal(list(p)) == list(range(1, N + 1))]
assert hits == [tuple(pile)], hits
answer = pile[1]  # second from the top = spot 2
assert answer == 6 == choices[correct_index]

ev = trace(N)
# sol1 L3: spot 1 lands, spot 2 under, spot 3 lands, spot 4 under
assert ev[:4] == [("deal", 1), ("tuck", 2), ("deal", 3), ("tuck", 4)]
# sol1 L4: spots 5, 7, 9 land too; spots 6, 8, 10 go under (first trip = first 10 events)
first_trip = ev[:10]
assert [s for k, s in first_trip if k == "deal"] == [1, 3, 5, 7, 9]
assert [s for k, s in first_trip if k == "tuck"] == [2, 4, 6, 8, 10]
# sol1 L6: odd spots hold cards 1..5
assert [pile[s - 1] for s in (1, 3, 5, 7, 9)] == [1, 2, 3, 4, 5]
# sol1 L7: spot 10 went under last; pile reads 2,4,6,8,10, spot 2 on top
assert first_trip[-1] == ("tuck", 10)
q = deque(range(1, N + 1))
for _ in range(5):
    q.popleft(); q.append(q.popleft())
assert list(q) == [2, 4, 6, 8, 10]
# sol1 L8: next move is a deal -> spot 2 lands on the very next turn (turn 6)
assert ev[10] == ("deal", 2) and order.index(2) + 1 == 6
# sol1 L10: spot 4 under, spot 6 lands seventh; spot 8 under, spot 10 lands eighth
assert ev[11:15] == [("tuck", 4), ("deal", 6), ("tuck", 8), ("deal", 10)]
assert order.index(6) + 1 == 7 and order.index(10) + 1 == 8
# sol1 L11: spot 4 under once more, spot 8 lands ninth, spot 4 lands last, tenth
assert ev[15:] == [("tuck", 4), ("deal", 8), ("tuck", 4), ("deal", 4)]
assert order.index(8) + 1 == 9 and order.index(4) + 1 == 10

# sol2: five odd spots land before spot 2; ten is even so the trip ends with a tuck
assert order.index(2) == 5 and N % 2 == 0

# --- traps (none in bank choice_notes; all worded "what you'd get if") ----------
# Choice 2: assume the pile started in plain order 1..10. Dealing it: 1 lands, 2 under, 3 lands second -> not 1,2,3.
plain = list(range(1, N + 1))
assert plain[1] == 2
assert deal(plain)[:2] == [1, 3] and deal(plain) != list(range(1, N + 1))
# Choice 3: deal the plain pile and take the second card to land -> 3 (it came from spot 3, not spot 2)
assert deal(plain)[1] == 3
# Choice 10: think spot 2 (first tucked) lands last -> turn 10 -> card 10. Really: spot 2 sixth, spot 4 last.
assert trace(N)[1] == ("tuck", 2)  # spot 2 is the first card tucked
assert N == 10 and order[-1] == 4 and order.index(2) + 1 == 6
# Choice 8: think the tucked cards stack in reverse (10, 8, 6, 4, 2 from the top) after the first trip
q = deque([10, 8, 6, 4, 2])
rev_order = [1, 3, 5, 7, 9]
while q:
    rev_order.append(q.popleft())
    if q:
        q.append(q.popleft())
assert rev_order.index(2) + 1 == 8  # spot 2 would land eighth -> card 8
assert 8 in choices

# --- variant: 8 cards, which card was fourth from the top? --------------------
V = 8
vorder = deal(list(range(1, V + 1)))
assert vorder == [1, 3, 5, 7, 2, 6, 4, 8], vorder
vpile = start_pile(V)
assert deal(vpile) == list(range(1, V + 1))
vhits = [p for p in permutations(range(1, V + 1)) if deal(list(p)) == list(range(1, V + 1))]
assert vhits == [tuple(vpile)]
v_answer = vpile[3]
assert v_answer == 7
vev = trace(V)
# variant-answer L1: first trip deals spots 1,3,5,7 on turns 1..4
assert [s for k, s in vev[:8] if k == "deal"] == [1, 3, 5, 7]
# L2: spot 8 goes under last; pile reads 2,4,6,8
assert vev[7] == ("tuck", 8)
# L3: deal spot 2 on turn 5, tuck spot 4, deal spot 6 on turn 6, tuck spot 8
assert vev[8:12] == [("deal", 2), ("tuck", 4), ("deal", 6), ("tuck", 8)]
assert vorder.index(2) + 1 == 5 and vorder.index(6) + 1 == 6
# L4: pile reads 4, 8; spot 4 lands on the very next turn (7)
assert vev[12] == ("deal", 4) and vorder.index(4) + 1 == 7

# --- off-scale check: no lengths in this problem (cards are all the same size) ----
print("answer:", answer, "(choice C, index", correct_index, ") | start pile:", pile)
print("variant (8 cards, 4th from top):", v_answer, "| start pile:", vpile)
print("all checks passed")
