# Square vs Cube: How Many Prime Pairs? | AMC 10 Number Theory

## The question

Two primes, p and q, are hiding in this equation.

Which one is bigger? Guess now!

q squared minus q equals p cubed minus p.

How many ordered pairs of primes, p and q, make that true?

Your choices are zero, one, two, three, or four.

Hi, I'm Vantee.

Ordered pair means p goes first, and q goes second.

Both must be prime. A prime has exactly two factors: one and itself.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## First look: test small primes

Welcome back! Let's test small primes for p. Two cubed is eight, minus two is six.

Now q squared minus q must be six. Nine minus three is six, so q equals three works!

Next, let p equal three. Twenty-seven minus three is twenty-four.

But when q is five, we get twenty. When q is seven, we get forty-two. We jumped over it!

When p is five, we need one hundred twenty. But eleven gives one hundred ten, and thirteen gives one hundred fifty-six.

So we have one pair so far. But primes never run out, so we need a reason, not a longer list.

## Solution 1: put a cap on q

Let's factor both sides. On the left, take out q. That leaves q times q minus one.

On the right, take out p. That leaves p squared minus one, which is p minus one, times p plus one.

So the right side is three neighbors multiplied: p minus one, p, and p plus one.

Test it with our pair. Three times two is six, and one times two times three is six!

Here's the key. q divides the left side, so q divides the product of the three neighbors too.

Some numbers can split up to do that. Six divides three times four, but it doesn't divide three, and it doesn't divide four.

But a prime can't be split into smaller factors. So q must divide one whole neighbor.

And a divisor of a positive number is never bigger than that number. So q is at most p plus one.

If q is at most p plus one, then q minus one is at most p.

So the left side is at most p plus one, times p.

The right side has those same two factors. But it's also multiplied by p minus one!

When p is five, the left side is at most thirty. But the right side is thirty times four!

For the sides to be equal, p minus one can't be more than one. So p can't be more than two.

The only prime that small is two. And then q times q minus one is six, so q is three.

Just one pair: two and three. The answer is B, one!

## Solution 2: squeeze q

Remember our guess? Which prime is bigger? Let's check without testing any numbers.

If q were equal to p, the left side would be p times p minus one.

But the right side also has the factor p plus one. That makes it at least three times as big!

And a smaller q makes the left side even smaller. So q must be bigger than p!

From solution one, q is at most p plus one. But it's also bigger than p. So q IS p plus one!

Two primes, side by side! One of any two neighbors is even, and the only even prime is two.

Its neighbors are one and three, and one isn't prime. So it's two and three, the pair that worked!

When would you pick this one? When you can trap a number from both sides, until one spot is left.

## Common traps

Choice A, zero, is what you'd get if you crossed out p equals two with all the other primes.

Choice C, two, is what you'd get if you also counted one and one. It fits, but one is not a prime.

Choice D, three, is what you'd get if you added six and fifteen too. Both sides are two hundred ten!

But fifteen isn't prime, so it can split up: a three from the six, and a five from the five. It jumps over our cap!

Choice E, four, is what you'd get if you even let in one and zero. Zero isn't a prime either.

## Your turn: a variant

Your turn! This time, six times the quantity q squared minus q equals p cubed minus p.

Find every pair of primes, p and q, that makes it true.

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

The right side is the same three neighbors, so the cap still works: q is at most p plus one.

So the left side is at most six times p plus one, times p. That means p minus one is at most six.

Then p is at most seven. Only four primes to test: two, three, five, and seven!

Divide each right side by six. We get one, four, twenty, and fifty-six. Those must equal q times q minus one.

One and four don't work. When q is two we get two, and when q is three we jump to six.

Fifty-six is eight times seven. So close, but eight is not a prime!

And twenty is five times four, so q is five. The only pair is five and five. Yes, they can match!

## Recap

When a prime divides a product, it must divide one of the factors. That puts a cap on its size.

Compare the cap with the other side, and an endless list can shrink to just a few cases.

You have got this!
