# When Does 91 Divide n² + n + 1? | AMC 10 Number Theory

## The question

Nine squared plus nine plus one is ninety-one!

What else hits a multiple of ninety-one?

For how many integers n, from one to one thousand,

is n squared plus n plus one divisible by ninety-one?

Choice A: twenty. Choice B: twenty-two. Choice C: forty. Choice D: forty-four. Choice E: forty-eight.

Hi, I'm Vantee.

So we square n, add n, add one, and hope for a multiple of ninety-one. Let's call those n winners.

Nine gives ninety-one, so nine wins. One gives three, so one loses.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: One prime at a time

Let's split ninety-one into primes: seven times thirteen. Those are two different primes.

So n squared plus n plus one must be a multiple of seven AND a multiple of thirteen.

Start with seven. Write n as seven q plus a remainder r.

In n squared plus n plus one, every part with a q is a multiple of seven. So only r matters!

Test zero to six. r squared plus r plus one gives one, three, seven, thirteen, twenty-one, thirty-one, and forty-three.

Only seven and twenty-one are multiples of seven. So the remainder is two or four.

For thirteen, test zero to twelve. The same list keeps going, up to one hundred fifty-seven.

Only thirteen and ninety-one are multiples of thirteen. So that remainder is three or nine.

Now give every n a two-part code: its remainder by seven, then its remainder by thirteen.

Nine has the two-part code: two, then nine. Both parts pass!

How many codes are there? Seven times thirteen, so ninety-one codes.

Now look at the numbers from one to ninety-one. Could two of them share a code?

Then seven and thirteen would both divide their gap. So the gap is at least ninety-one. Too far!

So every code is used exactly once. Two times two is four winning codes, so four winners.

Adding ninety-one doesn't change the code. So every block of ninety-one has four winners.

Ten full blocks reach nine hundred ten. Ten times four is forty winners so far. But we're not done!

Ninety numbers are left over. That's a full block with just ONE number missing.

The missing number is one thousand one, which is eleven times ninety-one. Both its remainders are zero.

Zero isn't on either winning list. So the last piece still has all four winners!

Forty plus four is forty-four, choice D!

## Solution 2: Take away 91 first

Here's another way. Taking away ninety-one doesn't change whether ninety-one divides it.

We get n squared plus n minus ninety. And that factors: n minus nine, times n plus ten.

Seven is prime, so it must divide one of these two numbers. The same goes for thirteen.

In the first block, both could divide n minus nine. Then it's zero, so n is nine.

Or both could divide n plus ten. Then it's ninety-one, so n is eighty-one.

Otherwise, they split up. Notice that n plus ten is always nineteen more than n minus nine.

Say thirteen divides n plus ten. Take nineteen from each multiple of thirteen, and look for a multiple of seven.

Only twenty-six works, because it pairs with seven. So n is sixteen.

Or say thirteen divides n minus nine. This time, add nineteen to each multiple of thirteen.

Only sixty-five works, because it pairs with eighty-four. So n is seventy-four. That's all four!

Eleven blocks end at one thousand one. Eleven times four is forty-four winners.

The last winner is nine hundred ninety-one. So stopping at one thousand loses nobody. It matches!

Choose this way when you need to know exactly where each winner sits.

## Common traps

Choice A, twenty, is what you'd get with two winners per block AND only ten blocks.

Choice B, twenty-two, uses only one of the two remainders for thirteen. That halves the winners.

Choice C, forty, counts the ten full blocks and forgets the leftovers.

Choice E, forty-eight, is what you'd get with twelve blocks. But eleven blocks already pass one thousand.

## Your turn: a variant

Your turn! For how many integers n, from one to one hundred,

is n squared plus n plus one divisible by thirty-nine?

Pause the video, and don't forget the leftovers!

*(Pause and try it: 5 s countdown)*

Thirty-nine is three times thirteen. For the prime three, only the remainder one works.

For thirteen, it's still three or nine. One times two makes two winners in every block of thirty-nine.

Two full blocks reach seventy-eight, so that's four winners. Twenty-two numbers are left.

So check one to twenty-two. Three, nine, sixteen, and twenty-two pass the test for thirteen.

Only sixteen and twenty-two also leave one when we divide by three. Four plus two is six!

## Recap

When the primes are different, test one prime at a time, then multiply the choices.

Then count the full blocks, and ALWAYS check the leftovers.

Keep exploring!
