# 9 Flips, 3 Heads, None Touching? | AMC 8 Probability

## The question

Nine coin flips. What's the chance of exactly three heads, none touching?

Hi, I'm Vantee.

Here's an AMC 8-style question. A fair coin is flipped nine times.

What is the probability of getting exactly three heads, with no two heads next to each other?

Here are the choices.

Nine flips, two results each: two to the ninth is five hundred twelve lists, all equally likely.

Our job: count the lists with exactly three heads, where no two heads touch.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: tails first

Welcome back! Three heads means six tails. Let's lay the six tails down first.

Now drop in the heads. They can go between two tails, or at either end of the row.

Six tails have five gaps between them. Add the two ends, and that's seven gaps.

Each gap holds one head at most, because two heads in the same gap would touch.

So we pick three of the seven gaps. Seven choices, then six, then five: two hundred ten.

But the heads look alike. The same three gaps can be picked in three times two times one, six orders.

So divide two hundred ten by six, and we get…

Thirty-five good lists!

The probability is thirty-five over five hundred twelve. That's choice B.

Can we simplify? No. Thirty-five is odd, and five hundred twelve is made of twos only.

## Solution 2: the middle head

Here's another way. Make a list, sorted by where the middle head lands.

Say it's flip three. The first head must be flip one. The last head can be flips five to nine.

One choice times five choices: five lists.

Middle head on flip four: two choices before it, four choices after it. That's eight lists.

On flip five: three times three, nine. On flip six: four times two, eight. On seven: five times one, five.

Flip two is too early for a middle head, and flip eight is too late.

Five plus eight plus nine plus eight plus five is thirty-five. It matches!

When would you pick this one? With exactly three heads. For more heads, use the gaps.

## Common traps

Choice E, twenty-one over one hundred twenty-eight, picks any three of the nine flips.

That's eighty-four lists, but in many of them two heads touch.

Choice A, five over one hundred twenty-eight, uses six gaps, not seven. That gives just twenty lists.

Choice C, seven over sixty-four, uses eight gaps. That gives fifty-six lists.

So count with care: five gaps between the tails, plus two ends.

Choice D, one over eight, is what you'd get if you looked at three flips only, and wanted all heads.

But here we have nine flips, and the three heads can land in many places.

## Your turn: a variant

Your turn! Flip a fair coin eight times.

What is the probability of getting exactly four heads, with no two heads next to each other?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Eight flips make two to the eighth, two hundred fifty-six lists.

Four heads means four tails. Four tails make five gaps: three between them, plus two ends.

Four heads fill four of the gaps, so one gap stays empty. It can be any of the five.

That's one good list for each empty gap, so the probability is…

Five over two hundred fifty-six. That's rare!

## Recap

The big idea: lay the tails down first, then drop each head into its own gap.

Grab a coin, flip it nine times, and see what you get. Until next time!
