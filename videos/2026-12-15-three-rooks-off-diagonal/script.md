# 3 Rooks, No Diagonal: Dodge It or Touch It? | AMC 10 Counting

## The question

Three rooks, one forbidden diagonal: more ways to dodge it, or to touch it? Guess now!

Hi, I'm Vantee.

Three identical rooks go on a five by five board.

No two rooks share a row or a column.

And no rook sits on the long diagonal, corner to corner. How many placements are there?

Choices: two hundred forty, two hundred eighty, three hundred twenty, three hundred thirty, or six hundred.

The five shaded diagonal squares are off limits.

The rooks are identical, so only the three squares matter.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count all, remove the bad

Welcome back! Let's start by forgetting the diagonal rule.

Pick three of the five rows. That's ten ways.

Pick three of the five columns. Ten ways again.

Now pair them up. The top row picks from three columns, the next from two, the last gets one.

That's six pairings. Ten times ten times six: six hundred placements.

Now let's throw out every placement that uses a diagonal square.

Put a rook on one diagonal square. There are five to choose from.

Cross out its row and column. A four by four board is left for the other two rooks.

Pick two of four rows, six ways. Two of four columns, six ways. Then two pairings.

Six times six times two is seventy-two. Five squares times seventy-two: three hundred sixty.

Six hundred minus three hundred sixty is two hundred forty. Done? Not yet!

Look at this placement. Two of its rooks are on the diagonal.

We subtracted it once for each diagonal rook. That's twice, but it's only one placement!

So we add back the placements that use two given diagonal squares.

Pick the two squares, ten ways. The third rook gets the three by three board left over: nine squares.

Ten times nine is ninety. Add them back.

A placement with all three rooks on the diagonal was subtracted three times, once per rook.

It was added back three times, once per pair. So it's still in!

There are ten of those, one for each set of three diagonal squares. Subtract them.

Six hundred, minus three hundred sixty, plus ninety, minus ten.

That's three hundred twenty. The answer is C!

That's inclusion-exclusion. Every bad placement ends up removed exactly once.

## Solution 2: rows, then columns

Here's another way. Number the rows and the columns one to five.

A diagonal square has the same row and column number. Row two, column two, for example.

Pick the rows first, say rows one, two, and three. Then pick three columns.

The columns must share at least one number with one, two, three. Only four and five are left!

Case one: the same columns, one, two, three. Each rook must dodge its own number.

Row one takes column two or three, and the rest is forced. That's two ways.

Case two: they share two numbers, like columns one, two, and four. Let's list them: three ways.

There are six such column sets: two of one, two, three, plus four or five. Six times three is eighteen.

Case three: they share one number, like columns one, four, and five.

Six pairings, minus the two that put row one in column one. That's four ways.

There are three such column sets. Three times four is twelve.

Two plus eighteen plus twelve is thirty-two for rows one, two, and three.

Any three rows work the same way, and there are ten row choices.

Ten times thirty-two is three hundred twenty. Same answer!

When would you pick this one? When a few small cases feel safer than tracking overlaps.

## Common traps

Choice E, six hundred, is what you'd get if you ignored the diagonal rule.

Choice A, two hundred forty, stops after the first subtraction. Some placements got removed twice.

Choice D, three hundred thirty, stops after adding back. The all-diagonal ones were never removed.

Choice B, two hundred eighty, counts the placements that DO touch the diagonal. Wrong question!

And our guess? Dodging is bigger, three hundred twenty to two hundred eighty.

## Your turn: a variant

Your turn! Three rooks on a four by four board, again off the long diagonal. How many ways?

Pause the video and give it a try!

*(Pause and try it: 5 s countdown)*

Without the rule: four row choices, four column choices, six pairings. Ninety-six.

One diagonal rook: four squares, each leaving three times three times two, eighteen ways.

Subtract seventy-two. Two diagonal rooks: six pairs, times four spots for the last rook. Add back twenty-four.

Three diagonal rooks: four ways. So ninety-six minus seventy-two plus twenty-four minus four is forty-four!

## Recap

Count everything, subtract the bad ones, then fix the overlaps until each one counts once.

You've got this!
