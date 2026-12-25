# Nine Numbers in a Circle: It's Not 18!

## The question

The tempting answer is eighteen. It's wrong!

The trap is hiding in this circle.

We have nine real numbers. Each one is between zero and two, inclusive.

Multiply each number by two minus the next number.

After the ninth number comes the first one again. That's why we draw a circle.

Add all nine products. What is the largest possible total?

Hi, I'm Vantee.

Real numbers can be fractions too, like one and a half.

If the next number is one, that product is one and a half times one.

Post your answer in the comments, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: slide to the ends

Nine moving numbers are a lot. So let's move just one, and freeze the other eight.

Call it x. It shows up in only two products: its own, and the one before it.

Say the number before it is one, and the number after it is one half.

Those two products add up to two plus half of x. The graph is a straight line.

With other neighbors, the line may tilt down or lie flat. But it's always straight.

And a straight line is never higher in the middle than at both ends.

So slide x to the better end, zero or two. The total never goes down.

Do that for all nine, one at a time. Now every number is zero or two!

Now each product has just four cases.

Two followed by zero gives two times two. That's four.

The other three cases all give zero.

So let's count the spots where a two is followed by a zero. Call each one a drop.

Each drop uses two numbers: a two, and the zero right after it.

Two drops can't share a number. It would have to be both two and zero.

Nine numbers make four pairs, with one left over. So there are at most four drops.

Can we get four? Yes! Two, zero, four times around, and one extra zero.

Four drops, worth four each. The answer is sixteen!

## Solution 2: flip nine coins

Here's a surprising way. Turn each number into a weighted coin.

A two always lands heads. A zero always lands tails. A one is a fair coin.

In general, the chance of heads is the number over two.

The chance of tails is two minus the number, all over two.

Take two neighbors. What's the chance of heads, then tails? Multiply the two chances.

That's exactly our product, divided by four!

Add the chances for all nine spots. That's the average number of drops per round.

So our total is four times the average number of drops.

Now flip all nine coins. Each heads to tails switch needs a tails to heads switch later on.

So switches come in pairs. Nine gaps have room for four pairs at most.

If every round has at most four drops, the average can't beat four.

Four times four is sixteen again! And no sliding this time.

When would you pick this one? When the pieces of a sum look like chances.

## Common traps

Choice D, eighteen, comes from two, zero, two, zero, all the way around.

That needs four and a half drops. But nine is odd, so two equal numbers must meet.

Choice E, twenty, rounds that up to five drops. You'd need ten numbers.

Choice A, nine, makes every number one. Each product is one times one.

Slide any one of those ones, and the total stays nine. It's flat, but it's not the top.

Choice B, twelve, is what you'd get with three drops, like two, zero, zero, three times.

## Your turn: a variant

Your turn! Now seven real numbers, each between zero and three.

Multiply each one by three minus the next, around the circle.

What is the largest possible total?

Pause here, and use the same idea!

*(Pause and try it: 5 s countdown)*

Slide each number to an end: zero or three.

Three followed by zero gives three times three. That's nine. Everything else gives zero.

Seven numbers make three pairs, with one left over. So there are at most three drops.

Three drops, worth nine each. The answer is twenty-seven!

## Recap

If each number, moved alone, gives a straight line, you only need to test the ends.

Then count what fits around the circle.

Keep exploring!
