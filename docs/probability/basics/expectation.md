# 5. Expectation

Expectation E\[X\] is the probability-weighted average value of a random variable X: its long-run average and its balance point (center of mass).

## Random variables first

A **random variable** is a number determined by the outcome of a random experiment (a die roll, the number of heads in 3 flips, the sum of two dice, an indicator 1_A). For a **discrete** variable, its **probability mass function (pmf)** is p(x) = P(X = x); the values p(x) are non-negative and sum to 1.

## Definition

$$
E[X]=\sum_x x\,P(X=x)
$$

- **One die:** E\[X\] = (1+2+3+4+5+6)/6 = **3.5**. The expectation need not be a value X can take.
- **A bet:** ticket costs ₹2; wins ₹1,000 with probability 0.001. Net gain G is 998 with probability 0.001 and −2 with 0.999. E\[G\] = 0.998 − 1.998 = **−1** (you lose ₹1 per ticket on average).
- **Indicator:** E\[1_A\] = 1·P(A) + 0·P(Aᶜ) = **P(A)**. This one-line fact powers the indicator trick below.
- **Continuous** variables with density f: E\[X\] = ∫ x f(x) dx. Uniform(0,1) has mean 1/2; Uniform(a,b) has mean (a+b)/2. All rules below hold in both cases.

<div class="pbviz" data-viz="lln" markdown="0"></div>

## LOTUS: expectation of a function

$$
E[g(X)]=\sum_x g(x)\,P(X=x)
$$

