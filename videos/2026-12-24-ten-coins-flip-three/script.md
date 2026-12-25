# 10 Coins in a Circle, Flip 3 at a Time | AMC 10 Parity

## The question

Ten coins, all heads. Each move flips three neighbors.

How few moves make them all tails? Guess now!

Here's the AMC 10-style question. Ten coins sit in a circle, all heads up.

A move flips three coins that are next to each other.

What is the fewest moves needed to make all ten coins tails up?

Choice A: four. Choice B: five. Choice C: six.

Choice D: eight. Choice E: ten.

Hi, I'm Vantee.

Flip a coin twice and it's back to heads. So each coin needs an odd number of flips.

Doing the same move twice undoes it. So we use each move once, or skip it.

Let's name each move by its middle coin. Move three flips coins two, three and four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: forced moves

Look at coin two. Only three moves touch it: moves one, two and three.

It needs an odd number of flips. So we use exactly one of those moves, or all three.

That means once we decide moves one and two, move three is forced.

Then coin three forces move four, coin four forces move five, and so on around the circle.

Move one: use or skip. Move two: use or skip. That's just four starts to test.

Start one: use move one, skip move two. Coin two already has one flip, so skip move three.

Coin three has no flips yet, so it forces move four. The pattern repeats: use, skip, skip.

We use moves one, four, seven and ten. Now check where the circle closes.

Moves ten and one both flip coins ten and one. Two flips each, so they're back to heads!

Start two: skip move one, use move two. The pattern gives moves two, five and eight.

Those flip coins one through nine. Coin ten is never touched, so it's still heads!

Start three: skip both. Coin two forces move three. Then use six and nine.

Those flip coins two through ten. This time, coin one is missed.

Start four: use both. Coin two has two flips so far, so it needs move three as well.

The same thing happens at the next coin, and the next. So we use every single move.

Now check: each coin gets three flips. Three is odd, so every coin is tails!

No other start works, so the fewest is ten moves. The answer is E!

## Solution 2: jump by three

Here's a faster way. Compare two neighbors, coin two and coin three.

Coin two is touched by moves one, two and three. Coin three, by moves two, three and four.

They share moves two and three. Only moves one and four are different.

Both coins need an odd count. So moves one and four must match: both used, or both skipped.

The same is true all around the circle. Moves three apart always match.

So let's jump by three, starting at move one. One, four, seven, ten.

Three past ten is move three. Then six, nine, two, five, eight, and back to one.

We landed on all ten moves! So they all match: all used, or all skipped.

Skipping everything flips nothing. So we need all ten moves.

Choose this way when a pattern wraps around a circle.

## Common traps

Choice A, four, is tempting. Three moves reach nine coins, and a fourth reaches the last one.

That is start one again. Coins ten and one get flipped twice, back to heads.

Choice B, five, means five times three, or fifteen flips. That's an odd total.

But ten coins, each with an odd count, add up to an even total. So five can't work.

Choice C, six, and choice D, eight, pass that even test. That still isn't enough.

Here's an eight-move try: skip moves one and two. Coins three and ten are still heads.

Here's a six-move try: skip moves four and five as well. Now coins six and ten are still heads.

Our two solutions show that every plan with fewer than ten moves gets stuck like this.

## Your turn

Your turn! Now twelve coins sit in a circle, all heads. A move still flips three neighbors.

What is the fewest moves needed to make all twelve coins tails?

Pause the video and try it. Jump by three, and watch where you land!

*(Pause and try it: 5 s countdown)*

Jump by three from move one: one, four, seven, ten. Three more, and we're back at move one!

This loop has only four moves. The other moves don't have to match it, so let's skip them.

Take just moves one, four, seven and ten. With twelve coins, nothing overlaps.

Every coin gets exactly one flip, so all twelve coins are tails.

Could three moves do it? They'd reach nine coins at most. So the fewest is four moves!

## Recap

A move done twice cancels, so use each move once, or skip it.

Every coin needs an odd count, so moves three apart must match.

Jump by three to see which moves are tied together.

You have got this!
