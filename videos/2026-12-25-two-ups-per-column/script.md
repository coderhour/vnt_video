# Never 3 Ups in One Column

## The question

The tempting answer is two hundred fifty-two.

It's wrong. That counts paths that climb too far at once!

Here's the full AMC 10-style puzzle. A path goes from zero, zero to five, five.

Each step moves one unit right or one unit up.

The path never makes more than two up steps at the same x-value.

How many such paths are there?

Hi, I'm Vantee.

The same x-value means the same column. So no column may have three or more ups.

Our columns are x equals zero, one, two, three, four and five. That's SIX columns.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: Count the doubles

Welcome back! Let's turn each path into a short list of numbers.

Under every column, write how many ups the path makes there.

This path gives one, zero, two, one, one, zero.

The list tells us the whole path: climb that much, step right, and repeat.

So we need six numbers that add to five, and each one is zero, one or two.

Let's make cases. How many columns have a double, meaning two ups?

Case one: no doubles. Five columns each get exactly one up, and one column stays empty.

The empty column can be any of the six. That's six paths.

Case two: exactly one double. There are six columns it could be in.

Three ups are left for the other five columns, with one up each. So two columns stay empty.

Pick two empty columns: five times four, divided by two, since order doesn't matter. That's ten.

Six times ten is sixty paths.

Case three: two doubles. Pick two of the six columns: six times five, divided by two, is fifteen.

One up is left, and it can go in any of the other four columns.

Fifteen times four is sixty paths.

Three doubles would need six ups, and we only have five. So we're done with cases.

Six plus sixty plus sixty is one hundred twenty-six. The answer is A.

## Solution 2: Subtract the bad ones

Here's a second way. Count every path, then take away the rule breakers.

With no rule, a path is ten steps, and we choose which five of them are ups.

Ten choose five is two hundred fifty-two. There's our tempting number!

A bad path has a tall column, with three or more ups.

Could it have two tall columns? That would take at least six ups, and we have five.

So every bad path has exactly ONE tall column. Nothing gets counted twice.

Now a neat trick. Cut three ups out of the tall column, and slide the rest down.

What's left is a shorter path, with five rights and two ups.

To go back, choose a column and put the three ups in. That column is now the tall one.

So a bad path is just a column choice, together with a short path.

A short path has seven steps, and we choose two of them to be ups.

Seven times six, divided by two, is twenty-one short paths.

Six columns times twenty-one is one hundred twenty-six bad paths.

Two hundred fifty-two minus one hundred twenty-six is one hundred twenty-six. It matches!

Cases show you every path type. Subtracting is faster when breaking the rule can happen only once.

## Common traps

Now the traps. Choice E: two hundred fifty-two counts every path and ignores the rule.

Choice D: two hundred forty-six is what you'd get by taking away only one bad path per column.

But each column has twenty-one bad paths, not one.

Choice C: two hundred ten is ten choose four. But a path has five ups, not four.

Choice B: one hundred thirty-six is what you'd get if you missed the borrow in the subtraction.

## Your turn: a variant

Your turn! Now the path goes from zero, zero to four, four.

Again, it never makes more than two up steps at the same x-value.

How many paths are there now? Pause and work it out!

*(Pause and try it: 5 s countdown)*

With no rule, eight choose four gives seventy paths.

There are five columns. Cut three ups from the tall one, and one up and four rights are left.

That one up has five places in the short path. So five times five is twenty-five bad paths.

Seventy minus twenty-five leaves forty-five paths. Did you get it?

## Recap

When a rule can be broken only once, count everything, then subtract the rule breakers.

And if you're unsure, check it with cases.

You have got this!
