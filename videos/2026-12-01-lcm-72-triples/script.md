# Every Pair LCM 72: How Many Triples? | AMC 10 Number Theory

## The question

Thirty-five pairs have L C M seventy-two.

Triples where every pair works: more or fewer?

How many ordered triples a, b, c of positive integers satisfy

The L C M of a and b, the L C M of b and c, and the L C M of c and a all equal seventy-two?

Hi, I'm Vantee.

So we pick three numbers and check all three pairs. Each L C M must be exactly seventy-two.

Order matters. Seventy-two, eight, nine is one triple. Eight, seventy-two, nine is another.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime by prime

Let's split seventy-two into primes. It's two cubed times three squared.

Each number divides its pair's L C M, so each one divides seventy-two.

The L C M keeps the bigger power of each prime.

So every pair needs someone with three twos, and someone with two threes.

An L C M handles each prime on its own. So let's count twos and threes separately, then multiply.

Twos first. Give each number a score: how many twos it has, from zero to three.

Every pair needs a score of three. Could two scores be below three?

No! That pair has no three, so its L C M has too few twos.

So at most one score can be below three.

All three on top is one way.

Or one is below: pick which one, three ways, and its score, zero, one or two. That's nine.

One plus nine: ten ways for the twos.

Threes work the same way, with scores from zero to two.

All on top: one way. One below: three spots times two scores, six ways.

One plus six: seven ways for the threes.

Every pattern of twos pairs with every pattern of threes.

For example, take twos scores three, three, zero, and threes scores two, zero, two.

Together they build seventy-two, eight and nine.

Ten times seven is seventy. The answer is seventy!

## Solution 2: someone must be 72

Here's another way. Let's look at the numbers themselves.

Any divisor of seventy-two below seventy-two is missing something.

It lacks the full eight, or the full nine. With both, it would be a multiple of seventy-two.

Suppose none of a, b, c is seventy-two. Each one misses an eight or a nine.

Three numbers, but only two things to miss. So two of them miss the same thing.

Then that pair's L C M misses it too. So someone MUST be seventy-two!

Case one: all three are seventy-two. That's one triple.

Case two: exactly two are seventy-two. Every pair includes a seventy-two, so the third can be any of the other eleven divisors.

It can sit in three spots, so three times eleven is thirty-three.

Case three: exactly one is seventy-two. The other two must cover the eight and the nine.

One has the eight but not the nine: eight or twenty-four.

The other has the nine but not the eight: nine, eighteen or thirty-six.

That's two times three, six pairs, and two orders each. Twelve.

The seventy-two can sit in three spots. Three times twelve is thirty-six.

One plus thirty-three plus thirty-six is seventy. Same answer!

When would you pick this one? When the L C M has just two primes, like here.

With three primes, three numbers could each miss a different one. Then go prime by prime.

## Common traps

Choice A, fifty-four, is what you'd get if you forget the all-on-top case. Nine times six.

Choice B, sixty-three, is what you'd get if you forget it for the twos only. Nine times seven.

Choice E, one hundred eight: pick the pair on top, three ways, then let the third score be anything.

That counts all-on-top three times, once for each pair. Twelve times nine is one hundred eight.

Choice D, eighty-four, is that same overcount for the twos only. Twelve times seven.

## Your turn: a variant

Your turn! Now every pair must have L C M one hundred.

How many ordered triples? Here, one hundred is two squared times five squared.

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

For twos, scores go from zero to two. All on top, one way. One below, three times two, six. Seven.

Fives work exactly the same way: seven ways.

Seven times seven is forty-nine!

Check it the other way: one plus twenty-four plus twenty-four. Forty-nine again!

## Recap

Here's the big idea. For each prime, at least two of the three numbers must reach the top power.

Count each prime's patterns, one plus three times the top power, then multiply.

You have got this!
