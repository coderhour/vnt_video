# 4 Flips: Ever 2 More Heads Than Tails? | AMC 8-Style Level 5

## The question

Heads can end up tied and still win Kira's coin race!

Hi, I'm Vantee.

Kira flips a fair coin four times, and keeps count of the heads and tails so far.

What is the probability that at some moment, she has two more heads than tails?

One over sixteen, one over four, five over sixteen, three over eight, or one over two?

At some moment means after any of the four flips, not just the last one.

So we want the flip orders where heads gets two ahead, even for a moment.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by the first moment

Welcome back! Each flip is heads or tails, so four flips give two to the fourth, sixteen orders.

The coin is fair, so all sixteen are equally likely. Let's track the lead: heads minus tails.

Each head adds one to the lead, and every tail takes one away.

After an odd number of flips, the lead is odd. So two ahead can only come after flip two or four.

First moment: after flip two. That needs heads, heads, and then the last two flips can be anything.

Two times two is four endings, so four orders start with heads, heads. All of them count.

Next: two ahead for the first time after flip four. Then she has three heads and one tail.

The one tail can go first, second, third or fourth: four orders.

But with the tail third or fourth, the order starts heads, heads. We already counted those!

That leaves heads, tails, heads, heads, and tails, heads, heads, heads. Two new orders.

Four plus two is six orders out of sixteen. Six over sixteen simplifies to…

Three over eight!

## Solution 2: a probability tree

Second way: a probability tree, two flips at a time. Heads, heads has probability one over four.

Two ahead already! Tails, tails also has probability one over four, but then she's two behind.

Two more flips can't climb from two behind to two ahead, so that branch never wins.

Heads, tails or tails, heads has probability one over two, and the lead is back to zero.

From zero, she needs heads, heads again: one over four. One over two times one over four is one over eight.

Add one over four, which is two over eight, and one over eight. The chance is…

Three over eight!

When would you pick this one? With more flips, when listing every order takes too long.

## Common traps

One over four is what you get if you only count the early lead: heads, heads first.

That misses heads, tails, heads, heads, and tails, heads, heads, heads.

Five over sixteen comes from checking only the final count: three or four heads at the end.

Heads, heads, tails, tails ends tied, but was two ahead after flip two. It's the missing sixth!

One over two is what you'd get if you added the four heads, heads orders and all four with three heads.

Heads, heads, heads, tails and heads, heads, tails, heads are counted twice. Eight minus two is six.

One over sixteen is what you'd get if you required four heads in a row. That's far too strict!

## Your turn: six flips

Your turn! Now Kira flips the fair coin six times.

What is the probability that at some moment, she has two more heads than tails?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Six flips: the answer

Sort by the first moment again. After flip two: heads, heads, then any four flips. That's sixteen orders.

First at flip four: heads, tails, heads, heads, or tails, heads, heads, heads.

Each has four endings, so that's eight orders.

First at flip six: the first four flips end tied, never two ahead, and then heads, heads.

Four flips can tie in six orders, but heads, heads, tails, tails was two ahead. That leaves five.

Sixteen plus eight plus five is twenty-nine orders, out of two to the sixth, sixty-four. The probability is…

Twenty-nine over sixty-four!

## Recap

The big idea: sort the orders by the FIRST moment the lead reaches two.

Then each order is counted once, and none gets missed.

Grab a coin tonight, track the lead after every flip, and enjoy the ride!
