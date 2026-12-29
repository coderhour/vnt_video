# 10 Coins, Turn 3 at a Time: How Many Moves?

## The question

Ten coins, three turned at a time. How soon are they all tails?

Hi, I'm Vantee.

Here's an AMC 8-style question. Ten coins lie heads up.

In each move, Maya turns over exactly three different coins.

What is the fewest moves she needs to make all ten coins tails up?

Is it three, four, five, six, or ten?

She must turn exactly three coins every move. Not two, not one.

But she may turn a coin again in a later move. That flips it back.

To be sure it's the fewest, we show a plan that works, and show that nothing shorter can.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the turns

Welcome back! First, what can't work? Every coin must be turned at least once.

Three moves make only nine turns. With ten coins, at least one never gets touched.

So three moves or fewer can't do it. One more move makes twelve turns. That's two extra.

Where can the extra turns go? Follow one coin. One turn: tails. Two turns: heads again. Three turns: tails.

So each coin needs an odd number of turns. That means both extra turns go to the same coin.

So let's turn coin one three times, and the other nine coins once each.

Move one: turn coins one, two and three.

Next move: coin one again, with coins four and five. Then coin one again, with coins six and seven.

Coin one went tails, heads, tails. Coins two through seven turned once, so they're tails too.

The last move turns coins eight, nine and ten. All tails! So the fewest is

Four moves! Choice B.

## Solution 2: count the heads

Here's another way: forget which coin is which, and just count the heads.

The last move turns three coins and leaves no heads. So right before it, exactly three heads are showing.

Start with ten heads. Turn three heads, and seven are left. Turn three more, and four are left.

How do we get from four heads to three? Turn two heads and one tail. Two go away, and one comes back.

Then turn the last three. Ten, seven, four, three, zero. Four moves again!

When would you pick this one? To find a plan fast. Counting turns shows that nothing shorter works.

## Common traps

Choice A, three, is what you'd get if you divided ten by three and dropped the remainder.

But that leftover coin is still heads up!

Choice D, six, is what you'd get if you turned three heads each time you could: ten, seven, four, one.

From one head, you need three more moves: up to two heads, up to three heads, then zero.

Choice C, five, can't work. Each move changes the number of heads by one or three, both odd.

So it goes even, odd, even, odd. After five moves it's odd, and zero is even.

Choice E, ten, is one move for each coin. But every move turns three coins!

## Your turn: a variant

Your turn! Now fourteen coins lie heads up, and each move still turns exactly three.

What is the fewest moves to make all fourteen tails up?

Drop your answer in the comments, then pause and give it a try!

*(Pause and try it: 5 s countdown)*

## The variant: the answer

Fourteen coins need at least fourteen turns. Four moves make only twelve. Too few.

Five moves make fifteen turns. That's one extra, but extra turns come in pairs. So five fails!

One more move makes eighteen turns. That's four extra, so it might work. Let's count the heads.

Fourteen, eleven, eight, five, four, three, zero. It works! So the fewest is

Six moves!

## Recap

The big idea: each coin needs an odd number of turns, so extra turns come in pairs.

Find the smallest total of turns that could work, then check it with a real plan.

Keep turning puzzles over, and I'll see you next time!
