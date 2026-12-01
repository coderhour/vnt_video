# 21n as a Sum of Two Squares | AMC 10-Style Level 5

## The question

Twenty-one times n, written as a sum of two squares.

Hundreds of values, or a few dozen? Guess now!

Hi, I'm Vantee.

Here's the AMC 10-style question. Take the integers n from one to one thousand.

For how many can twenty-one n be written as x squared plus y squared, for integers x and y?

Is it two, eighteen, twenty-one, twenty-two, or forty-seven?

x and y can be any integers. Zero is allowed, and minus signs vanish when you square.

We just count the values of n that work. Notice that twenty-one is three times seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: remainders

Our strategy: look at remainders. First, divide by three.

Every whole number leaves remainder zero, one, or two when divided by three.

Square them. Zero gives zero, one gives one, and two squared is four, remainder one.

So a square leaves remainder zero or one when divided by three. Never two.

Two square remainders can add to zero plus zero, zero plus one, or one plus one.

Only zero plus zero makes a multiple of three. So x and y are BOTH multiples of three.

Same game with seven. Square the remainders zero through six.

The square remainders are only zero, one, two, and four. Never three, five, or six.

Zero plus a nonzero remainder is never a multiple of seven.

Two nonzero remainders would have to add to seven, because even four plus four is only eight.

That needs one and six, two and five, or three and four. Each pair uses a forbidden remainder!

So again only zero plus zero works. x and y are both multiples of seven too.

A multiple of three and of seven is a multiple of twenty-one.

So write x as twenty-one u, and y as twenty-one v.

Then x squared plus y squared is four hundred forty-one times the quantity u squared plus v squared.

Divide both sides by twenty-one. Now n is twenty-one times the quantity u squared plus v squared.

Call that sum of squares the letter m. So n is twenty-one times m, at most one thousand.

Twenty-one times forty-seven is nine hundred eighty-seven. Times forty-eight passes one thousand.

So the big question shrinks: which m from one to forty-seven are sums of two squares?

Let's make an addition table of the squares zero, one, four, nine, sixteen, twenty-five, and thirty-six.

The zero row gives the squares themselves: one, four, nine, sixteen, twenty-five, thirty-six.

Now the row for one: two, five, ten, seventeen, twenty-six, thirty-seven.

The row for four: eight, thirteen, twenty, twenty-nine, forty.

Next, the row for nine: eighteen, then twenty-five again, then thirty-four, then forty-five.

The sixteen row: thirty-two and forty-one. Twenty-five plus twenty-five is fifty, too big.

That's twenty-three entries, but twenty-five appears twice. So there are twenty-two values of m.

Each m gives exactly one n. The answer is twenty-two, choice D!

## Solution 2: the prime rule

Here's a faster way to count. The shrinking step stays the same.

Three and seven both leave remainder three when divided by four. Primes like that are picky.

Here's a known rule about sums of two squares.

Each picky prime must appear an even number of times.

Up to forty-seven, the picky primes are three, seven, eleven, nineteen, twenty-three, thirty-one, forty-three, and forty-seven.

Cross out every number with an odd number of threes. Nine, eighteen, thirty-six, and forty-five survive.

That crosses out eleven numbers. Then the other picky primes cross out fourteen more.

Seven crosses out four, eleven three, nineteen and twenty-three two each, the last three one each.

Forty-seven minus twenty-five leaves twenty-two. Same answer!

When would you pick this one? When the list gets long and the addition table gets slow.

## Common traps

Choice E, forty-seven, is what you'd get if you only made n a multiple of twenty-one.

But that m must be a sum of two squares, and three is not one. So n equals sixty-three fails.

Choice A, two, is what you'd get if n had to be a multiple of four hundred forty-one.

That misses n equals twenty-one, where twenty-one n is twenty-one squared plus zero squared.

Choice B, eighteen, is what you'd get if you forgot thirty-six in the table.

That drops four values: thirty-six, thirty-seven, forty, and forty-five.

Choice C, twenty-one, is one short. You'd get it by missing one value, like forty-five, which is thirty-six plus nine.

## Your turn

Your turn! For how many n from one to one hundred can three n be written as x squared plus y squared?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Only three matters now. Both x and y are multiples of three, so n is three times m.

Three times thirty-three is ninety-nine, so m goes up to thirty-three.

From our table, sixteen values of m are at most thirty-three. The answer is sixteen!

## Recap

Big idea: if x squared plus y squared is a multiple of three, or of seven, then so are x and y.

So divide those primes out, shrink the problem, and count what's left.

You have got this!
