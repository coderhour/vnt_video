# 3432 Paths: Cross y = x At Least Twice? | AMC 10 Counting

## The question

Train tracks cut a seven by seven street grid corner to corner.

How many routes cross the tracks at least twice?

Here's the AMC 10-style version. A path goes from zero, zero to seven, seven.

It takes fourteen steps of length one, and each step goes right or up.

List the path's points that are not on the line y equals x, in order.

A switch is where a point below the line is followed by a point above it, or the reverse.

How many paths have at least two switches?

Is it one thousand four hundred thirty, two thousand two, two thousand two hundred eighty-eight, two thousand five hundred seventy-four, or three thousand three?

Hi, I'm Vantee.

A switch means the path crosses the line, like the taxi crossing the tracks.

This path dips below, crosses at two, two, and crosses back at four, four. Two switches.

This one touches the line and bounces back to the same side. That's not a switch.

Our goal: count the paths with two or more switches.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count the opposite

Welcome back! Two or more switches means many cases: two, three, up to six.

Let's count the opposite instead: paths with zero switches, or exactly one.

All paths first. Pick which seven of the fourteen steps go right: fourteen choose seven.

That's three thousand four hundred thirty-two paths in all.

Zero switches means the path never crosses. It stays on one side, and may touch the line.

Let's count the paths that stay on or below the line, with a counting table.

Each point gets the number of paths that reach it: the number on its left plus the number below it.

Points above the line get zero. The bottom row is all ones.

Row one: one, two, three, all the way to seven.

Row two: two, five, nine, fourteen, twenty, twenty-seven.

Rows three to six fill in the same way. Watch the numbers on the line.

Along the line they read one, one, two, five, fourteen, forty-two, one hundred thirty-two.

And the corner seven, seven gets four hundred twenty-nine.

These numbers on the line are called the Catalan numbers.

So four hundred twenty-nine paths stay below. Flip them over the line: four hundred twenty-nine stay above.

Zero switches: two times four hundred twenty-nine is eight hundred fifty-eight paths.

Now exactly one switch. The path crosses the line once, at some point where x and y are both a.

Cut it there. The first piece stays on one side, the second on the other. Neither one crosses.

The crossing point is one, one up to six, six. Each piece needs a point off the line.

Say it crosses at two, two. The first piece is two by two: the table says two ways.

The second piece is five by five: forty-two ways. Any first piece fits any second, so multiply: eighty-four.

All six crossing points: one hundred thirty-two, eighty-four, seventy, seventy, eighty-four, one hundred thirty-two.

They add up to five hundred seventy-two. That's for paths that start below the line.

Paths that start above give five hundred seventy-two more. So one switch: one thousand one hundred forty-four.

Now subtract: three thousand four hundred thirty-two, minus eight hundred fifty-eight, minus one thousand one hundred forty-four.

That leaves one thousand four hundred thirty! Choice A.

## Solution 2: the mirror trick

Here's a faster way to get four hundred twenty-nine, with no table.

Count the bad paths instead: the ones that go above the line. Each one touches y equals x plus one.

Mirror the part before that first touch across y equals x plus one. Zero, zero lands on minus one, one.

Now each bad path is a path from minus one, one to seven, seven: eight rights and six ups.

Each of those paths flips back to exactly one bad path, so the match is perfect.

So there are fourteen choose six, three thousand three bad paths.

So the good ones: three thousand four hundred thirty-two minus three thousand three is four hundred twenty-nine.

When would you pick this one? For one big Catalan number, fast. The table gives the whole list.

## Common traps

Choice E, three thousand three, takes away only the four hundred twenty-nine paths that stay below. It forgets the ones above.

Choice D, two thousand five hundred seventy-four, takes away only the zero-switch paths. That counts at least ONE switch.

Choice C, two thousand two hundred eighty-eight, takes away the one-switch paths but forgets the zero-switch ones.

Choice B, two thousand two, takes away the one-switch paths for one direction only: five hundred seventy-two, not one thousand one hundred forty-four.

## Your turn: a 5 by 5 grid

Your turn! Same rules, but go from zero, zero to five, five. How many paths have at least two switches?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## 5 by 5: the answer

All paths: ten choose five, two hundred fifty-two. Zero switches: two times forty-two, eighty-four.

One switch: one times fourteen, plus two times five, plus five times two, plus fourteen times one.

That's forty-eight, and doubled it's ninety-six. Two hundred fifty-two minus eighty-four minus ninety-six is seventy-two!

## Recap

When at least two is messy, count the opposite: zero and one.

Cut each path where it crosses the line, and multiply the pieces.

See you at the next one!
