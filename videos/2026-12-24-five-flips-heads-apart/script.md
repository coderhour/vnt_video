# 5 Flips: No Heads Side by Side? | AMC 8 Probability

## The question

Five coin flips. What's the chance heads never repeats right away?

A fair coin is flipped five times.

What is the probability that heads never comes up two times in a row? Here are the choices.

Hi, I'm Vantee.

Each flip is heads or tails. Five flips: two to the fifth, thirty-two lists, all equally likely.

Our job: count the lists where no two heads sit side by side.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: start small

Welcome back! Let's start small. One flip: heads or tails, two good lists.

Two flips make four lists, but heads, heads breaks the rule. That leaves three.

Three flips make eight lists. Three of them have two heads together, so five are left.

Two, three, five. Is there a pattern? Let's look at how each good list ends.

A good list can end in tails. Then any good list can come before that tail.

Or it ends in heads. The flip before MUST be tails, and any good list can come before those two.

For three flips: the three good two-flip lists plus tails, and the two one-flip lists plus tails, heads.

Three plus two is five, just like our list! So each new count is the sum of the two counts before it.

Four flips: three plus five is eight. One more step for five flips: five plus eight.

Thirteen good lists!

That's out of thirty-two lists in all, so the probability is

Thirteen over thirty-two! Choice C.

## Solution 2: tails first

Here's another way: sort all the lists by how many heads each one has.

Lay the tails down first. Each head goes in a gap between or beside them, one head per gap at most.

Zero heads: just one list, all tails. One head: four tails make five gaps, so five lists.

Two heads: three tails, four gaps. Pick two: four times three, halved, since order doesn't matter. Six.

Three heads: two tails, three gaps, every gap filled. Just one list!

Four or five heads never fit. Four heads leave one tail, with only two gaps, and five leave no tails at all.

One plus five plus six plus one is thirteen. Same answer!

When would you pick this one? When a problem asks about an exact number of heads.

## Common traps

Choice A, one over four, is eight over thirty-two. That's what you'd get if you stopped one step early.

Eight counts the good lists for FOUR flips. But thirty-two counts all the lists for FIVE.

Choice B, three over eight, is twelve over thirty-two. That's what you'd get if you missed one list.

Watch out for all tails! It has no heads at all, so it never breaks the rule. It counts.

Choice D, one over two, is sixteen over thirty-two: what you'd get counting AT MOST two heads.

Zero, one or two heads anywhere: one plus five plus ten. The ten is five times four, halved.

But two heads can still sit side by side, and three heads can all stay apart.

Choice E, nineteen over thirty-two, is the chance that two heads DO come up together. We want the opposite!

## Your turn: three in a row

Your turn! Flip a coin seven times.

What is the probability that heads never comes up THREE times in a row?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Seven flips: the answer

Now a good list can end in tails, in tails, heads, or in tails, heads, heads.

So each new count is the sum of the THREE counts before it.

One flip: two lists. Two flips: all four. Three flips: eight, minus heads, heads, heads. That's seven.

Four flips: two plus four plus seven is thirteen. Five flips: four plus seven plus thirteen is twenty-four.

Six flips: seven plus thirteen plus twenty-four is forty-four. Seven flips: thirteen plus twenty-four plus forty-four.

That's eighty-one good lists. Seven flips make two to the seventh, one hundred twenty-eight lists. So it's

Eighty-one over one hundred twenty-eight!

## Recap

The big idea: count the good lists by how they end.

Try four flips with real coins, and I'll catch you next time!
