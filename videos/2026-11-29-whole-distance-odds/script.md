# 25 Dots, 2 Picks: a Whole Number Apart? | AMC 8-Style Level 5

## The question

Twenty-five dots, two picked at random. What are the chances they land a whole number apart?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: twenty-five dots form a square array, five rows of five.

Neighboring dots are one unit apart. Two different dots are picked at random.

What is the probability that the distance between them is a whole number?

Is it one over three, twenty-six over seventy-five, nine over twenty-five, two over five, or one over two?

Probability is good pairs over all pairs. And whole number means one, two, three, and so on.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort the pairs

Welcome back! First, all the pairs. Pick a dot: twenty-five choices. Then another: twenty-four.

Twenty-five times twenty-four is six hundred. But each pair shows up twice, once in each order.

Six hundred over two: three hundred pairs in all.

Now the good pairs. Two dots in the same row are easy: their distance is the gap, from one to four.

A row has five dots, so five times four over two, ten pairs. Five rows make fifty pairs.

Columns work the same way: fifty more. That's one hundred straight pairs, all whole.

Now the slanted pairs. Each is the long side of a right triangle: some steps across, some down.

Across and down can each be one, two, three or four. Their squares are one, four, nine and sixteen.

By Pythagoras, distance squared is across squared plus down squared. It must be a perfect square.

One plus one is two, not a square. Keep trying, and the only winner is nine plus sixteen, twenty-five!

So a slant is whole only for three across and four down, or four across and three down. Distance five!

Take a box three across and four down. It fits in two spots side to side, and one spot top to bottom.

Each box has two diagonals, and each diagonal is one pair. Two boxes, four pairs.

Turn the box sideways, four across and three down: four more. That's eight slanted pairs.

One hundred plus eight is one hundred eight good pairs, out of three hundred.

Divide the top and bottom by twelve, and the probability is

Nine over twenty-five!

## Solution 2: dot by dot

Here's another way: stand on each dot and count its partners. Four in its row, four in its column.

That's eight for every dot. Twenty-five dots times eight is two hundred.

Slanted partners hide near the corners. Each corner has two. The eight dots beside a corner have one each.

Four corners times two, plus eight times one, is sixteen. Two hundred plus sixteen is two hundred sixteen.

That counts every pair from both ends, so compare it with six hundred ordered picks. Nine over twenty-five again!

When would you pick this way? When pairs are easier to see from a single dot.

## Common traps

One over three is one hundred out of three hundred: rows and columns only.

The slanted three, four, five pairs are easy to miss, but their distance is whole too.

Twenty-six over seventy-five is one hundred four over three hundred. That's what you get using only one diagonal per box.

Each box has two diagonals. Forget a diagonal, and you find four slanted pairs instead of eight.

Two over five is one hundred twenty over three hundred. That's what you'd get treating the two long diagonals like rows.

Two long diagonals, ten pairs each, makes twenty. But diagonal neighbors are root two apart, not whole.

One over two is what you'd get thinking: it's whole or it isn't, so it must be an even split.

But two outcomes don't have to be equally likely. Half of three hundred is one hundred fifty, not one hundred eight.

## Your turn: a four by four array

Your turn! Now sixteen dots form a four by four array, still one unit apart.

Two different dots are picked at random. What's the probability their distance is a whole number?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Four by four: the answer

Sixteen times fifteen over two: one hundred twenty pairs.

Each row of four makes four times three over two, six pairs. Four rows: twenty-four. Columns: twenty-four more.

Now the slants. Every gap is at most three, and no pair from one, four, nine adds to a square. No slants this time!

So it's forty-eight good pairs out of one hundred twenty. That's

Two over five! A trap last time, but right for this grid.

## Recap

The big idea: straight pairs are always whole. Slants need a whole-number right triangle, like three, four, five.

Count both kinds, then divide by all the pairs.

Next time you see a dot grid, go hunting for three, four, five triangles!
