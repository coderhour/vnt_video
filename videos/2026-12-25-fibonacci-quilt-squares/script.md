# 100 Fibonacci Squares: Last Digit? | AMC 10 Number Theory

## The question

A quilter cuts square patches with sides one, one, two, three, five.

She cuts ONE HUNDRED. What's the last digit of their total area?

Hi, I'm Vantee.

The sides are the Fibonacci numbers. After one and one, each number adds the two before it.

What is the units digit of F one squared, plus F two squared, all the way up to F one hundred squared?

F one hundred means the one hundredth number in the list. We square each number, then add them all.

We only want the units digit. That's the last digit of the total.

Good thing, too! If patch one is a centimeter wide, patch one hundred is over three hundred light years wide.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sew the quilt

The square of each number is the area of one patch. So let's sew the patches together and see the shape.

Two patches of side one make a one by two rectangle. A patch of side two fits its long side.

Now the quilt is two by three. The three fits the long side, then the five, and then the eight.

Six patches make one rectangle, eight by thirteen. No gaps, and no overlaps!

Let's check. One plus one plus four plus nine plus twenty-five plus sixty-four is one hundred four.

And eight times thirteen is one hundred four. It works!

Will the next patch always fit? The long side is thirteen, and the next patch has side thirteen. Perfect!

The new long side is eight plus thirteen. That's twenty-one, the next Fibonacci number again!

Each new long side adds the last two patch sides. That's the Fibonacci rule, so the next patch fits.

So one hundred patches make one giant rectangle: F one hundred by F one hundred one.

Our long sum is now ONE product! We just need to know how it ends.

Let's hunt for multiples of five. Place five is five, place ten is fifty-five, and place fifteen is six hundred ten.

Every fifth place! Why? Start at any multiple of five, and call the next number x.

Keep adding, and ignore any multiples of five. We get x, then x again, two x, three x, and five x.

Why can we ignore them? Adding a multiple of five never changes the remainder when we divide by five.

Five x is a multiple of five too! So the pattern starts over, and it never stops.

Five divides one hundred, so the number F one hundred is a multiple of five. It ends in zero or five.

Which one? Let's look at odd and even. The list goes odd, odd, even, then odd, odd, even again.

It has to repeat: odd plus odd is even, and odd plus even is odd. So every third place is even.

Three doesn't divide one hundred or one hundred one. So both sides of our rectangle are odd!

Odd times odd is odd. So the area is odd, and it's still a multiple of five.

An odd multiple of five always ends in five. That's choice C!

## Solution 2: the last-digit loop

Here's another way to finish. Keep the rectangle, but write down only last digits.

Add the last two digits, and keep only the units digit. Five plus eight is thirteen, so write three.

Keep going, row by row. Place sixty is zero, and then come one and one again!

The same start and the same rule give the same digits. So the loop is sixty places long.

One hundred minus sixty is forty. So F one hundred ends like F forty, in five.

Place one hundred one ends like place forty-one, in one.

Five times one is five. It matches!

The loop works for any place, but it takes sixty steps. Try fives and odds first, because they're quicker.

## Common traps

Choice A: one. That's how F one hundred one ends. But that's just one side, not the area.

Choice D: six. You'd get it by adding the last digits, five plus one. But for area, we multiply the sides.

Choice E: nine. It's the biggest digit, so it's a tempting guess. But a big total can end in any digit.

Choice B: three. It's another guess. Our area is a multiple of five, so it can't end in three or nine.

## Your turn: a variant

Your turn! This time, the quilter stops at fifty patches. What's the last digit of the total area?

That's F one squared, plus F two squared, all the way up to F fifty squared.

Pause the video here and see what you get!

*(Pause and try it: 5 s countdown)*

Fifty patches make a rectangle. Its sides are F fifty and F fifty-one.

Five divides fifty, so F fifty is a multiple of five.

But three divides fifty-one, so F fifty-one is EVEN this time.

An even multiple of five is a multiple of ten. So the last digit is zero!

## Recap

To add Fibonacci squares, sew them into one rectangle: the last number times the next one.

Then the last digits of its two sides give you the last digit of the area.

Keep stitching ideas together!
