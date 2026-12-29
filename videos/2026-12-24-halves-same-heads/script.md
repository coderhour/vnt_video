# 6 Coin Flips: Do the Halves Match? | AMC 8 Probability

## The question

Six coin flips, split down the middle. Will the two halves match?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a fair coin is flipped six times.

What is the probability that the first three flips and the last three have the same number of heads?

One over eight, one over four, five over sixteen, three over eight, or one over two?

Take this row: heads, tails, tails, and then tails, tails, heads.

Each half has just one head, so this row counts. The order inside a half doesn't matter.

Each flip doubles the outcomes, so six flips give sixty-four outcomes, all equally likely.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: match the halves

Welcome back! Let's look at just one half first. Three flips have eight outcomes.

Sort them by heads. No heads: one way. One head: three ways, because it can be any of the three flips.

Two heads means one tail, so three ways again. Three heads: one way. That's all eight.

Now match the halves. Both have no heads: one way times one way is one.

Both have one head: each of the three first halves goes with any of three second halves. That's nine.

Both have two heads: three times three again, so nine more. Both have three heads: just one.

One plus nine plus nine plus one is twenty matching outcomes.

That's twenty out of sixty-four. Divide both by four, and the probability is…

Five over sixteen. Choice C!

## Solution 2: turn three coins over

Here's another way. Lay the flips out as six coins, and turn the last three coins over.

There, every head becomes a tail, and every tail a head. Turn them back, and you get the old row.

Say both halves had two heads. Now the last three show just one. Two plus one is three.

Any match works like that. The second half now shows three minus its old heads, so the total is three.

And if the halves don't match, the total isn't three. So count the rows with exactly three heads.

Six times five times four is one hundred twenty ways to pick three coins in order.

But each group of three gets picked in three times two, or six, orders. Divide by six: twenty again!

When would you pick this one? With longer halves, because one count finds every match.

## Common traps

Now the traps. Choice B, one over four, is what you'd get if zero to three heads were equally likely.

But one head happens in three ways, and no heads in only one way.

Choice A, one over eight, is what you'd get if the second half had to copy the first half exactly.

But our first row wasn't a copy, and it still had one head in each half.

Choice D, three over eight, is the chance that the first half alone has exactly one head. Wrong question!

Choice E, one over two, is what you'd get if you thought a match is as likely as no match.

But twenty outcomes match, and forty-four don't. That's far from half.

## Your turn: two flips against five

Your turn! Flip a fair coin seven times.

What is the probability that the first two flips and the last five have the same number of heads?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Two against five: the answer

Two flips show zero, one or two heads in one, two and one ways. So matches stop at two heads each.

Five flips show no heads in one way, and one head in five ways.

Two heads in five flips: five times four, halved, since order doesn't matter. Ten ways.

Multiply the matches: one times one is one, two times five is ten, and one times ten is ten.

That's twenty-one matches. Seven flips give one hundred twenty-eight outcomes, so it's…

Twenty-one over one hundred twenty-eight. That's the answer!

## Recap

The big idea: sort each half by its heads, multiply the ways that match, then add.

Grab six coins, split them in half, and see if they match. See you next time!
