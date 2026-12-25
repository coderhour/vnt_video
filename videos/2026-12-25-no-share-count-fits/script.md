# When Does φ(n) Divide n? Count Them | AMC 10 Number Theory

## The question

Thirty-one or ninety: which shares no factor with MORE of the numbers below it?

Take a guess now!

Here's today's AMC 10-style question.

Phi of n counts the numbers from one to n that have no common factor with n, other than one.

For how many whole numbers n, from one to one hundred, does phi of n divide n?

Choice A: fifteen. B: sixteen. C: seventeen. D: twenty. E: twenty-five.

Hi, I'm Vantee.

Let's call those numbers the strangers of n.

Twelve has four strangers: one, five, seven and eleven. So phi of twelve is four.

Four goes into twelve evenly, so twelve counts. We want every number n like that.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: flip the fractions

Let's count strangers the fast way. Twelve is two times two times three.

Strike out the multiples of two. Half of the twelve numbers stay.

From those six, strike out the multiples of three: three and nine. Two thirds stay: four strangers!

Why a third again? Half of the multiples of three left with the evens, just like everyone else.

Each new prime that divides n strikes one in every p numbers still standing.

And the second two in twelve strikes nobody new. So what matters is WHICH primes are in n.

Back to our guess. Thirty-one is prime, so it strikes only itself. Thirty strangers!

Ninety has the primes two, three and five. Keep one over two, then two over three, then four over five.

That leaves only twenty-four strangers. Little thirty-one wins!

Now, phi of n divides n when n over phi of n is a whole number.

Phi of n is n times those fractions. So when we divide, n cancels, and every fraction flips.

Two gives two over one. Three gives three over two, and so on.

Twelve gives two over one times three over two. That's three, a whole number!

Every odd prime p sits over p minus one. That's even, so it puts a factor of two on the bottom.

To cancel those twos, we need twos on top. But the top is different primes, so it has at most ONE two.

So there's room for at most one odd prime, and only if two is there to help.

That leaves no primes, only two, or two with one odd prime p.

No primes gives one, and two alone gives two. Both are whole!

With two and p, we get two p over p minus one.

Neighbors like p and p minus one share no factor except one. So p minus one must divide two.

It's even, so it has to be two. Then p is three, and six over two is three. Whole again!

So n is one, or only twos, or twos AND threes. Let's list them.

The number one is its own only stranger. Phi of one is one, so it works.

Only twos: two, four, eight, sixteen, thirty-two and sixty-four. That's six numbers.

With both, n is six times a number up to sixteen that has no primes except two and three.

Six, twelve, eighteen, twenty-four, thirty-six, forty-eight, fifty-four, seventy-two and ninety-six. That's nine.

One plus six plus nine is sixteen. The answer is B!

## Solution 2: squeeze the ratio

Here's another way. If k is a stranger of n, then n minus k is one too. Strangers come in pairs!

Past two, no stranger is its own partner. So phi of n is even, and it can only divide an even n.

An even n loses at least half its numbers, so n over phi of n is at least two.

How big can it get? Two, three, five and seven multiply to two hundred ten, so n has at most three primes.

The biggest comes from two, three and five: fifteen over four. That's less than four!

So a whole ratio is two or three. Two means only the prime two. Three needs three over two from the odd primes.

The prime three does that alone. Without it, the best is five and seven: thirty-five over twenty-four. Too small!

Same sixteen numbers! Pick this way when n has a limit, so few ratios are possible.

## Common traps

Choice A, fifteen, is what you'd get if you forgot n equals one.

Choice C, seventeen, is what you'd get if you counted n equals one twice.

Choice D, twenty, lets in three, nine, twenty-seven and eighty-one. But phi of three is two, and two doesn't divide three.

Choice E, twenty-five, is what you'd get if the prime five could join in. But phi of ten is four, and four doesn't divide ten.

## Your turn: a variant

Your turn! For how many whole numbers n, from one hundred one to two hundred, does phi of n divide n?

Pause the video and make your list!

*(Pause and try it: 5 s countdown)*

Only twos: just one hundred twenty-eight.

Twos and threes: one hundred eight, one hundred forty-four, one hundred sixty-two and one hundred ninety-two.

One plus four makes five numbers!

## Recap

The big idea: write n over phi of n as one fraction for each prime.

Each odd prime puts a two on the bottom, and the top has at most one two to cancel it.

You have got this!
