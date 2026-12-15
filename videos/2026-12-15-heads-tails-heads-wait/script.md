# HTH or HHH: How Many Coin Flips? | AMC 10 Expected Value

## The question

Joaquin's coin stops on two patterns. How many flips should he expect?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: Joaquin flips a fair coin again and again.

He stops once the last three flips are heads, tails, heads, or heads, heads, heads.

What is the expected number of flips? Five, six, thirty-four over five, seven, or eight?

Expected means the average number of flips, over many, many games.

Either pattern ends the game, and every flip counts, the last one too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: four boxes

Welcome back! Look closely at the two patterns. Both are heads, then anything, then heads.

So the game ends the moment a heads lands exactly two flips after another heads.

So we only need the last two flips. Tails, tails is like the start: no heads to build on.

Call its average flips left F. Then x is tails, heads, y is heads, tails, z is heads, heads.

From heads, tails: heads ends it, and tails gives tails, tails. So y is one plus half of F.

From heads, heads: heads ends it, and tails gives heads, tails. So z is one plus half of y.

From tails, heads: heads moves to heads, heads, and tails moves to heads, tails.

So x is one, plus half of z, plus half of y.

From tails, tails: heads moves to tails, heads, and tails stays at tails, tails.

So F is one, plus half of F, plus half of x.

Now plug in, box by box. Then z equals three halves plus one fourth of F.

And x equals nine fourths plus three eighths of F.

Put that into the last equation: F equals seventeen eighths plus eleven sixteenths of F.

Take away eleven sixteenths of F: five sixteenths of F is seventeen eighths.

So F is seventeen eighths times sixteen fifths, and the expected number of flips is…

Thirty-four over five!

## Solution 2: one fresh start

Now a faster way, with just one unknown: F, the average from a fresh start.

First we wait for a heads. With a one in two chance each flip, that takes two flips on average.

From that heads, follow the tree. Heads, heads ends it, and so does heads, tails, heads.

Tails, heads ends it too. Heads, tails, tails, or tails, tails, means a fresh start.

Those chances are one in eight, and one in four: three eighths in total.

Each branch takes two flips, plus a third after heads, tails, a one in four chance: nine fourths.

So F is two, plus nine fourths, plus three eighths of F: five eighths of F is seventeen fourths.

Again, thirty-four over five. Pick this way when the game keeps falling back to the very start.

## Common traps

Choice B, six. That's what you'd get if each flip from the third on had a fresh one in four chance.

Two flips, then four tries for a one in four chance. But neighbouring checks share flips.

Choice E, eight. That's what you'd get if you checked just the flip two after each first heads,

and threw everything away on a miss. But the heads in between can still start a win.

Choice D, seven, is thirty-four over five rounded up. Close, but the exact answer is a fraction.

And choice A, five, is too few: after five flips, the game still runs fifteen times in thirty-two.

## Your turn: a variant

Your turn! Now Joaquin stops at heads, heads, tails, or heads, tails, tails.

What's the expected number of flips now?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Both patterns are heads, then anything, then tails. After a first heads, it never resets.

The first heads takes two flips on average. From heads, heads, a tails takes two more.

Then x is one, plus half of two, plus half of y. And y is one plus half of x.

That gives x equals ten thirds. The first heads lands in box x, so add two, and the answer is…

Sixteen over three!

## Recap

When a game stops on a pattern, give each ending a box and write one equation per box.

Next time you flip coins, watch two flips back. Catch you then!
