# Heads Never Leads in 10 Flips? | AMC 10-Style Level 4

## The question

Ten flips: six tails and four heads. Was heads ever in front?

Hi, I'm Vantee.

A fair coin is flipped ten times.

What is the probability that after every flip, the heads so far are at most the tails so far?

Twenty-one over five hundred twelve, one over eleven, sixty-three over two hundred fifty-six,

one over two, or three hundred nineteen over five hundred twelve?

Keep score after every flip: heads so far, against tails so far.

A tie is fine. Heads just may never pull ahead, not even for one flip.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: the lead ladder

Welcome back! Ten flips give two to the tenth, one thousand twenty-four orders, all equally likely.

Call tails minus heads the lead. Each tails lifts it one, each heads drops it one.

The lead may never drop below zero. So let's count the ways to reach each lead, flip by flip.

Each spot's ways come from the spot just below it, plus the spot just above it.

Flip one must be tails: lead one, one way. Flip two: lead zero or lead two, one way each.

Flip three: from lead zero, heads would fall below the floor. Only tails works there.

Lead one gets one plus one, two ways. Lead three gets one.

Flip four: lead zero gets two. Lead two gets two plus one, three. Lead four gets one.

Flip five: lead one, two plus three, five. Lead three, three plus one, four. Lead five: one.

Flip six: lead zero gets five. Lead two gets five plus four, nine.

Lead four gets four plus one, five. And lead six gets one.

Same rule for flip seven: fourteen, fourteen, six, and one.

Flip eight: fourteen, twenty-eight, twenty, seven, and one.

Flip nine: forty-two, forty-eight, twenty-seven, eight, and one.

Flip ten: lead zero gets forty-two. Lead two gets forty-two plus forty-eight, ninety.

Lead four: forty-eight plus twenty-seven, seventy-five. Lead six: twenty-seven plus eight, thirty-five.

Lead eight gets eight plus one, nine. And lead ten gets one.

Add forty-two, ninety, seventy-five, thirty-five, nine, and one: two hundred fifty-two good orders.

So the probability is two hundred fifty-two over one thousand twenty-four, which simplifies to…

Sixty-three over two hundred fifty-six!

## Solution 2: swap after the first slip

Now count bad orders. First kind: heads finishes ahead. That takes six or more heads.

Pick which flips are heads: two hundred ten ways for six heads, one hundred twenty for seven,

forty-five for eight, ten for nine, and one for all ten. Together, three hundred eighty-six.

Second kind: heads leads at some moment, but doesn't finish ahead.

Stop at the first moment heads leads by one. Now swap every flip after it, heads for tails.

Heads lost that lead, so those later flips had more tails. Swapped, they have more heads.

Now heads finishes ahead: first kind! Every first-kind order swaps back to a second-kind one.

The two kinds pair up one to one, so there are three hundred eighty-six of each.

One thousand twenty-four minus two groups of three hundred eighty-six is two hundred fifty-two. Same answer!

When would you pick this one? When there are many flips, and the ladder gets long.

## Common traps

One over two is what you'd get if you only checked flip one. Heads can still sneak ahead later!

Three hundred nineteen over five hundred twelve is what you'd get if you only checked the final score.

Five heads or fewer: six hundred thirty-eight orders. But in three hundred eighty-six, heads led earlier.

Twenty-one over five hundred twelve is what you'd get if you thought it must finish five to five.

Lead zero at flip ten has only forty-two orders. But tails may finish in front!

One over eleven is what you'd get if you kept one of the eleven head counts, as if all were equally likely.

They aren't! Five heads can happen two hundred fifty-two ways, but zero heads only one way.

## Your turn: a little slack

Your turn! Now flip six times. Heads may be ahead by one, but never by two.

What's the probability that this holds after every flip?

Comment your answer, then pause and work it out!

*(Pause and try it: 5 s countdown)*

## A little slack: the answer

Heads may lead by one, so give tails a head start: begin the ladder at lead one.

Our ladder stood right there after flip one! Six more flips lead to its flip seven column.

Fourteen plus fourteen plus six plus one is thirty-five, out of two to the sixth, sixty-four. So it's…

Thirty-five over sixty-four!

## Recap

Track one running number, step by step. Keep only the paths that never drop below the floor.

Add up the last column, then divide by all the orders.

And if the ladder gets long, try the swap after the first slip. Happy solving!
