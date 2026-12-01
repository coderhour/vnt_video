# Which Subsets Multiply to a Square? | AMC 10-Style Level 5

## The question

A million subsets of one to twenty. Do dozens multiply to a square, or thousands?

Today's AMC 10-style puzzle: how many non-empty subsets of one to twenty multiply to a perfect square?

Choice A, two thousand forty-seven. B, four thousand ninety-four. C, four thousand ninety-five.

D, four thousand ninety-six. Or E, eight thousand one hundred ninety-one.

Hi, I'm Vantee.

A subset is any group of numbers picked from one to twenty. Non-empty means at least one number.

Multiply the picked numbers. We want a perfect square, like thirty-six, which is six times six.

For example, two, three and six multiply to thirty-six. That group counts!

Even the group holding just the number one counts. One is one times one.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pick freely, then fix

Welcome back! First, when is a number a perfect square?

Split it into primes. Thirty-six is two times two, times three times three.

Every prime shows up an even number of times. That's the test for a perfect square.

So for each prime, give it a light that flips every time the prime shows up.

A product is a perfect square exactly when every light ends up off.

The primes up to twenty: two, three, five, seven, eleven, thirteen, seventeen and nineteen.

That's eight primes, so eight lights.

Here's the trick: each of those primes is also a number in our set.

Picking the number seven flips the seven light, and nothing else.

So the eight prime numbers work like fix-it buttons, one per light.

Now split one to twenty into two piles: the eight primes, and the other twelve numbers.

The other twelve: one, four, six, eight, nine, ten, twelve, fourteen, fifteen, sixteen, eighteen, twenty.

Pick any of those twelve you like. Say six and ten.

Six is two times three. Ten is two times five. The two light is off, but three and five are on.

Fix it: add the numbers three and five. Now six, ten, three and five multiply to nine hundred.

Nine hundred is thirty squared. Every light is off!

Each light has exactly one fix: press its prime, or don't.

Eleven, thirteen, seventeen and nineteen never get flipped by the twelve, so they always stay out.

So each pick from the twelve gives exactly one perfect-square subset, and every one comes this way.

Each of the twelve numbers is in or out. Two to the twelfth is four thousand ninety-six.

But picking nothing gives the empty set. The question says non-empty, so take it away.

Four thousand ninety-six minus one is four thousand ninety-five! Choice C.

So it's thousands, not dozens. Yet that's still under one percent of all the subsets.

## Solution 2: a fair share

Here's a second way. Every subset leaves the eight lights in some on-off pattern.

Each light is on or off, so there are two to the eighth, or two hundred fifty-six, patterns.

Counting the empty set, there are two to the twentieth subsets in all.

Putting the number two in or out flips only the two light.

That moves subsets one for one between two patterns, so those two patterns get equal counts.

The eight prime buttons reach every pattern, so all two hundred fifty-six get the same share.

Two to the twentieth, over two to the eighth, is two to the twelfth: four thousand ninety-six each.

Our pattern is all lights off. Drop the empty set: four thousand ninety-five again.

When would you pick this one? When the total is huge, and one-number flips reach every pattern.

## Common traps

Choice D, four thousand ninety-six, counts the empty set too. The question says non-empty.

Choice B, four thousand ninety-four, is what you'd get if you also threw out the group of just one.

But one is one times one, a perfect square. That group counts!

Choice A, two thousand forty-seven, is two to the eleventh, minus one.

That's what you'd get if you forgot the number one, leaving only eleven free numbers.

Choice E, eight thousand one hundred ninety-one, is two to the thirteenth, minus one.

You'd get that if a prime like nineteen joined the free pile. But only nineteen flips its light, so it stays out.

## Your turn: one to twelve

Your turn! Same question, but for one to twelve.

How many non-empty subsets of one to twelve multiply to a perfect square?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## One to twelve: the answer

The primes up to twelve: two, three, five, seven and eleven. That's five fix-it buttons.

That leaves seven free numbers: one, four, six, eight, nine, ten and twelve.

Two to the seventh is one hundred twenty-eight. Minus the empty set: one hundred twenty-seven!

## Recap

Here's the big idea.

A product is a perfect square when every prime shows up an even number of times.

When each prime is in the set, pick the rest freely and let the primes fix the lights.

Now go try the variant again without me!
