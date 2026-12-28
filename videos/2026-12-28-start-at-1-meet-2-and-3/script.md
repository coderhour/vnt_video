# Start at 1: Will You Meet 2 and 3? | AMC 10-Style Level 4

## The question

Half times half is one fourth. That's the tempting answer, and it's wrong!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: the numbers one to eight are put in a random order, called f.

All eight factorial orders are equally likely, and f of x is the number in place x.

Start your list with one. Look in place one, write that number, and go to its place.

Keep going, place after place, until one comes back.

What's the chance that both two and three appear in this list?

One fourth, one third, one half, two thirds, or three fourths?

Draw an arrow from each place to its number. Every number gets one arrow out and one arrow in.

The arrows close up into loops, like necklaces. Our list is the loop through one: the cycle of one.

We want one, two and three on the same necklace. The other five numbers can be anywhere.

In our example, three is on a different necklace, so this one doesn't count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: follow the cycle of 1

Welcome back! Let's build the cycle of one, one arrow at a time.

Where does one go? Eight targets, all equally likely. Only one itself closes the loop right away.

So the cycle has length one with chance one over eight.

If not, we land on a new number. Its arrow has seven targets left, and one of them goes back to one.

Length two: seven over eight, times one over seven. That's one over eight again!

Now a cycle of length three: seven over eight, times six over seven, times one over six. One over eight, again!

The fractions cancel like dominoes. Every length from one to eight has chance one over eight.

Which numbers join the cycle? Nothing favors two or three over the others.

Say the cycle has length k. Besides one, it holds k minus one numbers, a random group from the other seven.

Two is in the group with chance k minus one over seven.

If two is in, three needs one of the k minus two spots left, among six numbers: k minus two over six.

Multiply: k minus one, times k minus two, over forty-two.

Now average over the eight lengths, since each one has the same chance.

The tops are zero, zero, two, six, twelve, twenty, thirty and forty-two. They add up to one hundred twelve.

Divide by eight times forty-two, which is three hundred thirty-six. One hundred twelve goes in three times.

So the chance is one third. That's choice B!

## Solution 2: erase the big numbers

Here's a slicker way. Let's erase the number eight from its cycle.

If an arrow goes into eight and then on to the next number, send it straight there. If eight is alone, remove it.

Now we have an order of one to seven. One, two and three stay in the same cycles as before.

Is it still fair? Each order of one to seven comes from exactly eight orders of one to eight.

Eight could have sat right after any of the seven numbers, or alone. Eight ways every time, so it's fair.

Erase seven, then six, and so on, down to just one, two and three.

Three numbers have six orders. Only two of them make one big cycle.

One goes to two, two to three, three back to one. Or one to three, three to two, two back to one.

Two out of six is one third. Same answer!

When would you pick this one? When only a few numbers matter. Eight or eighty, the answer is the same.

## Common traps

Choice C, one half, is the chance that two joins the cycle of one, if you forget about three.

Erase down to one and two: two orders, and only one joins them. But we need three as well.

Choice A, one fourth, is what you'd get by multiplying a half by a half.

That treats two joins one and three joins one as independent. They aren't.

Once one and two share a cycle, three can sit after one, after two, or alone.

Two of those three join them: chance two over three, not one half.

Check: one half times two over three is one third, our answer.

Choice D, two thirds, is the chance that two or three or both join: four of the six small orders.

Choice E, three fourths, is what you'd get for that if they were independent: one minus a half times a half.

## Your turn: 2 but not 3

Your turn! Now the numbers one to ten are put in a random order, and our list starts from one again.

What's the chance that two appears in the list, but three does NOT?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## 2 but not 3: the answer

Erase ten, nine, and so on, down to four. It stays fair at every step.

One, two and three have six orders. We need one and two together, with three left alone.

One goes to two, two goes back to one, and three stays put. That's just one of the six orders.

One out of six. The chance is one sixth!

## Recap

The big idea: follow the cycle of one number. Every length is equally likely, and its members are a random group.

Or erase the extra numbers. The chance stays the same, so only the numbers you care about matter.

You have got this!
