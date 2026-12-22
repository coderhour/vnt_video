# 4-element subsets of 1 to 12 with sum a multiple of 4

## The question

Twelve cards, numbered one to twelve. Grab any four.

If their total splits evenly four ways, you win. How many hands win?

Here's today's AMC 10-style question. Take the numbers one to twelve.

How many four-element subsets have a sum that's a multiple of four?

Choice A: one hundred eight. B: one hundred seventeen. C: one hundred twenty-four.

Choice D: one hundred twenty-six. E: one hundred thirty-five.

Hi, I'm Vantee.

A four-element subset is just four different numbers. Order doesn't matter.

Take one, two, five and eight. The sum is sixteen, which is four times four. That one counts!

Our job: count every group of four whose sum is a multiple of four.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: sort by remainder

Welcome back! Listing every group of four would take forever. Let's sort instead.

Divide each number by four and keep the remainder. It's zero, one, two or three.

Remainder zero: four, eight, twelve. Remainder one: one, five, nine.

Remainder two: two, six, ten. Remainder three: three, seven, eleven.

Four groups, three numbers in each. For the sum test, only the remainders matter.

One, two, five, eight have remainders one, two, one, zero. They add to four. It works!

So which four remainders add to a multiple of four? Let's sort them by how many zeros.

Three zeros can't work. The fourth would need a zero too, and there are only three.

Two zeros: the other two must add to four. That's one and three, or two and two.

One zero: the other three add to four or eight. That's one, one, two, or two, three, three.

No zeros: four ones, four twos or four threes are impossible. So the remainders must add to eight.

That's one, one, three, three, or one, two, two, three.

Six patterns in all. Now let's count the groups for each one.

## Solution 1: count each pattern

Here's a neat fact. From a group of three numbers, picking one gives three ways.

Picking two also gives three ways. Just choose the one to leave out!

Zero, zero, one, three uses three groups. Three times three times three is twenty-seven.

Three more patterns also use three groups. Twenty-seven each!

Zero, zero, two, two uses just two groups. Three times three is nine.

One, one, three, three also uses two groups. Nine more.

Four times twenty-seven is one hundred eight. Add nine and nine.

The answer is one hundred twenty-six! Choice D.

## Solution 2: odd and even

Another way: sort by odd and even. A multiple of four is even, so we need zero, two or four odds.

Case one: two odd, two even. Look at the odd pair first.

One from each odd group, like one plus three, makes a multiple of four. Three times three: nine.

Two from the same group, like one plus five, leave remainder two. Three plus three is six pairs.

Evens flip it. Two from the same group, like four plus eight, make a multiple of four. Six pairs.

One from each even group, like two plus four, leaves remainder two. Nine pairs.

The pairs must match: zero with zero, or two with two.

Nine times six, plus six times nine, is one hundred eight.

Four odd: three from one group leaves remainder two. So take two from each odd group. Nine ways.

Four even: the same reason. Two from each even group, nine more.

One hundred eight plus nine plus nine is one hundred twenty-six again!

When would you pick this way? When pairs feel easier than four remainders at once.

## Common traps

Choice C, one hundred twenty-four, comes from a shortcut. First, count all the groups of four.

Twelve times eleven times ten times nine, over twenty-four orders, is four hundred ninety-five.

One quarter of that rounds to one hundred twenty-four. But the sums don't split evenly!

Choice A, one hundred eight, is what you'd get if you skipped both nine-way patterns.

Choice B, one hundred seventeen, is what you'd get if you missed just one of them.

Choice E, one hundred thirty-five, is what you'd get if you counted a nine-way pattern twice.

## Your turn: one to eight

Your turn! Same question, but with the numbers one to eight.

How many four-element subsets have a sum that's a multiple of four? Each group has only two now!

Comment your answer, then pause the video and try it!

*(Pause and try it: 5 s countdown)*

## Variant: the answer

The same six patterns work. From a group of two, picking one gives two ways. Picking both gives one.

A pattern with one doubled group: one times two times two is four. Four such patterns make sixteen.

Zero, zero, two, two and one, one, three, three: one times one is one way each.

Sixteen plus one plus one is eighteen!

## Recap

The big idea: sort by remainder, list the patterns that work, then count each one.

List the patterns by how many zeros, so none go missing.

See you at the next one!
