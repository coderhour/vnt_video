# Divisors of 360, None Dividing Another | AMC 10-Style Level 5

## The question

Seven divisors of three hundred sixty, and none divides another. Possible or not? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style puzzle is about the divisors of three hundred sixty.

What's the most of them you can choose, so that none of the chosen numbers divides another?

Is it four, five, six, seven, or eight?

A divisor goes into three hundred sixty evenly, like eight, or forty-five.

Choosing four and twelve together breaks the rule, because four divides twelve.

So we want the biggest team of divisors where no number goes into another.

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

So our team can use at most ONE number from each column.

Seven numbers in six columns? Two would share a column, like seven socks in six drawers.

So seven can never work. Six is the most we could hope for.

Can we really get six? Let's pick one number per column, carefully.

Three divides nine, so nine's pick must not be a multiple of three's pick.

For a number to divide another, it can't have more twos. So give the smaller odd numbers MORE twos.

One gets three twos: eight. Three and five get two twos: twelve and twenty.

Nine and fifteen get one two: eighteen and thirty. Forty-five gets none.

Check a pair, like twelve and thirty. Twelve has more twos, so it can't divide thirty.

So six divisors work, and seven can't. The answer is

Six!

## Solution 2: count the prime factors

Now a faster way to build a big team. Break three hundred sixty into primes.

It's two times two times two, times three times three, times five. That's six prime factors.

When twelve divides thirty-six, the bigger one has all the smaller one's prime factors, plus more.

So twelve and eighteen, both with three prime factors, can never divide each other.

Let's sort the divisors into layers by how many prime factors they have.

Layer zero is just one. Layer one holds the primes: two, three, and five.

Layer two holds five numbers: four, six, nine, ten, and fifteen.

Layer three holds six: eight, twelve, eighteen, twenty, thirty, and forty-five.

After that the layers get smaller: five, three, one. The middle layer is the biggest.

It's the same team of six we built in the grid!

When would you pick this way? It finds the team fast. The grid proves nobody beats it.

## Common traps

Choice A, four, is what you'd get by starting with eight, nine, and five.

You can add twelve, and then you're stuck. Stuck is not the same as the most!

Choice B, five, is what you'd get from layer two: four, six, nine, ten, and fifteen.

A good team, but layer three is one bigger.

Choice D, seven, is what you'd get by counting the layers, zero to six. Layers aren't team members!

Choice E, eight, could come from the eight divisors with no repeated prime. But two divides six!

And the grid rules out seven and eight together: six columns, one number each.

## Your turn: eight hundred forty

Your turn! Same question, new number: eight hundred forty.

What is the largest number of its divisors you can choose, so that none divides another?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Eight hundred forty: the answer

Eight hundred forty is eight times one hundred five, and one hundred five is odd.

One hundred five has eight divisors, so the grid has eight columns. At most eight.

Prime factors: two, two, two, three, five, seven. That's six again.

Layer three holds eight, twelve, twenty, twenty-eight, thirty, forty-two, seventy, and one hundred five.

That's eight numbers, so the answer is eight!

## Recap

Here's the big idea.

Same number of prime factors means no dividing, so the biggest layer makes a team.

And the doubling grid sets the limit: at most one number from each column.

You have got this!
