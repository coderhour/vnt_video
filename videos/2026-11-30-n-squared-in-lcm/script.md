# When Does n² Divide LCM(1…n)? | AMC 10 Number Theory

## The question

Thirty or forty-two: whose square fits in the L C M?

Guess now. Only one works.

For each positive integer n, let L of n be the L C M of one, two, all the way up to n.

For how many integers n from one to one hundred fifty is the L C M of one up to n divisible by n squared?

Hi, I'm Vantee.

So L of n is the smallest number that every number from one to n divides.

We need n squared to fit inside it. Then we count how many n pass, up to one hundred fifty.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: prime pieces

Let's look inside L of n, one prime at a time.

Take n equals thirty. Which powers of two are thirty or less?

Two, four, eight and sixteen. But thirty-two is too big.

So the power of two inside L of thirty is exactly sixteen.

For three, twenty-seven fits but eighty-one doesn't. For five, twenty-five fits.

So each prime's power in L of n is the biggest one that is still n or less.

Now split thirty squared into prime pieces: four, nine and twenty-five.

Four goes into sixteen, nine into twenty-seven, twenty-five into twenty-five. Thirty works!

Next, take forty-two squared. Its pieces are four, nine and forty-nine.

Forty-nine is bigger than forty-two, so the L C M of one to forty-two holds only one seven.

So forty-two fails, and our guess of thirty was right.

Here's the test. Split n into prime-power pieces, like sixty equals four times three times five.

Then n passes exactly when every piece, squared, is still n or less.

Can n be just one piece, like eight? Then eight squared is bigger than eight. It fails.

Two pieces? The bigger piece times itself beats bigger times smaller, which is n.

So every n above one needs three different primes.

Four primes would mean at least two hundred ten. That's too big.

Let's make a list: every number up to one hundred fifty with three different primes.

There are nineteen of them. Now square-test every piece.

Nine of them fail. Each has one piece that's too big, like the seven in forty-two.

Ten numbers survive: thirty, sixty, seventy, eighty-four, ninety, one hundred five,

one hundred twenty, one hundred twenty-six, one hundred thirty-two and one hundred forty.

And n equals one passes too, because one squared divides L of one, which is one.

Ten plus one is eleven. The answer is C, eleven.

## Solution 2: the balance rule

Here's a faster check: compare the biggest piece with all the rest.

A piece squared is n or less exactly when the piece is no bigger than the other pieces multiplied.

That's the balance rule: the biggest piece can't outweigh all the others together.

Now sort by the biggest prime. Biggest prime five means multiples of thirty.

Thirty, sixty, ninety and one hundred twenty pass. One hundred fifty fails, since twenty-five beats six.

Biggest prime seven: the rest must be at least seven, and at most twenty-one.

The rest could be six, ten, twelve, fifteen, eighteen or twenty. Six is too small.

That gives five: seventy, eighty-four, one hundred five, one hundred twenty-six and one hundred forty.

Biggest prime eleven: the rest is from eleven to thirteen, so it's twelve. That's one hundred thirty-two.

Biggest prime thirteen would need at least thirteen times thirteen, one hundred sixty-nine. Too big.

Four plus five plus one, plus the number one itself, is eleven again.

Pick this way when the list is long. The biggest prime does most of the work.

## Common traps

Trap one: forgetting n equals one. Leave it out and you get ten, choice B.

Trap two: testing every piece against one hundred fifty instead of against n itself.

So forty-two, sixty-six and one hundred ten sneak in. Forty-nine and one hundred twenty-one are under one hundred fifty.

That's eleven plus three, which is fourteen, choice E.

Make both mistakes and you land on thirteen, choice D.

Nine is too few. It's what you'd get if you dropped n equals one and missed one hundred thirty-two.

## Your turn: a variant

Your turn. Same L of n. How many n from one hundred fifty-one to two hundred work?

Comment your count, then pause and try the balance rule!

*(Pause and try it: 5 s countdown)*

Biggest prime five: only one hundred eighty, with pieces four, nine and five.

Biggest prime seven: only one hundred sixty-eight, which is eight times three times seven.

Biggest prime eleven: one hundred fifty-four, one hundred sixty-five and one hundred ninety-eight.

Biggest prime thirteen: one hundred eighty-two and one hundred ninety-five.

Seventeen would need two hundred eighty-nine or more. So the answer is seven numbers.

## Recap

Square every prime-power piece of n. If each one is n or less, n squared divides L of n.

Keep exploring, and I'll see you next time!
