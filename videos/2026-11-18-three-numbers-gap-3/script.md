# Pick 3 Numbers, Each 3 Apart: Is It 286? | AMC 8 Counting

## The question

Ban next-door numbers and you'd count two hundred eighty-six. But two and four sit too close!

Here's the question. Choose three of the numbers from one to fifteen.

Any two chosen numbers must differ by at least three. How many ways? Here are the choices.

Hi, I'm Vantee.

Order doesn't matter. Picking one, five, nine is the same as picking nine, five, one.

One, four, seven works. One, three, nine doesn't: one and three are only two apart.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: pick the middle first

Welcome back! Call our three numbers small, middle and big. Let's choose the middle first.

Say the middle is seven. The small one is at most seven minus three, which is four.

So the small one is one, two, three or four. That's four choices.

The big one is at least seven plus three, which is ten. Ten through fifteen: six choices.

Four times six: twenty-four trios with seven in the middle.

The middle can go from four, with one below it, up to twelve, with fifteen above it.

Middle four: one small choice, and nine big ones, seven through fifteen. One times nine.

Each step up, the small side gains a choice and the big side loses one.

So the rows go one times nine, two times eight, and so on, down to nine times one.

That's nine, sixteen, twenty-one, twenty-four, twenty-five, then the same numbers back down.

The four rows before twenty-five add to seventy. The four rows after it do too.

Seventy plus seventy plus twenty-five is one hundred sixty-five! Choice B.

## Solution 2: squeeze the gaps

Here's a slicker way. Let's squeeze the gaps out of one, four, seven.

Keep the small number. Take two off the middle one, and four off the big one.

One, four, seven becomes one, two, three. Spread-out trios turn into plain trios!

Why does it work? Each gap shrinks by exactly two, and three minus two still leaves one.

The big one is at most fifteen, so after the squeeze it's at most eleven.

So every spread-out trio becomes three different numbers from one to eleven.

Going back, add zero, two and four. Two, five, eleven becomes two, seven, fifteen.

That always works: each gap grows by two, from at least one to at least three.

So let's count trios from one to eleven. Pick in order: eleven, then ten, then nine choices.

Eleven times ten times nine is nine hundred ninety. But that counts each trio once per order.

Three can go first, then two, then one: six orders.

Nine hundred ninety over six is one hundred sixty-five again!

Two different roads, the same one hundred sixty-five. Choice B, again!

When would you pick this way? When the range is huge, or you pick more than three numbers.

## Common traps

Choice A, one hundred twenty, is what you'd get from a fence-post slip in our middle table.

Ten through fifteen looks like fifteen minus ten, five choices. Count them: it's six!

Make that slip in every row, and the table adds up to one hundred twenty.

Choice C, two hundred twenty, is what you'd get with three apart below the middle, but two above.

Choice D, two hundred eighty-six, is our opening trap: it lets two apart slip by, like two and four.

Choice E, four hundred fifty-five, skips the rule: fifteen times fourteen times thirteen, over six.

## Your turn: four numbers

Your turn! Now choose FOUR of the numbers from one to fifteen.

Again, any two chosen numbers must differ by at least three. How many ways?

Pause the video, and go for it!

*(Pause and try it: 5 s countdown)*

## Four numbers: the answer

Squeeze again. In order, take off zero, two, four and six.

Fifteen minus six is nine, so it's any four different numbers from one to nine.

Pick in order: nine times eight times seven times six. That's three thousand twenty-four.

Each group comes in four times three times two times one orders. That's twenty-four.

Three thousand twenty-four over twenty-four is one hundred twenty-six!

## Recap

The big idea: when picks must stay at least three apart, take off zero, two, four, and so on.

That turns them into plain picks from a smaller range, and the gap rule is gone!

Go squeeze some gaps, and see you at the next one!
