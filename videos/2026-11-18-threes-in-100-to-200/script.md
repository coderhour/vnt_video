# 162 Hides Four 3s: How Many in 100 × … × 200? | AMC 8 Number Theory

## The question

Most multiples of three hide one three. One hundred sixty-two hides FOUR!

Here's an AMC 8-style question. Multiply every whole number from one hundred to two hundred.

What is the largest whole number k so that three to the k divides that product?

The choices are thirty-three, forty-eight, forty-nine, fifty, and ninety-seven.

Hi, I'm Vantee.

Three to the k means three times three times three, with k threes.

So k is how many factors of three hide inside the product, counting repeats.

Like eighteen: it's two times three times three. That's two threes.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count in layers

Welcome back! A number that isn't a multiple of three adds no threes. So only multiples of three matter.

The first one after one hundred is one hundred two. That's three times thirty-four.

The last one before two hundred is one hundred ninety-eight. That's three times sixty-six.

Sixty-six minus thirty-four, plus one, is thirty-three multiples of three.

Each gives one three. But one hundred eight is four times twenty-seven. It hides THREE threes!

So let's count in layers. Multiples of nine give a second three. Multiples of twenty-seven give a third.

Multiples of nine run from one hundred eight, nine times twelve, to one hundred ninety-eight, nine times twenty-two.

Twenty-two minus twelve, plus one, is eleven. So the second layer adds eleven threes.

Multiples of twenty-seven: one hundred eight, one hundred thirty-five, one hundred sixty-two, one hundred eighty-nine. Four more.

Multiples of eighty-one: eighty-one is too small, so only one hundred sixty-two, two times eighty-one. One more.

Three times eighty-one is two hundred forty-three. That's past two hundred, so we can stop.

Add the layers: thirty-three plus eleven plus four plus one is forty-nine! Choice C.

Check one hundred sixty-two. It sits in all four layers, and it really has four threes.

## Solution 2: top minus bottom

Here's another way. One times two, all the way to two hundred, splits into two parts.

One to ninety-nine, times our product. So our threes are the threes up to two hundred, minus the threes up to ninety-nine.

Careful: stop at ninety-nine, not one hundred, because one hundred is IN our product.

Counting from one is quick. Two hundred divided by three, ignoring the remainder, is sixty-six multiples of three.

Divide by nine, twenty-seven and eighty-one, ignoring remainders: twenty-two, seven and two.

Sixty-six plus twenty-two plus seven plus two makes ninety-seven. That's ninety-seven threes up to two hundred.

Ninety-nine divided by three, nine, twenty-seven and eighty-one gives thirty-three, eleven, three and one. That's forty-eight.

Ninety-seven minus forty-eight is forty-nine. Same answer!

Bonus: one to ninety-nine has forty-eight threes, and one hundred to two hundred has forty-nine.

When would you pick this one? When finding the first multiple inside the range is a pain.

## Common traps

Choice A, thirty-three, counts only the first layer. It misses the extra threes in numbers like one hundred sixty-two.

Choice B, forty-eight, is the count for one to ninety-nine. That's the part we take away, not our product.

Choice D, fifty, is what you'd get if you counted both eighty-one and one hundred sixty-two in the top layer.

But eighty-one is less than one hundred, so it isn't in our product!

Choice E, ninety-seven, is every three up to two hundred. You'd get it if you forgot to take away one to ninety-nine.

## Your turn: a variant

Your turn! Same product: one hundred times one hundred one, all the way to two hundred.

This time, how many factors of FIVE does it have?

Drop your answer in the comments, then pause and give it a try!

*(Pause and try it: 5 s countdown)*

First layer: multiples of five. One hundred is five times twenty, and two hundred is five times forty.

Both ends count this time! Forty minus twenty, plus one, is twenty-one.

Second layer: multiples of twenty-five. One hundred, one hundred twenty-five, one hundred fifty, one hundred seventy-five, two hundred. Five more.

Third layer: one hundred twenty-five, which is five times five times five. Two times that is two hundred fifty, too big. One more.

Twenty-one plus five plus one is twenty-seven fives!

## Recap

The big idea: to count the threes in a product, count in layers.

Multiples of three give one three each. Multiples of nine give one more, then twenty-seven, and so on.

For a run of numbers, take the threes up to the last one, minus the threes before the first one.

Now go hunt for hidden threes, and I'll see you next time!
