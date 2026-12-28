# 4 Friends: Does Everyone Win and Lose? | AMC 8 Probability

## The question

Four friends, no ties. Will everybody taste both winning and losing?

Hi, I'm Vantee.

Today's AMC 8-style puzzle: four friends each play every other friend once in a game with no ties.

In every game, each player is equally likely to win.

What's the probability that every friend wins at least one game and loses at least one game?

Let's name the four friends A, B, C and D.

Each friend plays three games. So nobody may win all three, and nobody may lose all three.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort the win totals

Welcome back! Four friends times three games is twelve. But every game has two players, so that counts it twice. Six games.

Each game has two possible winners. Multiply six twos: sixty-four outcomes, all equally likely.

Every game has exactly one winner. So the four win totals must add up to six.

Nobody can have zero wins or three wins. So each total is one or two.

If everyone had one win, that makes four. We need two more, so two friends go up to two wins.

The totals must be two, two, one, one. No other mix fits.

Which two friends get two wins? A and B, A and C, A and D, B and C, B and D, or C and D. Six pairs.

Say it's A and B. One of them won their game against each other. That's two ways. Say A won.

Now B has a loss, so B must beat both C and D to get two wins.

And A needs just one more win, against C or against D. That's two ways.

Say A beats C and loses to D. D has its one win. So C must win the last game, against D.

If A beats D instead, just swap C and D. So every choice fits in exactly one way.

Two times two is four ways for each pair. Six pairs times four: twenty-four good outcomes.

Twenty-four over sixty-four. Divide the top and bottom by eight, and the answer is

Three over eight. Choice C!

## Solution 2: take away the bad ones

Here's another way: count the bad outcomes, where some friend wins all three or loses all three.

Say A wins all three. The other three games can go any way: two times two times two, eight outcomes.

Two friends can't both do that, since they play each other. So four times eight, thirty-two outcomes.

Losing everything gives thirty-two more. But any outcome with both kinds got counted twice.

Four choices for the winner, three for the loser: twelve pairs. Just one game is still open.

Twelve times two is twenty-four outcomes with both. So bad is thirty-two plus thirty-two, minus twenty-four: forty.

Sixty-four minus forty leaves twenty-four good ones, same as before! The matching twenty-fours are just luck.

When would you pick this one? When the bad outcomes are easier to describe than the good ones.

## Common traps

Choice A, one over eight, is the chance that one certain friend wins all three games.

Choice B, one over four, is the chance that one certain friend wins all three or loses all three.

Those are chances of something bad, and for just one friend.

Choice D, one over two, only rules out winning everything. It forgets about losing everything.

Choice E, three over four, is the chance that one certain friend gets both a win and a loss.

But all four friends have to manage it in the same outcome, and that's harder.

## Your turn: three friends

Your turn! Three friends, and each pair plays twice. No ties, and every game is still fifty-fifty.

What's the probability that every friend wins at least one game and loses at least one game?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Three friends: the answer

Three pairs, two games each: six games, so sixty-four outcomes again. Each friend plays four games.

Say one friend wins all four. The other two games can go four ways. Three friends times four: twelve outcomes.

Losing all four works the same way: twelve more.

The overlap: three all-winners times two all-losers. Six pairs, and no game is left open. Six outcomes.

Twelve plus twelve, minus six, is eighteen bad ones. That leaves forty-six good ones.

Forty-six over sixty-four. Divide both by two, and the answer is

Twenty-three over thirty-two!

## Recap

The big idea: one win per game, so the win totals have a fixed sum. Few patterns fit.

Or count the outcomes that break the rule, subtract the overlap once, and take them away.

Try it with three friends and a quick game. See you at the next one!
