# When Do n²+3 and (n+1)²+3 Share a Factor? | AMC 10 GCD

## The question

Six squared plus three, and seven squared plus three: thirty-nine and fifty-two. Both share thirteen!

Hi, I'm Vantee.

Today's AMC 10-style question: for how many integers n, from one to one thousand,

is the G C D of n squared plus three and n plus one, all squared, plus three, bigger than one?

Choice A: thirty-eight. Choice B: seventy-six. Choice C: seventy-seven.

Choice D: seventy-eight. Choice E: one hundred fifty-three.

The G C D is the biggest number dividing both. Bigger than one means they share a factor.

For n equals one, we get four and seven. They share nothing, so n equals one fails.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shrink the pair

Welcome back! Call the shared factor d. One rule does all the work.

If d divides two numbers, it divides their difference, and any multiple of each.

Three divides fifteen and nine. So it divides the difference, six, and thirty, twice fifteen.

First, expand. n plus one, all squared, plus three, is n squared plus two n plus four.

Subtract n squared plus three. What's left is two n plus one.

So d divides two n plus one, the gap between our two numbers.

Now knock out the n squared. Double n squared plus three: two n squared plus six.

Multiply the gap by n: n times two n plus one is two n squared plus n.

Subtract. The two n squared cancels, and six minus n is left. So d divides n minus six.

Last knockout: take two n plus one, minus two times n minus six.

Two n plus one, minus two n, plus twelve, is thirteen! So d divides thirteen.

Thirteen is prime, so a shared factor bigger than one must be thirteen.

And thirteen divides n minus six. So n is six, nineteen, thirty-two, and so on, every thirteen.

Check n equals six: thirty-nine and fifty-two. Both are multiples of thirteen!

Does every n in that list work? Write n as six plus thirteen k.

Then n squared plus three is thirty-nine plus multiples of thirteen. The gap is thirteen plus twenty-six k.

So both numbers are multiples of thirteen. Every one works!

Now count. k starts at zero, which gives n equals six.

The biggest value of n is nine hundred ninety-four, which is six plus thirteen times seventy-six.

So k runs from zero to seventy-six. That's seventy-seven values!

The answer is seventy-seven, choice C!

## Solution 2: the times-four trick

Here's a faster way to reach the number thirteen, in one step.

Multiply n squared plus three by four: four n squared plus twelve.

Now take the gap, two n plus one, times two n minus one. That's four n squared minus one.

So four n squared plus twelve is that product, plus thirteen.

d divides the gap, so it divides the product. Then d must divide the leftover thirteen!

Now count with the gap. Thirteen goes into two n plus one, and two n plus one is always odd.

So two n plus one is an ODD multiple of thirteen: thirteen, thirty-nine, sixty-five, and so on.

Two n plus one goes up to two thousand one. Thirteen times one hundred fifty-three, one thousand nine hundred eighty-nine, fits.

From one to one hundred fifty-three, there are seventy-seven odd numbers. Seventy-seven again!

When would you pick this one? When the gap is two n plus one, times four lines everything up fast.

## Common traps

Choice B, seventy-six, is what you'd get counting every multiple of thirteen up to one thousand.

That's the wrong list! We need six, nineteen, thirty-two, not thirteen, twenty-six, thirty-nine.

You'd also land on seventy-six if you forgot k equals zero. But n equals six counts!

Choice A, thirty-eight, is what you'd get counting odd multiples of thirteen up to one thousand.

That mixes up n and two n plus one.

Choice E, one hundred fifty-three, is what you'd get counting every multiple of thirteen up to two thousand one.

But even ones can't be two n plus one.

Choice D, seventy-eight, is what you'd get rounding one thousand minus six, over thirteen, up to seventy-seven, then adding one.

But the last value of n is nine hundred ninety-four, exactly seventy-six steps from six. So it's seventy-six plus one.

## Your turn: a variant

Your turn! For how many integers n, from one to three hundred,

is the G C D of n squared plus one and n plus one, all squared, plus one, bigger than one?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Same moves. The gap is two n plus one again.

Double n squared plus one, minus n times the gap, leaves two minus n. So d divides n minus two.

Two n plus one, minus two times n minus two, is five. Five is prime, so d is five.

Check n equals two: five and ten. So n is two, seven, twelve, and so on.

The last is two hundred ninety-seven, two plus five times fifty-nine. That's sixty values!

## Recap

When two numbers share a factor, subtract and combine them until only a plain number is left.

The shared factor must divide that number. Then count the n that fit the pattern.

Keep that pencil moving!
