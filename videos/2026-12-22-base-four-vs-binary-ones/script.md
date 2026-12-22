# Base 4 vs Binary: Off by Exactly 3? | AMC 10 Number Theory

## The question

Maya writes a number in base four. Leo writes it in binary.

Her digit sum is exactly three more. How often?

For how many positive integers n below one thousand twenty-four,

is the sum of the base-four digits of n exactly three more than the number of ones in binary?

Choice A: forty. B: eighty. C: one hundred sixty. D: three hundred twenty. E: one thousand two hundred eighty.

Hi, I'm Vantee.

Take nine hundred thirty-two. In base four it's three, two, two, one, zero. The digit sum is eight.

In binary it's one, one, one, zero, one, zero, zero, one, zero, zero. That's five ones.

Eight is three more than five, so nine hundred thirty-two counts. How many numbers are like it?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pair up the binary digits

Here's the key fact: four is two times two.

So every base-four digit is exactly two binary digits. Let's pair them up from the right.

One, one is three. One, zero is two. Zero, one is one. And zero, zero is zero.

See how the pairs spell three, two, two, one, zero? Those are the base-four digits!

Below one thousand twenty-four means at most ten binary digits. That's five pairs, so five base-four digits.

Now compare each digit with the number of ones in its pair.

Digit zero has no ones in its pair, and digit one has one. Both gaps are zero.

Digit two is one, zero: just a single one. So its gap is one.

Digit three is one, one: two ones. So its gap is also one.

So the total gap is just the number of digits that are two or three!

Check nine hundred thirty-two: three, two, two are big digits. Three big digits, gap three.

So exactly three of the five digits must be two or three.

Which three spots? Same as picking the two spots left out: five times four over two, ten ways.

Each big digit is two or three: two times two times two is eight.

The other two digits must be zero or one: two times two is four.

Ten times eight times four is three hundred twenty.

Each of these has a nonzero digit, so all are positive. The answer is D, three hundred twenty!

## Solution 2: weigh each binary one

Here's a faster way. Think of the binary digits as ten light switches.

Number the spots from the right: zero, one, two, up to nine.

A one in an even spot is the right half of a pair. It adds one to that digit.

A one in an odd spot is the left half. It adds two to that digit.

So every binary one counts once for Leo, but once or twice for Maya.

The gap is the number of ones sitting in odd spots!

The odd spots are one, three, five, seven and nine. Exactly three must be on: ten ways.

The five even spots can be anything: two to the fifth, thirty-two ways.

Ten times thirty-two is three hundred twenty. Same answer!

When would you pick this way? When one base is a power of the other, think in switches.

## Common traps

Choice B, eighty, is ten times eight. It forgets the other two digits can each be zero or one.

Choice E, one thousand two hundred eighty, lets those two digits be anything.

But a two or a three there would make the gap bigger than three.

Choice C, one hundred sixty, is ten times eight times two.

That's what you'd get with only two options for the two small digits together, instead of two each.

Choice A, forty, is ten times four. That's what you'd get if every big digit had to be a two.

One more trap: digit one is not a big digit. It's zero, one in binary, so it adds one to both sides.

## Your turn: a variant

Your turn. For how many positive integers n below two hundred fifty-six,

is the base-four digit sum exactly two more than the number of binary ones?

Pause the video and try it!

*(Pause and try it: 5 s countdown)*

Two hundred fifty-six is four to the fourth, so n has at most four base-four digits.

Exactly two must be two or three. Pick the two spots: four times three over two, six ways.

Big digits: two times two is four. Small digits: two times two is four.

Six times four times four is ninety-six!

Or with switches: two of the four odd spots on, six ways, times sixteen. Ninety-six again.

## Recap

The big idea: one base-four digit is a pair of binary digits.

Compare them pair by pair, and the gap counts the digits that are two or three.

Keep that pencil moving!
