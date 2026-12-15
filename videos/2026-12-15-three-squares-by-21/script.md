# a²+b²+c² Divisible by 21: How Many? | AMC 10 Number Theory

## The question

Three friends each pick a number from one to twenty-one.

They square and add. When does twenty-one divide it?

How many ordered triples a, b, c, each from one to twenty-one,

make a squared plus b squared plus c squared divisible by twenty-one?

Hi, I'm Vantee.

Choice A, three hundred eighty-four. Choice B, three hundred ninety-two.

Choice C, four hundred thirty-two. Choice D, four hundred forty-one. Choice E, five hundred twelve.

Ordered means one, two, three and three, two, one count as different triples.

Twenty-one is three times seven. So the total must be divisible by three AND by seven.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort by Remainders

Let's start with three. What remainder does a square leave when you divide by three?

One squared is one, two squared is four, three squared is nine. Remainders one, one, zero.

Adding three never changes a square's remainder. So multiples of three leave zero, the rest leave one.

Add three squares. Each number that's NOT a multiple of three adds one to the remainder.

So that count must be zero or three. All three are multiples of three, or none are.

Now seven. Let's make a list: square one through seven, then divide by seven.

The remainders are one, four, two, two, four, one, and zero.

So a square can only leave zero, one, two or four.

Three of them add to at most four plus four plus four, twelve. So we need zero or seven.

Zero means all three numbers are multiples of seven.

Seven needs one, two and four, one of each. Nothing else adds to seven.

Let's color one to twenty-one by the remainder of its square.

Each of the colors one, two and four gets six numbers. The multiples of seven get three.

Case one: one number of each color. There are six ways to hand the colors to a, b and c.

Now the rule for three. Each color holds two multiples of three and four other numbers.

All multiples of three: two cubed, eight ways. None: four cubed, sixty-four ways.

That's seventy-two for each order. Six orders give four hundred thirty-two.

Case two: all three numbers are seven, fourteen or twenty-one.

Only twenty-one is also a multiple of three. So all of them gives just one triple.

None of them: seven or fourteen each time, two cubed, eight. Case two gives nine.

Total: four hundred thirty-two plus nine. The answer is four hundred forty-one!

## Solution 2: The 3 × 7 Grid

Here's a faster way. Let's put one to twenty-one in a grid.

Rows: the remainder when you divide by three. Columns: the remainder when you divide by seven.

Every cell gets exactly one number, so picking a number means picking a row and a column.

The rule for three only looks at rows. The rule for seven only looks at columns.

Rows: all three in row zero is one way. None in row zero is two cubed, eight. Nine ways.

Columns: all three in column zero is one way.

Or the colors one, two and four: six orders, and two columns per color. Six times eight, forty-eight.

So forty-nine column choices, and nine times forty-nine is four hundred forty-one.

When would you pick this one? When the divisor splits into two parts with no common factor.

## Common traps

Choice C, four hundred thirty-two, is case one alone. It forgets all multiples of seven.

Choice B, three hundred ninety-two, is eight times forty-nine. It forgets all multiples of three.

Choice A, three hundred eighty-four, is eight times forty-eight. It forgets both.

Choice E, five hundred twelve, is two to the ninth. It has no factor of three or seven.

By the grid, the answer is a multiple of nine AND of forty-nine. Only four hundred forty-one is.

Last, twenty-one cubed over twenty-one is also four hundred forty-one. That's a guess, not a proof.

## Your turn: a variant

Your turn! How many ordered pairs a, b, each from one to fifteen,

make a squared plus b squared divisible by fifteen?

Pause the video and try it, then comment what you get!

*(Pause and try it: 5 s countdown)*

Fifteen is three times five.

Three first: zero plus one is one, one plus one is two. So both must be multiples of three: just one way.

Five next. A square divided by five leaves only zero, one or four.

Two squares add to zero or five: either both are zero, or one is a one and one is a four.

Both being zero is one way. One and four: two orders, times two times two, eight. That's nine.

One times nine: there are nine ordered pairs. Here they all are!

A one in fifteen guess would say fifteen. Wrong! So count, don't guess.

## Recap

To test divisibility by twenty-one, test three and seven separately.

List the remainders squares can leave, count each part, then multiply.

Keep that pencil moving!
