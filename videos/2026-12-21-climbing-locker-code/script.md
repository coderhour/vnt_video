# Lost Code: Increasing Digits, 3 Divides It | AMC 8 Counting

## The question

Grant forgot his four-digit padlock code. It climbs, and three divides it.

Hi, I'm Vantee.

How many four-digit numbers have digits that strictly increase from left to right,

and are multiples of three?

Thirty-six, thirty-nine, forty-two, forty-five, or one hundred twenty-six?

Each digit beats the one before, so none repeat.

Zero is out too: being smallest, it would have to go first.

The test for three: a number is a multiple of three exactly when its digit sum is.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! Say Grant's code uses seven, two, nine and four. In what order must they go?

Just one: two four seven nine. So each set of four digits makes exactly one number.

Nine digits, choose four: one hundred twenty-six sets in all. Which ones pass the test?

Here's the key. Sort the digits by remainder: how much is left after taking out threes.

Remainder zero: three, six, nine. Remainder one: one, four, seven.

Remainder two: two, five, eight. Three digits in every group.

Only the remainders matter now. They must add up to a multiple of three.

Go by how many digits come from the zero group. All three? The fourth adds one or two. Fail!

Two from the zero group: the other two are a one and a two. One plus two is three. Works!

Two ones would make two, and two twos would make four. Those fail.

One from the zero group: three ones make three, three twos make six. Mixing them fails.

None from the zero group: two ones and two twos make six. Works!

Three of one kind and one of the other makes five or seven. Fail.

Four mixes work. Now count. Two from the zero group: three ways to pick them.

Then a one and a two: three times three times three, twenty-seven sets.

One from the zero group with all three ones: three sets. With all three twos: three more.

Two of the three ones and two of the three twos: three times three, nine sets.

Twenty-seven plus three plus three plus nine. The answer is

Forty-two! Choice C.

## Solution 2: the bump trick

No table this time. Put one to nine on a circle, and bump every digit one step forward.

Eight becomes nine, and nine wraps around to one. Every digit's remainder goes up by one.

With four digits, the total's remainder goes up by four, the same as up by one.

One three five eight adds to seventeen, remainder two. Bump it: two four six nine, twenty-one!

It's a perfect one-to-one swap: remainder zero to one, one to two, and two back to zero.

So the three kinds come in equal shares. A third of one hundred twenty-six: forty-two again!

When would you pick this? When the number of digits isn't a multiple of three.

## Common traps

Choice A, thirty-six, is what you'd get if you dropped the three-ones and three-twos mixes.

Choice B, thirty-nine, leaves out the three sets with all three twos and a multiple of three.

Choice D, forty-five, is what you'd get if you let one, four, seven take any fourth digit.

One plus four plus seven is twelve, but add a two and you get fourteen. No good!

Choice E, one hundred twenty-six, counts every climbing number and skips the test for three.

## Your turn

Your turn! How many three-digit numbers with strictly increasing digits are multiples of three?

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

Same groups. All three from one group works: three six nine, one four seven, two five eight.

One from each group works too: three times three times three, twenty-seven sets.

Any other mix fails. Twenty-seven plus three. The answer is

Thirty!

No bump trick here: three digits push the remainder up three, right back where it started.

## Recap

So Grant has forty-two codes to try. Sort digits by remainder, then count the mixes that work.

Try the bump trick on five climbing digits tonight, and tell me what you find!
