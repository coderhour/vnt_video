# Split 1 to 8 Into 4 Groups, No Neighbors | AMC 10 Counting

## The question

A strict rule on eight numbers counts like no rule on seven.

Here's the AMC 10-style question.

In how many ways can the numbers one to eight be split into four nonempty groups,

with no order among the groups, so that no group holds two consecutive numbers?

Choice A: sixty-three. Choice B: ninety. Choice C: three hundred one.

Choice D: three hundred fifty. Choice E: one thousand seven hundred one.

Hi, I'm Vantee.

So we need four groups, with no group left empty, and each number from one to eight used once.

Swapping two whole groups doesn't make a new way.

And neighbors, like three and four, must sit in different groups.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Build it in order

Welcome back! Let's place the numbers one at a time, from one up to eight.

Number one starts the first group. It has no choice.

Each next number can start a new group, or join an old one.

But it can't join the group of the number just before it.

Let's warm up with a small case: one to four, into three groups.

Two can't join one, so two starts group two.

If three joins one, four must start group three. That's one split.

If three starts group three, four joins one or two. That's two more.

Three splits in all.

Now let's keep score in a table.

Each row adds one more number. Each column is how many groups so far.

Groups never go away, so we never need more than four columns.

Starting a new group comes from the box up and one to the left.

Joining an old group gives one fewer choice than the number of groups.

Five numbers in three groups: three times two, plus one, makes seven.

Let's fill in the rest, row by row.

Seven numbers in four groups: twenty-five times three, plus fifteen, is ninety.

Eight numbers in four groups: ninety times three, plus thirty-one.

That's two hundred seventy plus thirty-one, which is three hundred one.

The answer is C, three hundred one!

## Solution 2: Shrink it by one

Now for the surprise from the start. Compare the choices each number gets.

With no rule, a number joins any old group, or starts a new one.

With the neighbor rule, number one fills a group before we even begin.

So pair two on the rule side with one on the no-rule side, three with two, and so on.

The rule side always has one extra group, and one group that's blocked.

One extra, one blocked: the choices match exactly, step by step.

So our count equals splitting one to seven into three groups, with no rule.

Let's count those. Label the groups A, B and C for a moment.

Each of the seven numbers picks a box: three to the seventh, two thousand one hundred eighty-seven.

Some leave a box empty. Three ways to pick which one, then two boxes for each number.

Take out three times two to the seventh, three hundred eighty-four.

All seven in one box got taken out twice, so add those three back.

That leaves one thousand eight hundred six ways with every box used.

The labels A, B, C can be shuffled six ways. Divide by six: three hundred one again!

Pick this way when a no-neighbor rule shows up: shrink it, then count freely.

## Common traps

Choice E, one thousand seven hundred one, counts every split into four groups. It forgets the rule.

Choice D, three hundred fifty, is what you'd get by splitting the numbers one to seven into four groups.

That shrinks the numbers but forgets to drop a group.

Choice B, ninety, is in our table: seven numbers, four groups. It stops one number early.

Choice A, sixty-three, sits right beside our answer: eight numbers, but only three groups.

## Your turn: a variant

Your turn! Split one to seven into three groups, with no two consecutive numbers together.

Pause and try it, then comment what you got!

*(Pause and try it: 5 s countdown)*

Shrink it: count one to six in two groups, with no rule.

Each number picks box A or box B: two to the sixth, sixty-four.

Take out the two ways with an empty box: sixty-two.

Divide by two for the labels: thirty-one. That matches our table too!

## Recap

When neighbors can't share a group, build the groups in order.

Each number loses one choice, so it's like one fewer number in one fewer group.

See you at the next one!
