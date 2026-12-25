# f(f(f(x))) = 254: the sum of all real x | AMC 10-Style Level 4

## The question

The tempting answer is zero. It's wrong.

A second number is hiding in here.

Let f of x be x squared plus four x plus two.

What is the sum of all real numbers x with f of f of f of x equal to two hundred fifty-four?

Is it minus eight, minus four, minus two, zero, or two?

Hi, I'm Vantee.

Picture f as a machine. It squares the input, adds four times the input, then adds two.

We send x through three of these machines in a row, and two hundred fifty-four comes out.

Which numbers x could have gone in? Find them all, then add them.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: work backwards

Welcome back! Let's work backwards, starting from two hundred fifty-four.

Call the last machine's input t. Then t squared plus four t plus two equals two hundred fifty-four.

Take away two. Now t squared plus four t equals two hundred fifty-two.

Next, complete the square. Add four to both sides, and the left side is t plus two, squared.

The right side is two hundred fifty-six. That's sixteen times sixteen.

So t plus two is sixteen, or minus sixteen. Don't lose the minus!

Subtract two, and t is fourteen or minus eighteen.

The middle machine gave one of those two numbers. Its input follows the same steps.

For fourteen, add two to get sixteen. So the input plus two is four or minus four.

That makes the input two or minus six.

For minus eighteen, add two to get minus sixteen. No real number has a negative square. Dead end!

Now the first machine. It gave two or minus six.

For two, add two to get four. So x plus two is two or minus two.

That gives x equals zero or x equals minus four.

Now take minus six. Add two to get minus four. It's negative, so that's another dead end.

Let's check them. Zero goes to two, then fourteen, then two hundred fifty-four. Yes!

Minus four gives sixteen, minus sixteen, plus two. That's two as well, so the rest is the same.

Zero plus minus four is minus four. That's choice B!

## Solution 2: shift by two

Here's a faster way. Let's look inside the machine.

Complete the square. The output, f of x, is x plus two, squared, minus two.

Now add two to that output. The minus two disappears, leaving just x plus two, squared.

So follow the number that's two bigger. Each machine only squares it!

Start with x plus two. One machine makes it the second power.

Two machines make the fourth power. Three machines make the eighth power.

The final output is two hundred fifty-four, and two bigger is two hundred fifty-six.

So x plus two, to the eighth power, is two hundred fifty-six. That's two to the eighth!

Eight is even, so minus two works too. So x plus two is two or minus two.

Again x is zero or minus four, and the sum is minus four.

Pick this way when the inside and outside numbers are opposites, like plus two and minus two.

If they aren't opposites, work backwards instead.

## Common traps

Choice D, zero, is what you'd get if you kept only x equals zero.

But an even power also allows minus two, and that brings in minus four.

Choice A, minus eight, is what you'd get if you counted minus four twice and forgot zero.

Choice C, minus two, is halfway between the two solutions. That's their average, not their sum.

Choice E, two, is what you'd get if you stopped at x plus two equals two. That isn't x yet!

## Your turn: a variant

Your turn! Let g of x be x squared minus six x plus twelve.

What is the sum of all real numbers x with g of g of g of x equal to two hundred fifty-nine?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

Complete the square. The output, g of x, is x minus three, squared, plus three.

Minus three inside, plus three outside. They're opposites, so the shift works!

This time, follow the number that's three SMALLER. Each machine squares it.

After three machines, x minus three, to the eighth power, is two hundred fifty-six.

So x minus three is two or minus two. That makes x five or one.

Five plus one is six. The answer is six!

## Recap

Big idea: shift the function, and a messy machine can turn into plain squaring.

And when you undo an even power, keep the plus AND the minus.

Keep exploring, and I'll see you next time!
