# Flip Until HHH or THT: How Long? | AMC 10 Expected Value

## The question

Joaquin's coin stops on two patterns. How many flips should he expect?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: Joaquin flips a fair coin again and again.

He stops when he gets heads, heads, heads, or tails, heads, tails, as three flips in a row.

What is the expected number of flips?

Is it five, seventeen over three, thirty-five over six, six, or seven?

Expected means the average number of flips, over many, many games.

Either pattern ends the game, and every flip counts, the last one too.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: five boxes

Welcome back! Let's ask: which endings could still grow into a pattern?

For three heads: heads, or heads, heads. For the other one: tails, or tails, heads.

Give each ending a box, plus one for the start. A letter means the average flips left.

The start is F. A first flip of heads is w. If the last flip is a tails, that's x.

Then y is tails, heads, and z is heads, heads.

From tails: heads moves to tails, heads, and another tails stays at tails.

So x is one, for this flip, plus half of x, plus half of y.

From tails, heads: tails ends it, and heads gives heads, heads. So y is one plus half of z.

From heads, heads: heads ends it, and tails goes to tails. So z is one plus half of x.

From a first heads: another heads gives heads, heads, and tails goes to tails.

So w is one, plus half of z, plus half of x.

At the start: heads goes to w, and tails to x. So F is one, plus half of w, plus half of x.

Three boxes form a loop: x, y and z. Let's solve those first.

In the x equation, take away half of x, then double. So x is two plus y.

Next, put z into y. So y is three halves plus one fourth of x.

Then x is seven halves plus one fourth of x. So three fourths of x is seven halves.

That makes x equal fourteen thirds, and z is one plus half of that: ten thirds.

Now w is one, plus five thirds, plus seven thirds. That's five.

So F is one, plus half of five, plus half of fourteen thirds. The expected number of flips is…

Thirty-five over six!

## Solution 2: one loop

Now a faster way, with just one unknown: x, the average flips left after a tails.

First we wait for a heads. With a one in two chance each flip, that takes two flips on average.

Now the last two are tails, heads. A tails ends it, and so does heads, heads.

But heads, tails puts us back at x. That has a one in four chance.

This part takes one flip, plus a second one half of the time: three halves on average.

So x is two, plus three halves, plus one fourth of x. Again, x is fourteen thirds.

Back to the start. Three heads right away ends it: a one in eight chance. If not, a tails comes.

This opening takes one flip, plus one half, plus one fourth: seven fourths on average.

So F is seven fourths, plus seven eighths of fourteen thirds.

That's twenty-one twelfths plus forty-nine twelfths. Again, thirty-five over six!

Pick this way when the game keeps falling back to the same ending.

## Common traps

Choice D, six. That's what you'd get if each flip from the third on had a fresh one in four chance.

Two flips, then four tries for a one in four chance. But neighboring checks share flips.

Choice A, five, is our w: the flips still left after a first heads. It forgets that first flip.

Choice B, seventeen over three, is one plus x. That's the average when the first flip is tails.

Choice E, seven. Waiting for heads, heads, heads alone takes fourteen flips on average.

Seven is what you'd get if a second pattern cut that in half. It doesn't have to!

## Your turn: a variant

Your turn! Now Joaquin stops at heads, heads, heads, or heads, tails, tails.

What's the expected number of flips now?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Both patterns begin with heads. So we wait for a first heads: two flips on average.

Call the average flips left after it w. Let z be heads, heads, and let y be heads, tails.

So w is one, plus half of z, plus half of y. And z is one plus half of y.

From heads, tails: tails ends it, and heads goes back to w. So y is one plus half of w.

Plug in, box by box. Then w is nine fourths plus three eighths of w.

That gives w equals eighteen fifths. Add the first two flips, and the answer is…

Twenty-eight over five!

## Recap

When a game stops on a pattern, give each ending a box and write one equation per box.

Now go try the variant again without me!
