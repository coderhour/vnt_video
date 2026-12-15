# Three Coins, One Last Head | AMC 10-Style Level 5

## The question

Pascal's coin game could run forever, yet its average length is an exact fraction.

Today's AMC 10-style puzzle: Pascal and two friends each flip a fair coin once every minute.

Each friend stops flipping after their first head.

What is the expected number of minutes until all three friends have stopped?

The choices: eight over three, twenty-two over seven, eleven over three,

ninety-four over twenty-one, or fourteen over three.

Hi, I'm Vantee.

Expected means average. All three flip together, and the game ends when the LAST friend gets a head.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count who's left

Welcome back! Start small: one friend alone. Half the time, the first flip ends it.

Otherwise we start over. W is one minute for this flip, plus one half of W. So W is two.

Now two friends. Call their average time W. Each minute has four equally likely results.

Tails, tails: one time in four, and we're back at the start. Head, head: one in four, done!

Exactly one head: two times in four. Then one friend is left, with two minutes to go.

So W is one, plus one fourth of W, plus one half times two. That gives eight over three.

Now all three friends, with a new W. Each minute has eight equally likely results.

Three tails: one in eight, back to the start. Three heads: one in eight, everyone's done.

One head: three in eight. Two friends are left, needing eight over three minutes.

Two heads: three in eight. One friend is left, needing two minutes.

So W is one, plus one eighth of W,

Plus three eighths of eight over three, plus three eighths of two.

Move one eighth of W to the left: seven eighths of W is eleven over four.

Multiply both sides by eight over seven, and W is…

Twenty-two over seven! The answer is B.

## Solution 2: add up the chances

Here's a second way: add up, minute by minute, the chance the game is still going.

Why? A four-minute game is still going in minutes one, two, three and four: counted four times.

The game lasts more than k minutes unless all three got a head in their first k flips.

One friend still has no head, with chance x, which is one half to the power k.

So the chance the game is still going is one, minus one minus x, cubed.

Multiply it out: three x, minus three x squared, plus x cubed.

Add over k equals zero, one, two, and so on. The x's are one, one half, one fourth… total two.

The x squared terms add to four over three. The x cubed terms add to eight over seven.

Three times two, minus three times four over three, plus eight over seven: twenty-two over seven again!

Choose this way when many friends play: one formula, no chain of cases.

## Common traps

Choice A, eight over three, is the answer for two friends, not three.

Choice C, eleven over three, is two times one, plus one half, plus one third.

That collect-all-the-prizes pattern is for time that flows smoothly, not whole-minute flips.

Choice D, ninety-four over twenty-one, is eight over seven, plus four over three, plus two.

That assumes friends stop one at a time, but two can stop in the same minute: too long.

Choice E, fourteen over three, is what you'd get if the third friend waited for the other two.

That's eight over three, plus two. But all three flip at the same time.

## Your turn: a variant

Your turn! Four friends now, same rule. What's the expected number of minutes until all four stop?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Use the second way. Now the chance is one, minus one minus x, to the fourth.

That's four x, minus six x squared, plus four x cubed, minus x to the fourth.

The x to the fourth terms add to sixteen over fifteen.

Eight, minus eight, plus thirty-two over seven, minus sixteen over fifteen. So the answer is…

Three hundred sixty-eight over one hundred five! Just a bit longer than with three friends.

## Recap

An average wait is the sum, over every minute, of the chance the game is still going.

Flip a coin with two friends tonight, and time who finishes last. Happy flipping!