No need to find the distribution of g(X). Example, one die: E\[X²\] = (1+4+9+16+25+36)/6 = **91/6 ≈ 15.17**, versus (E\[X\])² = 12.25. **E\[g(X)\] ≠ g(E\[X\]) in general** (for convex g, E\[g(X)\] ≥ g(E\[X\]): Jensen's inequality). Likewise E\[1/X\] ≠ 1/E\[X\] and E\[log X\] ≠ log E\[X\]. The gap E\[X²\] − (E\[X\])² is the variance (Topic 6).

## Linearity of expectation

$$
E[aX+bY]=a\,E[X]+b\,E[Y]
$$

**It needs NO independence.** Proof idea (discrete): E\[X+Y\] = ΣΣ (x+y) p(x,y) = ΣΣ x p(x,y) + ΣΣ y p(x,y); summing the joint over y collapses it to the marginal of X, and likewise for Y, so the result is E\[X\] + E\[Y\]. Independence is never used. Example: two dice sum has mean 3.5 + 3.5 = **7** without listing 36 outcomes.

By contrast **E\[XY\] = E\[X\]E\[Y\] needs independence** (or zero covariance). With Y = X it fails: E\[X²\] ≠ (E\[X\])².

## The indicator trick

To get the expected **count** of something: write the count as a sum of indicators N = 1\_{A₁} + … + 1\_{Aₙ}, then E\[N\] = P(A₁) + … + P(Aₙ). Linearity works even when the events are strongly dependent.

- **Heads in n flips:** each indicator has mean p, so E = **np** (the Binomial mean in one line).
- **Aces in a 5-card hand:** each position is an ace with probability 4/52 by symmetry, so E = 5 × 4/52 = **5/13 ≈ 0.385** (cards are dependent; no matter).
- **Fixed points in a random shuffle** (n people, n hats, how many get their own hat): each person has probability 1/n, so E = n × 1/n = **1**, for every n.
- **Distinct faces in 6 die rolls:** P(face f appears) = 1 − (5/6)⁶ ≈ 0.665, so E = 6(1 − (5/6)⁶) ≈ **3.99**.

## Conditional expectation and the law of total expectation

E\[X|A\] is the expectation computed in the world where A happened. For a partition A₁, …, Aₙ:

$$
E[X]=\sum_i E[X\mid A_i]\,P(A_i)
$$

This is the Topic 2 law applied to expectation (a weighted average of group averages).

- **Die then coins:** roll a die showing N, flip N fair coins, H = heads. E\[H|N = n\] = n/2, so E\[H\] = (1/2)E\[N\] = **1.75**.
- **Expected wait for the first success** (first-step analysis): flip a coin with P(heads) = p until the first head; T = number of flips. Condition on the first flip: E\[T\] = p(1) + (1−p)(1 + E\[T\]), so pE\[T\] = 1 and **E\[T\] = 1/p**. A fair coin: 2 flips; a die until the first six: 6 rolls.

## Properties summary

| Property | Statement | Needs independence? |
|----|----|----|
| Constants | E\[c\] = c | No |
| Scale and shift | E\[aX + b\] = aE\[X\] + b | No |
| Sum | E\[X + Y\] = E\[X\] + E\[Y\] | No |
| Product | E\[XY\] = E\[X\]E\[Y\] | Yes (or uncorrelated) |
| Indicator | E\[1_A\] = P(A) | No |
| Function | E\[g(X)\] = Σ g(x)p(x) | No |
| Not valid | E\[g(X)\] = g(E\[X\]) | Only if g is linear |
| Total expectation | E\[X\] = Σ E\[X&#124;Aᵢ\] P(Aᵢ) | No |
| Monotonicity | X ≤ Y always implies E\[X\] ≤ E\[Y\] | No |

!!! warning "Pitfalls"
    - Assuming E\[g(X)\] = g(E\[X\]) (only for linear g; E\[X²\] ≥ (E\[X\])² always).
    - Assuming E\[XY\] = E\[X\]E\[Y\] without independence or zero covariance.
    - Thinking the expectation is the most likely value (that is the mode; 3.5 is not a die face).
    - Over-trusting expectations for decisions: expectation ignores spread and risk (variance, Topic 6).
    - Using independence where linearity does not need it, or forgetting it where products do.
    - Forgetting expectation may not exist (heavy tails such as the Cauchy distribution).
    - Averaging group means without weighting by group probabilities.

## Checkpoint

- Define a random variable and compute E\[X\] from a pmf.
- Explain why E\[X\] can be a value X never takes.
- Use LOTUS and explain why E\[g(X)\] ≠ g(E\[X\]).
- State linearity and say why it needs no independence.
- Compute an expected count with the indicator trick.
- Use the law of total expectation, including E\[T\] = 1/p.

## Practice problems with solutions

Method: write the pmf or the indicators, then apply linearity or LOTUS.

??? question "Problem 1 (a pmf and LOTUS)"
    X takes −1, 0, 2, 5 with probabilities 0.1, 0.3, 0.4, 0.2.

    \(a\) E\[X\] = −0.1 + 0 + 0.8 + 1.0 = **1.7**. (b) E\[X²\] = 0.1 + 0 + 1.6 + 5.0 = **6.7**.

    \(c\) E\[3X − 2\] = 3(1.7) − 2 = **3.1** (linearity); E\[|X|\] = 0.1 + 0 + 0.8 + 1.0 = **1.9** (LOTUS; note ≠ |E\[X\]| = 1.7).

    \(d\) **No**: E\[X²\] = 6.7 but (E\[X\])² = 2.89; the gap 3.81 is the variance.

    \(e\) For independent dice E\[XY\] = 3.5 × 3.5 = **12.25**, but E\[X·X\] = E\[X²\] = 91/6 ≈ **15.17**; independence is what splits the product.

??? question "Problem 2 (cards and dependence)"
    13-card hand; X = hearts, Y = face cards (J, Q, K only, 12 in the deck).

    \(a\) E\[X\] = 13 × 13/52 = **3.25**; E\[Y\] = 13 × 12/52 = **3**. (b) E\[X+Y\] = **6.25**.

    \(c\) P(heart or face) = (13 + 12 − 3)/52 = 22/52, so E = 13 × 22/52 = **5.5**.

    \(d\) E\[both\] = 3.25 + 3 − 5.5 = **0.75**; direct: 13 × 3/52 = 0.75.

??? question "Problem 3 (patterns in 10 fair flips)"
    \(a\) Switches between adjacent flips: 9 pairs × 1/2 = **4.5**. (b) Adjacent HH pairs: 9 × 1/4 = **2.25**. (c) Runs = 1 + number of switches, so **5.5**. (Indicators overlap and are dependent; linearity does not mind.)

??? question "Problem 4 (balls in rooms)"
    10 people independently choose one of 5 rooms. (a) Room empty with probability (4/5)¹⁰ ≈ 0.1074, so E\[empty rooms\] = 5 × 0.1074 ≈ **0.537**. (b) E\[occupied\] = 5 − 0.537 ≈ **4.463**.

??? question "Problem 5 (law of total expectation)"
    Customers: Type A 60% spend ₹500 on average, B 30% spend ₹1,200, C 10% spend ₹3,000. (a) E\[spend\] = 300 + 360 + 300 = **₹960**. (b) Type C share of expected revenue = 300/960 = **31.25%**.

??? question "Problem 6 (fair price)"
    Roll a die, receive ₹(X²). (a) Fair fee = E\[X²\] = 91/6 ≈ **₹15.17**. (b) At ₹15: **₹1/6 ≈ ₹0.167** per play. (c) 600 plays: 600 × 1/6 = **₹100** (linearity). (d) **No guarantee**: a single run of 600 plays can easily end negative; expectation gives the center of the total, and its spread is variance (Topic 6).
