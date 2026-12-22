# x³ + y³ + 3xy = 1: How Many Pairs? | AMC 10 Factoring

## The question

A game map has grid points from minus one hundred to one hundred, both ways.

A secret rule lights some of them up. How many?

Hi, I'm Vantee.

Here's the rule. x and y are integers, each from minus one hundred to one hundred.

Count the ordered pairs with x cubed plus y cubed plus three x y equals one.

Choice A, one hundred ninety-nine. Choice B, two hundred. Choice C, two hundred one.

Choice D, two hundred two. Choice E, four hundred one.

So we want every grid point where the two cubes, plus three x y, make exactly one.

That's over forty thousand points. Checking them one by one? No way. We need a pattern.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: name the sum

Welcome back! Let's test easy points. x is zero and y is one: zero, plus one, plus zero. That's one!

x is two and y is minus one: eight, minus one, minus six. One again!

Notice something? Every time, x plus y equals one.

So let's give the sum a name. Let s equal x plus y.

Cube it. The cube of s is x cubed, plus three x squared y, plus three x y squared, plus y cubed.

The two middle terms share three x y. So s cubed is x cubed plus y cubed, plus three x y times s.

So x cubed plus y cubed equals s cubed minus three x y s.

Put that into our equation: s cubed, minus three x y s, plus three x y, equals one.

Move things around: s cubed minus one equals three x y, times s minus one.

And s cubed minus one breaks into s minus one, times s squared plus s plus one.

So s minus one, times s squared plus s plus one minus three x y, equals zero.

Careful! Don't divide by s minus one. It might be zero. Instead, one of the two factors must be zero.

Case one: s equals one. Every pair with x plus y equals one works. A whole line of points!

Case two: the other factor is zero. Write s as x plus y and tidy up.

We get x squared minus x y plus y squared plus x plus y plus one equals zero.

Read it as a quadratic in x. The middle number is one minus y. The last number is y squared plus y plus one.

For a real x, b squared minus four a c can't be negative.

Here it works out to minus three, times y plus one, squared.

A square is never negative, so this is zero or less. It must be zero, so y equals minus one.

Then the quadratic is x squared plus two x plus one. That's x plus one, squared, so x is minus one too.

Check the point minus one, minus one. The cubes give minus one and minus one, plus three. That's one! A lone extra point.

Now count the line. y equals one minus x, and y can't go above one hundred.

So x is at least minus ninety-nine. And x is at most one hundred.

Minus ninety-nine up to zero is one hundred numbers. One up to one hundred makes two hundred.

Is the lone point on the line? Minus one plus minus one is minus two, not one. So it's a new point.

Two hundred plus one. The answer is two hundred one, choice C!

## Solution 2: the hidden third cube

A faster way uses a famous pattern: a cubed plus b cubed plus c cubed, minus three a b c, equals a plus b plus c, times a second factor.

That second factor is one over two, times three squares added up: a minus b, b minus c, and c minus a.

Now move the one over: x cubed plus y cubed plus three x y, minus one, equals zero.

Minus one is minus one, cubed. And plus three x y is minus three, times x, times y, times minus one.

So a is x, b is y, and c is minus one. The pattern fits!

The first factor, x plus y minus one, gives our line.

Three squares add to zero only if each one is zero. So x equals y equals minus one. Same answer!

When would you pick this way? When you see cubes plus three times a product. Hunt for the hidden third cube!

## Common traps

Now the traps. Choice B, two hundred, counts the line but forgets the lone point.

Choice A, one hundred ninety-nine, is what you'd get by also dropping one end of the line.

Choice D, two hundred two, is what you'd get letting x take all two hundred one values, plus the point.

But x equals minus one hundred needs y equals one hundred one. That's outside the map!

Choice E, four hundred one, is what you'd get by doubling the line for ordered pairs, plus the point.

But swapping x and y keeps you on the same line. Those swapped points are already counted.

## Your turn: a variant

Your turn! Now x and y are integers from minus fifty to fifty.

How many pairs satisfy x cubed plus y cubed plus six x y equals eight?

Pause the video and try it!

*(Pause and try it: 5 s countdown)*

Eight is two cubed, so c is minus two. And six x y is minus three, times x, times y, times minus two.

So the line is x plus y equals two, and the lone point is minus two, minus two.

On the line, y can't pass fifty, so x runs from minus forty-eight to fifty.

That's ninety-nine points. Add the lone point: one hundred pairs!

## Recap

Here's the key idea. a cubed plus b cubed plus c cubed minus three a b c is a plus b plus c, times a second factor.

That factor is zero only when a, b and c are all equal. Here that gave a line, plus one lone point.

Happy solving!
