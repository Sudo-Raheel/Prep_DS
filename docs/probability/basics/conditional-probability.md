# 1. Conditional probability

Conditional probability P(A|B) is the probability of A after you restrict the world to outcomes where B happened: throw away every outcome that contradicts what you know, then re-measure probabilities inside what is left.

## Vocabulary

- **Experiment:** a process with an uncertain outcome (rolling a die).
- **Sample space Ω:** all possible outcomes. One die: {1,2,3,4,5,6}.
- **Event:** a subset of Ω. 'Roll is even' = {2,4,6}.
- **P(A):** when outcomes are equally likely, (outcomes in A) / (outcomes in Ω).
- **A∩B** = both happen. **A∪B** = at least one happens. **Aᶜ** = A does not happen.

## The core idea

Roll a fair die. Before any hint, P(6) = 1/6. A friend says the roll is even. Only {2,4,6} remain and 6 is one of three equally likely outcomes, so P(6 given even) = 1/3.

## The formula and why we divide by P(B)

$$
P(A\mid B)=\frac{P(A\cap B)}{P(B)},\qquad P(B)>0
$$

1.  **Keep only the part of A inside B** (that is A∩B). Everything outside B is now impossible.
2.  **Rescale.** The surviving region B has total probability P(B), not 1, so divide by P(B) to make probabilities add to 1 again.

Check on the die: A = {6}, B = {2,4,6}. P(A∩B) = 1/6, P(B) = 3/6, ratio = 1/3.

<div class="pbviz" data-viz="dice" markdown="0"></div>

## Worked example 1: two dice

Two fair dice, given the sum is 8, what is the probability the first die shows 3? Outcomes with sum 8: (2,6), (3,5), (4,4), (5,3), (6,2), which is 5 outcomes. Only (3,5) has first die 3. Answer **1/5** (unconditional chance was 1/6). Formula check: (1/36)/(5/36) = 1/5.

## Worked example 2: a contingency table (classifier flags)

1,000 transactions went through a fraud classifier:

|              | Fraud | Legit | Row total |
|--------------|-------|-------|-----------|
| Flagged      | 8     | 42    | 50        |
| Not flagged  | 2     | 948   | 950       |
| Column total | 10    | 990   | 1000      |

P(fraud) = 10/1000 = 1%. P(flagged) = 50/1000 = 5%.

- **P(flagged given fraud)**: restrict to the Fraud column (10 transactions); 8 flagged, so **80%** (this is recall, also called TPR).
- **P(fraud given flagged)**: restrict to the Flagged row (50 transactions); 8 are fraud, so **16%** (this is precision).

!!! note ""
    **Lesson:** the same two events give 80% one way and 16% the other. The denominator is always the size of the thing after the "given" bar. This asymmetry is why Bayes' theorem exists (Topic 3).

## Multiplication rule

$$
P(A\cap B)=P(A\mid B)\,P(B)
$$

Example, two cards without replacement, both aces: P(first ace) = 4/52, P(second ace given first ace) = 3/51. Product = 12/2652 = **1/221 ≈ 0.45%**.

**Chain rule** (more events): P(A∩B∩C) = P(A) · P(B|A) · P(C|A∩B). Three aces in a row: 4/52 × 3/51 × 2/50. Sequence models in ML factorise joint probabilities exactly this way.

## Conditional probability is a real probability

Once B is fixed, P(· given B) obeys all the usual rules: P(Aᶜ|B) = 1 − P(A|B), and the addition rule holds inside B. Conditioning on several things at once means restricting to their intersection.

