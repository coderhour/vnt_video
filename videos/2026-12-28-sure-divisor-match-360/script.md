# How Long Can You Dodge? Divisors of 360 | AMC 10-Style Level 5

## The question

Keep picking divisors of three hundred sixty. How soon MUST one divide another? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle is about the divisors of three hundred sixty.

What's the fewest you must choose to be sure that one chosen divisor divides another?

Is it five, six, seven, twelve, or thirteen?

A divisor goes into three hundred sixty evenly, like eight, or forty-five.

Let's call two numbers a match if one divides the other, like four and twelve.

You could get a match in two picks. But to be SURE, we plan for the unluckiest picks.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the doubling grid

Welcome back! Our strategy: organize all the divisors in a grid.

Three hundred sixty is eight times forty-five. Eight is three twos, and forty-five is odd.

So every divisor is an odd divisor of forty-five, times some twos.

Forty-five has six divisors: one, three, five, nine, fifteen, and forty-five. They become the labels of six columns.

Each column doubles as it goes up: times one, two, four, or eight.

Six columns, four rows. That's all twenty-four divisors, each exactly once.

Look at one column: three, six, twelve, twenty-four.

Going up, each number is a multiple of the ones below, so the smaller one divides the bigger one.

So any two numbers from the same column are a match.

Seven numbers in six columns? Two would share a column, like seven socks in six drawers.

So seven picks always make a match. But could fewer picks be enough?

Let's try to dodge a match with six picks, one number per column.

Three divides nine, so nine's pick must not be a multiple of three's pick.

For a number to divide another, it can't have more twos. So give the smaller odd numbers MORE twos.

One gets three twos: eight. Three and five get two twos: twelve and twenty.

Nine and fifteen get one two: eighteen and thirty. Forty-five gets none.

Check a pair, like twelve and thirty. Twelve has more twos, so it can't divide thirty.

The other pairs check out too. Six picks can dodge, but the next pick can't. The answer is

Seven!

## Solution 2: count the prime factors

Now a faster way to find the unluckiest picks. Break three hundred sixty into primes.

It's two times two times two, times three times three, times five. That's six prime factors.

When twelve divides thirty-six, the bigger one has all the smaller one's prime factors, plus more.

So twelve and eighteen, both with three prime factors, can never divide each other.

Let's sort the divisors into layers by how many prime factors they have.

Layer zero is just one. Layer one holds the primes: two, three, and five.

Layer two holds five numbers: four, six, nine, ten, and fifteen.

Layer three holds six: eight, twelve, eighteen, twenty, thirty, and forty-five.

After that the layers get smaller: five, three, one. The middle layer is the biggest.

It's the same six we picked in the grid! Add one more pick, and that's seven.

When would you pick this way? It finds the dodge fast. The grid proves nobody can dodge longer.

## Common traps

Choice A, five, is what you'd get by picking eight, nine, five, and twelve.

Now you're stuck, so four plus one is five. But stuck is not the same as the longest dodge!

Choice B, six, is what you'd get by forgetting the last step. Six picks can still dodge a match.

Choice D, twelve, is what you'd get by cutting every column into two matching pairs. That's twelve pairs.

Choice E, thirteen, adds one more pick. That does make a match sure, but it isn't the fewest.

Whole columns are bigger groups than pairs, so seven picks are already enough.

## Your turn: sixty

Your turn! Same question, new number: sixty.

What's the fewest divisors of sixty you must choose to be sure that one divides another?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Sixty: the answer

Sixty is four times fifteen, and fifteen is odd.

Fifteen has four divisors: one, three, five, and fifteen. So the grid has four columns.

Sixty is two times two times three times five. That's four prime factors, so the middle is layer two.

Layer two holds four, six, ten, and fifteen. That's four picks with no match.

One more pick must share a column, so the answer is five!

## Recap

Here's the big idea.

To be sure, find the longest dodge, then add one more pick.

The biggest layer gives the dodge, and the columns prove it can't go any longer.

See you at the next one!
