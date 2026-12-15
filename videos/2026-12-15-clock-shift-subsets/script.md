# Which Subsets Sum to a Multiple of 13? | AMC 10 Counting

## The question

The tempting answer is three hundred fifteen. It's wrong, and here's the trap.

We'll beat it with a clock and a shift.

Here's the question.

How many subsets of one through twelve, including the empty set, have a sum that is a multiple of thirteen?

Choice A: three hundred twelve. B: three hundred fifteen. C: three hundred sixteen.

Choice D: three hundred twenty. Choice E: three hundred twenty-eight.

Hi, I'm Vantee.

Each number is in or out, so there are two to the twelfth: four thousand ninety-six subsets.

We want sums like thirteen, twenty-six, thirty-nine. The empty set has sum zero, so it counts too.

Thirteen remainders, so an even split gives about three hundred fifteen each. But are the piles really even?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shift around a clock

Welcome back! Let's put the numbers on a clock with thirteen spots.

One through twelve go around, and the top spot is zero. Let's add zero to our set for now.

Zero never changes a sum. We'll take it out again at the very end.

Here's the trick: shift a subset by moving every number one step around the clock.

Take two, five and nine. Shift it, and you get three, six and ten.

The sum was sixteen, and now it's nineteen. Three numbers each moved up one, so it grew by three.

When twelve wraps around to zero, think of zero as thirteen. Remainders can't tell them apart.

So for a subset with k numbers, each shift adds k to the remainder of its sum.

Shift thirteen times, and every number is back home.

Our example adds three each time. Watch its remainder jump around the clock.

It lands on all thirteen remainders, once each. The twelfth shift gives one, four and eight: sum thirteen!

Coming home early would take fewer than thirteen jumps of k making a multiple of thirteen.

Since thirteen is prime, that can't happen for any size from one to twelve.

Different sums mean different subsets. So each cycle holds thirteen subsets, and exactly one has remainder zero.

Now count. Zero through twelve is thirteen numbers, so two to the thirteenth: eight thousand one hundred ninety-two subsets.

Only two subsets never move: the empty set, and the full set of all thirteen.

The other eight thousand one hundred ninety split into cycles of thirteen. That's six hundred thirty cycles.

So six hundred thirty of them have remainder zero, one from each cycle.

Both leftovers count too. The empty set has sum zero, and zero through twelve adds to seventy-eight, six times thirteen.

That's six hundred thirty-two in all.

Now undo the zero. Every good subset of one through twelve shows up twice: with zero, and without.

So six hundred thirty-two over two is three hundred sixteen. That's choice C!

Every other remainder gets six hundred thirty over two: three hundred fifteen each.

## Solution 2: a size-by-size ladder

Here's another way: count one size at a time, like climbing a ladder.

Pick k numbers from zero through twelve: thirteen choose k ways. The shift says one in thirteen has remainder zero.

Those good picks either skip zero, or use zero plus k minus one numbers from one through twelve.

So good subsets of size k, plus good subsets one size smaller, make thirteen choose k over thirteen.

Size zero: just the empty set, one. Size one: thirteen over thirteen is one, minus one leaves zero.

Size two: seventy-eight over thirteen is six, minus zero is six. Those are the pairs adding to thirteen!

Size three: twenty-two minus six, sixteen. Size four: fifty-five minus sixteen, thirty-nine.

Size five: ninety-nine minus thirty-nine, sixty. Size six: one hundred thirty-two minus sixty, seventy-two.

The rest is a mirror. One through twelve adds to seventy-eight, a multiple of thirteen.

So a subset is good exactly when the numbers it leaves out are good.

Sizes zero to five, counted twice, make two hundred forty-four. Add seventy-two: three hundred sixteen again!

When would you pick this one? When you need one size, like how many good pairs there are.

## Common traps

Choice B, three hundred fifteen, is what you'd get if you left out the empty set.

It's also four thousand ninety-six over thirteen, rounded down. The piles are close, but not equal.

The pile for remainder zero holds three hundred sixteen. The twelve other piles hold three hundred fifteen each.

Twelve piles of three hundred fifteen leave exactly three hundred sixteen for the zero pile.

Choices A, D and E are what you'd get by guessing near the even split. They don't fit.

## Your turn: a variant

Your turn! Take the numbers one through six.

How many subsets, including the empty set, have a sum that's a multiple of seven?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Add zero: seven numbers, one hundred twenty-eight subsets. Leave out the empty and full sets: one hundred twenty-six.

Cycles of seven make eighteen cycles, so eighteen with remainder zero. Add the two leftovers: twenty.

Divide by two to undo the zero: ten subsets.

Check by listing: the empty set, three pairs, two triples, three groups of four, and all six. That's ten!

## Recap

Shift every number one step around a prime clock, and each cycle hits every remainder once.

Only the empty and full sets stay put, and they give the zero pile its extra.

Now go try the variant again without me!
