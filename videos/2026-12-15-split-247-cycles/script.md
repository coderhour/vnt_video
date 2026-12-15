# When Does 247 Divide 7^n + 2^n? | AMC 10-Style Level 5

## The question

Two hundred forty-seven kids share seven to the n plus two to the n stickers.

When is none left over?

For how many whole numbers n from one to five hundred is seven to the n plus two to the n divisible by two hundred forty-seven?

Choice A: twenty-eight. B: twenty-nine. C: forty-two. D: fifty-five. E: eighty-three.

Hi, I'm Vantee.

Seven to the five hundredth has over four hundred digits. No calculator can help.

So we never compute these numbers. We only track their remainders.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: remainder tables

First, break two hundred forty-seven apart. It's thirteen times nineteen.

Both are prime. So the sum must be divisible by thirteen AND by nineteen.

For each prime, build a remainder table. Multiply by the base, then take the remainder again.

Seven times seven is forty-nine. Divide by thirteen, and ten is left over.

Next, ten times seven is seventy, which leaves five.

Here are both rows for thirteen: seven to the n on top, two to the n below.

Both rows reach one at n equals twelve, so they repeat every twelve steps.

Each remainder is at most twelve. So the pair must add up to exactly thirteen.

At n equals three: five plus eight is thirteen. Yes!

At n equals nine: eight plus five is thirteen. Yes again!

No other column works. So n leaves remainder three or nine, when divided by twelve.

In other words, n must be an odd multiple of three.

Now nineteen. Seven's remainders are short: seven, eleven, one, then repeat.

The powers of two need eighteen steps before the remainder reaches one.

This time each pair must add up to exactly nineteen.

Scan the columns. Only n equals nine works: one plus eighteen is nineteen.

Both rows repeat every eighteen steps. So n is nine more than a multiple of eighteen.

Does that pass the thirteen test too? Nine, twenty-seven, forty-five: all odd multiples of three.

Adding eighteen keeps a number odd, and keeps it a multiple of three. So yes, always.

So we count nine, twenty-seven, forty-five, and so on, up to five hundred.

The last one is four hundred ninety-five. The next, five hundred thirteen, is too big.

From nine to four hundred ninety-five is twenty-seven jumps of eighteen.

Twenty-seven jumps means twenty-eight numbers. The answer is A, twenty-eight!

## Solution 2: the power shortcut

Now a faster way, with fewer columns. Hunt for small powers that land next to a multiple.

Start with thirteen. Seven times two is fourteen, just one more than thirteen.

Multiply our sum by two to the n. We get fourteen to the n plus four to the n.

Two to the n shares no factor with thirteen, so this can't change our answer.

Fourteen to the n leaves one. So four to the n must leave twelve, one less than thirteen.

Four cubed is sixty-four, one less than sixty-five. So n equals three works.

Four's remainders run four, three, twelve, nine, ten, one, then repeat.

So twelve shows up at n equals three, nine, fifteen: odd multiples of three.

Now nineteen. Seven cubed is three hundred forty-three: eighteen nineteens plus one.

Our n is a multiple of three, so seven to the n leaves remainder one.

So two to the n must leave eighteen, one less than nineteen.

Two to the ninth is five hundred twelve, one less than five hundred thirteen, which is twenty-seven nineteens.

The other multiples of three up to eighteen leave eight, seven, eleven, twelve and one. Only nine works.

Two to the eighteenth leaves one, so the pattern repeats every eighteen.

Same list as before, so the answer is twenty-eight again!

When would you pick this one? When a small power lands right next to a multiple of the prime.

## Common traps

Choice B, twenty-nine, is what you'd get if you counted five hundred thirteen. That's past five hundred.

Choice C, forty-two, comes from jumps of twelve: three, fifteen, twenty-seven, and so on. But fifteen fails the nineteen test.

Choice D, fifty-five, counts every multiple of nine. But eighteen fails: by nineteen, it leaves one plus one, just two.

Choice E, eighty-three, counts all odd multiples of three. That passes thirteen, but forgets nineteen.

## Your turn: a variant

Your turn! For how many n from one to one hundred is three to the n plus two to the n divisible by thirty-five?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Thirty-five is five times seven. By five, the pair sums run five, eight, five, two. So n is odd.

By seven, only n equals three in each cycle of six works: six plus one is seven.

Three, nine, fifteen, and so on are all odd, so the five test passes too.

From three to ninety-nine is sixteen jumps of six. The answer is seventeen!

## Recap

The big idea: split the divisor into primes, and track remainders, not giant numbers.

Each prime gives a repeating cycle. Match the cycles, then count the list carefully.

See you at the next one!
