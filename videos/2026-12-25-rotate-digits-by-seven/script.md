# abc, bca, cab: All Divisible by 7? | AMC 10 Number Theory

## The question

There are one hundred twenty-eight three-digit multiples of seven.

Spin the digits. Do most survive, or just a few?

Here's today's AMC 10-style puzzle. Take a three-digit number with digits a, b, c.

Spin it: the first digit hops to the back. That's b, c, a. Spin again, and it's c, a, b.

How many three-digit numbers have all three versions divisible by seven?

Is it one, two, three, four, or eight?

Hi, I'm Vantee.

Let's test seven hundred fourteen. It's seven times one hundred two.

Spin once: one hundred forty-seven. That's seven times twenty-one. Good!

Spin again: four hundred seventy-one. Divide by seven, and two is left over. So this number fails.

A spin is allowed to start with zero. Zero seven zero just means seventy.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Compare the spins

Welcome back! What does one spin do to a number? Let's watch one hundred sixty-eight.

Multiply it by ten, and every digit moves one place left: one thousand six hundred eighty.

But the one belongs at the back. So we take away one thousand, and add one.

That's six hundred eighty-one, our spin! In all, we took away nine hundred ninety-nine.

What if the front digit is a? Then we take away one thousand times a, and add a back.

So a spin is ten times the number, minus nine hundred ninety-nine times a.

Now suppose the number and its spin are both multiples of seven.

Ten times the number is one too. So the part we took away must also be a multiple of seven.

But nine hundred ninety-nine isn't one. Divide it by seven, and five is left over.

Seven is prime. If it divides a product, it divides one of the two parts. So seven divides a!

Now spin the second version. Its front digit is b, so seven divides b too.

The third version starts with c, and its spin brings us back home. So seven divides c.

Which digits does seven divide? Only zero and seven!

The number has three digits, so the first one can't be zero. That makes a equal to seven.

Then b has two choices, and c has two choices. Two times two is four.

Here they are: seven hundred, seven hundred seven, seven hundred seventy, and seven hundred seventy-seven.

Do they all work? Yes! Every place holds zero or seven, so every spin is a multiple of seven.

Four numbers. The answer is D!

## Solution 2: Use remainders

Here's another way. Divide by seven: one hundred leaves two, and ten leaves three.

So our number leaves the same remainder as two a, plus three b, plus c.

Each spin gives a sum like that too. Seven must divide all three sums.

Add them up. Each letter shows up six times, so we get six times the quantity a plus b plus c.

Seven is prime and doesn't divide six. So it divides a plus b plus c.

Take a plus b plus c away from each sum. Now they're much smaller!

We're left with a plus two b, b plus two c, and c plus two a.

Take the first one, minus two times the second. The letter b cancels, leaving a minus four c.

Now add four times the third. The letter c cancels, and we get nine a.

Seven divides nine a, but it doesn't divide nine. So seven divides a!

The letters b and c work the same way. It's zero or seven again, so four numbers!

The spin rule is faster. Pick remainders when you can't see how two numbers are linked.

## Common traps

Choice A, one, is what you'd get if no spin could start with zero. Only seven hundred seventy-seven is left.

Choice B, two, is what you'd get if you gave b its two choices, but forgot about c.

Choice C, three, is what you'd get if you skipped seven hundred seventy-seven, because its spins all look the same.

Choice E, eight, lets the first digit be zero. But a number that starts with zero isn't a three-digit number.

Last, watch out for three! It DOES divide nine hundred ninety-nine, so our rule breaks.

Every spin of one hundred twenty-six is a multiple of three. But the digits one and two are not!

## Your turn: a variant

Your turn! Let's trade seven for four. A spin can still start with zero.

How many three-digit numbers have all three of their spins divisible by four?

Pause the video, and work it out!

*(Pause and try it: 5 s countdown)*

One spin still takes away nine hundred ninety-nine times the front digit.

Nine hundred ninety-nine is odd, so it shares no factor with four besides one. So four must divide every digit.

The digits can be zero, four, or eight. And any mix works, because every place is a multiple of four.

The first digit can't be zero. That's two choices, then three, then three. Eighteen numbers!

## Recap

A spin is ten times the number, minus nine hundred ninety-nine times the front digit.

Say something divides every spin. If it shares no factor besides one with nine hundred ninety-nine, it divides every digit.

You have got this!
