# n²+3 and n³+5: How Many Share a Factor? | AMC 10-Style Level 5

## The question

The tempting answer is five hundred seventy-seven. It's wrong, and here's the trap.

Here's the question. Take n squared plus three, and n cubed plus five.

For how many whole numbers n, from one to one thousand, do they share a factor bigger than one?

Choice A: seventy-seven. B: five hundred. C: five hundred thirty-nine.

Choice D: five hundred seventy-seven. E: six hundred sixteen.

Hi, I'm Vantee.

Sharing a factor bigger than one means some prime divides both numbers.

Try n equals one: we get four and six. Both are even, so n equals one counts!

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: shrink, then count

Welcome back! Say a prime p divides both numbers.

Then p divides any multiple of either one, and their difference too.

n times n squared plus three is n cubed plus three n.

Take that away from n cubed plus five. The n cubed cancels, leaving five minus three n.

Flip the sign: p divides three n minus five.

Now knock out the n squared. Multiply three n minus five by three n plus five.

That's nine n squared minus twenty-five, so p divides it.

And nine times n squared plus three is nine n squared plus twenty-seven.

Subtract them. Twenty-seven plus twenty-five is fifty-two. So p divides fifty-two!

Fifty-two is two times two times thirteen. So p is two or thirteen. Those are the only suspects.

Let's test the prime two. If n is odd, then n squared and n cubed are odd too.

Odd plus three is even, and odd plus five is even. Both numbers are even!

If n is even, n squared plus three is odd. No shared two.

So two works for exactly the odd n. That's five hundred numbers.

Now thirteen. It has to divide three n minus five.

Make a table for n from one to thirteen. Only n equals six gives a multiple of thirteen.

Check n equals six: thirty-six plus three is thirty-nine, three times thirteen.

And two hundred sixteen plus five is two hundred twenty-one, thirteen times seventeen.

Adding thirteen to n doesn't change the remainders when we divide by thirteen.

So the thirteen family is six, nineteen, thirty-two, and every thirteenth number after.

The last one before one thousand is nine hundred ninety-four, since adding thirteen gives one thousand seven.

From six to nine hundred ninety-four is seventy-six jumps of thirteen. So that's seventy-seven numbers.

Careful! Some numbers are in both groups. In the thirteen family, even and odd take turns.

The odd ones go nineteen, forty-five, up by twenty-six to nine hundred eighty-one: thirty-eight numbers.

Five hundred plus seventy-seven, minus thirty-eight for the double count, is five hundred thirty-nine.

The answer is five hundred thirty-nine, choice C!

## Solution 2: blocks of 26

Here's a second way to count, with no overlap to fix.

The test for two only cares if n is odd or even. The test for thirteen repeats every thirteen.

So the whole pattern repeats every twenty-six numbers.

From one to twenty-six, all thirteen odd numbers win. Nineteen is one of them.

Six is the only even winner. So each block has fourteen winners.

One thousand is thirty-eight blocks of twenty-six, with twelve numbers left over.

Thirty-eight times fourteen is five hundred thirty-two.

The last twelve act like one to twelve: six odd numbers, plus nine hundred ninety-four. Seven more.

Five hundred thirty-two plus seven is five hundred thirty-nine again!

When would you pick this one? When the rules repeat, count one block, then multiply it.

## Common traps

Choice B, five hundred, counts only the odd n. It forgets the thirteen family.

Choice A, seventy-seven, counts only the thirteen family. It forgets the twos.

Choice D, five hundred seventy-seven, adds both groups but counts the overlap twice.

Choice E, six hundred sixteen, is more than both groups put together. That's too many.

## Your turn: a variant

Your turn! Take n squared plus one, and n cubed plus three.

For how many n from one to one hundred do they share a factor bigger than one?

Pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

Welcome back! Same first step: knock out n cubed, and p divides n minus three.

n minus three, times n plus three, is n squared minus nine. Ten is left, so p is two or five.

Two works for odd n: fifty numbers. Five works when n leaves remainder three: twenty.

Both happen when n ends in three: ten. Fifty plus twenty minus ten is sixty!

## Recap

Shrink the pair until only a number is left. Its primes are the only suspects.

Then count each prime's numbers, and take away the double count.

Keep that pencil moving!
