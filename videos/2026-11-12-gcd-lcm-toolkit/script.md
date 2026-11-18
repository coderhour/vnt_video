# AMC 10 Core Formula: Euclidean Algorithm for GCD

## The formula

A twenty-one by six rectangle. Cut off the biggest square you can, again and again.

The last square has side three: the GCD of twenty-one and six!

Hi, I'm Vantee. Let's see why.

## What it says

GCD means greatest common divisor: the biggest number dividing both.

It shows up again and again on the AMC 10.

You may know its partner rule: the GCD times the LCM equals the two numbers multiplied.

But breaking big numbers into primes is slow. The Greek mathematician Euclid found a faster way.

Here it is. If a is bigger than b, the GCD of a and b equals the GCD of a minus b, and b.

Check: the GCD of twenty-one and six is three.

Twenty-one minus six is fifteen. The GCD of fifteen and six is three too!

It works for positive whole numbers. Always subtract the smaller number from the bigger one.

## Why it's true

Why? Think of square tiles. Tiles of side d fill a rectangle exactly when d divides both sides.

Tiles of side three fill the twenty-one by six rectangle: seven across, two down.

Tiles of side two don't, since twenty-one is odd.

Now cut off a six by six square.

The side-three tiles still fill the fifteen by six piece that's left.

In numbers: if d divides twenty-one and six, then it divides twenty-one minus six, fifteen.

And if d divides fifteen and six, it divides fifteen plus six, twenty-one.

Same common divisors, so the same greatest one. That's the formula!

Now keep cutting. Fifteen by six becomes nine by six, then three by six.

Now six is the long side. Cut a three by three square off the three by six.

Three by three is left.

A square! The GCD of three and three is three. So every step had GCD three.

Cutting off six three times is really dividing: twenty-one is three sixes, remainder three.

So jump straight to the remainder. The GCD of twenty-one and six is the GCD of six and three.

That's the Euclidean algorithm.

It isn't magic: cutting off squares never changes which tiles fit.

## Example 1: big numbers

Example one. Find the GCD and the LCM of one thousand one and one thousand three hundred nine.

Which formula? Big numbers, so subtract.

One thousand three hundred nine minus one thousand one is three hundred eight.

Now one thousand one and three hundred eight.

Three times three hundred eight is nine hundred twenty-four.

One thousand one minus nine hundred twenty-four leaves seventy-seven.

Now three hundred eight and seventy-seven.

Four times seventy-seven is exactly three hundred eight, remainder zero.

So the GCD is seventy-seven!

For the LCM, use the partner rule. One thousand one over seventy-seven is thirteen.

So the LCM is thirteen times one thousand three hundred nine: seventeen thousand seventeen!

## Example 2: the smallest n

Example two is AMC 10-style. What is the smallest positive whole number n,

for which n plus six and four n plus one share a common factor bigger than one?

Choices: five, eleven, seventeen, twenty-three, or twenty-nine.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Call the common factor d. Our goal: make the n terms cancel.

Our d divides n plus six, so it divides four times that: four n plus twenty-four.

It also divides four n plus one.

So it divides the difference: twenty-four minus one, twenty-three.

Our d is bigger than one, and twenty-three is prime.

So d is twenty-three, and it divides n plus six.

So n plus six must be a multiple of twenty-three.

The smallest is twenty-three itself, so n is seventeen!

Check: four times seventeen plus one is sixty-nine. That's three twenty-threes!

If you stop at n plus six, you'd pick twenty-three.

Choices five, eleven and twenty-nine give n plus six equal to eleven, seventeen and thirty-five.

None is a multiple of twenty-three.

## Example 3: the challenge

Example three is a challenge. As n runs over the positive whole numbers,

what is the largest possible GCD of n squared plus ten, and two n plus five?

Choices: five, thirteen, sixty-five, one hundred thirty, or two hundred sixty.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Call the GCD d. Same plan: make the n terms cancel.

Our d divides n squared plus ten, so it divides four times that: four n squared plus forty.

It also divides two n plus five, so it divides two n plus five, times two n minus five.

That's four n squared minus twenty-five.

Subtract: forty minus negative twenty-five is sixty-five. So d divides sixty-five!

Can the GCD be sixty-five? Let two n plus five be sixty-five. Then n is thirty.

Thirty squared plus ten is nine hundred ten, and that's fourteen times sixty-five.

Both are multiples of sixty-five. So the largest GCD is sixty-five!

Five and thirteen divide sixty-five, but they're not the largest.

And two n plus five is odd, so the GCD is odd too.

It can't be one hundred thirty or two hundred sixty.

## Common traps

Now the traps. Trap one: thinking the difference IS the GCD.

Twenty-one minus six is fifteen, but fifteen doesn't divide six!

One subtraction only shrinks the numbers. Keep going until the remainder is zero.

Trap two: multiply EVERY term.

Four times n plus six is four n plus twenty-four, not four n plus six.

With four n plus six, you'd get a leftover of five, and n equals four.

But ten and seventeen share no factor bigger than one!

Trap three: the leftover is only a limit. Two n plus one and two n plus three differ by two.

So that GCD divides two. But both are odd, so it's always one.

Always check the limit is reached.

Pro tip: two whole numbers in a row never share a factor bigger than one.

Their difference is one!

## Last video's challenge

Before we wrap up: last video's challenge!

Three is the trap: twenty over six counts only multiples of six. It misses the threes hiding in nine and fifteen!

Six is two times three, and twos are plenty. So count the threes: twenty over three is six, over nine is two.

Six plus two is eight threes, so six to the eighth divides it. The answer is C!

## Your challenge

Now here's your challenge!

As n runs over the positive whole numbers, what's the largest possible GCD of three n plus four, and five n plus two? A, two. B, seven. C, fourteen. D, eighteen. Or E, twenty-six.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: the GCD of a and b equals the GCD of a minus b, and b. Use remainders to jump ahead.

We cracked big numbers, found the smallest n, and found the largest GCD.

See a GCD? Cut off squares until a square is left. Keep cutting!
