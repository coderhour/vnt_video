# Six Teams, 15 Games, One Perfect Table | AMC 10 Counting

## The question

Six teams. Red teams win three games each, Blue teams win two. How many ways?

Hi, I'm Vantee.

Here's an AMC 10-style question. Every two of the six teams play each other once, with no ties.

That's fifteen games, so two to the fifteenth possible outcomes.

In how many of them does every Red team win three games, and every Blue team win two?

Choice A: ninety-six. Choice B: one hundred fourteen. Choice C: one hundred twenty.

Choice D: one hundred thirty-two. Choice E: one hundred forty-four.

We count whole tournaments: every one of the fifteen games gets a winner.

Quick check: three times three plus three times two is fifteen wins, one per game. Good!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: inside games vs cross games

Let's sort the games. Inside games are Red against Red, or Blue against Blue: three of each.

Cross games are Red against Blue. Three times three makes nine.

Take one Red team. It plays two Red teams and three Blue teams, and needs three wins.

Win two inside games? Then it needs one cross win. That means it loses two cross games.

Win one inside, lose one cross. Win none inside, lose none. Inside wins equal losses to Blue!

Now a Blue team. It plays two Blue teams and three Red teams, and must win two games.

Lose both inside games? Then it must win against two Red teams.

Lose one inside, beat one Red. Lose none inside, beat no Red. Inside losses equal wins over Red!

Let's draw the nine cross games as a grid: Red teams down the side, Blue teams across the top.

Put a dot wherever Blue beat Red. Each row's dots equal that Red team's inside wins.

Each column's dots equal that Blue team's inside losses.

How can three teams play their three inside games? One shape is a loop, like rock, paper, scissors.

Each team wins once, and the loop can run two directions: two loops.

Or a ladder: the top wins twice, the middle once, the bottom zero. Three times two: six ladders.

Case one: two loops, two times two is four ways inside. Every row and column needs one dot.

Three, then two, then one: six grids. Four times six is twenty-four.

Case two: Red loop, Blue ladder. Rows need one, one, one. Columns need zero, one, two.

The two-column picks its Red teams in three ways. Two times six times three is thirty-six.

Case three, Red ladder and Blue loop, is the mirror image: thirty-six again.

Case four: two ladders. Six times six is thirty-six ways inside.

The zero-column stays empty, so the top Red row takes the other two squares.

The one-column is now full, so the middle row's dot must go in the two-column. Forced: thirty-six again.

Add them: twenty-four plus thirty-six plus thirty-six plus thirty-six.

That's one hundred thirty-two. The answer is D!

## Solution 2: count the grid first

Second way: start from the grid. Red teams win nine games, and inside games give only three of them.

So Red wins six cross games, and Blue wins exactly three. Every grid has three dots.

Three squares out of nine: eighty-four grids.

A full row: that Red team can't reach three wins. A full column: that Blue team wins too many.

Throw out those six. Seventy-eight grids are left.

Now every row count is one, one, one, or zero, one, two in some order. Columns too.

Zero, one, two fits exactly one ladder. One, one, one fits two loops.

All-ones rows: each row picks a column, twenty-seven, minus three full columns: twenty-four.

Same for columns. Six grids are all ones both ways, so they count four times.

Eighteen plus eighteen more count twice. The last thirty-six count once.

Twenty-four plus seventy-two plus thirty-six: one hundred thirty-two!

Choose this way when you can picture the cross games more easily.

## Common traps

Choice A, ninety-six, is what you'd get if you dropped one of the thirty-six cases.

Choice B, one hundred fourteen: count one loop per group in case one. Six, plus three thirty-sixes.

Choice C, one hundred twenty: use two loop pairs instead of four. Twelve, plus three thirty-sixes.

Choice E, one hundred forty-four, is what you'd get if you kept the six full-line grids.

That's eighty-four plus twenty-seven plus twenty-seven plus six.

## Your turn: a variant

Your turn! Three Red teams and two Blue teams. Every two teams play once, no ties.

Every team, Red or Blue, wins exactly two games. How many outcomes?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Each Red team plays two cross games, so again its inside wins equal its losses to Blue.

The Blue game's winner needs one win over Red. The loser needs two.

Red loop: the Blue loser chooses two Red teams, in three ways. Two times two times three: twelve.

Red ladder: the grid is forced, six ladders times two: twelve. Twelve plus twelve: twenty-four!

## Recap

Key idea: a Red team's inside wins match its losses to Blue.

And a Blue team's inside losses match its wins over Red.

So the cross games become a grid with known row and column counts.

Keep that pencil moving!
