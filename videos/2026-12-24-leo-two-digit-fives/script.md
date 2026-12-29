# 10 × 11 × … × 99: How Many 5s Inside? | AMC 8 Number Theory

## The question

Leo multiplies all the two-digit numbers. How many fives are hiding inside?

Hi, I'm Vantee.

Here's an AMC 8-style question. Leo multiplies all the two-digit numbers, from ten to ninety-nine.

What is the largest whole number k such that five to the k divides Leo's product?

Is it seventeen, eighteen, nineteen, twenty-one, or twenty-two?

Five to the k means five times five times five, and so on, with k fives.

So k is how many factors of five hide inside the product, counting repeats.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: count in layers

Welcome back! Five is prime, so only multiples of five can bring in a five. Let's count them.

The first is ten, five times two. The last is ninety-five, five times nineteen.

So count from two to nineteen. Nineteen minus two is seventeen. Plus one, because both ends count: eighteen.

Each of those gives at least one five. But seventy-five is three times five times five. It hides TWO fives!

So we need a second layer: multiples of twenty-five. Each one brings an extra five.

Those are twenty-five, fifty and seventy-five. Next is one hundred, which has three digits. So three extra.

A third layer would need five times five times five. That's one hundred twenty-five: too big, so we stop.

Eighteen from the first layer, plus three from the second. So k is…

Twenty-one, choice D!

## Solution 2: count from one

Here's another way. One times two, all the way to ninety-nine, splits into two parts.

One to nine, times Leo's product. So count the fives up to ninety-nine, then take away those up to nine.

Ninety-nine divided by five is nineteen, with a remainder. So there are nineteen multiples of five.

The three multiples of twenty-five bring three extra. That's twenty-two fives up to ninety-nine.

From one to nine, only the number five brings in a five. So take away one.

Twenty-two minus one is twenty-one. Same answer!

When would you pick this one? When finding the first multiple inside the range is a pain.

## Common traps

Choice B, eighteen, counts only the first layer. It misses the extra fives in twenty-five, fifty and seventy-five.

Choice A, seventeen, is what you'd get if you also forgot the plus one: nineteen minus two.

Choice C, nineteen, is what you'd get if you just counted multiples of five from one to ninety-nine.

But five itself has only one digit, so it's not in Leo's product. And the extra fives are missing.

Choice E, twenty-two, is the count for one to ninety-nine. You'd get it if you forgot to take away one to nine.

## Your turn: count the sevens

Your turn! Same product: ten times eleven, all the way to ninety-nine.

This time, how many factors of SEVEN does it have, counting repeats?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## Sevens: the answer

First layer: from fourteen, seven times two, to ninety-eight, seven times fourteen.

Fourteen minus two, plus one, is thirteen multiples of seven.

Second layer: multiples of forty-nine. That's forty-nine and ninety-eight. Two extra.

Third layer: seven times seven times seven is three hundred forty-three. Too big, so we stop.

Thirteen plus two is…

Fifteen sevens, well done!

## Recap

The big idea: count in layers. Multiples of five give one each, and multiples of twenty-five give one more.

If the numbers don't start at one, you can count from one, then take away the extra start.

Happy hunting, and see you at the next one!
