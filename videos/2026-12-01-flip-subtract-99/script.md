# Flip, Subtract, Test by 99: How Many Work? | AMC 10-Style Level 5

## The question

Flip the digits and subtract. Three digits, or four?

Which ALWAYS gives a multiple of ninety-nine?

Here's the AMC 10-style question. Take a whole number n from one to two thousand twenty-five.

Subtract the number you get by reversing its digits. For how many n is that a multiple of ninety-nine?

Reversing one thousand two hundred gives twenty-one. The zeros in front just vanish.

Choice A is nine hundred eighteen, B is one thousand twelve, and C is one thousand thirteen.

Choice D is one thousand one hundred four, and E is two thousand twenty-five.

Hi, I'm Vantee.

So for each n: flip it, subtract, and test the result against ninety-nine.

A result of zero counts too, because zero is ninety-nine times zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Length by length

Welcome back! Our numbers have one, two, three, or four digits. Let's take each length in turn.

One digit: the flip is the same number, so the difference is zero. All nine work.

Two digits, a then b: ten a plus b, minus ten b plus a.

That leaves nine times a minus b. For ninety-nine, a minus b must be a multiple of eleven.

Two digits differ by at most nine, so a must equal b. Seventy-three minus thirty-seven is just thirty-six.

So only eleven, twenty-two, and so on up to ninety-nine work. That's nine numbers.

Three digits, a, b, c. The tens digit stays in the middle, so it cancels.

We're left with ninety-nine times a minus c. That's ALWAYS a multiple of ninety-nine!

Check: three hundred fifty-two minus two hundred fifty-three is exactly ninety-nine. All nine hundred work.

Four digits, a, b, c, d. Subtract the flip and group by digit.

We get nine hundred ninety-nine times a minus d, plus ninety times b minus c.

Split nine hundred ninety-nine into nine hundred ninety plus nine, and ninety into ninety-nine minus nine.

The nine hundred ninety part and the ninety-nine part are already multiples of ninety-nine.

What's left is nine times: a plus c, minus b plus d.

So a plus c, minus b plus d, must be a multiple of eleven.

That's the divisibility test for eleven! So n itself must be a multiple of eleven.

Test it. One thousand two hundred ten is eleven times one hundred ten. Its flip is one hundred twenty-one.

The difference is one thousand eighty-nine. That's ninety-nine times eleven!

One thousand two hundred isn't a multiple of eleven. Sure enough, minus twenty-one gives one thousand one hundred seventy-nine. No good.

Now count multiples of eleven from one thousand to two thousand twenty-five.

The first is one thousand one, eleven times ninety-one.

The last is two thousand twenty-four, eleven times one hundred eighty-four.

From ninety-one to one hundred eighty-four, that's ninety-four numbers.

Add them all: nine, plus nine, plus nine hundred, plus ninety-four.

The answer is B: one thousand twelve!

## Nine times eleven

Here's a faster way. Ninety-nine is nine times eleven, and both have digit tests.

Let's start with nine. A number and its flip have the same digits, so the same digit sum.

So their difference ALWAYS passes the nine test. Nine comes for free!

Now eleven. Sign the digits from the right: plus, minus, plus, minus. Add them up.

A number is a multiple of eleven exactly when this alternating sum is.

With an odd number of digits, the first and last digits both get a plus.

So flipping keeps every sign, and the difference passes the eleven test. Always!

With an even number of digits, flipping swaps every plus and minus.

One thousand two hundred thirty-four has alternating sum two. Its flip has minus two.

So the difference acts like twice the alternating sum of n. It passes only when eleven divides n.

Pick this way for longer numbers. Five or six digits? Just as quick.

## Common traps

Choice A, nine hundred eighteen, forgets the four-digit numbers: nine, plus nine, plus nine hundred.

Choice C, one thousand thirteen, is one too many. You'd get it by counting ninety-five four-digit numbers.

Choice D, one thousand one hundred four, needs one hundred eighty-six four-digit winners. There are only ninety-four.

Choice E, two thousand twenty-five, says every number works. But seventy-three fails.

## Your turn: a variant

Your turn! Same question, but n only goes from one to one thousand five hundred.

Pause the video and give it a go. Comment your answer!

*(Pause and try it: 5 s countdown)*

The shorter numbers don't change: nine, nine, and nine hundred.

Four digits: multiples of eleven from one thousand one to one thousand four hundred ninety-six.

That's eleven times ninety-one up to eleven times one hundred thirty-six: forty-six numbers.

Total: nine hundred sixty-four!

## Recap

Here's the big idea. A flip keeps the digit sum, so nine always divides the difference.

For eleven, an odd length keeps the alternating sum. An even length flips its sign.

Keep exploring!
