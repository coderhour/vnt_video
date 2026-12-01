# One Rule, How Many Quadratics? | AMC 10-Style Level 5

## The question

The rule: P of x, times P of negative x, equals P of x squared.

How many quadratics obey it?

Hi, I'm Vantee.

P of x is a x squared plus b x plus c. The numbers a, b, c are real, and a is not zero.

How many such P make P of x, times P of negative x, equal P of x squared, for every real x?

Choice A, one. B, two. C, three. D, four. E, six.

P must be a true quadratic, and the rule must hold for EVERY real x.

So we're counting all the choices of a, b and c that make it work.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: match coefficients

Welcome back! Put negative x into P. Only the middle term flips its sign.

So P of negative x is a x squared minus b x plus c.

Group each one as a x squared plus c, then plus or minus b x.

A sum times a difference makes a difference of squares.

So the left side is a x squared plus c, all squared, minus b x, all squared.

Expand the first square: a squared x to the fourth, plus two a c x squared, plus c squared.

Then subtract b squared x squared.

The right side, P of x squared, puts x squared in place of x: a x to the fourth, plus b x squared, plus c.

Both sides must be the same polynomial. So each power needs the same number in front.

x to the fourth: a squared equals a. Since a isn't zero, divide by a, and a is one.

Constants: c squared equals c. So c is zero or one.

x squared: two a c, minus b squared, equals b. With a equal to one, that's b squared plus b equals two c.

Case one: c is zero. Then b squared plus b is zero, which factors as b times b plus one.

So b is zero or negative one. That gives x squared, and x squared minus x.

Case two: c is one. Then b squared plus b equals two, so b squared plus b minus two is zero.

That factors as b plus two, times b minus one. So b is negative two or one.

That gives x squared minus two x plus one, and x squared plus x plus one.

Two cases, two polynomials each. That makes

Four! That's choice D.

## Solution 2: smart numbers

Here's a faster way: plug in smart numbers.

Top powers first: a squared x to the fourth on the left, a x to the fourth on the right. So a is one.

Now x equals zero: P of zero, times P of zero, equals P of zero. So c is zero or one.

Now x equals one: P of one, times P of negative one, equals P of one.

Bring it to one side and factor. So P of one is zero, or P of negative one is one.

P of one is one plus b plus c. If that's zero, b is negative one minus c.

P of negative one is one minus b plus c. If that's one, b equals c.

With c equal to zero, b is negative one or zero. With c equal to one, b is negative two or one.

Smart numbers only give clues, so test each candidate in the rule.

Each one passes. Take x squared minus two x plus one, which is x minus one, squared.

Times x plus one, squared, it gives x squared minus one, squared. That's P of x squared!

When would you pick this one? When expanding gets messy: smart numbers find candidates fast.

## Common traps

Choice B, two, is what you'd get if you kept only one value of c, like c equals one.

But c squared equals c has TWO answers, zero and one. Both cases count.

Choice C, three, is what you'd get by dividing b squared plus b equals zero by b.

That leaves only b equals negative one, and x squared quietly disappears. Never divide by something that could be zero.

Choice A, one, is what you'd get if you assumed there's no b x term, since P of x squared has only even powers.

With b equal to zero, b squared plus b equals two c forces c to be zero. Only x squared is left, but x squared minus x works too!

Choice E, six, is too many. Each case allows at most two values of b, and two times two is four.

## Your turn: a straight line

Your turn! Same rule: P of x, times P of negative x, equals P of x squared.

Now P is a straight line, a x plus b, with a not zero. How many work?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Straight line: the answer

P of negative x is negative a x plus b. Multiply them: b squared minus a squared x squared.

And P of x squared is a x squared plus b.

Match the x squared terms: negative a squared equals a. Since a isn't zero, a is negative one!

Match the constants: b squared equals b, so b is zero or one.

So P is negative x, or one minus x. That's

Two lines! Notice that a came out NEGATIVE this time.

## Recap

The big idea: if a rule holds for every x, match the coefficients.

Then solve case by case, and never divide by something that could be zero.

See you at the next one!
