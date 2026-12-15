# More 2s Than 1s in Base 3: How Many? | AMC 10 Counting

## The question

A lock with seven dials: zero, one or two.

How many codes have more twos than ones?

Hi, I'm Vantee.

Today's AMC 10-style question: how many whole numbers n, from one to two thousand one hundred eighty-six,

have more digits two than digits one, when written in base three?

Choice A: eight hundred eighty-seven. Choice B: eight hundred ninety-seven. Choice C: nine hundred sixty-seven.

Choice D: one thousand ninety-three. Choice E: one thousand ninety-four.

In base three, the places are worth one, three, nine, twenty-seven, and so on. Every digit is zero, one or two.

Seventeen is nine, plus two threes, plus two. So it's written one, two, two. Two twos, one one: it counts!

Three to the seventh is two thousand one hundred eighty-seven. So two thousand one hundred eighty-six is seven twos.

Put zeros in front, and every number is a seven-dial code. Zeros are neither ones nor twos, so nothing changes.

That's our lock! Our goal: count the codes with more twos than ones.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: place the ones first

Welcome back! Let's sort the codes by how many ones they have.

Zero ones: every dial is zero or two. That's two to the seventh, one hundred twenty-eight codes.

Drop the all-zero code, which has no twos. That leaves one hundred twenty-seven.

One one: seven spots for it. The other six dials are zero or two, and need at least two twos.

Six dials make sixty-four codes. Remove all zeros, and the six codes with one two. That's fifty-seven.

Seven times fifty-seven is three hundred ninety-nine.

Two ones: seven times six spots, over two for the order. That's twenty-one ways.

The last five dials need three twos or more. Three twos: five times four times three, over six, is ten ways. Four: five. Five: one.

That's sixteen. Twenty-one times sixteen is three hundred thirty-six.

Three ones: seven times six times five, over six, since three ones can line up six ways. Thirty-five ways.

The last four dials must all be twos. So thirty-five codes.

Four ones or more? Only three dials are left, too few to beat them. None.

Add them: one hundred twenty-seven, three hundred ninety-nine, three hundred thirty-six and thirty-five.

The answer is eight hundred ninety-seven! That's choice B.

## Solution 2: the mirror swap

Here's a slicker way. Take any code and swap every one with a two.

One, two, two becomes two, one, one. More twos turns into more ones!

Swap again and you're back. So the codes pair up perfectly.

More-twos codes and more-ones codes are equally many. Only the ties have no partner.

There are two thousand one hundred eighty-seven codes. The all-zero code is a tie, so it's fine to include it.

So our answer is half of what's left after the ties.

Ties have the same number of ones and twos. All zeros is the first one.

One one and one two: seven spots for the one, then six for the two. Forty-two.

Two of each: twenty-one ways for the ones. Then the twos take two of five spots: five times four over two, ten ways.

Twenty-one times ten is two hundred ten.

Three of each: thirty-five ways for the ones. Then the twos take three of the last four spots: four ways. One hundred forty.

So the ties total one plus forty-two plus two hundred ten plus one hundred forty: three hundred ninety-three.

Two thousand one hundred eighty-seven minus three hundred ninety-three is one thousand seven hundred ninety-four.

Half of that is eight hundred ninety-seven. Same answer!

When would you pick this way? When a swap flips the question, and the ties are easy to count.

## Common traps

Choice D, one thousand ninety-three, is half of two thousand one hundred eighty-six. It forgets the ties.

Ties have no partner, so they must come out before you split in half.

Choice E, one thousand ninety-four, is half of two thousand one hundred eighty-seven, rounded up. Same slip.

Choice C, nine hundred sixty-seven, is what you'd get if you missed the ties with three ones and three twos.

Those one hundred forty codes stay in, and half of them, seventy, sneak into the answer.

Choice A, eight hundred eighty-seven, is just ten short. No single slip lands there.

## Your turn: five dials

Your turn! How many n from one to two hundred forty-two have more twos than ones in base three?

Hint: two hundred forty-two is five twos in base three.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Five dials: the answer

Five dials make two hundred forty-three codes.

Ties: one code with no ones or twos. Twenty with one of each, five times four.

Two of each: ten ways for the ones, then three ways to place the twos. Thirty.

That's fifty-one ties. Two hundred forty-three minus fifty-one is one hundred ninety-two.

Half of it: the answer is ninety-six!

## Recap

When a swap turns one side into the other, both sides are the same size.

So count the ties, take them out, and cut the rest in half.

Keep that pencil moving!
