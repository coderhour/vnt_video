# 3 Red, 3 Black: When Do You Stop?

## The question

Two reds and one black are face up. Turning another card is a TRAP.

Let's see the whole game.

Hi, I'm Vantee.

Today's AMC 10-style puzzle: three red cards and three black cards are shuffled.

They're turned over one at a time. You may stop after any card, and must stop after the sixth.

Your score is the fraction of turned cards that are red.

If you play your best, what is your expected score?

The five choices are on screen, from fifty-seven over one hundred up to four over five.

Expected score means your average score over many, many games.

After each card you choose: keep your score, or turn another and hope for more reds.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Find the stop rule

Welcome back! Here's a trick. Turn all six cards, and you score three over six: exactly one half.

Now say red is NOT ahead. Then your score right now is one half or less.

Going on can always reach one half at the end. So going on never hurts.

So we only stop when red is ahead. One of one, or two of two, are red? A perfect one. Stop!

All three reds are out? Only blacks are left, and each one lowers your score. Stop!

That leaves one real question: two reds and one black. Stopping scores two over three.

What if we turn another? One red and two blacks are left. A red comes next one time in three.

Then we have three of four red, and we stop with three over four.

A black comes next two times in three. Now it's a tie, two of four, so we keep going.

Next, red or black is fifty-fifty. Red gives three over five, so stop.

Black makes us turn the last card, a red: three of six, one half.

That branch averages three over five and one half: eleven over twenty.

Going on is one over three times three over four, plus two over three times eleven over twenty.

That's fifteen over sixty plus twenty-two over sixty: thirty-seven over sixty.

Stopping is two over three, which is forty over sixty. Stopping wins!

So here's the rule: stop the first moment red is ahead.

## Solution 1: Count the orders

Shuffling makes every color order equally likely. Six choose three gives twenty orders.

If you stop early, imagine the rest still being turned. Each order has chance one over twenty.

Ten orders start with red. You stop at once and score one.

Ten start with black. Three of them go black, red, red. Stop at two over three.

Two more first lead at the fifth card, with three reds of five. Stop at three over five.

The other five never let red lead. They go all six cards and score one half.

Three games at two over three make two. Two at three over five make six over five.

Five at one half make five over two. The total is fifty-seven over ten.

Share that over ten black starts: fifty-seven over one hundred.

Red and black starts are equally likely, so average one and fifty-seven over one hundred.

The answer is D: one hundred fifty-seven over two hundred.

## Solution 2: A probability tree

Now a tree for the black starts. The chances change as cards leave the deck.

After a black, red then red has chance three over five times two over four, which is three over ten.

Two paths reach three over five. Multiply along each one: one over ten each.

Everything else, five over ten, ends at one half.

Weigh each score by its chance: twenty, plus twelve, plus twenty-five, over one hundred.

That's fifty-seven over one hundred again!

Pick counting when every order is equally likely. The tree works even when they're not.

## Common traps

Choice A, fifty-seven over one hundred, is only the black-first half. Don't forget red-first games!

Choice B, three over four, is what you'd get if you also stopped on a tie.

Then every black start ends at one half, and the average is three over four.

Choice C, three hundred eleven over four hundred, is what turning on at two red, one black gives.

Choice E, four over five, needs black-first games worth three over five.

But their best is only fifty-seven over one hundred.

## Your turn: a variant

Your turn! Same game, but with two red cards and two black cards.

What is the best expected score now?

Pause the video and use the stop rule. Comment your answer!

*(Pause and try it: 5 s countdown)*

Same rule, since the full deck still scores one half. Red first: stop at one.

Black first leaves two reds and one black: three equally likely orders.

Red, red, black stops at two over three. The other two end at one half.

Those three average five over nine. Average one and five over nine: seven over nine!

## Recap

Here's the big idea. In a stop-or-go game, first find where one choice is clearly best.

Then work backward through only the moments that are left.

You have got this!
