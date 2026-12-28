# 15 Has 3 Consecutive Sums. Who Else?

## The question

Fifteen is a sum of consecutive positive numbers in three ways. Sixteen? Not even one!

Hi, I'm Vantee.

Here's the question. Fifteen has three sums of two or more consecutive positive integers.

How many whole numbers n from one to two hundred have exactly three sums like that?

Choice A: fifty-three. B: fifty-seven. C: fifty-nine. D: sixty-one. E: sixty-six.

Let's call each sum a run. A run needs two or more numbers, and we want exactly three runs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Staircases

Welcome back! Let's make a list of every run for fifteen.

Seven plus eight. Four plus five plus six. One plus two plus three plus four plus five. Three ways.

Now sixteen. Seven plus eight is fifteen, and eight plus nine is seventeen.

Every run skips over sixteen, so it has no ways at all. Why such a gap?

Draw four plus five plus six as a staircase of blocks.

Copy it, turn the copy upside down, and fit them together.

Together they make a rectangle: three rows of ten blocks.

That's three terms, and ten is the first plus the last. So two times fifteen equals three times ten.

Each run makes a rectangle like this, with two times n blocks.

The row length is two times the first number, plus the rows minus one.

So rows plus row length is an even number minus one. That's odd!

One side is odd and the other is even, every time.

The row length is the rows plus two times first minus one, so the rows are the short side.

Now go backwards. Thirty is one by thirty, two by fifteen, three by ten, five by six.

Each pair is odd times even, so each one works. But one by thirty is fifteen alone, not a run.

For sixteen, thirty-two is one by thirty-two, two by sixteen, and four by eight.

Only one by thirty-two is odd times even, and that's sixteen alone. So no runs.

The odd side of each pair is an odd divisor of n, and each odd divisor makes one pair.

So ways equals odd divisors, minus one for the number alone. Fifteen has four, so three ways.

We want three ways, so we need exactly four odd divisors. Strip out every factor of two.

Sixty becomes fifteen. Call what's left the odd part.

The odd part needs exactly four divisors. One shape is p times q, two different odd primes.

The other is a prime cubed, like twenty-seven: one, three, nine, twenty-seven.

Anything else misses. Three times three times five already has six divisors.

Odd numbers first. Three times a bigger prime, from fifteen up to one hundred eighty-three: sixteen.

Five times a bigger prime: nine of them. Seven times: five of them. Eleven times: two.

That's thirty-two, plus the cubes twenty-seven and one hundred twenty-five. That makes thirty-four.

Seventeen of those are at most one hundred, so their doubles fit too.

Six are at most fifty, so they double again. Fifteen and twenty-one can double once more.

Thirty-four plus seventeen plus six plus two. The answer is fifty-nine!

## Solution 2: Middle number

Second way: a middle number. Four plus five plus six is three times its middle, five.

So pick an odd divisor of fifteen, like three. Put down three fives, then spread them out.

Now try the divisor fifteen. Fifteen ones, spread around one, run from negative six to eight.

Negative six up through six cancel to zero. What's left is seven plus eight!

Skip the divisor one: that's fifteen alone. Pick this way to write the runs down fast.

Now count by odd part. Fifteen fits as fifteen, thirty, sixty and one hundred twenty: four numbers.

Twenty-one fits four times too. Twenty-seven, thirty-three, thirty-five and thirty-nine fit three times each.

Eleven more, from fifty-one up to ninety-five, fit twice each. The last seventeen fit just once.

Eight plus twelve plus twenty-two plus seventeen is fifty-nine again.

## Common traps

Choice B, fifty-seven, stops doubling too soon. One hundred twenty and one hundred sixty-eight count too.

Choice A, fifty-three, also misses the cube family: twenty-seven, fifty-four, one hundred eight and one hundred twenty-five.

Choice D, sixty-one, would let in eighty-one and one hundred sixty-two. But each has five odd divisors.

Choice E, sixty-six, would add five more on top, like one hundred five. But each of those has eight odd divisors.

## Your turn

Your turn. How many n from one to one hundred fifty can be written in exactly five ways?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Five ways means six odd divisors. One shape is a prime squared times another prime, like forty-five.

A prime to the fifth has six too. But three to the fifth is two hundred forty-three, too big.

Nine times five, seven, eleven or thirteen. Twenty-five times three. Forty-nine times three. That's six.

Double them: ninety, one hundred twenty-six and one hundred fifty still fit. That's nine numbers. Did you get it?

## Recap

Sums of two or more consecutive positive integers: count the odd divisors of n, minus one.

Keep it up, and I'll see you at the next one!
