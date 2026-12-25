# Take 1, 5 or 8 Stones: Who Wins? | AMC 10 Game Theory

## The question

Two friends, one pile of stones. Whoever takes the last stone wins!

They take turns. On each turn, a player removes one, five or eight stones.

Both play perfectly from n stones. For how many n from one to one hundred does the second player win?

Is it twenty-eight, twenty-nine, thirty, thirty-one, or thirty-two?

Hi, I'm Vantee.

We want the piles where the first player is stuck losing, whatever they take.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: color the piles

Welcome back! Let's start tiny. Red means the player to move loses. Green means that player can win.

Zero stones is red. The pile is empty, so your opponent just took the last stone.

With one stone, you take it and win. So one is green.

From two, you can only take one. That leaves your opponent a green, so two is red.

Here's our rule. A pile is green if SOME move leaves a red. It's red if EVERY move leaves a green.

Three can leave two, a red, so three is green. Four can only leave three, so four is red.

From five, take all five and win: green. Six can leave five or one. Both are green, so six is red.

Seven can leave six, so it's green. But from eight, take all eight and win: green! The even pattern breaks.

Nine and eleven can take five, and leave four or six. Those are reds, so both piles are green.

Ten and twelve can take eight, and leave two or four. Reds again, so both piles are green.

Thirteen can leave twelve, eight or five. All three are green, so thirteen is red.

Keep going with the same rule. Fifteen, seventeen and nineteen are red. The piles between them are green.

Now look! Thirteen to twenty has the same colors as zero to seven. That's eight matching piles in a row.

The biggest move is eight, so a color only depends on the eight piles before it.

Same eight colors, same next color, and so on. So the pattern repeats every thirteen piles!

Put the piles in rows of thirteen, starting at zero. Every full row has four reds.

Zero to ninety makes seven full rows. Seven times four is twenty-eight reds.

The last row is cut off at one hundred, but its four reds still fit.

They are ninety-one, ninety-three, ninety-five and ninety-seven. So that makes thirty-two reds.

But zero isn't one of our piles, so we take it away.

The answer is thirty-one. Choice D!

## Solution 2: a winning plan

Why thirteen? Because five plus eight is thirteen. That gives the second player a plan!

Divide a red pile by thirteen. The remainder is zero, two, four or six.

If they take five, you take eight. If they take eight, you take five.

Together that's thirteen stones, so the remainder stays the same. You hand back a red!

What if they take one? From remainder two, four or six, you take one too. The remainder drops by two: red!

From remainder zero, you take eight. That's nine stones gone, and thirteen minus nine is four: red again!

Last case: with only six stones left, if they take five, you take the last stone and win.

So you always hand back a red. The pile keeps shrinking, until you hand back zero. You win!

What about a green pile? There, the first player leaves a red, then uses our plan. So you lose.

Now count the reds by column. Remainder zero: thirteen up to ninety-one. That's seven piles.

Remainder two goes from two up to ninety-three. That's eight. Remainders four and six give eight each, too.

Seven, plus eight, plus eight, plus eight. That's thirty-one again!

Use the table to discover the pattern. Use the plan to prove it, and to play the game.

## Common traps

Choice A, twenty-eight, is what you'd get if you stopped after seven rows of four.

Choice B, twenty-nine, is what you'd get if your list of reds stopped at ninety-three.

Choice C, thirty, is what you'd get if you took four thirteenths of one hundred, and rounded down.

Reds sit at the START of each row. The cut-off row still has all four, so don't just use a fraction.

Choice E, thirty-two, counts the empty pile too. Our piles start at one stone.

## Your turn: a new game

Your turn! In this game you take one, three or four stones. The last stone still wins.

For how many values of n from one to thirty does the second player win?

Pause the video, and color those piles!

*(Pause and try it: 5 s countdown)*

## The new game: the answer

Zero is red and one is green. Two can only leave one, so two is red.

Three and four are green: take them all. Five can leave two stones, and so can six. Both are green.

Seven can leave six, four or three. All are green, so seven is red.

Then eight is green, nine is red and ten is green. That matches zero to three, so it repeats every seven.

Make rows again, starting at zero. Four full rows of seven have two reds each, so that's eight.

The last row adds twenty-eight and thirty. That's ten reds. Take away zero, and we get…

Nine piles!

## Recap

The big idea: in a take-away game, color the small piles until the pattern repeats.

Then count the full rows, and check the last row by hand.

Keep that pencil moving, and I'll see you next time!
