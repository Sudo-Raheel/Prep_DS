# 4. Independence

Independence asks one question: does learning that B happened change how likely A is? If no, A and B are independent. Two separate coin flips are independent; two cards drawn without replacement are not (knowing the first was an ace changes the chance the second is, from 4/52 to 3/51).

## Definition

$$
A\perp B\iff P(A\cap B)=P(A)\,P(B)\iff P(A\mid B)=P(A)
$$

The two forms agree because P(A|B) = P(A∩B)/P(B) and the P(B) cancels. Independence is **symmetric**: if P(A|B) = P(A) then P(B|A) = P(B).

**Complements:** if A ⊥ B then A ⊥ Bᶜ, Aᶜ ⊥ B and Aᶜ ⊥ Bᶜ. Proof for A and Bᶜ: P(A∩Bᶜ) = P(A) − P(A∩B) = P(A) − P(A)P(B) = P(A)(1 − P(B)) = P(A)P(Bᶜ).

## Testing independence

Compute P(A), P(B) and P(A∩B) and compare P(A∩B) with P(A)P(B).

- **Independent (one die):** A = even {2,4,6}, B = at most 4 {1,2,3,4}. P(A) = 1/2, P(B) = 2/3, A∩B = {2,4} so P = 1/3 = (1/2)(2/3). Check: P(A|B) = 2/4 = 1/2 = P(A). The events share outcomes yet the share of evens is the same inside B as overall.
- **Dependent (one die):** A = even, B = at least 4 {4,5,6}. P(A∩B) = 2/6 = 1/3, but P(A)P(B) = 1/4. Knowing roll is at least 4 raises P(even) from 1/2 to 2/3.
- **Table (coffee/night survey, Topic 1):** P(coffee) = 0.5, P(night) = 0.6, P(both) = 0.2, but product = 0.3. Dependent. Table shortcut: independence means each cell = (row total × column total)/grand total; here the cell would need to be 50 × 60/100 = 30, not 20.

## Mutually exclusive does NOT mean independent

If A and B are disjoint with positive probabilities then P(A∩B) = 0 but P(A)P(B) \> 0, so they are strongly dependent: if B happens, A is impossible. On a die, 'roll is 1' and 'roll is 2' are disjoint; being told the roll is 2 tells you a lot.

## More than two events: pairwise versus mutual independence

Mutual independence of A, B, C needs every subset to factor: P(A∩B) = P(A)P(B), P(A∩C) = P(A)P(C), P(B∩C) = P(B)P(C), **and** P(A∩B∩C) = P(A)P(B)P(C). The first three alone are pairwise independence (weaker).

**Classic counterexample:** flip two fair coins. A = first is heads, B = second is heads, C = the two flips match (HH or TT). Each has probability 1/2. A∩B = A∩C = B∩C = {HH}, each 1/4 = (1/2)(1/2), so pairwise independent. But A∩B∩C = {HH} has probability 1/4, not 1/8. Knowing A and B together determines C.

## Using independence in calculations

- All happen: P(A₁∩…∩Aₙ) = P(A₁)·…·P(Aₙ).
- **At least one happens:** 1 − ∏(1 − pᵢ) (the complement trick; the symbol ∏ means 'product of'). At least one six in 4 rolls: 1 − (5/6)⁴ = 671/1296 ≈ **0.518**. Two dice, at least one double-six in 24 throws (de Méré): 1 − (35/36)²⁴ ≈ **0.491**.
- **Reliability:** three independent components working with probabilities 0.9, 0.8, 0.7. In series (all must work): 0.504. In parallel (at least one): 1 − (0.1)(0.2)(0.3) = **0.994**.
- **Gambler's fallacy:** independent trials do not 'balance out'. After five heads a fair coin is still 50% to land heads. (If you do not know the coin is fair, five heads is evidence about the coin; that is Bayes.)

<div class="pbviz" data-viz="atleast" markdown="0"></div>

## Conditional independence

$$
A\perp B\mid C\iff P(A\cap B\mid C)=P(A\mid C)\,P(B\mid C)
$$

Neither kind of independence implies the other.

**Case 1: conditionally independent but marginally dependent (the three coins).** Pick a coin from {fair, 0.8, 0.2} (each 1/3) and flip twice; flips independent given the coin. Marginally P(H₁) = P(H₂) = 0.5, but P(H₁∩H₂) = (0.5² + 0.8² + 0.2²)/3 = 0.31 ≠ 0.25. P(H₂|H₁) = 0.31/0.5 = **0.62**. A head on flip 1 is evidence of the 0.8-coin. The hidden cause links the flips.

**Case 2: marginally independent but conditionally dependent.** Two independent fair flips X, Y; C = 'the two flips are the same'. Given C, X = H forces Y = H: P(both H given C) = 1/2 but the product P(X=H|C)P(Y=H|C) = 1/4. ('Explaining away' in graphical models.)

