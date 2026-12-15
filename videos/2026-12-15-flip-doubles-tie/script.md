# Ten Coin Flips: Double Heads Tie Double Tails | AMC 10-Style Level 5

## The question

Believe it or not, Nell ties double heads and double tails at zero!

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a coin is flipped ten times, giving a string of heads and tails.

In how many strings do double heads show up exactly as often as double tails?

Is it seventy, one hundred twelve, one hundred twenty-six, one hundred forty, or two hundred fifty-two?

Double heads means two heads side by side. Three heads in a row already hold two of them.

Double tails work the same way. We want both counts equal, like the zero and zero we saw at the start.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the switches

Welcome back! Ten flips in a row make nine neighbor pairs.

Each pair is double heads, double tails, or a switch, where the side changes.

If the doubles tie, together they're even. So the switches are nine minus an even number: odd!

Each switch flips the side. An odd number of switches means the first and last flips differ!

Now split the string into runs: stretches of one side in a row.

A run of three tails holds two double tails. Each run holds one double fewer than its length.

So double heads equal heads minus head runs. And double tails equal tails minus tail runs.

Runs take turns, so with different ends there are exactly as many head runs as tail runs.

Both counts subtract the same number of runs, so the tie needs five heads and five tails.

And it works backward too: five of each with different ends always ties.

Time to count. Say the string starts with heads and ends with tails.

The middle eight flips then need four more heads and four more tails.

Pick which four of those eight are heads: eight choose four, which is seventy.

Flip every coin, and seventy more strings start with tails and end with heads.

So the number of strings is seventy plus seventy, which makes…

One hundred forty. Choice D!

## Solution 2: count the hands

Here's a second way. Every coin gets two hands, one reaching left and one reaching right.

Inside the row, each hand holds a neighbor's hand. The two end coins each have one hand free.

Count the head hands: that's twice the number of heads.

Each double heads uses two of them, each switch uses one, and each heads end leaves one free.

Tails work the same way. Subtract, and with a tie, the doubles and the switches cancel.

So twice the difference of heads and tails is the difference at the ends: minus two, zero, or two.

So heads and tails differ by at most one. Ten is even, so it's five each, and the ends differ.

When would you pick this one? When things touch their neighbors, count the touches two ways.

## Common traps

Choice E, two hundred fifty-two, is what you'd get if you only asked for five heads and five tails.

Try one head, five tails, then four heads: five of each, yet three double heads and four double tails.

Choice B, one hundred twelve, is what you'd get if you kept the strings with five of each side and matching ends.

Those never tie: two hundred fifty-two minus one hundred forty leaves one hundred twelve.

Choice C, one hundred twenty-six, is what you'd get if you guessed exactly half of them work.

The halves aren't equal: one hundred forty strings tie and one hundred twelve don't.

Choice A, seventy, is what you'd get if you forgot the strings that start with tails.

## Your turn: eight flips

Your turn! Flip a coin eight times. In how many strings do double heads and double tails tie?

Pause the video and find it. Then check your answer with mine!

*(Pause and try it: 5 s countdown)*

## Eight flips: the answer

Same reasoning: the tie needs four heads, four tails, and different ends.

Start with heads and end with tails: the middle six flips hold three heads. Six choose three is twenty.

Add the mirror strings that start with tails, and the count is…

Forty!

## Recap

A tie in doubles forces five of each and different ends. Count the switches to see why.

Toss a coin ten times tonight and count your own switches. Have a great day!
