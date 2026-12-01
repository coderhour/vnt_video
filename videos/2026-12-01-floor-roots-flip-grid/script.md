# Add 500 Square Roots, Rounded Down | AMC 10 Floor Function

## The question

Your calculator just died, and five hundred square roots are left to add.

A box of dots can do it.

Here's the AMC 10-style question.

Take root five, root ten, root fifteen, and so on, up to root two thousand five hundred.

Round each one down to a whole number. Then add all five hundred of them.

Choice A: sixteen thousand four hundred fifteen. Choice B: sixteen thousand four hundred thirty-five.

Choice C: sixteen thousand four hundred forty-five. Choice D: sixteen thousand four hundred fifty-five.

Choice E: sixteen thousand four hundred sixty-five.

Hi, I'm Vantee.

These floor brackets mean round down. Root five is a bit more than two, so it counts as two.

The choices are only ten apart, so every single term matters.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count each value

Welcome back! Let's ask a friendlier question. How many times does each whole number show up?

Root of a number rounds down to seven when the number is at least forty-nine, but below sixty-four.

Our numbers are multiples of five. Between forty-nine and sixty-four sit fifty, fifty-five and sixty.

So seven shows up three times. Every value counts the multiples of five in one gap between squares.

Let's list the values five to nine. The squares are twenty-five, thirty-six, forty-nine, sixty-four, eighty-one, one hundred.

Twenty-five, thirty, thirty-five are below thirty-six. So five shows up three times.

Then six appears twice, seven appears three times, eight appears four times, and nine appears three times.

Now jump five values ahead. Each gap between squares gets exactly ten longer.

Both ends of the gap move by a multiple of five, so each count goes up by exactly two.

So the values ten to fourteen show up five, four, five, six, five times.

The first block is special. Root five to root twenty give two, three, three, four. That adds to twelve.

Now a block total. In the block five to nine, pretend every number is the middle value, seven.

Fifteen numbers, so that's seven times fifteen, one hundred five.

Five and nine both show up three times, so they cancel around seven.

Six is one below seven, twice. Eight is one above, four times. That's two extra.

So the block total is one hundred seven. Every block gets the same two extra, since every count grew by two.

Each block total is middle value times block size, plus two.

Block sizes go fifteen, twenty-five, up to ninety-five. Middle values go seven, twelve, up to forty-seven.

With the first block's twelve, the ten block totals add to sixteen thousand three hundred ninety-five.

One term is left: root two thousand five hundred is exactly fifty.

Add fifty, and the total is sixteen thousand four hundred forty-five. The answer is C!

## Solution 2: Flip the grid

Now the clever way. Draw each rounded root as a column of dots.

Column number j gets as many dots as root of five times j, rounded down. So our sum counts the dots.

Five hundred columns, none taller than fifty. They fit in a box with twenty-five thousand spots.

So let's count the empty spots instead, one row at a time.

Row k is empty in column j when five times j is below k squared.

Row four: five, ten and fifteen are below sixteen. So row four has three empty spots.

In general, take k squared minus one, divide by five, and round down.

Squares from one to fifty add to forty-two thousand nine hundred twenty-five. The minus ones take away fifty.

Rounding down drops remainders zero, three, three, zero, four in every block of five. That's one hundred in all.

Empty spots: forty-two thousand nine hundred twenty-five, minus fifty, minus one hundred, over five. That's eight thousand five hundred fifty-five.

Twenty-five thousand minus eight thousand five hundred fifty-five is sixteen thousand four hundred forty-five. Same answer!

When would you pick this one? When the list is long, flip it, and count by rows instead.

## Common traps

Now the traps. Each wrong choice is a slip in the empty-spot count.

Choice A is what you'd get with k squared over five and no rounding at all. That's eight thousand five hundred eighty-five empty.

Choice B is what you'd get counting multiples of five up to AND including k squared. That's eight thousand five hundred sixty-five.

But if k squared is a multiple of five, that spot is on the curve, and it's filled. Ten rows have one.

You'd get choice D by taking those ten spots back twice, and E by taking back thirty.

## Your turn: a variant

Your turn! Add up root of two times j, rounded down, for j from one to fifty.

That's root two, root four, root six, up to root one hundred.

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

The box is fifty by ten, so five hundred spots.

Row k has empty spots equal to k squared minus one, cut in half, then rounded down.

Rows one to ten: zero, one, four, seven, twelve, seventeen, twenty-four, thirty-one, forty, forty-nine.

Those add to one hundred eighty-five. Five hundred minus one hundred eighty-five is three hundred fifteen!

## Recap

To add rounded-down roots, count dots under the curve. Or flip it, and count empty spots by row.

Watch the spots right on the curve. They're filled, not empty.

Thanks for watching, and see you at the next one!
