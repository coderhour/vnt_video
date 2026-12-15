# Same Area, More Dots Inside? | AMC 10 Pick's Theorem

## The question

Which triangle holds more grid dots inside?

Lopsided or balanced? Guess now!

Hi, I'm Vantee.

Today's AMC 10-style triangle has corners at zero, zero; thirty, zero; and x, twelve.

Here x is a whole number from zero to thirty.

For how many values of x does it hold the most whole-number points strictly inside?

Eight, ten, eleven, fifteen, or sixteen?

The top corner slides along the line y equals twelve, one dot at a time.

Count the dots strictly inside, not on the edges. How many spots tie for the most?

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Pick's theorem

Welcome back! For shapes with corners on dots, there's a great tool: Pick's theorem.

Area equals the inside dots, plus half the edge dots, minus one.

Now slide the top corner. The base stays thirty, and the height stays twelve.

So the area is always one over two, times thirty, times twelve: one hundred eighty, for every x.

So Pick's theorem says: inside dots equal one hundred eighty-one, minus half the edge dots.

Fewer dots on the edges means MORE dots inside.

Three corners, plus twenty-nine dots between them on the bottom: thirty-two edge dots for every x.

The best case: the two slanted edges pass through no other dots.

Then the inside count is one hundred eighty-one minus sixteen, which is one hundred sixty-five.

So when does a slanted edge hit a dot? Let's test x equals nine.

The left edge goes nine across and twelve up. Nine and twelve share a factor of three.

So the edge splits into three equal hops: three across, four up. It hits two dots on the way.

At height y, the edge sits x times y over twelve across.

If x shares no factor with twelve, that's never whole until the top.

Twelve's prime factors are two and three. So x must be odd, and not a multiple of three.

The right edge goes thirty minus x across. Thirty is a multiple of two and three,

so thirty minus x passes the test exactly when x does.

Back to our hook. Lopsided x equals one shares nothing with twelve: one hundred sixty-five inside.

Balanced x equals fifteen shares a three on both edges. Each edge hits two dots.

That's thirty-six edge dots, so half is eighteen. One hundred eighty-one minus eighteen is one hundred sixty-three.

Lopsided wins! Now list all the winners:

one, five, seven, eleven, thirteen, seventeen, nineteen, twenty-three, twenty-five, twenty-nine.

Two in every block of six numbers, and five blocks. The answer is…

Ten values!

## Solution 2: double it into a parallelogram

No formula? Copy the triangle, spin it halfway around, and attach it along the right edge.

Now it's a parallelogram, with a top and a bottom both thirty long.

Count row by row, from height one to height eleven.

If a row's ends miss the dots, it holds thirty dots. If its ends land on dots, only twenty-nine.

Eleven rows times thirty is three hundred thirty, minus one for each row that loses a dot.

Now cut along the diagonal. The two halves match, so they split the inside dots evenly.

Dots ON the diagonal belong to neither half. So the best case: sides and diagonal miss every dot.

Then each half gets three hundred thirty over two: one hundred sixty-five. Same rule for x!

When would you pick this one? When you forget Pick's theorem, or want to double-check it.

## Common traps

Choice D: fifteen counts every odd x.

But three, nine, fifteen, twenty-one and twenty-seven share a three with twelve.

Choice A, the number eight, is what you'd get if you also crossed out five and twenty-five.

Thirty has a five, but five and twelve share nothing, and so do twenty-five and twelve.

Choice C: eleven is what you'd get if the list ran one step too far, to thirty-one.

Choice E: sixteen counts every even x. But an even x always puts extra dots on the slanted edges.

## Your turn: a variant

Your turn! Now the corners are zero, zero; twenty-four, zero; and x, ten.

Here x is a whole number from zero to twenty-four. How many values of x give the most inside dots?

Comment your answer, then pause and give it a go!

*(Pause and try it: 5 s countdown)*

Ten's prime factors are two and five. So x must be odd, and not a multiple of five.

Careful! Twenty-four isn't a multiple of five, so the right edge needs its own check.

Twenty-four minus x can't be a multiple of five, so the odd x can't be nine or nineteen.

From the twelve odd values, cross out five and fifteen, then nine and nineteen.

That leaves eight values!

## Recap

When the area can't change, most dots inside means fewest dots on the edges.

A slanted edge skips every dot between its ends when its across and up share no factor.

Now go try the variant again without me!
