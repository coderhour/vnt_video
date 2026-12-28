# LCMs 24, 36, 72: How Many Triples? | AMC 10 Number Theory

## The question

Three hidden numbers, and three L C M clues.

One of them MUST be a multiple of eight. Guess which one!

Here's the AMC 10-style question. How many ordered triples of positive integers fit these clues?

The L C M of a and b is twenty-four. The L C M of b and c is thirty-six.

And the L C M of a and c is seventy-two.

Choice A: fifteen. Choice B: sixteen. Choice C: eighteen. Choice D: twenty. Choice E: twenty-four.

Hi, I'm Vantee.

The L C M is the least common multiple: the smallest number that both numbers divide.

We want every choice of a, b and c that makes all three clues true at once.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime by prime

Welcome back! Let's break each clue into primes.

Twenty-four has three twos and one three. Thirty-six has two twos and two threes.

Seventy-two has three twos and two threes. So twos and threes are the only primes we need.

For each prime, the L C M keeps the bigger count. So we can count one prime at a time.

Twos first. Which clue is the pickiest? Thirty-six! It has just two twos.

So b and c can each have at most two twos. Any more, and their L C M has too many twos.

But the twenty-four clue needs three twos in a or in b. It can't be b, so a must have them. a is locked!

Three twos make eight. So the multiple of eight is a. Did you guess it?

That also takes care of the twos in seventy-two.

Thirty-six still needs two twos inside b, or inside c. One in each is not enough!

If b has two of them, then c can have zero, one or two. That's three ways.

If b has only zero or one, then c must have two. Two more ways, so that's five in all.

Now the threes. Twenty-four is the picky one, with just one three. So a and b have at most one each.

Thirty-six needs two threes, and b can't have them. So c must have them. This time, c is locked!

Twenty-four still needs its one three: from a, from b, or from both. That's three ways.

Any choice for the twos goes with any choice for the threes. So we multiply.

Five times three is fifteen. The answer is choice A: fifteen!

Here's one of them: a is eight, b is twelve and c is nine. All three clues are true!

## Solution 2: a grid of numbers

Here's another way. Let's list the numbers themselves.

We know a divides twenty-four, and it's a multiple of eight. So a is eight or twenty-four.

And c divides thirty-six, with two threes, so it's a multiple of nine. That's nine, eighteen or thirty-six.

Last, b divides both twenty-four and thirty-six. So it divides twelve, and twelve has six divisors.

Let's make a grid. In each box, we count the values of b that work.

Every a here has three twos, and every c has two threes. So the seventy-two clue is always true.

Take a equals twenty-four and c equals thirty-six. Nothing is missing, so all six values of b work.

Now change a to eight. It has no three, so b must bring one: three, six or twelve. That's three values.

Back to a equals twenty-four. If c is nine or eighteen, b must bring two twos: four or twelve. Two values each.

With a equals eight and c nine or eighteen, b must bring two twos AND a three. Only twelve works.

The rows add up to five and ten. In total, fifteen again!

Pick the grid when the lists are short. When they get long, go prime by prime.

## Common traps

Choice C, eighteen, is what you'd get if you counted six ways for the twos, then three for the threes.

Pick b or c to have two twos, then let the other be anything. That counts the tie, two and two, twice.

Choice E, twenty-four, is what you'd get if you counted the tie twice for BOTH primes. Six times four.

Choice D, twenty, is five times four. It lets a and b BOTH have no three. But then their L C M has no three.

Choice B, sixteen, is what you'd get from two slips: no tie for the twos, and that same empty case for the threes.

## Your turn: a variant

Your turn! The L C M of a and b is one hundred eight. The L C M of b and c is seventy-two.

The L C M of a and c is two hundred sixteen. How many ordered triples are there now?

Pause here, and find out who is locked!

*(Pause and try it: 5 s countdown)*

One hundred eight has two twos and three threes. Seventy-two has three twos and two threes.

Two hundred sixteen has three twos and three threes.

For the twos, one hundred eight is the picky clue. So a and b have at most two each, and c is locked with three.

One hundred eight still needs two twos inside a, or inside b. That's the same five ways as before.

For the threes, seventy-two is the picky clue. So b and c have at most two each, and a is locked with three.

Seventy-two still needs two threes inside b, or inside c. Five ways again.

Five times five is twenty-five!

## Recap

Go prime by prime. If one clue has fewer of a prime, the number OUTSIDE that clue is locked.

Next, count the ways the other two can reach their clue, with the tie just once. Then multiply!

Keep that pencil moving!
