# 2025 as a Palindrome: How Many Bases? | AMC 10 Number Theory

## The question

Two thousand twenty-five, written in every base. Guess first:

is it a palindrome in more than ten bases, or fewer?

For how many bases b, from two to two thousand twenty-four,

does two thousand twenty-five read the same forwards and backwards?

For example, in base forty-four its digits are one, two, one.

Choice A: six. B: seven. C: eight. D: nine. E: eleven.

Hi, I'm Vantee.

So we write two thousand twenty-five in base b, and check if its digits form a palindrome.

Remember, a digit in base b is a whole number from zero up to b minus one.

So in big bases, one digit can be a number like twenty-seven. We put each digit in a box.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by number of digits

First, how many digits? That depends on the size of the base.

Here's a helpful fact: two thousand twenty-five is forty-five squared.

So in base forty-five, it's one, zero, zero. Just like one hundred in base ten.

Any base bigger than forty-five gives two digits.

Twelve cubed is one thousand seven hundred twenty-eight. Thirteen cubed is two thousand one hundred ninety-seven.

So bases thirteen to forty-five give three digits. Bases two to twelve give four or more.

Start with two digits. A two-digit palindrome has equal digits: a, then a.

In base b, that means a times b, plus a. That's a times b plus one.

So b plus one must divide two thousand twenty-five, and b is at least forty-six.

The divisors above forty-six: seventy-five, eighty-one, one hundred thirty-five, two hundred twenty-five,

then four hundred five, six hundred seventy-five, and two thousand twenty-five itself.

Take seventy-five. That's base seventy-four, and the digit is twenty-seven. Twenty-seven, twenty-seven!

Each divisor gives one base. That's seven two-digit palindromes.

Now three digits, bases thirteen to forty-five. The pattern is a, c, a.

The first digit is how many copies of b squared fit into two thousand twenty-five.

The last digit is the remainder when you divide by b.

Let's make a list: first and last digit, for every base from thirteen to forty-five.

Base twenty: four hundred fits five times, and the remainder is five. Five, one, five!

Base forty-four: first digit one, remainder one. That's the example, one, two, one.

Every other base has a mismatch. So there are two three-digit palindromes.

Last, bases two to twelve. Here's two thousand twenty-five in each of them.

Read each one backwards. None of them matches.

Total: seven, plus two, plus zero. That's nine bases. Fewer than ten, but only just!

## Solution 2: the divisibility shortcut

That list took thirty-three checks. Here's a faster way for the bases with three digits.

If the last digit equals the first digit a, then b divides two thousand twenty-five minus a.

So group the bases by their first digit. Each group has just one number to test.

First digit one: bases thirty-two to forty-five. Which of them divides two thousand twenty-four?

Two thousand twenty-four is forty-four times forty-six. So base forty-four works.

First digit five: bases nineteen and twenty. Twenty divides two thousand twenty, so base twenty works.

The other groups fail. For example, no base from twenty-six to thirty-one divides two thousand twenty-three.

Bonus: two thousand twenty-five is forty-five squared, and forty-five is forty-four plus one.

So in base forty-four it's one, two, one. Just like eleven squared is one hundred twenty-one in base ten!

Ten quick checks instead of thirty-three. Pick this way when a list would be long.

## Common traps

Choice B, seven, counts only the two-digit palindromes. The three-digit ones are missing.

Choice C, eight, adds the example base forty-four, but misses base twenty.

Choice A, six, is what you'd get if you skipped base two thousand twenty-four.

There it's one, one. That still reads the same both ways, so it counts.

Choice E, eleven, is too many. We checked every base, and only nine work.

One more trap: in base forty-four, no digit can be forty-five. Every digit must be less than the base.

## Your turn: a variant

Your turn. For how many bases b, from two to two hundred twenty-four,

is two hundred twenty-five a palindrome?

Pause the video and try it!

*(Pause and try it: 5 s countdown)*

Two hundred twenty-five is fifteen squared. So bases sixteen and up give two digits.

Divisors above sixteen: twenty-five, forty-five, seventy-five, two hundred twenty-five. That's four bases.

Bases seven to fifteen give three digits. The shortcut leaves only base fourteen: one, two, one.

Bases two to six give four or more digits, and none matches. The answer is five bases!

## Recap

The big idea: turn the digit pattern into an equation in the base.

Then divisibility cuts the search down to a few cases.

You have got this!
