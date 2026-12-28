# Base 3, Only 0s and 1s: How Many? | AMC 10 Number Theory

## The question

Six places in base three, and no twos.

Is exactly a quarter divisible by four?

Here's the full question. Look at the positive integers less than seven hundred twenty-nine.

How many use only the digits zero and one in base three, and are divisible by four?

Hi, I'm Vantee.

Seven hundred twenty-nine is three to the sixth. So our numbers have at most six places.

Each place is worth three times the one to its right. With no twos, a place is zero or one: off or on.

Let's turn on the one and the twenty-seven.

One plus twenty-seven is twenty-eight, and that's four times seven. So it counts!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: keep a score

First, compare each place with the multiples of four. One is one extra, past zero.

Three is one short of four. Nine is one extra, past eight.

Why does it flip? Triple one extra, and you get three extra. That's one short of the next multiple.

Triple one short, and you get three short. That's one extra again!

So the signs take turns: plus, minus, plus, minus. Three plus places, three minus places.

Each one in a plus place scores plus one. Each one in a minus place scores minus one.

Take away multiples of four, and the score is left.

So a number is a multiple of four exactly when its score is.

Take one plus twenty-seven. Plus one, minus one: the score is zero, a multiple of four.

The highest score is three, and the lowest is minus three. In that range, only zero is a multiple of four.

Score zero means as many pluses as minuses.

None of each is just the number zero, so start with one of each.

Three plus places, times three minus places. That's nine.

Now two of each. To pick two plus places, leave one out: three ways. Same for the minus places!

Three pairs times three pairs is nine again!

Now three of each. That turns every place on, so there's only one way.

All six places add up to three hundred sixty-four, and that's four times ninety-one. One more number!

Nine plus nine plus one is nineteen. Choice C!

## Solution 2: the paint trick

Can we skip the cases? Let's try it with some paint!

Paint a plus place when it's on. Paint a minus place when it's OFF.

All zeros has three painted places: the three minus places.

A one in a plus place adds paint. A one in a minus place removes it. So painted is score plus three!

Score zero means exactly three painted places.

And any three painted places tell us exactly one number. So let's count the trios.

Pick three places in order: six times five times four. Each trio shows up six times, so twenty trios.

But one of those trios is all zeros. That's the number zero!

Zero isn't positive. Twenty minus one is nineteen. It matches!

Pick this way when the list of cases gets long.

## Common traps

Choice A, nine, is what you'd get if you stopped after one of each.

Choice B, fifteen, is a quarter of all sixty-four on and off patterns, minus one for the number zero.

But that's only a guess. The true count is more than a quarter. Was your guess right?

Choice D, twenty, counts the number zero. The question says positive!

Choice E, twenty-one, is nine plus nine plus three: what you'd get if three of each had three ways.

But there are only three places of each kind. So you take them all, in one way.

## Your turn: a variant

Your turn! Now we're in base nine, with four places.

Look below six thousand five hundred sixty-one. How many positive integers are divisible by TEN, using only zeros and ones in base nine?

Pause here, and find the signs first!

*(Pause and try it: 5 s countdown)*

Nine is one less than ten, so the signs take turns again: two plus places and two minus places.

The score goes from minus two to two. So only zero is a multiple of ten.

One of each: two times two is four. Two of each: every place is on, so just one way.

Four plus one is five! Or paint two of the four places: six ways, minus one for the number zero.

And look: all five numbers really do end in zero!

## Recap

When a base is one less than its divisor, the places take turns: plus one, minus one.

So divisibility becomes a balancing game. Check which scores work, and leave out the number zero!

Now go try the variant again without me!
