# A Number Plus Its Reverse, Divisible by 99 | AMC 8-Style Level 5

## The question

Bernard flips his number and adds. Ninety-nine must divide the total. Call your count!

Hi, I'm Vantee.

Here's an AMC 8-style question. Take a four-digit number whose ones digit is not zero.

Add it to the number you get by reversing its digits.

For how many such numbers is that total a multiple of ninety-nine?

Eight hundred, eight hundred ninety, nine hundred, nine hundred ninety-nine, or one thousand?

Try one. One thousand two hundred thirty-three, reversed, is three thousand three hundred twenty-one.

They add to four thousand five hundred fifty-four. That's ninety-nine times forty-six, so it counts!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: place value

Welcome back! Follow the first digit. Up front it's worth one thousand. Sent to the back, just one.

Together that's one thousand one. The last digit makes the same trip the other way.

Each middle digit is worth one hundred in one number and ten in the other. That's one hundred ten.

Add the first and last digits: that's the outer sum. The two middle digits make the middle sum.

Add up the weights: one thousand one outer sums, plus one hundred ten middle sums.

Here's a surprise! One thousand one is eleven times ninety-one. One hundred ten is eleven times ten.

So eleven ALWAYS divides the total. Ninety-nine is nine times eleven, so we only need a nine.

Take out the eleven. We're left with ninety-one times the outer sum, plus ten times the middle sum.

Ninety-one is ninety plus one, and ten is nine plus one. The ninety and nine parts are multiples of nine.

Nine divides it exactly when nine divides the digit total, so exactly when nine divides the number!

Now let's count. Up to nine thousand nine hundred ninety-nine, there are one thousand one hundred eleven multiples of nine.

Up to nine hundred ninety-nine there are one hundred eleven. So one thousand of them have four digits.

Now drop the ones ending in zero. A multiple of nine that ends in zero is a multiple of ninety.

Up to nine thousand nine hundred ninety-nine that's one hundred eleven of them. Below one thousand, eleven. So one hundred to drop.

One thousand minus one hundred leaves…

Nine hundred!

## Solution 2: tests for 9 and 11

Here's a second way, with two divisibility tests. Ninety-nine is nine times eleven.

Test for eleven: alternate plus and minus across the digits. Reversing four digits flips every sign.

So the number and its reverse miss multiples of eleven by opposite amounts. Added, they cancel!

Test for nine: the reverse has the same digits, so it leaves the same remainder when divided by nine.

Two equal remainders add to a multiple of nine only when both are zero. Same rule as before!

When would you pick this one? When the divisor splits into nine times eleven, test each part alone.

## Common traps

One thousand forgets to drop the numbers ending in zero. All one thousand four-digit multiples of nine pass the test.

Eight hundred? That's what you'd get if you cut the numbers ending in zero out twice. Same hundred both times!

Eight hundred ninety? That's what you'd get if you threw out the ten palindromes, like nine thousand nine.

Nothing says the reverse must be different. Nine thousand nine plus itself is ninety-nine times one hundred eighty-two.

Nine hundred ninety-nine? That's what you'd get if you divided the gap from one thousand eight to nine thousand nine hundred ninety-nine by nine.

That forgets to count the first number, and it never drops the numbers ending in zero either.

## Your turn: a variant

Your turn! Again a four-digit number, ones digit not zero, added to its reverse.

This time, for how many numbers is the total a multiple of thirty-three?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Thirty-three is three times eleven. Eleven always divides the total, so we only need a three.

The same split works for three, so the number itself must be a multiple of three.

Four-digit multiples of three: three thousand three hundred thirty-three, minus three hundred thirty-three. That's three thousand.

Ending in zero means a multiple of thirty: three hundred thirty-three minus thirty-three, so three hundred.

Three thousand minus three hundred leaves…

Two thousand seven hundred!

## Recap

The big idea: for four-digit numbers, a number plus its reverse is always a multiple of eleven.

So ninety-nine only needs a nine, and the test for nine checks the number itself.

Pick a year, flip its digits, add, and check for eleven. Enjoy the flip side!
