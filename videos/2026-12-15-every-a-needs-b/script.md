# Every A Needs a B: Ten-Letter Words | AMC 10-Style Level 5

## The question

Lorna counted six hundred eighty-three of these words. Would you trust her count?

Hi, I'm Vantee.

Here's an AMC 10-style puzzle. A ten-letter word is made from the letters A, B and C.

Every A must be immediately followed by a B.

And every C must come immediately after a B. How many such words are there?

Five hundred ninety-five, six hundred eighty-three, one thousand twenty-four, one thousand two hundred seventy-eight, or two thousand seven hundred forty-five?

Letters can repeat, and a word doesn't need all three. So ten B's in a row counts!

Each rule checks one neighbor. A short word like B A B B C passes, but C B and B A fail.

Comment your answer, then pause the video and give it a go!

*(Pause and try it: 5 s countdown)*

## Solution 1: captains and pieces

Welcome back! Every A has a B right after it. Every C has a B right before it.

So each A and each C belongs to one B. Think of each B as a captain with a small team.

Each captain can have an A in front, a C behind, both, or neither.

That makes four pieces: B alone, A B, B C, and A B C. Their lengths are one, two, two and three.

Every good word splits into these pieces in exactly one way. So we count rows of pieces.

Let f of n be the number of good words with n letters. Now look at the first piece.

First piece B leaves n minus one letters. A B or B C leaves n minus two. A B C, n minus three.

So f of n equals f of n minus one, plus two f of n minus two, plus f of n minus three.

The two is there because two different pieces have length two.

Start small: f of zero is one, for the empty word. One letter must be B, so f of one is one.

Two letters: B B, A B, or B C. That's three, so f of two is three.

For three letters, the rule gives three plus two plus one, six. List them by hand: exactly six!

Now run it. Six plus six plus one is thirteen. Thirteen plus twelve plus three is twenty-eight.

Then sixty, one hundred twenty-nine, two hundred seventy-seven, and five hundred ninety-five for nine letters.

For ten letters: five hundred ninety-five, plus five hundred fifty-four, plus one hundred twenty-nine. That's…

One thousand two hundred seventy-eight!

## Solution 2: seats around the B's

Here's a second way. Choose how many times the letter B appears, then give each B two empty seats.

One seat just before it, for an A. One seat just after it, for a C. Fill any seats you like.

With five B's, there are ten seats, and we need five more letters. Choose five of ten: two hundred fifty-two words.

Three B's give only six seats for seven letters, so we need at least four. Four B's: choose six of eight, twenty-eight.

Six B's up to ten B's give four hundred ninety-five, three hundred sixty-four, one hundred twenty, eighteen, and one.

Add all seven counts, and we get one thousand two hundred seventy-eight again!

Use this way when one letter is the anchor for all the others.

## Common traps

Now the traps. Six hundred eighty-three is Lorna's count. She used only three pieces: B, then A B, then B C.

She left out A B C, where one B has both an A and a C. Her rule drops the f of n minus three part.

Five hundred ninety-five is the count for nine letters. Stop one step early, and you land there.

Two thousand seven hundred forty-five is the count for eleven letters: one step too far.

One thousand twenty-four is two to the tenth. That's what you'd get if every spot had just two free choices.

## Your turn: a new rule

Your turn! A word of eight letters, only A, B and C. Every A must be immediately followed by a B.

And every C must be immediately followed by an A. How many such words are there?

Pause the video, count the words, then check your answer with mine!

*(Pause and try it: 5 s countdown)*

## A new rule: the answer

Now each C needs an A, and that A needs a B. So the pieces are B, then A B, and then C A B.

One piece of each length: one, two and three. So each count adds the three counts before it.

Start with one, one, and two, for B B or A B. Then four, seven, thirteen, twenty-four.

Then forty-four, and for eight letters, the count is…

Eighty-one!

## Recap

The big idea: when letters must stick to a neighbor, count pieces, not letters.

Find the pieces, sort by the first one, and let small counts build the big one.

Spell a few of these words on a napkin, and find each captain's team. Until next puzzle time!
