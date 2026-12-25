# Divisible by Its Own Rounded Root? | AMC 10 Number Theory

## The question

The tempting answer is one hundred thirty-two. It's wrong!

The trap hides right at the end of the list.

Here's an AMC 10-style question. Take every whole number k from one to two thousand.

How many of them are divisible by the square root of k, rounded down?

Hi, I'm Vantee.

These brackets mean: round down to a whole number.

Choice A: one hundred twenty-nine. Choice B: one hundred thirty. Choice C: one hundred thirty-one.

Choice D: one hundred thirty-two. Choice E: one hundred thirty-three.

Let's test ten. Its square root is a bit more than three, so it rounds down to three.

Ten isn't divisible by three, so ten fails. Twelve's root rounds down to three too, and twelve passes!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Sort into Rows

Testing two thousand numbers is slow. So let's sort them by their rounded root.

The roots of one, two and three all round down to one. That's row one.

Two squared is four, so row two starts there. It stops at eight, because nine starts row three.

Row three is nine to fifteen, and row four is sixteen to twenty-four. We're building a pyramid!

Now we test each row. Every number is divisible by one, so row one passes. That's three hits!

Row two needs multiples of two. The hits are four, six and eight.

Row three needs multiples of three. The hits are nine, twelve and fifteen. Three again!

Look where they sit: the left end, the exact middle, and the right end.

Does every row do that? Let's call the row number m. The row starts at m squared.

The next row starts at the next square. That means adding m, then m again, then one corner.

So our row stops one number earlier, at m squared plus two times m.

Multiples of m are m steps apart, and m squared is one of them.

So we land on the start, the middle and the end. Every full row has exactly three hits!

Where does two thousand sit? Forty-four squared is one thousand nine hundred thirty-six.

Forty-five squared is two thousand twenty-five. Too big! So two thousand is in row forty-four.

That means rows one to forty-three are full. Forty-three times three is one hundred twenty-nine.

But row forty-four is cut off. Start with one thousand nine hundred thirty-six, and add forty-four.

That's one thousand nine hundred eighty. Add forty-four again: two thousand twenty-four. Past the end!

So the last row has only two hits. One hundred twenty-nine plus two is one hundred thirty-one. It's C!

## Solution 2: Follow the Edges

Here's a faster way. Let's count DOWN the pyramid, not across.

Every hit is on one of three paths: the left edge, the middle, or the right edge.

On the left edge, we have m times m. In the middle, m times one more than m.

On the right edge, we have m times two more than m.

Left edge first. Forty-four squared fits, but forty-five squared doesn't. That's forty-four hits.

In the middle, forty-four times forty-five is one thousand nine hundred eighty. It fits! Forty-four hits again.

On the right edge, forty-four times forty-six is two thousand twenty-four. Too big!

But forty-three times forty-five is one thousand nine hundred thirty-five. So that's forty-three hits.

Add them up: forty-four, forty-four and forty-three make one hundred thirty-one. Same answer!

Rows show you WHY it works. The edges are quick, because the cut-off row takes care of itself.

## Common traps

Choice D, one hundred thirty-two, gives all forty-four rows three hits. But the last hit is two thousand twenty-four!

Choice A, one hundred twenty-nine, counts only the full rows. It forgets row forty-four.

Choice B, one hundred thirty, is what you'd get if you counted the start of row forty-four, but missed the middle.

Choice E, one hundred thirty-three, is what you'd get if you kept counting to two thousand twenty-five.

## Your turn: a variant

Your turn! Same question, but now k stops at five hundred.

How many numbers are divisible by their rounded-down square root? Watch that last row!

Pause the video, and count the hits!

*(Pause and try it: 5 s countdown)*

Twenty-two squared is four hundred eighty-four, and twenty-three squared is five hundred twenty-nine.

So five hundred is in row twenty-two, and twenty-one rows are full. That's sixty-three hits.

In row twenty-two, the start is a hit. Add twenty-two, and we're at five hundred six. Past the end!

So the last row has just ONE hit this time. Sixty-three plus one is sixty-four!

## Recap

Sort the numbers by their rounded root, and every full row gives three hits.

Then check the last row by itself, because it may be cut off.

Keep exploring!
