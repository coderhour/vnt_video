# Smallest Prime Factor of 2^2025 + 1? | AMC 10 Number Theory

## The question

This number has six hundred ten digits. No calculator can handle it.

But you can find its small prime factors by hand.

Here's the question. Take two to the power two thousand twenty-five, and add one.

What is its smallest prime factor that is greater than three?

The choices are five, seven, eleven, nineteen, and three hundred thirty-one.

Hi, I'm Vantee.

Three divides this number, so the question skips it.

So we test the primes in order: five, then seven, then eleven. The first one that divides it wins.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: remainder cycles

Let's use remainders. We never need the giant number, only what's left after dividing.

Start with five. Keep doubling: the remainders are two, four, three, one, then they repeat.

Add one to each, and the remainders become three, zero, four, two.

So five divides two to a power, plus one, only at the second spot of each block of four.

Two thousand twenty-five is one more than a multiple of four. It lands on the first spot.

Remainder three, not zero. Five is out.

Now seven. Keep doubling: two, four, eight. Eight leaves one, so the cycle is two, four, one.

Add one: three, five, two. Zero never shows up!

So seven never divides two to any power, plus one. Seven is out.

Now eleven. Two, four, eight, then sixteen, which leaves five.

Double five is ten. So two to the fifth leaves remainder ten.

Ten is one less than eleven. Add one, and we hit eleven: remainder zero!

Keep doubling, and the remainders run for ten steps before they repeat.

Two thousand twenty-five ends in five, so it lands on step five, just like two to the fifth.

Remainder zero. Eleven divides it, so the answer is eleven!

## Solution 2: the minus one trick

Now a faster way. Two thousand twenty-five is five times four hundred five.

So two to the two thousand twenty-fifth is four hundred five thirty-twos, multiplied together.

Here's the trick. Thirty-two is one less than thirty-three.

When we divide by thirty-three, thirty-two acts like minus one.

Check it: thirty-two squared is one thousand twenty-four. That's thirty-three times thirty-one, plus one.

So it leaves one, just like minus one times minus one.

Each new thirty-two flips the sign: minus one, one, minus one, one.

Four hundred five is odd, so we stop on minus one.

Add one, and we land on zero. Thirty-three divides our number!

Thirty-three is three times eleven. So eleven divides it too.

This shows eleven is a factor. Solution 1 already ruled out five and seven.

When would you pick this one? When the exponent is a small number times an odd number.

Two to the small number, plus one, then divides the giant number.

## Common traps

Choice A, five. Two squared plus one is five, so five feels close.

But five needs the second spot of the cycle: two, six, ten, and so on. Two thousand twenty-five is odd.

Choice B, seven, is what you'd get for two to the two thousand twenty-fifth, MINUS one.

Two cubed is eight, one more than seven. Three divides two thousand twenty-five, so that one IS a multiple of seven.

But our number has plus one, and that leaves remainder two.

Choice D, the prime nineteen, really does divide it. Two thousand twenty-five is nine times two hundred twenty-five.

Two to the ninth, plus one, is five hundred thirteen, which is twenty-seven times nineteen.

So nineteen is a factor, just not the smallest one.

Choice E, three hundred thirty-one, comes from two to the fifteenth, plus one.

That's thirty-two thousand seven hundred sixty-nine: nine times eleven times three hundred thirty-one.

Its largest prime is three hundred thirty-one. But eleven sits right there, and it's smaller.

## Your turn: a variant

Your turn! What is the smallest odd prime factor of three to the two thousand twenty-fifth, plus one?

We ask for odd primes, because this number is even.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Three is out: three to any power is a multiple of three, so plus one leaves remainder one.

On five, powers of three leave three, four, two, one. Plus one, zero shows up only at the second spot.

Two thousand twenty-five lands on the first spot again. Five is out.

Now three cubed is twenty-seven, one less than twenty-eight.

Two thousand twenty-five is three times six hundred seventy-five, and six hundred seventy-five is odd.

So twenty-eight divides our number, and twenty-eight is four times seven. The answer is seven!

## Recap

To test a prime, follow the cycle of remainders. You never need the giant number.

If a number is one less than a divisor, it acts like minus one. Odd powers keep it at minus one.

Keep that pencil moving!
