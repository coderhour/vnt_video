# a² + ab + b² divisible by 63

## The question

Maya and Leo each pick a whole number from one to forty-two.

A pair wins if a squared plus a b plus b squared is divisible by sixty-three. How many win?

Here's today's AMC 10-style question. Maya picks a, Leo picks b.

For how many ordered pairs is a squared plus a times b plus b squared divisible by sixty-three?

Choice A: thirteen. B: twenty-six. C: twenty-eight. D: forty-eight. E: fifty-two.

Hi, I'm Vantee.

Ordered means Maya one, Leo two differs from Maya two, Leo one. Equal picks count too.

That's forty-two times forty-two: one thousand seven hundred sixty-four pairs.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: nine, then seven

Sixty-three is nine times seven. Let's handle the nine first, then the seven.

Here's a handy rewrite: our sum equals a minus b, all squared, plus three times a times b.

Check: a minus b, squared, is a squared minus two a b plus b squared. Add three a b to get back.

We need the sum to be a multiple of three. Three a b already is, so a minus b, squared, must be too.

A square is a multiple of three only if the number is. So a minus b is a multiple of three.

Now push on to nine. If a minus b is a multiple of three, its square is a multiple of nine.

So three a b must be a multiple of nine as well. That means a times b is a multiple of three.

So a or b is a multiple of three. And they differ by a multiple of three, so BOTH are.

For example, a is one and b is four gives twenty-one. A multiple of three, but not of nine.

And if both are multiples of three, every term has a factor of nine. The nine is done!

So write a as three x and b as three y. Then x and y each go from one to fourteen.

Our sum becomes nine times x squared plus x y plus y squared. That inner part needs a seven.

Adding seven to x or y changes it by a multiple of seven. So only remainders by seven matter.

Let's fill a seven by seven table of remainders. Green means a remainder of zero.

Row zero has just one green cell. With x at zero, the sum is y squared, so y must be zero too.

Every other row has exactly two green cells: y equals two x, or y equals four x.

Try y equals two x: x squared plus two x squared plus four x squared is seven x squared!

And y equal to four x gives twenty-one x squared. Both are multiples of seven.

So one, plus six rows times two: thirteen green cells.

Now x and y each run from one to fourteen. That hits every remainder by seven exactly twice.

So each green cell shows up two times two: four times.

Four times thirteen is fifty-two. The answer is E!

## Solution 2: hidden factors

Here's a slicker way to handle the seven. Keep step one: a is three x, b is three y.

Look at x minus two y, times x minus four y. Multiply it out.

We get x squared, minus six x y, plus eight y squared.

Our sum minus this product is seven x y minus seven y squared: a multiple of seven!

So seven divides our sum exactly when seven divides this product.

Seven is prime, so it must divide a factor: x minus two y, or x minus four y.

Fix x. As y goes from one to seven, two y hits every remainder by seven once.

So two values of y from one to fourteen make x minus two y a multiple of seven.

Fourteen x values, two partners each: twenty-eight. The other factor works alike: twenty-eight more.

Some pairs got counted twice, those where both factors work. When does that happen?

Then two y and four y match x by seven, so their gap, two y, is a multiple of seven.

So y is seven or fourteen, and then x is as well: two times two, four pairs.

Twenty-eight plus twenty-eight minus four: fifty-two again!

When would you pick this way? When a sum feels stuck, look for a product hiding inside it.

## Common traps

Choice A, thirteen, counts one block only. But fourteen is two blocks, across AND down.

Choice B, twenty-six, doubles only once. Both x and y double, so it's times four.

Choice C, twenty-eight, is what you'd get with one partner per row: four times seven.

Choice D, forty-eight, forgets the zero-zero cell: four times twelve.

## Your turn: a variant

Your turn! Now a and b each go from one to seventy-eight.

How many ordered pairs make the same sum divisible by one hundred seventeen?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

One hundred seventeen is nine times thirteen. So again a is three x, b is three y.

Try x equals one. Then y equals three gives thirteen.

And y equals nine gives ninety-one: seven times thirteen. Those are the only two in that row.

So y is three x or nine x. One, plus twelve rows times two: twenty-five cells per block.

Now x and y go up to twenty-six: two blocks each way. Four times twenty-five: one hundred pairs!

## Recap

So Maya and Leo have fifty-two winning pairs, out of one thousand seven hundred sixty-four.

Big divisor? Split it. Here the nine forces multiples of three; a remainder table handles the seven.

Happy solving!
