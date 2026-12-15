# a² + b² Divisible by 65: How Many Pairs?

## The question

Sixteen thousand nine hundred pairs. More or fewer than one thousand pass? Guess!

Here's today's AMC 10-style question.

Pick whole numbers a and b, each from one to one hundred thirty.

For how many ordered pairs is a squared plus b squared divisible by sixty-five?

Choice A: two hundred twenty-five. B: four hundred fifty. C: nine hundred.

Choice D: one thousand two hundred ninety-six. E: one thousand eight hundred.

Hi, I'm Vantee.

Ordered means a is one, b is two is a different pair from a is two, b is one.

One hundred thirty times one hundred thirty makes sixteen thousand nine hundred pairs to sort.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: split 65

Check every pair by hand? No thanks. Sixty-five is five times thirteen, and they share no factor.

So a number is divisible by sixty-five exactly when it's divisible by five AND by thirteen.

Next, only remainders matter. Add five to a, and a squared grows by a multiple of five.

Start with five. Square the remainders zero to four: zero, one, four, four, one.

Which sums make a multiple of five? Zero plus zero, one plus four, four plus one. Nothing else.

Count the cells: one, plus four, plus four. Nine good cells out of twenty-five.

Now thirteen. A lucky fact: five squared is twenty-five, one less than twenty-six.

So if a is five times b, a squared plus b squared is twenty-six b squared.

That's a multiple of thirteen, so every b has a partner.

Look at the squares by thirteen. Each nonzero result shows up exactly twice.

So each nonzero b gets exactly two partners by thirteen: five b and eight b.

And b with remainder zero pairs only with zero.

One, plus twelve times two: twenty-five good cells out of one hundred sixty-nine.

Now glue them together. Each number has a remainder by five and a remainder by thirteen.

From one to sixty-five, every combination of those two remainders appears exactly once.

Why? Numbers sharing both would differ by a multiple of sixty-five. They're too close for that!

So in a sixty-five by sixty-five block, a good pair is a good five-cell AND a good thirteen-cell.

That's nine times twenty-five: two hundred twenty-five good pairs per block.

One hundred thirty is two blocks of sixty-five, across AND down. That's four blocks.

Four times two hundred twenty-five is nine hundred. The answer is C!

## Solution 2: magic partners

Here's a second way: fix b, and hunt for its partners a.

Notice that eight squared plus one is sixty-five.

So a equals eight b gives sixty-four b squared plus b squared. That's sixty-five b squared!

Eighteen works too. Eighteen squared plus one is three hundred twenty-five: five times sixty-five.

So do fifty-seven and forty-seven: sixty-five minus eight, and sixty-five minus eighteen.

Only the remainder by sixty-five matters. For b equals one: eight, eighteen, forty-seven, fifty-seven, and each one plus sixty-five.

By five, a is two b or three b, since two squared is one less than five.

By thirteen, five b or eight b. Two times two: four partners per block. No others.

Sort the b values first. Up to one hundred thirty: twenty-six multiples of five, ten of thirteen, two of both.

That leaves ninety-six b values with no factor of five or thirteen. Each gets eight partners.

Ninety-six times eight is seven hundred sixty-eight.

Twenty-four b values are multiples of five only. Then a must be a multiple of five as well: four partners each, ninety-six.

Eight b values are multiples of thirteen only: four partners each, thirty-two.

Last, b is sixty-five or one hundred thirty. Then a is sixty-five or one hundred thirty as well: two partners each, four.

Seven hundred sixty-eight, plus ninety-six, plus thirty-two, plus four: nine hundred again!

When would you pick this way? When you'd rather count row by row, or want a solid double-check.

## Common traps

Choice A, two hundred twenty-five, is just one block. It forgets the other three.

Choice B, four hundred fifty, doubles only once. But we double across AND down.

Choice E, one thousand eight hundred, is what you'd get if you doubled to include swapped pairs.

But the grid already counts a, b and b, a as different cells. Doubling counts them twice.

Choice D, one thousand two hundred ninety-six, is thirty-six squared. No step here gives it.

## Your turn: a variant

Your turn! Now a and b each go from one to twenty.

How many ordered pairs make a squared plus b squared divisible by ten?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Ten is two times five. By two, a and b must be both even or both odd: two of four cells.

By five, we already know the count: nine cells.

Two times nine is eighteen per ten by ten block. Twenty is two blocks across and down.

Four times eighteen: seventy-two pairs!

## Recap

So, more or fewer than one thousand? Fewer: nine hundred, just under!

Big divisor? Split it into parts with no common factor. Count good remainders for each, then multiply.

Then count the full blocks in the range, across AND down.

Keep exploring, and I'll see you next time!
