# Six Marbles, No Color Match in a Row? | AMC 10-Style Level 4

## The question

Ninety, minus three times thirty, is zero.

So why can these marbles still come out with no match?

Hi, I'm Vantee.

Today's AMC 10-style puzzle: a bag has two red, two blue and two green marbles.

All six are drawn one at a time, at random, and none go back in.

What's the probability that no two marbles drawn one right after the other are the same color?

Choice A, eight over forty-five. Choice B, four over fifteen. Choice C, three over ten.

Choice D, one over three. Or choice E, two over five.

Line the marbles up in the order they come out. That makes a row of six.

Marbles of the same color are twins. Twins must never touch.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: glue the twins

Welcome back! Our strategy: count every row, then take away the bad ones.

If all six marbles were different, there'd be six factorial orders: seven hundred twenty.

But each pair of twins can swap without changing the row. So divide by two, three times.

Seven hundred twenty over eight is ninety color rows.

Every color row covers eight of those orders, so all ninety are equally likely.

Now the bad rows. Say the two reds touch. Glue them into one wide piece.

That leaves five pieces: the glued reds, then blue, blue, green, green.

Five factorial is one hundred twenty. Two loose pairs, so divide by four: thirty bad rows.

The blues and the greens work the same way: thirty each.

Take away three times thirty, and we get zero. That's our surprise!

Here's the catch: a row where the reds AND the blues touch was taken away twice.

So add those rows back. Glue two pairs: four pieces, with one loose pair.

Four factorial over two is twelve. Three ways to pick the two pairs makes thirty-six.

A row with three touching pairs was taken away three times, then added back three times.

So take it away once more. Glue all three pairs: three factorial, six rows.

Ninety, minus ninety, plus thirty-six, minus six. That leaves thirty good ones.

Thirty out of ninety is one third. That's choice D!

## Solution 2: draw by draw

Here's a second way: go draw by draw. The first marble can be any color. Say it's red.

Five marbles are left, and four of them aren't red. So the second is safe with chance four fifths.

Say it's blue. Now one red, one blue and two greens are left. The third can't be blue.

So the path splits: green, with chance two fourths, or red again, with chance one fourth.

Take the green path. One red, one blue and one green are left.

The fourth marble can't be green. That's safe with chance two thirds.

The last two differ from it, and from each other, so nothing can match.

Four fifths, times two fourths, times two thirds: that's four fifteenths.

Now the red path. One blue and two greens are left.

Only green, blue, green keeps the greens apart. That's one of three equal chances: one third.

Four fifths, times one fourth, times one third: that's one fifteenth.

Add the two paths: four fifteenths plus one fifteenth is five fifteenths. One third again!

When would you pick this one? When there are only a few marbles, so the paths stay short.

## Common traps

Choice E, two fifths, is thirty-six over ninety. It forgets to take away the last six.

Choice B, four fifteenths, is the green path alone. It forgets the path where red comes back.

Choice A, eight over forty-five, is what you'd get if you multiply the green path by two thirds again.

But after a safe fourth marble, the last two can't go wrong.

Choice C, three tenths, is half of three fifths, the chance that the first three draws are safe.

But it isn't half: the green path finishes safely two thirds of the time, the red path one third.

## Your turn: a variant

Your turn! Six marbles again: two red, two blue, one green and one yellow.

All six are drawn one at a time. What's the probability that no two in a row match?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

All rows: six factorial over two, over two again, is one hundred eighty.

Glue the reds: five factorial over two, sixty rows. Glue the blues: sixty more.

Glue both pairs: four factorial, twenty-four.

One hundred eighty, minus one hundred twenty, plus twenty-four: that leaves eighty-four good ones.

Eighty-four out of one hundred eighty is seven fifteenths!

## Recap

To keep twins apart, glue the twins that touch, and count those rows.

Then take away, add back, take away: the signs flip with every extra glued pair.

Now go try the variant again without me!
