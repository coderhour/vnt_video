# Binary 1s Can't Touch: Count to 1000 | AMC 10 Number Theory

## The question

In binary, each lit bulb is a one.

Two lit bulbs side by side blow a fuse. Which numbers are safe?

How many whole numbers from one to one thousand have no two ones next to each other in base two?

Choice A: eighty-eight. B: one hundred forty-two. C: one hundred forty-three. D: one hundred forty-four. E: two hundred thirty-two.

Hi, I'm Vantee.

Base two uses only zeros and ones. Place values double: one, two, four, eight, and so on.

Five is one, zero, one: four plus one. Its ones are apart, so five counts.

Six is one, one, zero: four plus two. Two ones touch, so six is out.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count by number of digits

Welcome back! Let's sort the safe numbers by how many binary digits they have.

Every safe number starts with a one. If there's a next digit, it must be a zero.

One digit: just one. Two digits: one, zero, which is two. That's one each.

Three digits: one, zero, zero and one, zero, one. That's two.

Four digits: these three. Five digits: these five.

One, one, two, three, five. Does that pattern look familiar?

Here's why it grows that way. Look at how a safe number ends.

If it ends in zero, chop off that zero. What's left is a safe number one digit shorter.

If it ends in one, the digit before it must be zero. Chop off that zero, one.

What's left is a safe number two digits shorter.

So five digits: three that end in zero, plus two that end in zero, one. Five in all.

Each count is the sum of the two before it. These are the Fibonacci numbers!

So keep adding: eight, thirteen, twenty-one, thirty-four, fifty-five.

Fifty-five is the count for ten digits. Where do we stop?

One thousand needs ten binary digits. Eleven digits start at one thousand twenty-four: too big.

But careful: do all fifty-five ten-digit safe numbers stay at one thousand or below?

The biggest one is one, zero, one, zero, and so on. That's six hundred eighty-two, so they all fit.

Now add them all up: one plus one plus two, all the way to fifty-five.

That's one hundred forty-three. The answer is C!

## Solution 2: ten light bulbs

Here's a faster way. Give every number exactly ten bulbs, with zeros in front.

Five gets seven zeros in front. Zeros in front never make two ones touch.

Ten bulbs cover every number from zero to one thousand twenty-three, each exactly once.

Now count the safe rows of bulbs. One bulb: off or on, two ways.

Two bulbs: off off, off on, on off. Three ways.

A longer row ends in off, or in off then on. Same split as before, so we add again.

Two, three, five, eight, and on up to ten bulbs: one hundred forty-four.

But all bulbs off is zero, and zero isn't from one to one thousand.

Take it away: one hundred forty-three.

No safe row goes past six hundred eighty-two, so nothing above one thousand sneaks in.

Pick this way when every number fits in the same number of slots.

## Common traps

Choice A, eighty-eight, is what you'd get if you stopped at nine digits.

That forgets all fifty-five ten-digit numbers, like five hundred twelve.

Choice D, one hundred forty-four, counts the all-off row. That's zero, and zero isn't on our list.

Choice E, two hundred thirty-two, adds eighty-nine eleven-digit numbers.

But those start at one thousand twenty-four. They're all too big.

Choice B, one hundred forty-two, is what you'd get if you threw out one extra number, like one itself.

But one is a single one. It has no neighbor, so it's safe.

## Your turn: a variant

Your turn! How many numbers from one to one hundred have no two ones next to each other in base two?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

One hundred is one, one, zero, zero, one, zero, zero. That's seven digits.

Eight digits start at one hundred twenty-eight: too big.

The biggest seven-digit safe number is eighty-five, so every seven-digit one fits.

Add the counts up to seven digits: one, one, two, three, five, eight, thirteen.

That's thirty-three. Or count seven bulbs: thirty-four safe rows, minus all off. Thirty-three!

## Recap

No touching ones? The counts grow like Fibonacci: each one adds the two before.

Then check the edges: drop zero, and make sure nothing past the limit sneaks in.

Keep that pencil moving!
