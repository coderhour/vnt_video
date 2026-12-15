# A+B = C+D, Divisible by 11: How Many? | AMC 8 Number Theory

## The question

Lev has two clues about a four-digit number. Bet you can't count every match!

Hi, I'm Vantee.

Today's AMC 8-style puzzle: a four-digit number has the digits A, B, C, D, in that order.

Clue one: A plus B equals C plus D. Clue two: the number is divisible by eleven.

How many such numbers are there? Forty-five, eighty-one, ninety, ninety-nine, or one hundred?

So the first two digits add up to the same total as the last two.

The test for eleven: add the first and third digits, then the second and fourth.

Those two sums must differ by a multiple of eleven, and zero counts. The first digit can't be zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: two fair splits

Welcome back! Clue one gives two pairs with the same sum. So the digit total is even.

The eleven test splits the digits another way: A plus C, and B plus D.

Each of those sums is at most nine plus nine, eighteen. So they differ by zero or eleven. Twenty-two is too big.

Could they differ by eleven? Then one sum is odd and the other is even. Odd plus even is odd.

But the digit total is even! So eleven is out, and the two sums must be equal.

Now both splits are fair. A plus B is half the total, and so is A plus C.

Same A, same half, so B equals C.

Then C plus D is half the total, just like B plus A. So D equals A!

So the number reads A, B, B, A. It's a palindrome: the same forwards and backwards!

Does every such number work? Clue one: A plus B equals B plus A. Always true.

And the number is A times one thousand one, plus B times one hundred ten.

One thousand one is eleven times ninety-one, and one hundred ten is eleven times ten. Both work!

Now count. The first digit can be one through nine: nine choices.

The middle digit can be any digit, zero through nine: ten choices.

Nine choices times ten choices. So the count is…

Ninety!

## Solution 2: the doubling trick

Faster route: the plus, minus test. A minus B plus C minus D must be a multiple of eleven.

Now use clue one. If A plus B equals C plus D, then A minus D equals C minus B.

Regroup: A minus D, plus C minus B. That's the same difference twice: two times C minus B.

That doubled number is even, and it lies between minus eighteen and eighteen.

Eleven and minus eleven are odd. So it must be zero: B equals C, and then A equals D.

When would you pick this one? With a plus, minus test, look for a difference that doubles.

## Common traps

One hundred comes from letting the first digit be zero: ten times ten. But zero, five, five, zero isn't allowed.

Ninety-nine? That's what you'd get if you let the front pair run from one to ninety-nine.

But a front pair like zero seven starts with zero. Only ten to ninety-nine count.

Eighty-one? That's what you'd get if you kept zero out of the middle: nine times nine.

But one, zero, zero, one works: one plus zero equals zero plus one, and it's eleven times ninety-one.

Forty-five? That's what you'd get if you halved ninety, pairing each number with its reverse.

But A, B, B, A read backwards is itself. There's nothing to pair up!

## Your turn: an odd twist

Your turn! Same two clues: A plus B equals C plus D, and the number is divisible by eleven.

This time the number must also be odd. How many such numbers are there?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Odd twist: the answer

Both clues still force the pattern A, B, B, A.

Odd means the last digit is odd. The last digit is A, so it's one, three, five, seven or nine.

That's five choices for the first digit, and still ten for the middle. Five times ten makes…

Fifty!

## Recap

The big idea: line up the eleven test with the other clue, and they force digits to match.

Then count only the free choices. Here, two free digits build every number.

Next time two clues meet, line them up and look for digits that must match. Keep playing with digits!
