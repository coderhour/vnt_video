# Times 6, Divisors Double: How Many? | AMC 10 Number Theory

## The question

Twelve has six divisors. Times six, seventy-two has twelve: exactly double!

Let d of n be the number of positive divisors of n.

For how many positive integers n, up to one thousand, does d of six n equal two times d of n?

Is it forty-seven, fifty-five, sixty-six, eighty-three, or one hundred thirty-eight?

Hi, I'm Vantee.

Multiply n by six, and its divisor count must exactly double.

Twelve works. We need to count every n up to one thousand that works.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Growth factors

Strategy one: split n into its twos, its threes, and the rest.

Write n as two to the a, times three to the b, times m. Here m has no factor two or three.

A divisor of n uses a power of two, a power of three, and a divisor of m.

That's a plus one, times b plus one, times d of m choices.

Times six adds one more two and one more three: a plus two, times b plus two, times d of m.

The part with m never changes. Only the twos and the threes can make it double.

So look at growth factors. The part with the twos grows from a plus one choices to a plus two.

If a is zero, one choice becomes two: that's times two already!

Next, the threes push it past double. So n needs at least one two, and at least one three.

If a is one, two choices become three: three over two. If a is two, it's four over three.

Each extra two shrinks the factor: five over four, six over five, and so on.

We need exactly two. One three over two forces the other factor to be four over three.

Three over two, twice, makes nine over four: too big.

Without a three over two, the most is sixteen over nine: too small.

So one exponent is one, and the other is two.

Case one: a is two and b is one. Then n is twelve times m.

Twelve times m is at most one thousand, so m is at most eighty-three.

And m can't have a two or a three, or the exponents change.

Numbers with no two and no three are one more or one less than a multiple of six.

So every block of six holds exactly two of them: one and five, seven and eleven, and so on.

Thirteen blocks reach seventy-eight: twenty-six. Add seventy-nine and eighty-three: twenty-eight!

Case two: a is one and b is two. Then n is eighteen times m, with m at most fifty-five.

Nine blocks reach fifty-four: eighteen numbers. Fifty-five makes nineteen.

No overlap, since the exponents differ. Twenty-eight plus nineteen is forty-seven: choice A!

## Solution 2: Algebra and inclusion-exclusion

Strategy two: let algebra find the exponents.

Doubling means a plus two, times b plus two, equals two times a plus one, times b plus one.

Expand the left: a b, plus two a, plus two b, plus four.

Expand the right: two a b, plus two a, plus two b, plus two.

Cancel matching terms: a times b equals two. So a and b are one and two, in some order.

Now count the numbers m up to eighty-three with no factor two or three. Start with all eighty-three.

Remove forty-one even numbers and twenty-seven multiples of three.

Multiples of six were removed twice, so add back thirteen. That leaves twenty-eight.

Same count up to fifty-five: fifty-five, minus twenty-seven, minus eighteen, plus nine, is nineteen.

Twenty-eight plus nineteen is forty-seven again!

When would you pick this one? When the growth factors aren't easy fractions to compare.

## Common traps

Choice D, eighty-three, is what you'd get if you counted every twelve times m, with any m.

But twenty-four is twelve times two. It has eight divisors.

Times six, one hundred forty-four has fifteen divisors, not sixteen.

Choice B, fifty-five, is the same slip with eighteen times m, and it forgets the twelve family.

Choice E, one hundred thirty-eight, is eighty-three plus fifty-five, with no rule on m at all.

It even counts thirty-six twice: it's twelve times three, and eighteen times two.

Choice C, sixty-six, is just too many. Our two lists hold every n that works: only forty-seven.

## Your turn: a variant

Your turn! For how many n up to one thousand does d of ten n equal two times d of n?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Ten is two times five, so now the twos and the fives matter. Again, a times b equals two.

So n is twenty times m, with m up to fifty, or fifty times m, with m up to twenty.

Now the number m can't have a two or a five. Every block of ten holds four: one, three, seven and nine.

Five blocks give twenty, and two blocks give eight. Twenty plus eight is twenty-eight!

## Recap

Multiplying by six only touches the twos and the threes.

So write the rule with those exponents alone, then count the leftover part carefully.

Keep that pencil moving!
