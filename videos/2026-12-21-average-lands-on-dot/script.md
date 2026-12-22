# Pick 3 of 25 Dots: Is the Average a Dot? | AMC 10 Counting

## The question

Three friends, three posts, a five by five garden.

When does their average spot land exactly on a post?

Twenty-five points have x and y each from zero to four.

Choose three different points.

In how many ways are the average x and the average y both whole numbers?

Hi, I'm Vantee.

Choice A, two hundred. Choice B, two hundred thirty-two. Choice C, two hundred forty-eight.

Choice D, two hundred sixty-four. Choice E, two hundred ninety-six.

Order doesn't matter: we're picking a group of three.

An average of three numbers is whole when their sum is a multiple of three. We need that for x and for y.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Fold Into Boxes

Let's use remainders when we divide by three. For a sum, only they matter.

Zero and three give remainder zero. One and four give remainder one. Two gives remainder two.

All the same works, like one plus one plus one. All different works: zero plus one plus two.

Two alike and one different never works, like one plus one plus two, which is four.

So the rule is: remainders all the same, or all different.

Sort the points by both remainders. Slide columns three and four onto columns zero and one.

Do the same with the rows. Twenty-five points fold into a three by three table of boxes.

The box zero, zero holds four points: x is zero or three, and y is zero or three.

Boxes with one remainder of two hold two points. The box two, two holds just one.

Case one: all three points in one box. Choosing three of four gives four ways.

The four boxes of four give sixteen. Smaller boxes can't hold three points.

Could two points share a box, with another point elsewhere? No: two matching remainders force a match.

Case two: three different boxes. One y remainder and three different x remainders: a whole row.

One x remainder and three different y remainders: a whole column.

Or one box in each row and column, a spread-out pattern. Three, then two, then one choice: six.

Multiply the box sizes. Row zero: four times four times two, thirty-two.

Row one: thirty-two again. Row two: two times two times one, four. Rows give sixty-eight.

The columns match the rows: another sixty-eight.

A spread-out pattern uses every x remainder once and every y remainder once.

The x part is two times two times one, and the y part is the same: sixteen in all. Six patterns give ninety-six.

Total: sixteen plus sixty-eight plus sixty-eight plus ninety-six. The answer is two hundred forty-eight!

## Solution 2: Split x and y

Here's a slicker way. Allow order and repeats for now, and handle x and y separately.

Count lists of three x values, in order, whose sum is a multiple of three.

Same remainders: two cubed plus two cubed plus one cubed, seventeen.

All different: six orders, times two times two times one, twenty-four. That's forty-one lists.

The y lists number forty-one too. So there are forty-one squared, one thousand six hundred eighty-one point lists.

Now remove the repeats. All three points equal: twenty-five lists.

Exactly two equal: by our rule, the odd point must sit in their box.

Sixteen points have three box-mates, and eight have one. That's fifty-six pairs.

Times three spots for the odd point: one hundred sixty-eight lists.

One thousand six hundred eighty-one, minus twenty-five, minus one hundred sixty-eight, is one thousand four hundred eighty-eight.

Each group of three shows up in six orders. Divide by six: two hundred forty-eight again!

Pick this way when the x rule and the y rule don't affect each other.

## Common traps

Choice B, two hundred thirty-two, forgets the sixteen same-box groups.

Choice D, two hundred sixty-four, counts the same-box groups twice: two hundred forty-eight plus sixteen.

Choice A, two hundred, is what you'd get with only three of the six spread-out patterns.

Those three all slant one way. It's easy to miss the three that slant the other way.

Choice E, two hundred ninety-six, is what you'd get counting nine patterns. There are exactly six.

## Your turn: a variant

Your turn! Now x and y each go from zero to five: thirty-six points.

How many groups of three different points have whole-number averages?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Now every remainder has two values: zero and three, one and four, two and five.

So all nine boxes hold four points. Groups inside one box: nine times four, thirty-six.

Lines of boxes: three rows, three columns and six spread-out patterns. That's twelve.

Each gives four cubed, sixty-four. Twelve times sixty-four is seven hundred sixty-eight.

Thirty-six plus seven hundred sixty-eight. The answer is eight hundred four!

## Recap

When a sum must be divisible by a number, swap each item for its remainder.

Then count only the remainder patterns that work.

See you at the next one!