!!! warning "Pitfalls"
    - **Confusing P(A|B) with P(B|A).** The most common error (the prosecutor's fallacy). Recall 80% versus precision 16% above.
    - **Assuming P(A|B) + P(A|Bᶜ) = 1.** False. Only P(A|B) + P(Aᶜ|B) = 1 (same condition).
    - **Not using the exact wording of the given information.** "At least one boy" and "the older child is a boy" give different answers (1/3 versus 1/2).
    - **Conditioning on a zero-probability event** (the formula needs P(B) \> 0).

## Checkpoint

- Explain in one sentence why P(A|B) = P(A∩B)/P(B).
- Read P(A|B) and P(B|A) off a two-way table, naming the row or column restricted to.
- Use the multiplication and chain rules for sequential draws.
- Explain why P(fraud given flagged) ≠ P(flagged given fraud).

## Practice problems with solutions

Method: name the given event, keep only surviving outcomes (or use P(A∩B)/P(B)), and check the denominator matches the given event.

??? question "Problem 1 (one die)"
    Given the roll is even, probability it is greater than 4? Given event {2,4,6}; only {6} exceeds 4. **1/3.** Formula: (1/6)/(3/6).

??? question "Problem 2 (two dice, at least one six)"
    Given at least one die shows 6, probability the sum is 7? Outcomes with at least one 6: 6 + 6 − 1 = 11. Sum 7 with a six: (1,6), (6,1). **2/11.** Common mistake: answering 1/6 (the unconditional chance).

??? question "Problem 3 (reading a table)"
    100 people surveyed: Coffee row: 30 morning, 20 night (50). Tea row: 10 morning, 40 night (50). Column totals 40 morning, 60 night.

    \(a\) P(coffee given night) = 20/60 = **1/3** (Night column). (b) P(night given coffee) = 20/50 = **2/5** (Coffee row). (c) P(tea given morning) = 10/40 = **1/4**.

    The numerator is the same 20 in (a) and (b), but the denominators differ (60 versus 50).

??? question "Problem 4 (three hearts)"
    Three cards without replacement, all hearts: (13/52)(12/51)(11/50) = 1716/132,600 = **11/850 ≈ 1.29%**. With replacement it would be (1/4)³ = 1.56%; removing hearts makes the next heart rarer.

??? question "Problem 5 (two children)"
    \(a\) Given at least one boy: outcomes {BB, BG, GB}, so P(both boys) = **1/3**. (b) Given the older is a boy: {BB, BG}, so **1/2**. Different information leaves different outcomes; always list outcomes matching the exact wording.

??? question "Problem 6 (three coin flips)"
    \(a\) P(3 heads given at least 2 heads): at least 2 heads = {HHH, HHT, HTH, THH}, so **1/4**. (b) P(at least 2 heads given first flip heads): first heads = {HHH, HHT, HTH, HTT}; at least 2 heads in those = 3, so **3/4**. Swapping which event is given changes the answer.

??? question "Problem 7 (urn without replacement)"
    5 red, 3 blue, two draws. (a) P(both red) = (5/8)(4/7) = **5/14**. (b) P(second blue given first red) = **3/7** (4 red, 3 blue remain). (c) P(first red and second blue) = (5/8)(3/7) = **15/56**. Part (b) is told the first was red; part (c) includes the factor P(first red) = 5/8.

??? question "Problem 8 (from probabilities)"
    P(A) = 0.5, P(B) = 0.4, P(A∩B) = 0.15. P(A|B) = 0.15/0.4 = **0.375**. P(B|A) = 0.15/0.5 = **0.30**. P(Aᶜ|B) = 1 − 0.375 = **0.625**. The numerator is the same, the denominator changes. Note P(A|Bᶜ) = 0.35/0.6 ≈ 0.583, and 0.375 + 0.583 ≠ 1 (pitfall 2).

??? question "Problem 9 (ordering with a condition)"
    Two dice, given sum 8, probability first die larger: outcomes (2,6), (3,5), (4,4), (5,3), (6,2); first larger in (5,3), (6,2), so **2/5**. By symmetry second larger is 2/5 and the tie (4,4) is 1/5.

??? question "Problem 10 (chain rule, specific order)"
    Bag with 4 red and 6 green, draw 3 without replacement, red then green then red: (4/10)(6/9)(3/8) = 72/720 = **1/10**.
