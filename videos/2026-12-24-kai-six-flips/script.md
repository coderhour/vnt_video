# Kai's 6 Flips: Heads Back to Back? | AMC 8 Probability

## The question

Six flips for Kai. Will heads ever land back to back?

Kai flips a fair coin six times.

What is the probability that he never gets heads on two flips in a row? Here are the choices.

Hi, I'm Vantee.

Each flip is heads or tails. Six flips: two to the sixth, sixty-four lists, all equally likely.

Our job: count the lists where no two heads sit side by side.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: start small

Welcome back! Six flips is a lot, so let's start small. One flip: heads or tails, two good lists.

Two flips make four lists, but heads, heads breaks the rule. That leaves three.

Three flips make eight lists. Three of them have two heads together, so five are left.

Two, three, five. Is there a pattern? Let's look at how each good list ends.

A good list can end in tails. Then any good list can come before that tail.

Or it ends in heads. The flip before MUST be tails, and any good list can come before those two.

For three flips: the three good two-flip lists plus tails, and the two one-flip lists plus tails, heads.

Three plus two is five, just like our list! So each new count is the sum of the two counts before it.

Four flips: three plus five is eight. Five flips: five plus eight is thirteen.

One more step for six flips: eight plus thirteen.

Twenty-one good lists!

That's out of sixty-four lists in all, so the probability is

Twenty-one over sixty-four! Choice D.

## Solution 2: tails first

Here's another way: sort all the lists by how many heads each one has.

Lay the tails down first. Each head goes in a gap between or beside them, one head per gap at most.

Zero heads: just one list, all tails. One head: five tails make six gaps, so six lists.

Two heads: four tails, five gaps. Pick two: five times four, halved, since order doesn't matter. Ten.

Three heads: three tails, four gaps. Just one gap stays empty, so there are four ways to pick it.

Four or more heads never fit. Four heads leave two tails, with only three gaps, and it only gets worse.

One plus six plus ten plus four is twenty-one. Same answer!

When would you pick this one? When a problem asks about an exact number of heads.

## Common traps

Choice A, thirteen over sixty-four, is what you'd get if you stopped one step early.

Thirteen counts the good lists for FIVE flips. But sixty-four counts all the lists for SIX.

Choice B, seventeen over sixty-four, is thirty-four over one hundred twenty-eight.

That's what you'd get for SEVEN flips: thirteen plus twenty-one good lists, out of one hundred twenty-eight.

Choice C, five over sixteen, is twenty over sixty-four. That's what you'd get if you missed one list.

Watch out for all tails! It has no heads at all, so it never breaks the rule. It counts.

Choice E, seventeen over thirty-two, is thirty-four over two to the sixth, sixty-four.

That's what you'd get if you mixed the good lists for seven flips with the total for six.

So here's a great habit: test your rule on tiny cases you can list by hand.

## Your turn: four in a row

Your turn! Flip a coin five times.

What is the probability that heads never comes up FOUR times in a row?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five flips: the answer

Now find the last tail in a good list. After it come zero, one, two or three heads.

So each new count is the sum of the FOUR counts before it.

One flip: two lists. Two flips: four. Three flips: eight. Four heads can't fit yet, so all of them are good.

Four flips make sixteen lists. Take away the one that's all heads. That's fifteen.

Five flips: two plus four plus eight plus fifteen is twenty-nine good lists.

Five flips make two to the fifth, thirty-two lists in all. So the probability is

Twenty-nine over thirty-two. That's the answer!

## Recap

The big idea: count the good lists by how they end.

With no two heads in a row, each new count is the sum of the two counts before it.

Grab a real coin, test a few short lists, and I'll see you next time!
