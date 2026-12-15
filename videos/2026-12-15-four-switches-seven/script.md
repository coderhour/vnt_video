# Four Powers of Two, a Multiple of Seven | AMC 10-Style Level 5

## The question

Winifred's switches are worth one, two, four, eight, doubling each time. She flips four.

Hi, I'm Vantee.

Here's today's AMC 10-style question.

How many positive integers less than two to the twentieth are a sum of four different powers of two,

from two to the zero up to two to the nineteenth, and are also multiples of seven?

Is it two hundred ten, four hundred fifty-five, five hundred ninety-five, seven hundred thirty-five, or four thousand eight hundred forty-five?

In Winifred's words: flip four of the twenty switches, add their values, and hit a multiple of seven.

Any four stay below two to the twentieth, and different picks always give different totals.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! The values get huge, so let's keep only the remainder after dividing by seven.

One leaves one. Two leaves two. Four leaves four. Eight is seven plus one, so it leaves one.

Doubling doubles the remainder too. Sixteen leaves two, and thirty-two leaves four.

So the remainders loop: one, two, four, one, two, four, again and again.

That sorts the twenty exponents into three groups. Zero, three, six, up to eighteen leave one: seven of them.

One, four, seven, up to nineteen leave two. That's seven again.

And two, five, eight, up to seventeen leave four. Only six! Seven plus seven plus six is twenty.

Now pick four switches. Their remainders add up, and that total must be a multiple of seven.

Each remainder is one, two, or four, so four of them add to at least four and at most sixteen.

So the total has to be seven or fourteen. Let's list every way.

To make seven: one, one, one, and four. Or two, two, two, and one.

To make fourteen: four, four, four, and two. Nothing else works.

Pattern one: three switches from the leaves-one group, and one from the leaves-four group.

Three out of seven: seven times six times five, over three times two times one. That's thirty-five.

Then six choices for the last switch. Thirty-five times six is two hundred ten.

Pattern two: three from the leaves-two group, one from leaves-one. Thirty-five times seven is two hundred forty-five.

Pattern three: three of the six leaves-four switches is twenty ways, times seven. That's one hundred forty.

Add the three patterns: two hundred ten, plus two hundred forty-five, plus one hundred forty, makes…

Five hundred ninety-five, choice C!

## Solution 2: the doubling trick

Here's a faster way to find the patterns. Start from just one: one, one, one, four.

Now double every remainder. The total doubles too, so it stays a multiple of seven.

One, one, one, four becomes two, two, two, eight. And eight leaves one: that's pattern two!

Double again: four, four, four, two, pattern three. Once more, and we're back where we started.

When would you pick this? When listing cases feels risky, one pattern hands you the others.

## Common traps

Choice A, two hundred ten, counts only one, one, one, four. Two patterns are missing.

Choice B, four hundred fifty-five, stops at seven. It forgets four, four, four, two, which makes fourteen.

Choice E, four thousand eight hundred forty-five, counts every way to pick four switches. It never checks for seven.

Choice D, seven hundred thirty-five, is what you'd get if you gave every group seven exponents.

Then each pattern is thirty-five times seven, and three of them make seven hundred thirty-five. But one group has only six!

## Your turn: twelve switches

Your turn! Same idea with fewer switches: only two to the zero up to two to the eleventh.

How many sums of four different powers from this list are multiples of seven?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Exponents zero to eleven make twelve switches, with four in each remainder group.

Each pattern picks three from one group, four ways, and one from another group, four ways.

That's sixteen per pattern, and there are three patterns. Sixteen times three is…

Forty-eight!

## Recap

Swap huge numbers for remainders, list the patterns that make a multiple of seven, then count each.

Next time you see powers of two, think one, two, four. Happy switching!
