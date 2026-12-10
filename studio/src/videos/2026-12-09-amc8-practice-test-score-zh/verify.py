# Numbers the narration uses: the example paper and the pacing.
right, buckets = 8, {'topic': 5, 'misread': 4, 'slip': 4, 'time': 4}
assert right + sum(buckets.values()) == 25           # "eight right, so seventeen misses"
assert sum(buckets.values()) == 17
assert sum(buckets.values()) - buckets['topic'] == 12  # "the other twelve misses need habits"
assert 25 - 15 == 10 and 25 - 21 + 1 == 5              # problems 16-25 = 10, 21-25 = 5
print('ok')
