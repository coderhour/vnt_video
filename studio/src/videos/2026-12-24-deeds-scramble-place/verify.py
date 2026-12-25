"""Verify 2026-12-24-deeds-scramble-place: position of EDSED among the sorted arrangements of DEEDS."""
from itertools import permutations
L = lambda w: sorted({''.join(p) for p in permutations(w)})
W = L('DEEDS'); CH = [16, 17, 18, 19, 24]; pos = lambda w, l=W: l.index(w) + 1
places = lambda pre, l=W: [i + 1 for i, w in enumerate(l) if w.startswith(pre)]
assert W[0] == 'DDEES' and pos('EDSED') == CH[2] == 18
# solution 1
assert places('D') == list(range(1, 13)) and len(places('D')) == 4 * 3
assert places('E')[0] == places('ED')[0] == 13
assert [w for w in W if w.startswith('ED')] == ['EDDES', 'EDDSE', 'EDEDS', 'EDESD', 'EDSDE', 'EDSED']
assert places('EDD') == [13, 14] and places('EDE') == [15, 16] and pos('EDSDE') == 17
# solution 2
assert len(W) == 30 == 5 * (4 * 3 // 2)
after = W[18:]
assert [sum(w.startswith(p) for w in after) for p in ('ED', 'EE', 'ES', 'S')] == [0, 3, 3, 6] and len(after) == 12 and 30 - 12 == 18
assert sorted('SED', reverse=True) == list('SED') and [w for w in W if w[:2] == 'ED'][-1] == 'EDSED'
# traps
assert len([w for w in W if w < 'EDSED']) == CH[1]
assert len(places('D')) + len(places('E')) == CH[4] and len(places('E')) == 12 and len([w for w in after if w[0] == 'E']) == 6
assert places('EDS')[0] - 1 == CH[0] and pos('EDSED') + 1 == CH[3]
# variant
T = L('TEETH')
assert len(places('E', T)) == 12 and len(places('H', T)) == 6 and T[18:20] == ['TEEHT', 'TEETH'] and pos('TEETH', T) == 20
print('ok: 18 (C), variant 20')
