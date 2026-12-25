# 100! Hides Exactly 97 Twos. Why? | AMC 10 Number Theory

## The question

One hundred factorial has exactly ninety-seven twos as prime factors.

Three short of one hundred. Is that just luck?

Here's the question. n factorial means one times two times three, all the way up to n.

For how many whole numbers n, from two to one hundred,

is n factorial divisible by two to the power n minus two?

Choice A: six. B: twenty-one. C: twenty-seven. D: twenty-eight. E: thirty-four.

Hi, I'm Vantee.

Take n equals six. Six factorial is seven hundred twenty, which is sixteen times forty-five.

Sixteen is four twos multiplied together, and six minus two is four. So six counts!

In kid words: n factorial may be at most two twos short of n.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: cut n into blocks

Welcome back! Let's count the twos inside twelve factorial.

Every even number gives a two. Half of twelve is six, so that's six twos.

Multiples of four give a second two. Half of six is three, so three more.

Eight gives a third two. Half of three, rounded down, is one more.

Six plus three plus one is ten. So twelve factorial is two short of twelve.

So the recipe is: keep halving, round down, and add.

Use it on a power of two, like eight. Four plus two plus one makes seven.

Halving uses up every square except the last one. So eight is ONE short.

Every power of two works this way: exactly one short.

Twelve is eight plus four. Each block halves on its own. Eight gives seven twos, and four gives three twos.

That's ten twos. Two blocks, so two short!

An odd number like thirteen has an extra block of one. Half of one rounds down to zero.

So that block gives no twos, and it's one short too.

The rule: cut n into different powers of two. The number of blocks is how short we are.

One hundred is sixty-four plus thirty-two plus four. Three blocks, three short. Not luck!

We may be at most two short. So n needs one block, or two different blocks.

One block: two, four, eight, sixteen, thirty-two, sixty-four. That's six numbers.

For two blocks, pick two of these seven: one, two, four, eight, sixteen, thirty-two, sixty-four.

Seven for the first, six for the second, over two, because order doesn't matter. Twenty-one pairs.

The biggest pair makes ninety-six, so every pair fits. And no two pairs make the same number.

Six plus twenty-one is twenty-seven. Choice C!

## Solution 2: grow the list by doubling

Here's another way. Let's track the shortage: how many twos n factorial is short of n.

Step from an even number to the next odd one. An odd number brings no new twos.

So n grows by one, the twos don't, and the shortage grows by one.

Now double a number, like three to six. The even numbers up to six are two, four and six.

Take a two out of each. That's three twos, and one times two times three is left: three factorial!

So n grew by three, and so did the twos. Doubling keeps the shortage the same!

One factorial has no twos, so one has shortage one. Its doubles do too: six numbers in our range.

Add one to each of those six, and we get shortage two: three, five, nine, seventeen, thirty-three, sixty-five.

Now double those, staying within one hundred. The rows hold six, five, four, three, two and one.

Nothing is missed. Take any number that lacks exactly two twos. Halve it until it's odd, take away one, and you hit a power of two.

That's twenty-one again, plus the six powers of two. Twenty-seven!

Use blocks to test one number fast. Use doubling to build the whole list.

## Common traps

Choice A: six. That counts only the powers of two. But numbers that miss two twos count as well.

Choice B: twenty-one. That counts only the numbers exactly two short. One short is even better!

Choice D: twenty-eight. That lets in n equals one, but our range starts at two.

Choice E: thirty-four. That's what you'd get from twenty-eight by counting the six powers of two again.

## Your turn: a variant

Your turn! Same question, but now n goes from two to only forty.

For how many of those n is n factorial divisible by two to the power n minus two?

Pause the video, and check that your blocks fit!

*(Pause and try it: 5 s countdown)*

One block: two, four, eight, sixteen and thirty-two. That's five numbers.

For two blocks, add in the one. Six times five, over two, is fifteen pairs.

But thirty-two plus sixteen is forty-eight. Too big! The other fourteen pairs fit.

Five plus fourteen is nineteen!

## Recap

Cut n into different powers of two. Count the blocks, and that's how many twos n factorial is short.

A question about giant factorials turned into counting a few blocks.

Happy solving!
