# Exactly 49 Dots Inside: Add Every Area | AMC 10-Style Level 5

## The question

Rhea's square has exactly forty-nine dots inside. Guess its area before we start!

Here's the AMC 10-style question. All four corners of a square sit on lattice points.

Those are points whose two coordinates are both integers. The square may be tilted.

Exactly forty-nine lattice points lie strictly inside. What is the sum of all possible areas?

The five choices are sixty-four, one hundred two, one hundred fourteen, one hundred sixteen, and one hundred sixty-six.

Hi, I'm Vantee.

Dots on the edges don't count as inside. Only the forty-nine strictly inside do.

We need every area such a square can have, and then their total.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Pick's theorem and a list

Welcome back! For shapes with corners on dots, Pick's theorem links area and dots.

Area equals the inside dots, plus half the edge dots, minus one.

Now the edge dots. The dots on a side split it into equal steps.

This side goes six across and four up. It passes a dot halfway, so it has two steps.

Each side brings one corner plus the dots in between. So the edge dots are four times the steps.

Forty-nine, plus two times the steps, minus one. The area is forty-eight plus two times the steps.

Each step is at least one unit long. So the area is at least steps times steps.

Eight steps: forty-eight plus sixteen is sixty-four, and eight times eight is sixty-four. Just fits!

Nine steps needs eighty-one, but forty-eight plus eighteen is only sixty-six. More steps only get worse.

So the area is even, from fifty to sixty-four. By Pythagoras, it's across squared plus up squared.

Fifty is seven squared plus one squared. No dots in between, so one step. Forty-eight plus two is fifty!

Fifty is also five squared plus five squared. But that side has five steps, so it needs fifty-eight. That one fails!

Fifty-two is six squared plus four squared. Two steps, and forty-eight plus four is fifty-two!

Fifty-eight is seven squared plus three squared. That's one step, which needs fifty. Out!

Fifty-four, fifty-six, sixty and sixty-two aren't sums of two squares at all.

Sixty-four is eight squared plus zero squared: the upright square, with eight steps. It works!

Three squares work. Fifty plus fifty-two plus sixty-four is…

One hundred sixty-six! That's choice E.

## Solution 2: count the steps

Here's another way. Join the step dots across the square to cut it into small squares.

Two steps give two times two small squares. Each is three squared plus two squared, thirteen.

So the area is steps times steps times one small square. Let's test each number of steps.

One step gives fifty, the seven and one square. Two steps: fifty-two divided by four is thirteen. Both work.

Three steps: fifty-four over nine is six. No square on dots has area six.

Now four, five, six and seven steps.

Fifty-six, fifty-eight, sixty and sixty-two don't divide evenly by steps times steps.

Eight steps: sixty-four over sixty-four is one. The small square is one by one!

Pick this way when the list of areas gets long. Test the steps instead.

## Common traps

Choice A, sixty-four, counts only the upright square. Tilted squares count too!

Choice B, one hundred two, is fifty plus fifty-two. It leaves out the upright square.

Choice C, one hundred fourteen, assumes a tilted edge never passes a dot. It misses the fifty-two square.

Choice D, one hundred sixteen, is what you'd get if you missed the fifty square: sixty-four plus fifty-two.

## Your turn: twenty-five dots inside

Your turn! Same kind of square, but now exactly twenty-five lattice points lie strictly inside.

What is the sum of all possible areas?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Twenty-five dots: the answer

Twenty-five, plus two times the steps, minus one. The area is twenty-four plus two times the steps.

One step: twenty-six, five squared plus one squared. Four steps: thirty-two, four squared plus four squared.

Six steps: thirty-six, the upright six by six square. Two, three and five steps don't work. Seven is too many.

Twenty-six plus thirty-two plus thirty-six is…

Ninety-four!

## Recap

Pick's theorem turns dots into area, and the dots on each side tell us the steps.

Draw a tilted square on graph paper tonight, and count its dots. Until next time!
