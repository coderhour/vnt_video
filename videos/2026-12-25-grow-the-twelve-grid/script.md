# Multiples of 12 With 12 Divisors | AMC 10 Number Theory

## The question

Twenty-one numbers fit one neat pattern. But twenty-one is NOT the answer!

How many positive integers less than one thousand are divisible by twelve and have exactly twelve positive divisors?

Choice A, twenty. Choice B, twenty-one. Choice C, twenty-three.

Choice D, twenty-four. Choice E, twenty-seven.

Hi, I'm Vantee.

A divisor goes in evenly. Twelve itself has six: one, two, three, four, six and twelve.

So we need a multiple of twelve, under one thousand, with exactly twelve divisors.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Grow the grid

Let's start with twelve and make it grow. Twelve is two squared times three.

Put its divisors in a grid. Going across, we use zero, one or two twos.

Going down, we use zero threes or one three. Three columns, two rows, six divisors.

Every multiple of twelve keeps these six boxes. We need to grow the grid to exactly twelve boxes.

There are two ways to grow it: bring in a new prime, or use more twos and threes.

First, a new prime, like five. All six old divisors stay, and each one gets a partner: itself times five.

So one new prime makes a second copy of the grid. Six becomes twelve. That's exactly enough!

Any extra prime on top, even a second five, is too much. So this way gives twelve times one new prime.

How big can the prime be? Twelve times eighty-three is nine hundred ninety-six. It just fits!

The next prime is eighty-nine, and twelve times eighty-nine is over one thousand.

Let's list the primes from five to eighty-three. We start with five and seven. That's two.

Four more between ten and twenty makes six. Two in the twenties and two in the thirties makes ten.

Three in the forties, two in the fifties and two in the sixties. That's seventeen.

Three in the seventies makes twenty, and eighty-three is the last one. That's twenty-one numbers.

It's tempting to stop here. But there's still the other way to grow.

With only twos and threes, there's just one flat grid. It must have twelve boxes.

It also needs at least three columns and two rows, so that twelve still fits inside.

Three columns and four rows works. Two squared times three cubed is one hundred eight.

Four columns and three rows works. Two cubed times three squared is seventy-two.

Six columns and two rows works. Two to the fifth times three is ninety-six.

Every other grid with twelve boxes has only one row, or fewer than three columns. So we get three numbers.

Now add the two ways: twenty-one plus three.

That makes twenty-four. The answer is D!

## Solution 2: Split the count

Here's a second way. This time, start from the number of divisors.

Our grid showed a rule: add one to each exponent, then multiply. So which multiplications make twelve?

Twelve alone, six times two, four times three, or three times two times two.

Take one off each number, and we get the exponents. That gives four shapes.

To be divisible by twelve, a number needs at least two twos and one three.

An eleventh power uses only one prime. It can't have both twos and threes, so it's out.

Next, a fifth power times a prime. We need two squared, so two takes the fifth power. That's ninety-six.

Then a cube times a square. Either prime can take the cube: seventy-two and one hundred eight.

Last, a square times two other primes. Two takes the square, three is next, and the last prime is free.

That's twelve times a new prime again: twenty-one numbers. Twenty-one plus three is twenty-four!

Grow the grid when you know a factor. Split the count when you only know how many divisors.

## Common traps

Choice B, twenty-one, counts only twelve times one new prime. It forgets the three flat grids.

Choice C, twenty-three, is what you'd get if you missed the prime eighty-three. Always test the last one!

Choice A, twenty, is what you'd get if you made both slips: no eighty-three, and no flat grids.

Choice E, twenty-seven, is what you'd get if you counted each flat grid twice, once turned sideways.

But four by three turned sideways is three by four, and we already have that one.

And six by two turned sideways is four hundred eighty-six. It has only one two, so twelve doesn't go in.

## Your turn

Your turn! This time, the number is less than five hundred, and it's divisible by eighteen.

It still has exactly twelve positive divisors. How many such numbers are there?

Pause the video, and draw the grid for eighteen first.

*(Pause and try it: 5 s countdown)*

Eighteen is two times three squared. Two columns, three rows: six divisors.

A new prime doubles that. Eighteen times twenty-three is four hundred fourteen. Twenty-nine is too big.

The primes from five to twenty-three give seven numbers.

Flat grids: four by three is seventy-two, three by four is one hundred eight, two by six is four hundred eighty-six.

Seven plus three makes ten. There are ten such numbers!

## Recap

Draw the grid your number must contain. Then find every way to grow it to the right size.

You have got this! See you next time.
