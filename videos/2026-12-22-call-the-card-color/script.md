# Guess Red or Black: How Many Right?

## The question

Game night! Six cards: three red, three black.

Call each color before it flips. How many calls are right?

Hi, I'm Vantee.

Here's today's AMC 10-style puzzle. Six cards, three red and three black, are shuffled.

They're turned over one at a time. Before each card, Ann guesses its color.

She always guesses the color with more cards left.

When the counts are equal, she guesses at random.

What is the expected number of correct guesses?

The five choices are on screen, from seven over two up to twenty-six over five.

Expected means the average number right over many, many shuffles.

Her rule is smart: bet on the color with more cards left. A tie is a coin flip.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Card by card

Welcome back! Let's find the chance that each guess is right, card by card.

Each right guess counts one, so the expected total is the six chances added up.

Card one: three red and three black are left. It's a tie, so she's right one time in two.

Card two: one card is gone, so one color has three left out of five. She picks it: three over five.

Card three: three times in five, the first two differ. Then it's two and two: one over two.

Otherwise the first two match, two times in five. Now it's three against one: three over four.

Put it together: three over five times one half, plus two over five times three over four.

That's three over ten plus three over ten: three over five.

Card four: three cards are left, an odd number, so it's never a tie.

The first two match two times in five, and then the third matches one time in four: one over ten.

Then all three cards left are one color, and she's sure to be right.

Otherwise it's two against one, and she's right two over three.

Card four: one over ten, plus nine over ten times two over three. That's seven over ten.

Card five: the last two are one of each three times in five, a coin flip. Otherwise she's sure.

Three over five times one over two, plus two over five: seven over ten.

Card six: only one card is left, and she knows its color. That's a sure thing.

Add them up: one over two, three over five, three over five, seven over ten, seven over ten, one.

In tenths: five plus six plus six plus seven plus seven plus ten. That's forty-one tenths.

The answer is C: forty-one over ten.

## Solution 2: Watch the gap

Now a slicker way. Watch the gap: how many more cards one color has left than the other.

At the start the gap is zero. At the end no cards are left, so it's zero again.

Each flip takes one card from one color, so the gap moves by exactly one.

Not a tie, and a right guess? She bet on the bigger pile, so it shrinks. The gap goes DOWN.

A wrong guess takes from the smaller pile: the gap goes UP. A tie always goes up, zero to one.

Six moves that start and end at zero: three ups and three downs, always.

Only right untied guesses go down. So exactly three untied guesses are right, every single game!

Ties are coin flips, and they need an even number of cards gone: before cards one, three, five.

Before card one, always. Before card three, with chance three over five, as we saw.

Same for card five: three over five. That's eleven over five ties on average.

Half of those are right: eleven over ten. Three plus eleven over ten is forty-one over ten again!

Card by card always works. Use the gap when each step changes a count by one.

## Common traps

Choice A, seven over two, counts a tie only before card one: three plus one over two.

Choice B, nineteen over five, is what missing one later tie gives: three plus four over five.

Choice D, nine over two, counts all three tie spots as sure ties: three plus three over two.

Choice E, twenty-six over five, counts every tie as right: three plus eleven over five.

But a tie is a coin flip, so only half of those guesses are right.

## Your turn: a variant

Your turn! Now there are two red cards and four black cards. Same guessing rule.

What is the expected number of correct guesses?

Pause the video and track the gap. Comment your answer!

*(Pause and try it: 5 s countdown)*

Now the gap starts at two and ends at zero. Six moves, so four go down and two go up.

So exactly four untied guesses are right. A tie needs two and two left, or one and one.

Before card three, both first cards are black: four over six, times three over five, is two over five.

Before card five, the last two are one of each. Eight of the fifteen ways to place the reds do that.

Expected ties: two over five plus eight over fifteen, which is fourteen over fifteen.

Half is seven over fifteen. The answer: four plus seven over fifteen, sixty-seven over fifteen!

## Recap

Here's the big idea. When every step moves a count up or down by one, track it.

If it starts and ends in the same place, the ups and downs must balance.

See you at the next one!
