# Subset Sums Divisible by Three | AMC 10-Style Level 5

## The question

Sort all subsets of one to twelve by remainder.

The three piles are NOT the same size.

Here's the question.

How many subsets of one through twelve, including the empty set, have a sum divisible by three?

Choice A: eighty-six. B: one thousand three hundred sixty-five.

Choice C: one thousand three hundred seventy-five. Choice D: one thousand three hundred seventy-six.

Choice E: one thousand four hundred fifty-six.

Hi, I'm Vantee.

A subset is any group of these numbers, from none at all to all twelve.

Each number is in or out, so there are two to the twelfth: four thousand ninety-six subsets.

We count the ones whose sum is a multiple of three. The empty set counts, with sum zero.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! Let's sort the numbers by their remainder when divided by three.

The multiples of three are three, six, nine and twelve.

One, four, seven and ten each leave remainder one.

Two, five, eight and eleven each leave remainder two. That's four numbers in each group.

Adding a multiple of three never changes a sum's remainder.

So each multiple of three can be in or out freely: two to the fourth, sixteen ways.

Now say we take x numbers with remainder one, and y numbers with remainder two.

Their remainders add up to x plus two y. That must be a multiple of three.

Subtract three y, which doesn't change the remainder. That leaves x minus y.

So x and y must be equal, or differ by exactly three.

That fits: a one and a two make three, and so do three ones together.

Let's fill a table. Two of four numbers can be picked six ways; three of four, four ways.

Equal amounts first. Zero and zero: one way. One and one: four times four, sixteen.

Two and two: six times six, thirty-six. Three and three: sixteen. Four and four: one.

Now the gaps of three. Zero and three: four ways. Three and zero: four more.

One and four: four ways. Four and one: four more.

That's seventy from equal amounts, plus sixteen from the gaps: eighty-six.

Each of those eighty-six goes with any of the sixteen free choices.

Sixteen times eighty-six is one thousand three hundred seventy-six. That's choice D!

## Solution 2: block by block

Here's another way: build the subsets three numbers at a time.

The first block is one, two, three. It has eight subsets.

Their sums are zero, one, two, three, three, four, five and six.

By remainder, that's four with remainder zero, two with one, and two with two.

Think of it as two of each remainder, plus two extra with remainder zero.

Two of each remainder send any subset twice into every pile, so that part stays fair.

The two extra zeros just copy the piles twice. So any lead doubles.

Every block, like four, five, six, has the same remainders, so it acts the same.

At the start, only the empty set exists, so the zero pile leads by one.

After block one, the lead is two. Then four, then eight, then sixteen.

Call each smaller pile n. Then three n plus sixteen is four thousand ninety-six.

So three n is four thousand eighty, and n is one thousand three hundred sixty.

Sixteen plus one thousand three hundred sixty makes one thousand three hundred seventy-six again!

When would you pick this one? When the numbers repeat in blocks of remainders.

## Common traps

Choice A, eighty-six, is what you'd get if you forgot the multiples of three.

They ride along for free, so eighty-six must still be multiplied by sixteen.

Choice B is what you'd get from four thousand ninety-six over three, rounded down.

But the piles aren't equal. The zero pile leads by sixteen.

Choice C leaves out the empty set. The question says it counts.

Choice E is too big. The other piles would hold one thousand three hundred twenty each.

That's a lead of one hundred thirty-six, not sixteen.

## Your turn: a variant

Your turn! How many subsets of one through nine have a sum divisible by three?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Three free multiples of three give two cubed, eight ways.

Equal amounts give one, nine, nine and one. Gaps of three give one and one. That's twenty-two.

Eight times twenty-two is one hundred seventy-six.

Block by block agrees: three blocks give a lead of eight, and one hundred seventy-six.

## Recap

Sort by remainder. Multiples of three ride for free, and the rest must cancel out.

Go sort some remainders. See you at the next one!
