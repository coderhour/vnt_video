# Sum of the First 100 Numbers in a Rule-Built List | AMC 8-Style Level 5

## The question

One rule builds this whole list. Can you add up its first hundred numbers?

Hi, I'm Vantee.

Today's AMC 8-style list starts with one, then two.

Each new number is the last one, minus the one before that, plus its own place in the list.

So the third number is two minus one plus three, four. The fourth is four minus two plus four, six.

What is the sum of the first hundred numbers? Five thousand forty-seven, five thousand fifty, five thousand one hundred forty-nine, five thousand one hundred fifty, or five thousand two hundred fifty-two?

So we need the total of all hundred numbers, and each new one needs the two before it.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: blocks of six

Welcome back! Let's write out more of the list and look for a pattern.

Fifth: six minus four plus five, seven. Sixth: seven minus six plus six, seven.

Seventh: seven minus seven plus seven, seven again! Then eight, ten, twelve, thirteen, thirteen.

Compare each number with the number six places earlier. One and seven, two and eight, four and ten.

Each is six more! It stays this way all down the list. Solution two shows why.

So let's cut the list into blocks of six. One plus two plus four plus six plus seven plus seven is twenty-seven.

Every number in the next block is six more, so the block sum grows by thirty-six: twenty-seven, sixty-three, ninety-nine.

How many full blocks fit? Sixteen blocks of six make ninety-six numbers, with four left over.

The sixteenth block sum is twenty-seven plus fifteen jumps of thirty-six: five hundred sixty-seven.

To add the sixteen block sums, pair the first with the last: twenty-seven plus five hundred sixty-seven is five hundred ninety-four.

Eight such pairs: eight times five hundred ninety-four is four thousand seven hundred fifty-two.

The four leftovers are ninety-six more than one, two, four, six: ninety-seven, ninety-eight, one hundred, one hundred two.

They add up to three hundred ninety-seven.

Four thousand seven hundred fifty-two plus three hundred ninety-seven makes

Five thousand one hundred forty-nine, choice C!

## Solution 2: subtract the place

Here's a second way. Subtract each number's place: one minus one, zero. Two minus two, zero.

Four minus three, one. Six minus four, two. Seven minus five, two. Seven minus six, one.

Then seven minus seven, zero, and eight minus eight, zero. The extras start over!

Why? The extras have their own rule: the last extra, minus the one before it, plus one.

So the extras run zero, zero, one, two, two, one, again and again. That's why the numbers climb six per block!

The places, one to one hundred, make fifty pairs of one hundred one: five thousand fifty.

Each block of extras adds zero plus zero plus one plus two plus two plus one, six. Sixteen blocks give ninety-six.

The last four extras are zero, zero, one, two: three more.

Five thousand fifty, plus ninety-six, plus three. Again we get

Five thousand one hundred forty-nine!

When would you pick this one? When a rule adds the place, compare each number with its place.

## Common traps

Five thousand forty-seven adds only the first ninety-nine numbers. It's missing the one hundredth number: one hundred two.

Five thousand fifty treats each number as just its place: one plus two, all the way to one hundred. Every extra is dropped.

Five thousand one hundred fifty is the sneaky one. It treats each number as its place plus one, and skips the ups and downs.

The extras do average one per number over a full block. But the last four add to three, not four. One short!

Five thousand two hundred fifty-two adds one number too many: the hundred-first number, one hundred three.

## Your turn: a new start

Your turn! Same rule, but now the list starts with one, then three.

What is the sum of its first forty numbers?

Comment your answer, then pause and try it!

*(Pause and try it: 5 s countdown)*

## New start: the answer

The list goes one, three, five, six, six, six. Subtract the places: zero, one, two, two, one, zero.

Same extras rule, so they repeat every six, and each block of extras adds to six.

Forty is six blocks of six, plus four. The places, one to forty, add to eight hundred twenty.

Six blocks of extras give thirty-six. The last four extras, zero, one, two, two, add five. So the sum is

Eight hundred sixty-one!

## Recap

The big idea: if a list keeps its shape as it climbs, cut it into repeating blocks and add them.

Write out a few numbers of any list, and hunt for the repeat. Catch you soon!
