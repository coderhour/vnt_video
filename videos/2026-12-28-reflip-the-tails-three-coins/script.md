# Three Coins, Reflip the Tails | AMC 10-Style Level 4

## The question

Three coins. Keep reflipping the tails. How long until all three show heads? Guess now!

Today's AMC 10-style puzzle: three fair coins are flipped in round one.

In each later round, every coin still showing tails is flipped again.

This stops after the first round in which all three coins show heads.

What is the expected number of rounds?

The choices: eight over seven, five over two, twenty-two over seven,

seven over two, or eleven over three.

Hi, I'm Vantee.

Expected means average. A coin that lands heads stays heads.

So the rounds stop when the LAST coin gets its head.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count who's left

Welcome back! Start small: one coin alone. Half the time, the first flip ends it.

Otherwise we start over. So the average, W, is one round plus one half of W. W is two.

Now two coins, with a new W. Each round has four equally likely results.

Tails, tails: one time in four, and we're back at the start. Head, head: one in four, done!

Exactly one head: two times in four. Then one coin is left, with two more rounds on average.

So W is one, plus one fourth of W, plus one half times two.

Three fourths of W is two, and that gives eight over three.

Now all three coins, with a new W. Round one has eight equally likely results.

Three tails: one in eight, back to the start. Three heads: one in eight, all done.

One head: three in eight. Two coins are left, needing eight over three rounds on average.

Two heads: three in eight. One coin is left, needing two rounds on average.

So W is one, plus one eighth of W,

Plus three eighths of eight over three, plus three eighths of two.

Move one eighth of W to the left: seven eighths of W is eleven over four.

Multiply both sides by eight over seven, and W is…

Twenty-two over seven! The answer is C.

## Solution 2: add up the chances

Here's a second way: add up, round by round, the chance that we need that round.

Why? A game of four rounds needs rounds one, two, three and four: counted four times.

We need more than k rounds unless all three coins got a head within k flips.

One coin still has no head, with chance x, which is one half to the power k.

So the chance we need another round is one, minus one minus x, cubed.

Multiply it out: three x, minus three x squared, plus x cubed.

Add over k equals zero, one, two, and so on. The x's are one, one half, one fourth… total two.

The x squared terms add to four over three. The x cubed terms add to eight over seven.

Three times two, minus three times four over three, plus eight over seven: twenty-two over seven again!

Choose this way when there are many coins: one formula, no chain of cases.

## Common traps

Choice A, eight over seven, is the average wait for at least ONE head, not all three.

Choice B, five over two, is what you'd get if you left out the start-over cases.

Then two coins need two rounds, and three coins: one, plus three fourths, plus three fourths.

But all tails can happen, so the true average is longer.

Choice D, seven over two, is what you'd get from the pattern two, plus one, plus one half.

But the second coin adds only two thirds of a round: eight over three, not three.

Choice E, eleven over three, is what you'd get if the third coin added one whole round.

That's eight over three, plus one. But all the tails are flipped together, so it adds less.

## Your turn: a variant

Your turn! Same three coins, same reflips. But now we stop once at least TWO coins show heads.

What is the expected number of rounds?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Use the first way. Say one coin already shows heads. Two are left, and we need one more head.

Only tails, tails makes us start over: one in four. So W is one, plus one fourth of W.

That gives four over three.

Now from the start, with a new W. Three tails: one in eight, start over.

One head: three in eight, with four over three rounds left on average. Otherwise, done!

So W is one, plus one eighth of W, plus three eighths of four over three.

Seven eighths of W is three over two. So the answer is…

Twelve over seven! It's shorter, because we don't have to wait for the last coin.

## Recap

To find an average number of rounds, add up the chance that each round is needed.

Flip three coins a few times tonight, and average your rounds. Keep exploring!
