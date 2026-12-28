# How Many Sets of 5 Hit a Multiple of 13? | AMC 10 Counting

## The question

Share seven hundred ninety-two sets among thirteen piles. It never comes out equal!

A clock shows which pile is different.

Here's the question.

How many five-element subsets of one through twelve have a sum that is a multiple of thirteen?

Choice A: thirty-nine. B: forty-four. C: fifty-five.

Choice D: sixty. Choice E: ninety-nine.

Hi, I'm Vantee.

So pick five different numbers from one to twelve. The order doesn't matter.

The smallest sum is fifteen and the biggest is fifty, so the sum must be twenty-six or thirty-nine.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shift around a clock

Welcome back! Let's put the numbers on a clock with thirteen spots.

One through twelve go around, and the top spot is zero. Let's add zero to our set for now.

Zero never changes a sum. We'll take it out again at the very end.

Here's the trick: shift a subset by moving every number one step around the clock.

Take one, two, four, seven and nine. Shift it, and you get two, three, five, eight and ten.

The sum was twenty-three, and now it's twenty-eight. Five numbers each moved up one, so it grew by five.

When twelve wraps around to zero, think of zero as thirteen. Remainders can't tell them apart.

So for a subset with k numbers, each shift adds k to the remainder of its sum.

Shift thirteen times, and every number is back home.

Our example adds five each time. Watch its remainder jump around the clock.

It lands on all thirteen remainders, once each. The eleventh shift is the one with remainder zero.

Coming home early would take fewer than thirteen jumps of k making a multiple of thirteen.

Since thirteen is prime, that can't happen for any size from one to twelve.

So each cycle holds thirteen different subsets, and exactly one has remainder zero.

Now count. Choose five of the thirteen numbers on the clock: one thousand two hundred eighty-seven ways.

One in every thirteen has remainder zero. Divide by thirteen, and that's ninety-nine good sets.

But look at that eleventh shift: zero, two, five, seven and twelve. It uses zero, and zero isn't allowed!

So remove the good sets that use zero. Each one is zero plus four numbers from one through twelve.

So we need sets of four first. At each size, count with zero, then subtract one size smaller.

Good pairs add to thirteen: one and twelve, two and eleven, down to six and seven. That's six pairs.

For three numbers, two hundred eighty-six over thirteen is twenty-two. Minus six leaves sixteen.

For four numbers, seven hundred fifteen over thirteen is fifty-five. Minus sixteen leaves thirty-nine.

For five numbers, ninety-nine minus thirty-nine is sixty. That's choice D!

## Solution 2: which pile is ahead?

Here's a faster way. Sort the sets into thirteen piles by remainder, and ask who's ahead.

With zero allowed, all thirteen piles tie. That's what the clock showed.

Now split each pile in two: sets that skip zero, and sets that use zero.

Skipping zero gives the size we want. Using zero matches the sets one size smaller.

Together they tie. So if a pile is ahead by one at one size, it's behind by one at the next.

Start at size zero. The empty set has sum zero, so the zero pile is ahead by one.

Size one: behind. Size two: ahead. Size three: behind. Size four: ahead. Size five: behind by one.

Twelve choose five is seven hundred ninety-two sets. One more would make all the piles equal.

Seven hundred ninety-three over thirteen is sixty-one. The zero pile is one short, so it's sixty again!

When would you pick this one? When you want just one size, without climbing through the others.

## Common traps

Choice E, ninety-nine, is what you'd get if you left zero in the set. The question starts at one.

Choice A, thirty-nine, is the number of good sets of four. That's stopping one step too early.

Choice C, fifty-five, is sets of four again, this time with zero allowed.

Choice B, forty-four, is what you'd get if you took all fifty-five away from ninety-nine.

But sixteen of those fifty-five already have zero, and you can't put zero in twice!

## Your turn: a variant

Your turn! How many four-element subsets of one through ten have a sum that's a multiple of eleven?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Add zero, and use a clock with eleven spots. Good pairs add to eleven, and there are five of them.

For three numbers, one hundred sixty-five over eleven is fifteen. Minus five leaves ten.

For four numbers, three hundred thirty over eleven is thirty. Minus ten leaves twenty!

Now check with the piles. At size four, the zero pile is ahead by one.

Two hundred ten minus one, over eleven, is nineteen. One more makes twenty again!

## Recap

Let zero in, and shifting around a prime clock makes all the remainders tie for sets of five.

Then take zero back out, using the answer for one size smaller.

Now go try the variant again without me!
