# 6 Coin Flips: Can Heads Stay Apart? | AMC 8 Probability

## The question

Flip a coin six times. Can the heads all stay apart?

A fair coin is flipped six times.

What is the probability that heads never comes up twice in a row? Here are the choices.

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

Twenty-one over sixty-four! Choice C.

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

Choice B, five over sixteen, is twenty over sixty-four. That's what you'd get if you missed one list.

Watch out for all tails! It has no heads at all, so it never breaks the rule. It counts.

Choice D, eleven over thirty-two, is twenty-two over sixty-four: what you'd get counting AT MOST two heads.

Zero, one or two heads anywhere: one plus six plus fifteen. The fifteen is six times five, halved.

But two heads can still sit side by side, and three heads can all stay apart.

Choice E, three over eight, is what you'd get if you stopped at three flips and took the crossed-out lists.

Three of those eight lists BREAK the rule. We want the good ones, and for six flips.

So here's a great habit: test your rule on tiny cases you can list by hand.

## Your turn: three in a row

Your turn! Flip a coin five times.

What is the probability that heads never comes up THREE times in a row?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Five flips: the answer

Now a good list can end in tails, in tails, heads, or in tails, heads, heads.

So each new count is the sum of the THREE counts before it.

One flip: two lists. Two flips: all four. Three flips: eight, minus heads, heads, heads. That's seven.

Four flips: two plus four plus seven is thirteen. Five flips: four plus seven plus thirteen is twenty-four.

Five flips make two to the fifth, thirty-two lists. So the probability is twenty-four over thirty-two.

That's three over four!

## Recap

The big idea: count the good lists by how they end.

With no two heads in a row, each new count is the sum of the two counts before it.

Grab a real coin, test a few short lists, and I'll see you next time!
