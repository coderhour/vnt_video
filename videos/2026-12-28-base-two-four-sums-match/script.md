# Same Digit Sum in Base 2 and Base 4? | AMC 10 Number Theory

## The question

Maya writes a number in base four. Leo writes it in binary.

Can their digit sums ever match? How often?

For how many integers n, from one up to and including one thousand twenty-four,

is the sum of the base-two digits of n equal to the sum of its base-four digits?

Choice A: sixteen. B: thirty-one. C: thirty-two. D: thirty-three. E: sixty-four.

Hi, I'm Vantee.

Take nine hundred thirty-two. In base four it's three, two, two, one, zero. The digit sum is eight.

In binary it's one, one, one, zero, one, zero, zero, one, zero, zero. That's five ones.

So its binary digit sum is five. Eight is not five, so nine hundred thirty-two does not count.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pair up the binary digits

Here's the key fact: four is two times two.

So every base-four digit is exactly two binary digits. Let's pair them up from the right.

One, one is three. One, zero is two. Zero, one is one. And zero, zero is zero.

See how the pairs spell three, two, two, one, zero? Those are the base-four digits!

Now compare each digit with the number of ones in its pair.

Digit zero has no ones in its pair, and digit one has one. Both gaps are zero.

Digit two is one, zero: just a single one. So its gap is one.

Digit three is one, one: two ones. So its gap is also one.

No gap is ever below zero, so a two or a three can never be cancelled out.

The sums match only when every base-four digit is zero or one!

Below one thousand twenty-four means at most ten binary digits. That's five pairs, so five base-four digits.

Each of the five digits has two choices, zero or one. Two to the fifth is thirty-two patterns.

But one pattern is all zeros. That's the number zero, and n starts at one.

So thirty-one numbers below one thousand twenty-four work. Are we done? Not yet!

The question includes one thousand twenty-four itself, so let's test it.

Base-four places are worth one, four, sixteen, sixty-four, two hundred fifty-six.

The next place is worth one thousand twenty-four. So it's a one and five zeros: digit sum one.

In binary it's a one and ten zeros. That's digit sum one too. It counts!

Thirty-one plus one is thirty-two. The answer is C, thirty-two!

## Solution 2: weigh each binary one

Here's a faster way. Think of the binary digits as ten light switches.

Number the spots from the right: zero, one, two, up to nine.

A one in an even spot is the right half of a pair. It adds one to that digit.

A one in an odd spot is the left half. It adds two to that digit.

So every binary one counts once for Leo, but once or twice for Maya.

For a match, every switch in an odd spot must be off!

The five even spots can be anything: two to the fifth, thirty-two ways.

All switches off is the number zero. Drop it, and thirty-one are left.

One thousand twenty-four needs one more switch, in spot ten. Ten is even, so it counts.

Thirty-one plus one is thirty-two. Same answer!

When would you pick this way? When one base is a power of the other, think in switches.

## Common traps

Choice B, thirty-one, leaves out one thousand twenty-four itself. But the question includes it.

Choice D, thirty-three, adds that last number but keeps zero too. Remember, n starts at one.

Choice A, sixteen, is two to the fourth. That's what you'd get with only four base-four digits.

But two hundred fifty-six already needs five digits, and it counts.

Choice E, sixty-four, is what you'd get if a sixth digit could be zero or one too: two to the sixth.

But with a one in the sixth place, only one thousand twenty-four itself is small enough.

## Your turn: a variant

Your turn. For how many integers n, from one up to and including three hundred,

is the base-two digit sum equal to the base-four digit sum?

Pause the video and try it!

*(Pause and try it: 5 s countdown)*

Again, every base-four digit must be zero or one. Let's go by the number of digits.

Up to four digits: two to the fourth is sixteen patterns. Drop zero, and fifteen are left.

With five digits, the first is a one, worth two hundred fifty-six. That leaves room for forty-four.

The next place is worth sixty-four. That's too much, so its digit must be zero.

The last three digits are free: two times two times two is eight. The biggest is two hundred seventy-seven, so all fit.

Fifteen plus eight is twenty-three!

## Recap

The big idea: one base-four digit is a pair of binary digits.

The sums match only when every base-four digit is zero or one. Then check both ends of the range!

Now go try the variant again without me!
