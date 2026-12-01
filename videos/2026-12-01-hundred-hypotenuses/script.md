# Which Numbers Can Be a Hypotenuse? | AMC 10-Style Level 5

## The question

From one to one hundred, can more numbers be a hypotenuse, or fewer? Guess now!

Hi, I'm Vantee.

Here's the AMC 10-style question. Take each whole number n from one to one hundred.

Is there a right triangle with whole-number sides and hypotenuse n?

For how many n is the answer yes? Eleven, twenty, thirty-seven, forty-two, or forty-four?

The hypotenuse is the longest side, across from the right angle.

All three sides must be whole numbers. Five works, thanks to the three, four, five triangle.

We count every n that can be the hypotenuse of SOME such triangle.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: find the base triangles

Our strategy: find the building blocks first.

Double the three, four, five triangle and you get six, eight, ten. Still a right triangle!

So every multiple of five is a hypotenuse: five, ten, fifteen, all the way to one hundred.

Going backwards, any whole-number right triangle shrinks to a basic one with no common factor.

Basic triangles come from a classic recipe. Pick two whole numbers, a bigger m and a smaller k.

The legs are m squared minus k squared, and two times m times k.

The hypotenuse is m squared plus k squared.

For a basic triangle, m and k share no factor, and one is odd, the other even.

Use m equals two and k equals one. Legs three and four, hypotenuse five!

Let's make a table of m squared plus k squared, up to one hundred.

We get five, thirteen, seventeen, twenty-five, twenty-nine, thirty-seven, and forty-one.

Then fifty-three, sixty-one, sixty-five, seventy-three, eighty-five, eighty-nine, and ninety-seven.

Twenty-five, sixty-five, and eighty-five are multiples of five. Their multiples are already counted.

That leaves eleven base numbers, and every one of them is prime.

Now count the multiples of each base number, up to one hundred.

Five has twenty multiples. Thirteen has seven. Seventeen has five.

Twenty-nine has three. Thirty-seven and forty-one have two each.

The five primes above fifty have just one multiple each: themselves.

Twenty plus seven plus five plus three plus two plus two plus five. That's forty-four.

But wait! Sixty-five is a multiple of five AND thirteen. We counted it twice.

Eighty-five is a multiple of five and seventeen. Also counted twice.

Every other pair of base primes multiplies past one hundred.

Forty-four minus two is forty-two. The answer is forty-two, choice D!

So fifty-eight numbers fail. More numbers fail than work!

## Solution 2: the prime rule sieve

Here's a shortcut. Look at our primes: five, thirteen, seventeen, twenty-nine, and so on.

Divide each one by four. The remainder is always one!

Here's the known rule: n works exactly when one of its prime factors does that.

Primes like three, seven, and eleven leave remainder three. On their own, they never work.

So let's sieve a hundred grid. Shade the multiples of five: twenty squares.

Thirteen shades six NEW squares, since sixty-five is already shaded.

Seventeen adds four new squares. Eighty-five was already shaded.

Twenty-nine adds three, thirty-seven two, forty-one two, and the last five primes one each.

Twenty plus six plus four plus three plus two plus two plus five is forty-two. Same answer!

When would you pick this one? When you know the rule and want to skip the recipe table.

## Common traps

Choice A, eleven, is what you'd get counting only the primes. But ten works too: six, eight, ten.

Choice B, twenty, is what you'd get from the three, four, five family alone. It misses thirteen.

Choice C, thirty-seven, is what you'd get if your table stopped at fifty.

Then fifty-three, sixty-one, seventy-three, eighty-nine, and ninety-seven go missing.

Choice E, forty-four, counts sixty-five and eighty-five twice. Remove the doubles!

## Your turn: a variant

Your turn! For how many n from one to seventy is there a right triangle with hypotenuse n?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

The base primes up to seventy: five, thirteen, seventeen, twenty-nine, thirty-seven, forty-one.

Then fifty-three and sixty-one. That's eight base primes.

Now count multiples: fourteen, five, four, two, and one each for the last four. That's twenty-nine.

Sixty-five got counted twice, and eighty-five is past seventy. So the answer is twenty-eight!

## Recap

Big idea: every whole-number right triangle is a scaled-up basic one.

So find the base primes, count their multiples, and never count a number twice.

Keep exploring!
