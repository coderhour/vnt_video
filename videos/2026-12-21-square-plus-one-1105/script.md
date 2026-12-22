# n²+1 Divisible by 1105: Smallest n? | AMC 10 Number Theory

## The question

Fewer than one in a hundred numbers passes this test.

Let's find the smallest one that does.

What is the smallest positive integer n such that n squared plus one is divisible by eleven hundred five?

Here, eleven hundred five is five times thirteen times seventeen.

Choice A: eight. B: eighteen. C: thirty-four. D: forty-seven. E: fifty-seven.

Hi, I'm Vantee.

So we square n, add one, and want a multiple of eleven hundred five.

We want the smallest n that does it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: climb the multiples

Let's flip the question around.

n squared plus one must be a multiple of eleven hundred five.

So n squared is one less than a multiple of eleven hundred five.

A bigger n makes a bigger n squared. So the smallest n uses the smallest multiple that works.

First multiple: eleven hundred five. Is eleven hundred four a perfect square?

Thirty-three squared is one thousand eighty-nine. Thirty-four squared is one thousand one hundred fifty-six.

Eleven hundred four sits between them, so it's not a square. No luck.

Next multiple: two thousand two hundred ten. One less is two thousand two hundred nine.

It ends in nine, so its square root would end in three or seven.

Forty-five squared is two thousand twenty-five. So try forty-seven.

Forty-seven squared is exactly two thousand two hundred nine!

Any smaller n gives n squared plus one below two thousand two hundred ten, and eleven hundred five already failed.

So the answer is forty-seven, choice D.

## Solution 2: one prime at a time

That was lucky: the second multiple worked. What if it took fifty tries?

Here's a method that doesn't need luck: test one prime at a time.

Five, thirteen and seventeen are different primes.

So eleven hundred five divides n squared plus one exactly when all three of them do.

Start with five. n squared plus one must end in zero or five.

So n squared ends in nine or four. Then n ends in two, three, seven, or eight.

Now thirteen. Write n as thirteen q plus a remainder r.

Square it, and every part except r squared is a multiple of thirteen. Only r matters!

Test r from zero to six: r squared plus one gives one, two, five, ten, seventeen, twenty-six, thirty-seven.

Only twenty-six is a multiple of thirteen. So r equals five works.

Partner remainders, r and thirteen minus r, always square to the same remainder.

So r equals eight works too. Eight squared plus one is sixty-five, five times thirteen.

Now seventeen. Testing r from zero to eight, only four works: four squared plus one is seventeen.

Its partner is thirteen. Thirteen squared plus one is one hundred seventy, ten seventeens.

Now list the numbers that leave four or thirteen when divided by seventeen.

Four, thirteen, twenty-one, thirty, thirty-eight, forty-seven, and so on.

Keep the ones ending in two, three, seven, or eight: thirteen, thirty-eight, forty-seven.

Divided by thirteen, thirteen leaves zero and thirty-eight leaves twelve. Neither is five or eight.

Forty-seven is three thirteens plus eight. It passes all three tests!

Forty-seven again. Two methods, one answer.

When would you pick this one? When climbing the multiples drags on and on.

## Common traps

Now the traps. Choice A, eight: eight squared plus one is sixty-five.

Sixty-five is five times thirteen. That's what you'd get if you forgot about seventeen.

Choice B, eighteen, gives three hundred twenty-five, which is twenty-five times thirteen. Seventeen is missing again.

Choice C, thirty-four, is two times seventeen. That puts seventeen into n, not into n squared plus one.

Thirty-four squared plus one is one thousand one hundred fifty-seven, thirteen times eighty-nine.

Choice E, fifty-seven: three thousand two hundred fifty. Five and thirteen divide it, but seventeen doesn't.

Besides, fifty-seven is bigger than forty-seven, so it could never be the smallest.

## Your turn: a variant

Your turn! Find the smallest positive n with n squared plus one divisible by one hundred eighty-five.

Hint: one hundred eighty-five is five times thirty-seven.

Pause the video and try it now!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Six squared plus one is thirty-seven, so r equals six works for thirty-seven.

Testing r up to eighteen, only six works. So n leaves six or its partner, thirty-one.

List them: six, thirty-one, forty-three. Which one ends in two, three, seven, or eight?

Forty-three! Its square plus one is one thousand eight hundred fifty, ten times one hundred eighty-five.

Climbing the multiples would take ten tries. The prime-by-prime list took three.

## Recap

Big idea: for a product of different primes, pass each prime's remainder test, then combine the lists.

Keep that pencil moving!
