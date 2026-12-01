# Do 1, 2, 3 Share a Cycle? | AMC 10-Style Level 5

## The question

Shuffle nine numbers or ninety. The answer to this puzzle stays the same!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a permutation of the numbers one to nine is picked at random.

All nine factorial permutations are equally likely. Think of it as a rule called sigma.

Sigma sends each number to a number, and no two numbers go to the same place.

Start at any number and follow the arrows, sigma again and again, until you're back. That's the cycle.

What's the chance that one, two and three are all in the same cycle?

One sixth, one fourth, one third, three eighths, or one half?

So every number has one arrow out and one arrow in. The arrows close up into loops, like necklaces.

We want one, two and three on the same necklace. The other six numbers can be anywhere.

In our example, three is on a different necklace, so this one doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the cycle of 1

Welcome back! Let's build the cycle of one, one arrow at a time.

Where does one go? Nine targets, all equally likely. Only one itself closes the loop right away.

So the cycle has length one with chance one over nine.

If not, we land on a new number. Its arrow has eight targets left, and one of them goes back to one.

Length two: eight over nine, times one over eight. That's one over nine again!

Now a cycle of length three: eight over nine, times seven over eight, times one over seven. One over nine, again!

The fractions cancel like dominoes. Every length from one to nine has chance one over nine.

Which numbers join the cycle? Nothing favors two or three over the others.

Say the cycle has length k. Besides one, it holds k minus one numbers, a random group from the other eight.

Two is in the group with chance k minus one over eight.

If two is in, three needs one of the k minus two spots left, among seven numbers: k minus two over seven.

Multiply: k minus one, times k minus two, over fifty-six.

Now average over the nine lengths, since each one has the same chance.

The tops are zero, zero, two, six, twelve, twenty, thirty, forty-two and fifty-six.

They add up to one hundred sixty-eight.

Divide by nine times fifty-six, which is five hundred four. One hundred sixty-eight goes in three times.

So the chance is one third. That's choice C!

## Solution 2: erase the big numbers

Here's a slicker way. Let's erase the number nine from its cycle.

If an arrow goes into nine and then on to b, just send it straight to b. If nine is alone, remove it.

Now we have a permutation of one to eight. One, two and three stay in the same cycles as before.

Is it still fair? Each permutation of one to eight comes from exactly nine permutations of one to nine.

Nine could have sat right after any of the eight numbers, or alone. That's nine ways, every time.

So every permutation of one to eight is still equally likely.

Erase eight, then seven, and so on, down to just one, two and three.

Three numbers have six permutations. Only two of them make one big cycle.

One goes to two, two to three, three back to one. Or one to three, three to two, two back to one.

Two out of six is one third. Same answer!

When would you pick this one? When only a few numbers matter. It's why nine or ninety gives the same answer.

## Common traps

Choice E, one half, is the chance that just two given numbers share a cycle.

Let's erase down to one and two: two permutations, and only one joins them. But we need three numbers together.

Choice B, one fourth, is what you'd get by multiplying a half by a half.

That treats two joins one and three joins one as independent. They aren't.

Once one and two share a cycle, three can sit after one, after two, or alone.

Two of those three join them: chance two over three, not one half.

Check: one half times two over three is one third, our answer.

Choice A is one in six. That's what you'd get if you counted only the loop one, two, three.

But one, three, two is a different loop. That makes two of the six, not one.

Choice D, three eighths, is what you'd get by splitting the difference between one fourth and one half.

## Your turn: 4 numbers out of 12

Your turn! Now a permutation of the numbers one to twelve is picked at random.

What's the chance that one, two, three and four are all in the same cycle?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 4 out of 12: the answer

Erase twelve, eleven, and so on, down to five. It stays fair at every step.

One, two, three and four have twenty-four permutations.

For one big cycle, start at one. Then the next three come in some order: three times two times one, six cycles.

Six out of twenty-four. The chance is one fourth!

## Recap

The big idea: follow the cycle of one number. Every length is equally likely, and its members are a random group.

Or erase the extra numbers. The chance stays the same, so only the numbers you care about matter.

See you at the next one!
