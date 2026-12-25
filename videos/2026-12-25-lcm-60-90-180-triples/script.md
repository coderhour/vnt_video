# 3 Hidden Numbers, 3 LCM Clues | AMC 10 Number Theory

## The question

Three hidden numbers, and three L C M clues.

One of them MUST be a multiple of four. Guess which one!

Here's the AMC 10-style question. How many ordered triples of positive integers fit these clues?

The L C M of a and b is sixty. The L C M of b and c is ninety.

And the L C M of c and a is one hundred eighty.

Choice A: twenty-seven. Choice B: thirty-six. Choice C: forty-eight. Choice D: sixty-four. Choice E: eighty-one.

Hi, I'm Vantee.

The L C M is the least common multiple: the smallest number that both numbers divide.

We want every choice of a, b and c that makes all three clues true at once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime by prime

Welcome back! Let's break each clue into primes.

Sixty has two twos, one three and one five. Ninety has one two, two threes and one five.

One hundred eighty has two twos, two threes and one five.

For each prime, the L C M keeps the bigger count. So we can count one prime at a time.

Twos first. Which clue is the pickiest? Ninety! It has just one two.

So b and c can each have at most one two. Any more, and their L C M has too many twos.

But the sixty clue needs two twos in a or in b. It can't be b, so a must have them. a is locked!

Two twos make four. So the multiple of four is a. Did you guess it?

That also takes care of the twos in one hundred eighty.

Ninety still needs its one two: from b, from c, or from both. That's three ways.

Now the threes. Sixty is the picky one, with just one three. So a and b have at most one each.

Ninety needs two threes, and b can't have them. So c must have them. This time, c is locked!

Sixty still needs its one three: from a, from b, or from both. Three ways again.

The fives are different. All three clues have exactly one five, so nobody is locked.

Could two numbers both be missing a five? No! Then their L C M would have no five.

So either nobody is missing a five, or exactly one is: a, b or c. One plus three is four ways.

Any choice for the twos goes with any choice for the threes, and any for the fives. So we multiply.

Three times three times four is thirty-six. The answer is choice B: thirty-six!

Here's one of them: a is twelve, b is thirty and c is forty-five. All three clues are true!

## Solution 2: a grid of numbers

Here's another way. Let's list the numbers themselves.

We know a divides sixty, and it's a multiple of four. So a is four, twelve, twenty or sixty.

And c divides ninety, with two threes, so it's a multiple of nine. That's nine, eighteen, forty-five or ninety.

Last, b divides both sixty and ninety. So it divides thirty, and thirty has eight divisors.

Let's make a grid. In each box, we count the values of b that work.

Take a equals sixty and c equals ninety. Nothing is missing, so all eight values of b work.

Now change a to twenty. It has no three, so b must bring one. Only half of the values do: four.

Each prime that b is forced to bring cuts the count in half again.

But if a and c BOTH have no five, then b can't fix their clue. Those four boxes are zero.

The rows add up to three, six, nine and eighteen. In total, thirty-six again!

Pick the grid when the lists are short. When they get long, go prime by prime.

## Common traps

Choice A, twenty-seven, is three times three times three. It forgets that all three numbers can have a five.

Choice C, forty-eight, is what you'd get if one locked prime got four ways instead of three.

Choice D, sixty-four, gives EVERY prime four ways. But only the fives match in all three clues.

Choice E, eighty-one, is what you'd get from sixty as two, two, three, five, with three ways for each factor.

But both twos belong to ONE prime. We count each prime once.

## Your turn: a variant

Your turn! The L C M of a and b is thirty-six. The L C M of b and c is twelve.

The L C M of c and a is thirty-six. How many ordered triples are there now?

Pause here, and find out who is locked!

*(Pause and try it: 5 s countdown)*

Thirty-six has two twos and two threes. Twelve has two twos and one three.

For the threes, twelve is the picky clue. So b and c have at most one each, and a is locked with two.

Twelve still needs its one three: from b, from c, or from both. Three ways.

The twos match in all three clues. So at most one number can have fewer than two twos.

Nobody falls short: one way. Or one does: three choices of who, with no twos or just one. That's six more.

One plus six makes seven ways in all. Then three times seven makes twenty-one!

## Recap

Go prime by prime. If one clue has fewer of a prime, the number OUTSIDE that clue is locked.

If all three clues match, at most one number can fall short. Count each prime, then multiply!

You have got this!
