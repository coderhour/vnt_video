# Ban the 2s in Base 3: Divisible by 4? | AMC 10 Number Theory

## The question

Take seven places in base three, and ban the digit two.

Is exactly a quarter divisible by four? Guess now!

Here's the full question. Look at the positive integers less than two thousand one hundred eighty-seven.

How many are divisible by four and have no digit two in base three?

Hi, I'm Vantee.

Two thousand one hundred eighty-seven is three to the seventh. So our numbers have at most seven places.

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

So the signs take turns: plus, minus, plus, minus. Four plus places, three minus places.

Each one in a plus place scores plus one. Each one in a minus place scores minus one.

Take away multiples of four, and the score is left. So it's a multiple of four exactly when its score is.

Take one plus twenty-seven. Plus one, minus one: the score is zero, a multiple of four.

The highest score is four, and the lowest is minus three. In that range, only zero and four work.

Score zero means as many pluses as minuses. None of each is just the number zero, so start with one of each.

Four plus places, times three minus places. That's twelve.

Now two of each. There are six pairs of plus places and three pairs of minus places. Eighteen!

Now three of each. Leave out one plus place: four ways. Use every minus place: one way. That's four.

Don't stop yet! Score four works too: all four plus places, and no minus places.

One plus nine plus eighty-one plus seven hundred twenty-nine is eight hundred twenty.

That's four times two hundred five. One more number!

Twelve plus eighteen plus four plus one is thirty-five. Choice C!

## Solution 2: the paint trick

Thirty-five is also the number of ways to pick three things from seven. Is that luck? Let's see!

Paint a plus place when it's on. Paint a minus place when it's OFF.

All zeros has three painted places: the three minus places.

A one in a plus place adds paint. A one in a minus place removes it. So painted is score plus three!

Score zero means three painted places. Score four means all seven.

And any three painted places tell us exactly one number. So let's count the trios.

Pick three places in order: seven times six times five. Each trio shows up six times, so thirty-five trios.

Painting all seven is one more, so thirty-six. But one of those trios is all zeros. That's the number zero!

Zero isn't positive. Thirty-six minus one is thirty-five. It matches!

Pick this way when the list of cases gets long.

## Common traps

Choice A, thirty-two, is a quarter of all one hundred twenty-eight on and off patterns. But that's only a guess.

The true count is a little more than a quarter. Was your guess right?

Choice B, thirty-four, stops at score zero. It misses eight hundred twenty.

Choice D, thirty-six, counts the number zero. The question says positive!

Choice E, sixty-four, is what you'd get if you counted every even number on the list, and zero too.

One plus nine is ten, which is even. But ten isn't a multiple of four!

## Your turn: a variant

Your turn! Now we're in base four, with five places.

How many positive integers less than one thousand twenty-four are divisible by FIVE, and use only zeros and ones in base four?

Pause here, and find the signs first!

*(Pause and try it: 5 s countdown)*

Four is one less than five, so the signs take turns again: three plus places and two minus places.

The score goes from minus two to three. So this time only zero is a multiple of five.

One of each: three times two is six. Two of each: three pairs times one pair is three.

Six plus three is nine! Or paint two of the five places: ten ways, minus one for the number zero.

## Recap

When a base is one less than its divisor, the places take turns: plus one, minus one.

So a divisibility question becomes a balancing game. Then check for zero, and for the biggest score!

Keep exploring!
