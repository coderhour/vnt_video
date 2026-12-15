# 6 Coin Flips: Tails Never Ahead? | AMC 8-Style Level 5

## The question

Leah flips three tails in a row, yet tails never gets ahead. How?

Hi, I'm Vantee.

Leah flips a fair coin six times.

What is the probability that at no moment has she flipped more tails than heads so far?

One over four, five over sixteen, eleven over thirty-two, three over eight, or one over two?

Keep score after every flip: heads so far, against tails so far.

A tie is fine. Tails just may never pull ahead, not even for one flip.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the lead ladder

Welcome back! Six flips give two to the sixth, sixty-four orders, all equally likely.

Call heads minus tails the lead. Each heads lifts it one, each tails drops it one.

The lead may never drop below zero. So let's count the ways to reach each lead, flip by flip.

Each spot's ways come from the spot just below it, plus the spot just above it.

Flip one must be heads: lead one, one way. Flip two: lead zero or lead two, one way each.

Flip three: from lead zero, tails would fall below the floor. Only heads works there.

Lead one gets one plus one, two ways. Lead three gets one.

Flip four: lead zero gets two. Lead two gets two plus one, three. Lead four gets one.

Flip five: lead one, two plus three, five. Lead three, three plus one, four. Lead five: one.

Flip six: lead zero gets five. Lead two gets five plus four, nine.

Lead four gets four plus one, five. And lead six gets one.

Add the last column: five plus nine plus five plus one, twenty good orders.

So the probability is twenty over sixty-four, which simplifies to…

Five over sixteen!

## Solution 2: count the bad orders

Now count bad orders. One goes bad the first moment tails pulls ahead, right after a tie.

Ties only come after an even number of flips, so that first moment is flip one, three, or five.

Flip one: tails right away. The other five flips are free: two to the fifth, thirty-two orders.

Flip three: heads, tails, then tails. Three free flips: two times two times two, eight orders.

Flip five: first a safe tie, heads, tails, heads, tails, or heads, heads, tails, tails.

Then tails, and one free flip. Two ties times two, four orders.

Add the bad orders: thirty-two plus eight plus four makes forty-four.

Sixty-four minus forty-four is twenty good orders. Same answer!

When would you pick this one? When bad orders break early, and the rest is free.

## Common traps

One over two is what you'd get if you only checked flip one. Tails can still sneak ahead later!

Three over eight is what you'd get if you missed the bad orders from flip five.

Then bad is only forty, and twenty-four over sixty-four is three over eight.

Eleven over thirty-two is what you'd get if you forgot the sixth flip is still free.

Then flip five gives two bad, not four. Twenty-two over sixty-four: eleven over thirty-two.

One over four is what you'd get if you thought Leah must end with three heads and three tails.

Pick which three of the six flips are heads: twenty orders end tied.

On our ladder, lead zero at flip six shows only five stay safe: one over four.

But Leah doesn't have to finish tied!

## Your turn: heads strictly ahead

Your turn! Leah flips six times again, but now heads must be strictly ahead after every flip.

Ties don't count this time. What's the probability?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

## Heads strictly ahead: the answer

Flip one must be heads. After that, lead one is the new floor.

The other five flips just can't drop below it: same count as our ladder's flip five column.

Five plus four plus one is ten, out of sixty-four. That simplifies to…

Five over thirty-two!

## Recap

Track one running number, step by step. Keep only the paths that never drop below the floor.

Add up the last column, then divide by all the orders.

Next time you flip coins, picture the ladder and its floor. Happy flipping!