## Where it appears in practice

- Multiplying likelihoods in Bayes updates (two detectors) assumes conditional independence given the true status.
- Naive Bayes assumes features are conditionally independent given the class.
- Standard error σ/√n assumes independent samples; positive correlation makes the true uncertainty larger.
- Highly correlated detectors or features double-count evidence and make a model overconfident.

!!! warning "Pitfalls"
    - Disjoint is not independent.
    - Pairwise is not mutual.
    - Multiplying without saying 'assuming independence'.
    - Mixing up marginal and conditional independence.
    - Gambler's fallacy.
    - Independence is about probabilities, not causation: two events can be dependent through a shared hidden cause without one causing the other.

## Checkpoint

- State independence both ways and test it on a table or sample space.
- Explain why disjoint positive-probability events are dependent.
- Give the two-coin pairwise-but-not-mutual counterexample.
- Compute 'at least one' as 1 − ∏(1 − pᵢ).
- Give one example each of conditional-but-not-marginal independence and the reverse.

## Practice problems with solutions

Method: compute P(A), P(B), P(A∩B) and compare with the product.

??? question "Problem 1 (dice)"
    \(a\) A = first die is 3, B = sum is 7: P(A) = 1/6, P(B) = 6/36 = 1/6, P(A∩B) = 1/36. **Independent** (whatever the first die shows, exactly one second-die value gives sum 7).

    \(b\) A and C = sum is 8: P(C) = 5/36, P(A∩C) = 1/36, but P(A)P(C) = 5/216 ≠ 6/216. **Dependent** (first die 1 makes sum 8 impossible).

    \(c\) D = first die even, E = sum even: P(D) = P(E) = 1/2; D∩E needs both even, 9/36 = 1/4. **Independent.**

??? question "Problem 2 (tables)"
    Table 1 (device): Mobile 24 purchased / 96 not (120), Desktop 16 / 64 (80). P(purchase) = 0.2, P(mobile) = 0.6, P(both) = 24/200 = 0.12 = 0.2 × 0.6. **Independent** (purchase rate 0.2 in both rows).

    Table 2 (region): Urban 30/70 (100), Rural 10/90 (100). P(purchase) = 0.2, P(urban) = 0.5, P(both) = 0.15 ≠ 0.10. **Dependent** (30% versus 10%).

    \(b\) Independent cell would be 100 × 40/200 = **20**; observed 30.

??? question "Problem 3 (pairwise but not mutual)"
    Integer uniform on {1,2,3,4}; A = {1,2}, B = {1,3}, C = {1,4}. Each has probability 1/2.

    \(a\) All pairwise intersections = {1}, probability 1/4 = (1/2)(1/2).

    \(b\) A∩B∩C = {1}, probability 1/4 ≠ 1/8.

    \(c\) P(C given A∩B) = **1**: knowing A and B pins the outcome to 1, which determines C.

??? question "Problem 4 (series and parallel)"
    Two application servers (each up with probability 0.95, need at least one) and a database (0.99), independent.

    \(a\) Servers group: 1 − 0.05² = 0.9975; times database: 0.9975 × 0.99 = **0.987525**.

    \(b\) Need 0.05ᵏ ≤ 10⁻⁵: k = 3 gives 1.25×10⁻⁴ (too big), k = 4 gives 6.25×10⁻⁶. **4 servers.**

    \(c\) P(service down) = 0.012475. If the database is down the service is down, so P(DB down and service down) = 0.01. P(DB down given service down) = 0.01/0.012475 ≈ **0.802**.

??? question "Problem 5 (independent given the coin, dependent overall)"
    Bag with a fair coin and a coin with P(heads) = 0.9, one picked uniformly, flipped twice.

    \(a\) P(H₁) = 0.5(0.5) + 0.5(0.9) = **0.7**.

    \(b\) P(H₁∩H₂) = 0.5(0.25) + 0.5(0.81) = **0.53**.

    \(c\) 0.7² = 0.49 ≠ 0.53, so **dependent**.

    \(d\) P(H₂|H₁) = 0.53/0.7 ≈ **0.757** versus 0.7: a head on flip 1 raises the posterior of the 0.9-coin from 1/2 to 0.45/0.7 ≈ 0.643.

??? question "Problem 6 (three alarms)"
    Detection probabilities 0.6, 0.5, 0.4, independent.

    \(a\) At least one: 1 − (0.4)(0.5)(0.6) = 1 − 0.12 = **0.88**.

    \(b\) Exactly one: 0.18 (only A) + 0.12 (only B) + 0.08 (only C) = **0.38**.

    \(c\) P(all three) = 0.12, a subset of at least one: 0.12/0.88 = **3/22 ≈ 0.136**.

    Check: none 0.12, one 0.38, two 0.38, three 0.12, total 1.00.
