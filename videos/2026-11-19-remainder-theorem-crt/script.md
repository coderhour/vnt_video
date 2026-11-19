# AMC 10 Core Formula: Remainder Theorem and Chinese Remainder Theorem

## The formula

Divide x to the hundredth, plus one, by x minus one. Remainder: just two!

Hi, I'm Vantee.

Two remainder shortcuts, one for polynomials, one for whole numbers. Both show up again and again on the AMC 10.

## What it says

Shortcut one is the remainder theorem.

Divide a polynomial P of x by x minus a. The remainder is just P of a.

The divisor must be x minus a number. For x plus three, a is negative three.

Check: x squared plus three x plus five, divided by x minus two. Long division leaves fifteen.

Now plug in two: four plus six plus five. Fifteen again, with no division!

Shortcut two is the Chinese remainder theorem, from a puzzle over fifteen hundred years old!

Take two whole numbers, m and n, that share no factor except one, like three and five.

Pick a remainder for each: two when you divide by three, and three when you divide by five.

Then exactly one number from zero up to m times n, minus one, has both remainders.

Here that's zero to fourteen, and it's eight.

## Why it's true

Why does plugging in work? Divide P of x by x minus a, and call the quotient Q of x.

Then P of x equals x minus a, times Q of x, plus the remainder R.

A remainder has a smaller degree than the divisor. x minus a has degree one, so R is just a number.

Now set x equal to a. The bracket is a minus a: zero! So P of a equals R. And our hook: one plus one is two.

Now the grid proof. Rows are the remainders by three. Columns are the remainders by five.

Each number goes in the cell of its two remainders. Zero, one and two step down the diagonal.

Three divided by three leaves zero, so it wraps back to the top row. Keep going: one down, one right.

Zero to fourteen fill all fifteen cells. Could one cell ever get two numbers?

Then they would differ by a multiple of three, and also a multiple of five.

With no shared factor, that's a multiple of fifteen.

But two different numbers from zero to fourteen differ by at least one and at most fourteen. That's never a multiple of fifteen!

So fifteen numbers fill fifteen cells, one each. Row two, column three holds eight.

So neither shortcut is magic. One bracket turns into zero, and one grid fills up exactly once.

## Example 1: plug in

Example one. Divide x to the twenty-first, plus two x to the tenth, minus five, by x plus one.

What is the remainder?

Which formula? We divide by x plus a number, so it's the remainder theorem.

Here, x plus one is x minus negative one. So a is negative one, not one!

Negative one to an odd power is negative one. To an even power, it's positive one.

So we get negative one, plus two times one, minus five. The remainder is negative four!

## Example 2: three remainders

Example two. Dividing P of x by x leaves two. By x minus one, five. By x plus one, eleven.

Divide P of x by x cubed minus x, and call the remainder R of x. What is R of two?

Choices: two, eight, twenty, twenty-six, or thirty-two.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The remainder theorem turns each fact into a value: P of zero is two, P of one is five, P of negative one is eleven.

Next, x cubed minus x has degree three. So R of x is at most degree two: A x squared, plus B x, plus C.

And x cubed minus x is x, times x minus one, times x plus one: zero at zero, one and negative one. There the multiple vanishes, so R matches P.

R of zero is C, so C is two. R of one is A plus B plus two, which is five. So A plus B is three.

R of negative one is A minus B plus two, which is eleven. So A minus B is nine.

Add them: two A is twelve. So A is six, and B is negative three.

R of two is six times four, minus three times two, plus two. Twenty-four minus six plus two: twenty!

Eight and two come from a straight line through just two of the values. But the remainder can have an x squared.

Swap the values at one and negative one, and you'd get thirty-two. Drop the B x term, and you'd get twenty-six.

## Example 3: two to the hundredth

Example three is a challenge. What remainder do we get when two to the hundredth is divided by one thousand one?

One thousand one is seven times eleven times thirteen.

Choices: two. Fifty-three. Four hundred forty-three. Five hundred sixty-two. Nine hundred forty-seven.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

Seven, eleven and thirteen are different primes. So find each remainder, then combine them.

By seven: two cubed is eight, which leaves one. Thirty-three of those, times one more two: remainder two.

By eleven: two to the tenth is one thousand twenty-four, which leaves one. Ten of those: remainder one.

By thirteen: two to the twelfth is four thousand ninety-six, which leaves one. Eight of those, times two to the fourth, sixteen: remainder three.

Now list, then filter: list the numbers that leave three by thirteen, then check each by eleven. Each step adds eleven plus two.

So the remainder by eleven climbs by two: three, five, seven, nine, zero, two, four, six, eight, ten, one!

That's one hundred thirty-three. Steps of eleven times thirteen, one hundred forty-three, keep both remainders.

Next, two hundred seventy-six, four hundred nineteen, and five hundred sixty-two. By seven, all four leave zero, three, six, and two. The last one leaves two!

The answer is five hundred sixty-two. Two leaves two by eleven, and fifty-three leaves four by seven.

Four hundred forty-three swaps the eleven and thirteen remainders. Nine hundred forty-seven leaves eleven by thirteen.

## Common traps

Trap one: the sign. Plug in positive one in Example one, and you'd get negative two. Plug in what makes the divisor zero.

Trap two: a shared factor. Remainder one by four, and two by six? Odd, then even. No such number!

Trap three: the answer is one remainder by fifteen, not one number. Eight, twenty-three and thirty-eight all work.

Pro tip: dividing by x minus one leaves P of one, which is just the sum of the coefficients.

## Summary

To sum up: dividing by x minus a leaves P of a.

And for two numbers sharing no factor but one, their remainders pin down one remainder by their product.

We plugged in negative one, matched three values, and rebuilt two to the hundredth from three remainders.

Keep those remainders in line, and see you next time!
