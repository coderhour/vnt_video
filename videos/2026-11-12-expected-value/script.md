# AMC 10 Core Formula: Expected Value and Linearity

## The formula

A spin costs five dollars. It pays zero, four or twelve dollars. Would you play?

I'm Vantee. Expected value settles it, and it shows up again and again on the AMC 10.

## What it says

Expected value is the average result per try, over a long, long run.

The formula: take each result times its chance, then add them all up.

One rule: the chances must cover every case, so they add up to one.

Our spinner: zero times one over two, plus four times one over four, plus twelve times one over four.

That's zero plus one plus three: four dollars. Less than five, so don't play!

## Why it's true

Why? Picture one hundred spins. About half land on zero: fifty spins.

About a quarter land on four, and a quarter on twelve: twenty-five spins each.

Fifty times zero is zero. Twenty-five times four is one hundred. Twenty-five times twelve is three hundred.

That's four hundred dollars over one hundred spins: four dollars per spin. The formula's answer!

You'd pay five hundred dollars to win about four hundred. You lose about a dollar a spin.

Any number of spins works the same. Each result comes up about its chance times the spins.

Divide the winnings by the number of spins, and the spins cancel. Results times chances is left.

So expected value isn't magic. It's the long-run average, counted the smart way.

## The superpower: linearity

Now the superpower. The expected value of a sum is the sum of the expected values.

Why? Draw two cards from one, two and three, without putting the first one back.

Here are all six orders, equally likely. Each row's total is the first card plus the second.

So the total column adds up to the first column plus the second: twelve plus twelve, twenty-four.

Divide by six. First card: average two. Second card: average two. Total: average four.

And the second card depends on the first. It still works: linearity never needs them separate.

Here's the best use. To count things, give each one a score: one if it happens, zero if not.

One score's expected value is one times its chance, plus zero. That's just its chance.

Add the scores, and you get the count. So the expected count is the sum of the chances!

## Example 1: guessing on a test

Example one. A test has twenty questions, each with four choices.

Right earns five points. Wrong loses one. Lee guesses every answer. What's his expected score?

Start with ONE question. Lee is right with chance one over four, and wrong with chance three over four.

Each result times its chance: five times one over four, plus negative one times three over four.

That's five over four minus three over four: two over four, or one half of a point.

Linearity does the rest. Twenty questions, each worth one half on average.

Twenty times one half: Lee's expected score is ten!

## Example 2: heads then tails

Example two is AMC 10-style. A fair coin is flipped thirteen times.

What is the expected number of times a head is followed right away by a tail?

Choices: three, thirteen over four, four, six, or twelve.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

We're counting, so let's score each spot where a head followed by a tail could happen.

Thirteen flips make twelve neighbor pairs: flips one and two, two and three, up to twelve and thirteen.

Each pair is head then tail with chance one over two times one over two: one over four.

Add the chances: twelve times one over four. The expected number is three!

Neighbor pairs overlap, so they affect each other. Linearity doesn't care.

If you count thirteen spots, you'd get thirteen over four. But thirteen flips make only twelve pairs.

If you use chance one over two per pair, you'd get six. If every pair were a head-then-tail, twelve.

Only three kinds of pair, head-head, head-tail, tail-tail? You'd get four. Tail-head is a fourth kind!

## Example 3: marbles in the middle

Example three is a challenge. A bag holds five red marbles and two blue ones.

All seven are drawn one by one at random. What's the expected number of reds drawn between the two blues?

Choices: five over six, five over four, five over three, five over two, or ten over three.

Pause the video and try it. Comment your answer!

*(Pause and try it: 5 s countdown)*

The formula is hidden. We're counting reds, so give each red marble a score.

Pick one red. Look only at it and the two blues. Those three come out in a random order.

They have six orders, all equally likely. Two of them put the red in the middle.

So each red lands between the blues with chance two over six: one over three.

Five reds, so add five chances: five times one over three. The answer is five over three!

Five thirds of a marble? Sure. An expected value is an average, so it needn't be possible.

If you divide five by the two blues, not the three spots, you'd get five over two.

Ten over three counts the reds outside the blues. Five over six forgets the blues can swap.

Five over four? That would need a one in four chance. With three marbles, it's one in three.

## Common traps

Now the traps. Trap one: averaging the results without their chances.

Our spinner pays zero, four or twelve. Their plain average is sixteen over three, more than five. So play?

No! Zero fills half the spinner. Count the chances, and the spinner is worth four.

Trap two: forgetting the minus. Count only Lee's right answers: twenty times one over four times five, twenty-five.

But his wrong answers cost twenty times three over four: fifteen points. Twenty-five minus fifteen is ten.

## Last video's challenge

Before we wrap up: last video's challenge!

Four hundred fifty-five is the trap: it forgets that every kid needs two apples.

Hand out the minimums first: two each, that's eight. Four apples are left, and now a kid may get zero.

Four stars and three bars: seven spots. Seven choose three is thirty-five. The answer is B!

## Your challenge

Now here's your challenge!

Ten people sit around a round table, and each flips a fair coin. What's the expected number of neighbor pairs who both flip heads? A, nine over four. B, five over two. C, ten over three. D, five. Or E, forty-five over four.

Comment your letter below. I'll reveal the answer in the next video!

## Summary

To sum up: each result times its chance, all added. That's the long-run average.

The expected value of a sum is the sum of the expected values.

So an expected count is a sum of chances.

We scored Lee's test, the coin flips, and the marbles in the middle.

Play smart, and see you next time!
