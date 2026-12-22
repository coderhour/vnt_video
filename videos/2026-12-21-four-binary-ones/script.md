# Four 1s in Binary, Divisible by 3? | AMC 10 Number Theory

## The question

Ten weights, each one double the last. Grab exactly four.

Can three friends split your total evenly?

Here's today's AMC 10-style puzzle.

How many positive whole numbers up to one thousand are multiples of three,

and have exactly four ones when written in base two?

Choice A: seventy. B: ninety. C: one hundred. D: one hundred five. E: two hundred ten.

Hi, I'm Vantee.

Base two place values are our weights: one, two, four, eight, and so on.

Each one in base two means that weight is used. Four ones, four weights.

For example, one hundred fifty uses two, four, sixteen and one hundred twenty-eight.

We want the totals that are multiples of three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainders

Welcome back! For multiples of three, only the remainders matter.

One leaves one. Two leaves two. Four leaves one. Eight leaves two.

Why? Doubling a remainder of one gives a remainder of two.

Doubling a remainder of two gives four, and four leaves one again.

So these five green weights each leave one.

The other five, the purple weights, each leave a remainder of two.

Now grab four weights, some green and some purple.

Each green adds one to the remainder. Each purple adds two.

Four greens make four, which leaves one. Three greens and a purple make five. That leaves two.

Two and two: two plus four is six. A multiple of three!

One green and three purples make seven. Four purples make eight. Both miss.

Check one plus four plus two plus eight: fifteen. That's three times five.

So we need exactly two greens and two purples.

How many ways to pick two of the five greens? Let's make a list.

One pairs with four others. Four with three more. Then two, then one. Ten pairs.

The purples work the same way: ten pairs.

Any green pair goes with any purple pair. Ten times ten is one hundred.

Do they all stay at one thousand or below? The biggest four weights add to nine hundred sixty.

And the next weight, one thousand twenty-four, is already too big to use.

So the answer is one hundred. That's C!

## Solution 2: plus one, minus one

Here's a slicker way. Two is one less than three.

Eight is nine minus one. Thirty-two is thirty-three minus one.

So for threes, each purple acts like minus one, and each green like plus one.

With four weights, the score is four, two, zero, minus two, or minus four.

Only zero is a multiple of three. Two greens, two purples: one hundred again.

In base two, that means: add every other digit, and subtract the rest.

Base ten has the same trick for eleven, because ten is one less than eleven.

Pick this way when the base is one less than the number you divide by.

## Common traps

Choice E, two hundred ten, counts every way to pick four of the ten weights.

That forgets the multiple of three part.

Choice A, seventy, is what you'd get if you guess one in three of those two hundred ten.

But a guess isn't a count. Only the two and two picks work, and there are one hundred.

Choice D, one hundred five, is what you'd get if you guessed half of them.

Choice B, ninety, is what you'd get if your green list stopped at nine pairs.

Leave out the pair sixty-four and two hundred fifty-six, and a whole row of ten disappears.

## Your turn: a variant

Your turn! Same ten weights, but grab exactly three.

How many multiples of three up to one thousand have exactly three ones in base two?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

With three weights, the score is three, one, minus one, or minus three.

Zero can't happen now. But three and minus three are multiples of three!

So take all three green, or all three purple.

Picking three of five is picking two to leave out: ten ways each.

The biggest three add to eight hundred ninety-six, so all fit. Ten plus ten is twenty!

## Recap

Powers of two leave remainders one, two, one, two, when you divide by three.

Repeating remainders turn a divisibility test into a counting problem.

Keep that pencil moving!
